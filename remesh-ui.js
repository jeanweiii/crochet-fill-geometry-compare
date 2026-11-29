(() => {
  const run = el('remesh-run');
  const demo = el('remesh-demo');
  const comparison = createRemeshComparison();
  const runA = el('remesh-a');
  const runB = el('remesh-b');
  const seed = el('seed-mode');
  const direction = el('stitch-direction');
  const slip = el('allow-slip');
  const cancel = el('remesh-cancel');
  const status = el('remesh-status');
  const patterns = el('patterns');
  const stitch = el('stitch-mm');
  let active;
  let signature;
  let invalidate;

  function controls() {
    const busy = !!active || !!importer || !stitch.validity.valid || !(stitch.valueAsNumber > 0);
    demo.disabled = !!active || !!importer;
    runA.disabled = busy || !experiment.valid;
    runB.disabled = busy || !experiment.emptyScales;
    run.disabled = runA.disabled || runB.disabled;
    cancel.hidden = !active;
  }

  function stop(message) {
    if (active) {
      active.worker?.terminate();
      active.reject?.(new DOMException(message, 'AbortError'));
      active = null;
    }
    status.textContent = message;
    controls();
  }

  function refresh() {
    const next = JSON.stringify([meshRevision, experiment?.targetScales,
      experiment?.emptyScales, experiment?.mass, stitch.value, seed.value, direction.value, slip.checked]);
    if (signature !== next || importer) {
      if (invalidate || active) {
        stop('設定或模型已變更，請重新生成織圖。');
      }
      patterns.replaceChildren();
      comparison.clear();
      invalidate = false;
      signature = next;
    }
    controls();
  }

  function calculate(job, path, options, data) {
    return new Promise((resolve, reject) => {
      const worker = new Worker(path, options);
      job.worker = worker;
      job.reject = reject;
      const finish = () => {
        worker.terminate();
        job.worker = null;
        job.reject = null;
      };
      worker.onerror = event => {
        finish();
        reject(Error(event.message || '背景程式中止。'));
      };
      worker.onmessage = ({data}) => {
        if (data.type === 'wasm_log' || data.type === 'interactive_prompt') return;
        finish();
        if (data.error || data.type === 'error') reject(Error(data.error || data.message));
        else resolve(data);
      };
      worker.postMessage(data);
    });
  }

  function showResult(compensated, label, name, result) {
    const card = document.createElement('article');
    card.className = 'pattern';
    card.dataset.group = compensated ? 'B' : 'A';
    const heading = document.createElement('h3');
    heading.textContent = label;
    const details = document.createElement('p');
    details.className = 'note';
    details.textContent = '針目間距 ' + result.stitchMm.toFixed(2) + ' mm · ' +
      result.traversals + ' 段編織路徑 · ' + result.faces + ' 個織面';
    const instructions = document.createElement('textarea');
    instructions.readOnly = true;
    instructions.value = result.text;
    instructions.setAttribute('aria-label', label + '的 CrochetPARADE 指令');
    const source = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = '查看 CrochetPARADE 指令';
    source.append(summary, instructions);
    card.append(heading, details, source);
    comparison.set(compensated ? 'B' : 'A', result, experiment.mass);
    for (const [suffix, content, type] of [
      ['.txt', result.text, 'text/plain'], ['.json', result.json, 'application/json'],
      ['.glb', result.model, 'model/gltf-binary']
    ]) {
      const button = document.createElement('button');
      button.textContent = '下載 ' + suffix.slice(1).toUpperCase();
      button.onclick = () => {
        const url = URL.createObjectURL(new Blob([content], {type}));
        const link = document.createElement('a');
        link.href = url;
        link.download = name.replace(/\.stl$/i, '') + '-pattern' + suffix;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      };
      card.append(button, ' ');
    }
    if (compensated) patterns.append(card);
    else patterns.prepend(card);
  }

  async function generate(groups) {
    const job = {};
    active = job;
    invalidate = true;
    for (const compensated of groups) {
      const group = compensated ? 'B' : 'A';
      patterns.querySelector('[data-group="' + group + '"]')?.remove();
      comparison.remove(group);
    }
    const stitchMm = stitch.valueAsNumber;
    const settings = {slip_allowed: slip.checked};
    if (seed.value) settings.seed_mode = seed.value;
    if (direction.value) settings.dir = direction.value;
    const mass = experiment.mass;
    const failed = [];
    controls();
    for (const compensated of groups) {
      const label = !compensated ? 'A｜原尺寸基準' : 'B｜填充補償空殼';
      try {
        const input = meshInput(compensated);
        status.textContent = label + '：正在產生完整 STL…';
        const {blob} = await calculate(job, 'export-worker.js', {}, input);
        status.textContent = label + '：Remesher 正在生成織圖，可以停止。';
        const result = await calculate(job, 'remesh-worker.js', {type:'module'}, {blob, stitchMm, settings});
        showResult(compensated, label, input.name, result);
      } catch (error) {
        if (active !== job) return;
        failed.push(label + '：' + error.message);
      }
    }
    active = null;
    status.textContent = failed.length ? failed.join('；') + '。可調整針目間距或檢查網格後重試。' :
      (groups.length > 1 ? '兩組織圖已生成。每組各填 ' : '織圖已生成。預定填充 ') + format(mass) + ' g。';
    controls();
  }
  demo.addEventListener('click', () => {
    el('reset').click();
    el('link-preview').checked = true;
    el('mass').value = '7.44';
    el('mass').dispatchEvent(new Event('input'));
    stitch.value = '5';
    seed.value = '';
    direction.value = '';
    slip.checked = false;
    refresh();
    if (!run.disabled) generate([false, true]);
  });
  run.addEventListener('click', () => { if (!run.disabled) generate([false, true]); });
  runA.addEventListener('click', () => { if (!runA.disabled) generate([false]); });
  runB.addEventListener('click', () => { if (!runB.disabled) generate([true]); });
  for (const input of [seed, direction, slip]) input.addEventListener('change', refresh);
  cancel.addEventListener('click', () => stop('已停止生成。'));
  document.addEventListener('experiment-change', refresh);
  stitch.addEventListener('input', refresh);
  refresh();
})();
