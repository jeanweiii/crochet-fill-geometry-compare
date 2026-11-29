// SPDX-FileCopyrightText: 2026- Svetlin Tassev
// SPDX-License-Identifier: GPL-3.0-or-later
// This file is part of CrochetPARADE Remesher.

let wasmExports = null;
let wasmMemory = null;

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder("utf-8");

let logBuffer = [];
let lastLogFlushMs = 0;

function isWorkerContext() {
  // Dedicated workers have no DOM and can postMessage to the main thread.
  return typeof document === "undefined" && typeof self !== "undefined" && typeof self.postMessage === "function";
}

function currentStableMeshId() {
  if (typeof self !== "undefined" && self && typeof self.__crStableMeshId !== "undefined") {
    return String(self.__crStableMeshId || "");
  }
  return "";
}

function interactiveBridge() {
  if (typeof globalThis === "undefined") return null;
  const control = globalThis.__crInteractiveControl;
  const reply = globalThis.__crInteractiveReply;
  if (!(control instanceof Int32Array) || !(reply instanceof Uint8Array)) return null;
  if (control.length < 2 || reply.byteLength === 0) return null;
  return { control, reply };
}

function promptWorkerBlocking(promptJson) {
  if (!isWorkerContext()) return null;
  const bridge = interactiveBridge();
  if (!bridge) return null;

  const { control, reply } = bridge;
  try {
    Atomics.store(control, 1, 0);
    // 1 => waiting for reply
    Atomics.store(control, 0, 1);
    self.postMessage({
      type: "interactive_prompt",
      mesh_id: currentStableMeshId(),
      prompt_json: promptJson
    });

    while (true) {
      const state = Atomics.load(control, 0);
      // 2 => reply ready, 3 => cancelled
      if (state === 2 || state === 3) break;
      Atomics.wait(control, 0, 1);
    }

    const state = Atomics.load(control, 0);
    if (state !== 2) {
      Atomics.store(control, 0, 0);
      Atomics.store(control, 1, 0);
      return null;
    }

    const len = Math.max(0, Math.min(Atomics.load(control, 1) | 0, reply.byteLength));
    const payload = reply.slice(0, len);
    Atomics.store(control, 0, 0);
    Atomics.store(control, 1, 0);
    return utf8Decoder.decode(payload);
  } catch {
    return null;
  }
}

function flushLogBuffer(force = false) {
  if (!isWorkerContext()) {
    if (force) logBuffer = [];
    return;
  }
  if (logBuffer.length === 0) return;
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  const intervalMs = 500;
  const maxBatch = 200;
  if (!force && now - lastLogFlushMs < intervalMs && logBuffer.length < maxBatch) return;

  const mesh_id = currentStableMeshId();
  const lines = logBuffer;
  logBuffer = [];
  lastLogFlushMs = now;
  try {
    self.postMessage({ type: "wasm_log", mesh_id, lines });
  } catch {
    // ignore
  }
}

function requireWasm() {
  if (!wasmExports) {
    throw new Error("WASM module is not initialized. Call default() first.");
  }
  return wasmExports;
}

function memoryView() {
  return new Uint8Array(requireWasm().memory.buffer);
}

function memoryViewImport() {
  if (!wasmMemory) return new Uint8Array(0);
  return new Uint8Array(wasmMemory.buffer);
}

function allocBytes(bytes) {
  const wasm = requireWasm();
  const ptr = Number(wasm.cr_alloc(bytes.length)) >>> 0;
  memoryView().set(bytes, ptr);
  return ptr;
}

function freeBytes(ptr, len) {
  requireWasm().cr_free(Number(ptr) >>> 0, Number(len) >>> 0);
}

function stripCommonJsonPrefix(text) {
  if (text.startsWith(")]}'")) {
    const newline = text.indexOf("\n");
    return newline >= 0 ? text.slice(newline + 1) : text.slice(4);
  }
  if (text.startsWith("while(1);")) {
    return text.slice("while(1);".length);
  }
  if (text.startsWith("for(;;);")) {
    return text.slice("for(;;);".length);
  }
  return text;
}

