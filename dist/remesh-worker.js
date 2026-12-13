import {buildRemeshConfig} from './remesh-config.mjs';
import init, {WasmRemeshSession} from './vendor/crochet_remesh_wasm.js';

self.onmessage = async ({data: {blob, stitchMm, settings = {}}}) => {
  try {
    await init();
    const session = new WasmRemeshSession();
    const mesh = session.prepare_stl(new Uint8Array(await blob.arrayBuffer()));
    if (!(mesh.diag > 0) || !(mesh.scale > 0)) throw Error('STL 的尺寸無法正規化。');
    const config = buildRemeshConfig(session.load_default_config(), settings, stitchMm * mesh.scale);
    session.run_remesh(mesh.mesh_id, JSON.stringify(config));
    const {pattern_json: json, gltf, bin} = session.load_outputs(mesh.mesh_id);
    const pattern = JSON.parse(json);
    if (typeof pattern.crochetparade !== 'string' || !pattern.crochetparade.trim() ||
        !pattern.traversals?.some(traversal => traversal.sequence?.length)) {
      throw Error('引擎沒有產生可用的針目指令。');
    }
    const model = packGlb(gltf, bin);
    self.postMessage({
      type: 'result', text: pattern.crochetparade, json, model,
      vertices: pattern.patch_vertices.map(vertex =>
        vertex.map(coordinate => coordinate / mesh.scale)),
      triangles: pattern.patch_faces,
      seams: pattern.frontier_zip_edges ?? [],
      traversals: pattern.traversals.length, faces: pattern.patch_faces.length,
      stitchMm: pattern.l / mesh.scale
    }, [model]);
  } catch (error) {
    self.postMessage({type: 'error', message: error.message || String(error)});
  }
};

// Package the upstream glTF and its binary buffer as one downloadable file.
function packGlb(gltf, bin) {
  const document = JSON.parse(gltf);
  delete document.buffers[0].uri;
  const json = new TextEncoder().encode(JSON.stringify(document));
  const jsonSize = Math.ceil(json.length / 4) * 4;
  const binSize = Math.ceil(bin.length / 4) * 4;
  const result = new ArrayBuffer(28 + jsonSize + binSize);
  const header = new DataView(result);
  header.setUint32(0, 0x46546c67, true);
  header.setUint32(4, 2, true);
  header.setUint32(8, result.byteLength, true);
  header.setUint32(12, jsonSize, true);
  header.setUint32(16, 0x4e4f534a, true);
  const bytes = new Uint8Array(result);
  bytes.fill(0x20, 20, 20 + jsonSize);
  bytes.set(json, 20);
  header.setUint32(20 + jsonSize, binSize, true);
  header.setUint32(24 + jsonSize, 0x004e4942, true);
  bytes.set(bin, 28 + jsonSize);
  return result;
}
