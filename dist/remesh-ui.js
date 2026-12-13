(() => {
  const run = el('remesh-run');
  const demo = el('remesh-demo');
  const comparison = createRemeshComparison();
  const runA = el('remesh-a');
  const runB = el('remesh-b');
  const seed = el('seed-mode');
  const direction = el('stitch-direction');
  const slip = el('allow-slip');
  const policy = el('stitch-policy');
  const cancel = el('remesh-cancel');
  const status = el('remesh-status');
  const patterns = el('patterns');
  const stitch = el('stitch-mm');
  let active;
  let signature;
  let invalidate;

  function controls() {
    slip.disabled = policy.value !== 'original';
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
    uiText(status, message);
    controls();
  }

  function refresh() {
    const next = JSON.stringify([meshRevision, experiment?.targetScales,
      experiment?.emptyScales, experiment?.mass, experiment?.stiffness, stitch.value, seed.value, direction.value, slip.checked, policy.value]);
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

  function prepareResult(compensated, label, name, result, craftOptions) {
    const card = document.createElement('article');
    card.className = 'pattern';
    card.dataset.group = compensated ? 'B' : 'A';
    const heading = document.createElement('h3');
    uiText(heading, label);
    const details = document.createElement('p');
    details.className = 'note';
    let description = (policy.value === 'single' ? '全短針' : policy.value === 'prefer_sc' ? '短針優先' : '原針法') + ' · 針目間距 ' + result.stitchMm.toFixed(2) + ' mm · ' +
      result.traversals + ' 段編織路徑 · ' + result.faces + ' 個織面';
    const reviewRows = craftPattern(result.text, craftOptions).rows.filter(row => row.count === null);
    if (reviewRows.length) description += ' · 特殊接針需核對：' + reviewRows.map(row => '第' + row.row + '段').join('、');
    uiText(details, description);
    const instructions = document.createElement('textarea');
    instructions.readOnly = true;
    instructions.value = result.text;
    instructions.setAttribute('aria-label', label + '的 CrochetPARADE 指令');
    const source = document.createElement('details');
    const summary = document.createElement('summary');
    uiText(summary, '查看 CrochetPARADE 指令');
    source.append(summary, instructions);
    card.append(heading, details, source);

    const downloads = document.createElement('div');
    downloads.className = 'pattern-downloads';
    const craftDownload = document.createElement('button');
    uiText(craftDownload, '下載手作 TXT');
    craftDownload.onclick = () => {
      const url = URL.createObjectURL(new Blob([craftPatternText(result.text, craftOptions)], {type:'text/plain;charset=utf-8'}));
      const link = document.createElement('a');link.href = url;link.download = name.replace(/\.stl$/i, '') + '-craft.txt';link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };
    downloads.append(craftDownload);
    for (const [suffix, content, type] of [
      ['.txt', result.text, 'text/plain'], ['.json', result.json, 'application/json'],
      ['.glb', result.model, 'model/gltf-binary']
    ]) {
      const button = document.createElement('button');
      uiText(button, '下載原始 ' + suffix.slice(1).toUpperCase());
      button.onclick = () => {
        const url = URL.createObjectURL(new Blob([content], {type}));
        const link = document.createElement('a');
        link.href = url;
        link.download = name.replace(/\.stl$/i, '') + '-pattern' + suffix;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      };
      downloads.append(button);
    }
    card.append(downloads);
    card.insertBefore(renderCraftPattern(result.text, craftOptions), source);
    FillI18n.localize(card);
    return card;
  }

  function paintPreview() {
    return new Promise(resolve => {
      if (document.hidden) setTimeout(resolve, 0);
      else requestAnimationFrame(() => setTimeout(resolve, 0));
    });
  }

  async function generate(groups) {
    const job = {};
    const prepared = [];
    active = job;
    invalidate = true;
    const stitchMm = stitch.valueAsNumber;
    const settings = {slip_allowed: slip.checked, stitch_policy:policy.value};
    const craftOptions = {magicRing:seed.value === 'magic_ring'};
    if (seed.value) settings.seed_mode = seed.value;
    if (direction.value) settings.dir = direction.value;
    const mass = experiment.mass;
    const failed = [];
    controls();
    uiText(status, '準備生成織圖。A、B 計算完成後一起顯示並排模型。');
    await paintPreview();
    if (active !== job) return;
    for (const compensated of groups) {
      const label = !compensated ? 'A｜原尺寸基準' : 'B｜填充補償空殼';
      try {
        uiText(status, label + '：正在準備 STL…');
        await paintPreview();
        if (active !== job) return;
        const input = meshInput(compensated);
        const {blob} = await calculate(job, 'export-worker.js', {}, input);
        uiText(status, label + '：Remesher 正在生成織圖，可以停止。');
        const result = await calculate(job, 'remesh-worker.js?v=20261212-craft', {type:'module'}, {blob, stitchMm, settings});
        if (active !== job) return;
        uiText(status, label + '：正在整理結果，全部完成後一起顯示…');
        await paintPreview();
        if (active !== job) return;
        const patternName = input.name.replace(/\.stl$/i, '') + '-' + policy.value + (craftOptions.magicRing ? '-MR' : '-chain') + '.stl';
        const card = prepareResult(compensated, label, patternName, result, craftOptions);
        prepared.push({compensated, result, card});
        if (active !== job) return;
      } catch (error) {
        if (active !== job) return;
        failed.push(label + '：' + error.message);
      }
    }
    // Commit complete cards and canvases in one task, with no intermediate paint.
    for (const {compensated, result, card} of prepared) {
      const group = compensated ? 'B' : 'A';
      FillI18n.localize(card);
      patterns.querySelector('[data-group="' + group + '"]')?.remove();
      comparison.set(group, result, mass, true);
      if (compensated) patterns.append(card);
      else patterns.prepend(card);
    }
    comparison.flush();
    active = null;
    uiText(status, failed.length ? failed.join('；') + '。可調整針目間距或檢查網格後重試。' :
      (groups.length > 1 ? '兩組織圖已生成。每組各填 ' : '織圖已生成。預定填充 ') + format(mass) + ' g。');
    controls();
  }
  demo.addEventListener('click', () => {
    el('reset').click();
    el('link-preview').checked = true;
    el('mass').value = '8';
    el('mass').dispatchEvent(new Event('input'));
    stitch.value = '5';
    seed.value = 'magic_ring';
    direction.value = '';
    slip.checked = false;
    refresh();
    if (!run.disabled) generate([false, true]);
  });
  run.addEventListener('click', () => { if (!run.disabled) generate([false, true]); });
  runA.addEventListener('click', () => { if (!runA.disabled) generate([false]); });
  runB.addEventListener('click', () => { if (!runB.disabled) generate([true]); });
  for (const input of [seed, direction, slip, policy]) input.addEventListener('change', refresh);
  cancel.addEventListener('click', () => stop('已停止生成。'));
  document.addEventListener('experiment-change', refresh);
  stitch.addEventListener('input', refresh);
  refresh();
})();