function stripControlChars(text) {
  return text.replace(/[\u0000-\u001f]+/g, "");
}

function sanitizeJsonText(text) {
  let out = String(text || "");
  if (out.length > 0 && out.charCodeAt(0) === 0xfeff) {
    out = out.slice(1);
  }
  out = out.replace(/^[\u0000-\u001f\ufeff]+/, "");
  out = out.replace(/[\u0000-\u001f]+$/, "");
  out = out.trim();
  out = stripCommonJsonPrefix(out).trim();
  return out;
}

function extractFirstJsonObjectOrArray(text) {
  const start = text.search(/[{[]/);
  if (start < 0) return null;

  let inString = false;
  let escaped = false;
  const stack = [];

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === "\"") {
        inString = false;
      }
      continue;
    }

    if (ch === "\"") {
      inString = true;
      continue;
    }

    if (ch === "{") {
      stack.push("}");
      continue;
    }
    if (ch === "[") {
      stack.push("]");
      continue;
    }

    if (ch === "}" || ch === "]") {
      const expected = stack.pop();
      if (expected !== ch) return null;
      if (stack.length === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

function parseJsonWithCleanup(text) {
  const raw = String(text || "");
  const cleaned = sanitizeJsonText(raw);
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const stripped = sanitizeJsonText(stripControlChars(cleaned));
    if (stripped !== cleaned) {
      try {
        return JSON.parse(stripped);
      } catch {
        // fall through
      }
    }
    const extracted =
      extractFirstJsonObjectOrArray(stripped) ||
      extractFirstJsonObjectOrArray(cleaned) ||
      extractFirstJsonObjectOrArray(raw);
    if (extracted) {
      return JSON.parse(sanitizeJsonText(stripControlChars(extracted)));
    }
    throw err;
  }
}

function readLastPayload() {
  const wasm = requireWasm();
  const ptrRaw = wasm.cr_last_ptr();
  const lenRaw = wasm.cr_last_len();
  const start = Number(ptrRaw) >>> 0;
  const len = Number(lenRaw) >>> 0;
  const mem = memoryView();
  const end = Math.min(mem.length, start + len);
  const bytes = start < mem.length && end > start ? mem.subarray(start, end) : new Uint8Array(0);
  const text = utf8Decoder.decode(bytes);
  if (!text) return { ok: false, error: "empty wasm payload" };
  try {
    return parseJsonWithCleanup(text);
  } catch (err) {
    const prefix = text
      .slice(0, 64)
      .replace(/[\u0000-\u001f]/g, (ch) => `\\x${ch.charCodeAt(0).toString(16).padStart(2, "0")}`);
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `failed to parse wasm payload JSON (${message}). ptr=${start} len=${len} mem=${mem.length} prefix=${prefix}`
    );
  }
}

function callWasm(command, args = []) {
  const wasm = requireWasm();
  const ok = wasm[command](...args);
  const payload = readLastPayload();
  if (!ok || !payload.ok) {
    const message = payload && typeof payload.error === "string" ? payload.error : `wasm command failed: ${command}`;
    throw new Error(message);
  }
  return payload.result;
}

function withUtf8Arg(input, callback) {
  const text = String(input ?? "");
  const bytes = utf8Encoder.encode(text);
  const ptr = allocBytes(bytes);
  try {
    return callback(ptr, bytes.length);
  } finally {
    freeBytes(ptr, bytes.length);
  }
}

function asUint8Array(input) {
  if (input instanceof Uint8Array) return input;
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (Array.isArray(input)) return Uint8Array.from(input);
  throw new Error("expected Uint8Array/ArrayBuffer/number[]");
}

export default async function init(input) {
  if (wasmExports) return wasmExports;

  const wasmUrl = input ?? new URL("./crochet_remesh_wasm_bg.wasm", import.meta.url);
  const response = await fetch(wasmUrl);
  if (!response.ok) {
    throw new Error(`failed to fetch wasm binary: ${response.status} ${response.statusText}`);
  }

  const imports = {
    env: {
      cr_js_log: (ptr, len) => {
        // The backend uses this as a printf-style hook for stderr/stdout lines.
        if (!isWorkerContext()) return;
        const view = memoryViewImport();
        if (!view || view.length === 0) return;
        const start = Number(ptr) >>> 0;
        const end = Math.min(view.length, start + (Number(len) >>> 0));
        if (end <= start) return;
        const text = utf8Decoder.decode(view.subarray(start, end));
        if (!text) return;
        // Split defensively: some messages may contain embedded newlines.
        const parts = text.split("\n");
        for (const part of parts) {
          if (part.length === 0) continue;
          logBuffer.push(part);
        }
        flushLogBuffer(false);
      },
      cr_js_prompt: (promptPtr, promptLen, replyPtr, replyCap) => {
        if (!isWorkerContext()) return 0;
        const view = memoryViewImport();
        if (!view || view.length === 0) return 0;

        const p0 = Number(promptPtr) >>> 0;
        const p1 = Math.min(view.length, p0 + (Number(promptLen) >>> 0));
        if (p1 <= p0) return 0;
        const promptJson = utf8Decoder.decode(view.subarray(p0, p1));
        if (!promptJson) return 0;

        const replyJson = promptWorkerBlocking(promptJson);
        if (!replyJson) return 0;
        const bytes = utf8Encoder.encode(replyJson);
        const cap = Number(replyCap) >>> 0;
        if (cap === 0 || bytes.length > cap) return 0;
        const r0 = Number(replyPtr) >>> 0;
        const r1 = r0 + bytes.length;
        if (r1 > view.length) return 0;
        view.set(bytes, r0);
        return bytes.length;
      }
    }
  };

  const { instance } = await WebAssembly.instantiateStreaming(response, imports);
  wasmExports = instance.exports;
  wasmMemory = wasmExports && wasmExports.memory ? wasmExports.memory : null;
  // Allow the worker wrapper to force-flush any buffered lines after a long compute.
  if (typeof globalThis !== "undefined") {
    globalThis.__crochetRemeshFlushLogs = () => flushLogBuffer(true);
    globalThis.__crochetRemeshClearLogs = () => {
      logBuffer = [];
      lastLogFlushMs = 0;
    };
  }
  return wasmExports;
}

export class WasmRemeshSession {
  constructor() {
    requireWasm();
  }

  load_default_config() {
    return callWasm("cr_load_default_config");
  }

  prepare_stl(stlBytes) {
    const bytes = asUint8Array(stlBytes);
    const ptr = allocBytes(bytes);
    try {
      return callWasm("cr_prepare", [ptr, bytes.length]);
    } finally {
      freeBytes(ptr, bytes.length);
    }
  }

  run_remesh(meshId, configJsonString, interactiveConfigJsonString = "") {
    return withUtf8Arg(meshId, (meshPtr, meshLen) =>
      withUtf8Arg(configJsonString, (cfgPtr, cfgLen) =>
        withUtf8Arg(interactiveConfigJsonString, (icfgPtr, icfgLen) =>
          callWasm("cr_run", [meshPtr, meshLen, cfgPtr, cfgLen, icfgPtr, icfgLen])
        )
      )
    );
  }

  load_outputs(meshId) {
    return withUtf8Arg(meshId, (meshPtr, meshLen) =>
      callWasm("cr_load_outputs", [meshPtr, meshLen])
    );
  }

  get_log_tail(meshId) {
    return withUtf8Arg(meshId, (meshPtr, meshLen) =>
      callWasm("cr_get_log_tail", [meshPtr, meshLen])
    );
  }

  validate_crochetparade_pattern(meshId) {
    return withUtf8Arg(meshId, (meshPtr, meshLen) =>
      callWasm("cr_validate_crochetparade", [meshPtr, meshLen])
    );
  }

  cancel_remesh(meshId) {
    return withUtf8Arg(meshId, (meshPtr, meshLen) =>
      callWasm("cr_cancel", [meshPtr, meshLen])
    );
  }
}
