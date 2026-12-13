const el = id => document.getElementById(id);
const uiText = (node, text) => {
  if (typeof FillI18n !== 'undefined') FillI18n.text(node, text);
  else node.textContent = text;
};
el('choose-file').addEventListener('click', () => el('file').click());
const density = 0.025;
const canvas = el('view');
const ctx = canvas.getContext('2d');
let meshBasis;
let displayFlipped = false;
let mesh, source, yaw = 0.45, pitch = 0.24, drag;

function orientForDisplay([x, y, z]) {
  return displayFlipped ? [x, -y, -z] : [x, y, z];
}
function setDisplayFlipped(value) {
  displayFlipped = Boolean(value);
  for (const id of ['flip-display', 'flip-comparison']) el(id).setAttribute('aria-pressed', String(displayFlipped));
  scheduleRender();
  document.dispatchEvent(new Event('view-orientation-change'));
}
for (const id of ['flip-display', 'flip-comparison']) {
  el(id).addEventListener('click', () => setDisplayFlipped(!displayFlipped));
}

function currentStiffness() {
  return el('response-model').value === 'legacy' ? 1 : sphereReferenceStiffness;
}
function equilibrium(ratio, axisWeights) {
  return forwardFillScales(ratio, axisWeights, currentStiffness());
}

function sphere() {
  const faces = [];
  const point = (i,j) => {
    if (i === 0) return [0, 0, 4];
    if (i === 20) return [0, 0, -4];
    const a = Math.PI * i / 20, b = Math.PI * (j % 32) / 16;
    return [4*Math.sin(a)*Math.cos(b), 4*Math.sin(a)*Math.sin(b), 4*Math.cos(a)];
  };
  for (let i=0;i<20;i++) for (let j=0;j<32;j++) {
    const a=point(i,j), b=point(i+1,j), c=point(i+1,j+1), d=point(i,j+1);
    if (i<19) faces.push([a,b,c]);
    if (i>0) faces.push([a,c,d]);
  }
  return {faces, size:[8,8,8], volume:256*Math.PI/3};
}

const shapes = {sphere:'直徑 8 cm 球體',capsule:'膠囊形',pear:'梨形',box:'長方體（8 × 5 × 4 cm）',ellipsoid:'橢球形（10 × 7 × 5 cm）',torus:'環形（外徑 8 cm）'};
function preset(kind) {
  if (kind === 'box') {
    const size = [8, 5, 4];
    const vertices = [
      [-4,-2.5,-2], [4,-2.5,-2], [4,2.5,-2], [-4,2.5,-2],
      [-4,-2.5,2], [4,-2.5,2], [4,2.5,2], [-4,2.5,2]
    ];
    const sides = [[0,3,2,1], [4,5,6,7], [0,1,5,4],
                   [1,2,6,5], [2,3,7,6], [3,0,4,7]];
    const faces = sides.flatMap(([a,b,c,d]) => [
      [vertices[a],vertices[b],vertices[c]], [vertices[a],vertices[c],vertices[d]]
    ]);
    return {faces, size, volume: 8 * 5 * 4};
  }
  if (kind === 'torus') {
    const rings = 48, sides = 24;
    const point = (i, j) => {
      const u = 2 * Math.PI * (i % rings) / rings;
      const v = 2 * Math.PI * (j % sides) / sides;
      const radius = 3 + Math.cos(v);
      return [radius * Math.cos(u), radius * Math.sin(u), Math.sin(v)];
    };
    const faces = [];
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < sides; j++) {
        const a = point(i, j), b = point(i + 1, j);
        const c = point(i + 1, j + 1), d = point(i, j + 1);
        faces.push([a, b, c], [a, c, d]);
      }
    }
    return measurePreset(faces);
  }
  const model = sphere();
  if (kind === 'sphere') return model;
  if (kind === 'ellipsoid') {
    return measurePreset(model.faces.map(face => face.map(([x,y,z]) => [x * 1.25, y * .875, z * .625])));
  }
  const stretch = kind === 'capsule' ? 1 : 0.65;
  model.faces = model.faces.map(face => face.map(([x,y,z]) => {
    const width = kind === 'pear' ? 0.85 - z / 16 : 0.7;
    return [x * width, y * width, z + stretch * 4 * Math.sin(z * Math.PI / 8)];
  }));
  return measurePreset(model.faces);
}

function measurePreset(faces) {
  const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity];
  let signedVolume = 0;
  for (const [a,b,c] of faces) {
    for (const v of [a,b,c]) v.forEach((x,i)=>{
      min[i]=Math.min(min[i],x); max[i]=Math.max(max[i],x);
    });
    signedVolume += (a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
  }
  return {faces, size: max.map((x,i)=>x-min[i]), volume: Math.abs(signedVolume)};
}

let drawBudget = 6000;
function draw(scales) {
  const started = performance.now();
  const w=canvas.width,h=canvas.height;
  const factor=h*0.60/Math.hypot(...mesh.size);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function project(point) {
    const [x,y,z] = orientForDisplay(point);
    const horizontal=x*cy-y*sy, depth=x*sy+y*cy;
    return [w/2+horizontal*factor,h/2-(z*cp-depth*sp)*factor,depth*cp+z*sp];
  }
  const stride = Math.max(1, Math.ceil(mesh.faces.length / drawBudget));
  const visible = stride === 1 ? mesh.faces : mesh.faces.filter((_, i) => i % stride === 0);
  const triangles=visible.map(face=>{
    const points=face.map(v=>project(v.map((x,i)=>x*scales[i])));
    const [a,b,c]=points;
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*factor;
    const vx=c[0]-a[0],vy=c[1]-a[1],vz=(c[2]-a[2])*factor;
    const normal=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
    const light=Math.abs((normal[0]*0.3+normal[1]*0.4+normal[2]*0.85)/(Math.hypot(...normal)||1));
    return {points,depth:(a[2]+b[2]+c[2])/3,light};
  }).sort((a,b)=>a.depth-b.depth);
  ctx.clearRect(0,0,w,h);
  for (const {points,light} of triangles) {
    ctx.beginPath();
    ctx.moveTo(...points[0].slice(0,2));
    for (const p of points.slice(1)) ctx.lineTo(...p.slice(0,2));
    ctx.closePath();
    ctx.fillStyle='hsl(154 35% '+(31+light*39)+'%)';
    ctx.fill();
    ctx.strokeStyle=ctx.fillStyle;
    ctx.lineWidth=0.8;
    ctx.stroke();
  }
  const corners=Array.from({length:8},(_,i)=>project(mesh.size.map((x,j)=>(i&(1<<j)?1:-1)*x/2)));
  ctx.beginPath();
  for (let i=0;i<8;i++) for(let j=0;j<3;j++) if (!(i&(1<<j))) {
    ctx.moveTo(...corners[i].slice(0,2));
    ctx.lineTo(...corners[i|(1<<j)].slice(0,2));
  }
  ctx.setLineDash([7,7]);ctx.strokeStyle='#49665b';ctx.lineWidth=1.7;ctx.stroke();ctx.setLineDash([]);
  const elapsed = performance.now() - started;
  if (elapsed > 30) drawBudget = Math.max(1500, Math.floor(drawBudget * 0.8));
  if (elapsed < 12 && stride > 1) drawBudget = Math.min(24000, Math.ceil(drawBudget * 1.15));
}

const format = x => Number(x.toPrecision(3)).toLocaleString('zh-TW',{maximumSignificantDigits:3});
function fillingScales(mass) {
  return equilibrium(mass / (density * mesh.volume), mesh.axisWeights);
}
function render() {
  const mass=Number(el('mass').value), ratio=mass/(density*mesh.volume);
  const scales=fillingScales(mass);
  el('grams').value=format(mass)+' g';
  uiText(el('size'), mesh.size.map((x,i)=>format(x*scales[i])).join(' × ')+' cm');
  uiText(el('extension'), scales.map(s=>((s-1)*100).toFixed(1)+'%').join(' × '));
  uiText(el('volume'), '+'+((scales.reduce((a,b)=>a*b,1)-1)*100).toFixed(1)+'%');
  uiText(el('state'), mass===0?'空腔':ratio>1?'受壓並撐開外殼':'鬆散填入');
  draw(scales);
}

function setMesh(raw, factor) {
  meshRevision++;
  meshBasis = raw;
  mesh={faces:raw.faces,size:raw.size.map(x=>x*factor),volume:raw.volume*factor**3};
  const totalSize = mesh.size.reduce((sum, dimension) => sum + dimension, 0);
  mesh.axisWeights = mesh.size.map(dimension => dimension / totalSize);
  // Drawing takes positions and dimensions in the same unit.
  if (factor!==1) mesh.faces=raw.faces.map(face=>face.map(v=>v.map(x=>x*factor)));
  el('model-length').value = Number(Math.max(...mesh.size).toFixed(4));
  updateMassLimits(true);
  el('target-length').value = '';
  uiText(el('export-status'), '可下載目前形狀的兩份完整網格。');
  render();
  updateExperiment();
}

function updateMassLimits(reset = false) {
  const threshold = density * mesh.volume;
  const maxMass = maxCompensationMass(mesh.volume, density, currentStiffness());
  const integerMax = Math.floor(maxMass + 1e-10);
  el('mass').max = integerMax;
  el('mass').step = '1';
  el('mass').value = reset ? 0 : Math.min(Number(el('mass').value), integerMax);
  uiText(el('limit'), integerMax + ' g · 模型可反推上限');
  uiText(el('threshold'), '鬆散填滿門檻約 ' + format(threshold) +
    ' g，模型反推上限約 ' + format(maxMass) + ' g。此為計算範圍，不代表實際可填容量。');
  const minimumLength = Math.max(...mesh.size) * Math.cbrt(1 / maxMass);
  uiText(el('small-model-help'), integerMax < 1
    ? '目前尺寸沒有可反推的正整數重量。使用 1 g 時，本模型最長邊至少約需 ' +
      (Math.ceil(minimumLength * 10) / 10) + ' cm。'
    : '重量維持整數公克；針目間距須沿用實際樣片設定。');
}
el('response-model').addEventListener('change', () => {
  updateMassLimits();
  render();
  updateExperiment();
});

el('resize-model').addEventListener('click', () => {
  const field = el('model-length');
  if (!field.reportValidity() || !(field.valueAsNumber > 0)) return;
  setMesh(meshBasis, field.valueAsNumber / Math.max(...meshBasis.size));
});

let importer;
function stopImport() {
  importer?.terminate();
  importer = null;
  document.dispatchEvent(new Event('experiment-change'));
  el('cancel').hidden = true;
  el('file').value = '';
}
let currentLabel;
function importStl(file, onReady) {
  if (!file) return;
  el('selected-file').textContent = file.name;
  stopImport();
  const worker = new Worker('stl-worker.js');
  importer = worker;
  document.dispatchEvent(new Event('experiment-change'));
  el('cancel').hidden = false;
  uiText(el('status'), '正在讀取 STL…');
  function fail(message) {
    stopImport();
    uiText(el('status'), currentLabel + '。匯入失敗：' + message);
  }
  worker.onerror = () => fail('背景處理中止，可能是裝置資源不足。請嘗試簡化 STL。');
  worker.onmessage = ({data}) => {
    if (worker !== importer) return;
    if (data.error) return fail(data.error);
    if (data.progress) {
      uiText(el('status'), '正在檢查網格｜' + data.progress.toLocaleString() + ' 面');
      return;
    }
    stopImport();
    source = {...data, file};
    currentLabel = '目前模型｜' + file.name + '（' + data.count.toLocaleString() + ' 面）';
    uiText(el('status'), currentLabel);
    const easyBearHead = /^Easy_Bear_Head_40mm/i.test(file.name);
    if (easyBearHead) {
      el('stitch-policy').value = 'single';
      el('seed-mode').value = 'magic_ring';
      el('allow-slip').checked = false;
    }
    setDisplayFlipped(easyBearHead);
    setMesh(source,Number(el('unit').value));
    onReady?.();
  };
  const memory = navigator.deviceMemory || 4;
  worker.postMessage({file, preview: Math.min(24000, memory * 3000)});
}
el('file').addEventListener('change', () => importStl(el('file').files[0]));

el('load-bear').addEventListener('click', async () => {
  const button = el('load-bear');
  button.disabled = true;
  try {
    const response = await fetch('models/Teddy_Bear_63mm.stl');
    if (!response.ok) throw Error('模型下載失敗，請重試或手動匯入。');
    el('unit').value = '0.1';
    importStl(new File([await response.blob()], 'Teddy_Bear_63mm.stl'), () => {
      el('link-preview').checked = true;
      el('mass').value = '1';
      render();
      updateExperiment();
    });
  } catch (error) {
    uiText(el('status'), error.message);
  } finally {
    button.disabled = false;
  }
});
el('cancel').addEventListener('click',()=>{
  stopImport();
  uiText(el('status'), currentLabel + '。已取消匯入。');
});
el('unit').addEventListener('change',()=>{if(source) setMesh(source,Number(el('unit').value));});
function selectShape() {
  stopImport();
  setDisplayFlipped(false);
  source=null;
  el('selected-file').textContent = '';
  const shape = el('shape').value;
  currentLabel='目前模型｜'+shapes[shape];
  uiText(el('status'), currentLabel);
  yaw=.45;pitch=.24;setMesh(preset(shape),1);
}
el('shape').addEventListener('change',selectShape);
el('reset').addEventListener('click',()=>{
  el('shape').value='sphere';
  selectShape();
});
let frame;
function scheduleRender() {
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(render);
}
el('mass').addEventListener('input', () => {
  if (el('link-preview').checked) updateExperiment();
  scheduleRender();
});
canvas.addEventListener('pointerdown',event=>{drag=[event.clientX,event.clientY];canvas.setPointerCapture(event.pointerId);});
canvas.addEventListener('pointermove',event=>{
  if (!drag) return;
  yaw+=(event.clientX-drag[0])*.01;
  pitch=Math.max(-1.5,Math.min(1.5,pitch+(event.clientY-drag[1])*.01));
  drag=[event.clientX,event.clientY];scheduleRender();
});
canvas.addEventListener('lostpointercapture',()=>{drag=null;});
let exportJob;
let experiment;
let meshRevision = 0;
function updateExperiment() {
  const targetField = el('target-length');
  const massField = el('target-mass');
  const actualLength = Math.max(...mesh.size);
  const targetLength = targetField.value === '' ? actualLength : targetField.valueAsNumber;
  const linked = el('link-preview').checked;
  const mass = linked ? Number(el('mass').value) : massField.valueAsNumber;
  el('manual-fields').hidden = linked;
  el('linked-mass').hidden = !linked;
  uiText(el('linked-mass'), '兩組各填 ' + format(mass) + ' g。A 沿用原始模型尺寸，B 依相同克數反推。上方模型顯示 A 填充後的預測。');
  const scale = linked ? 1 : targetLength / actualLength;
  const targetScales = [scale, scale, scale];
  const size = mesh.size.map(length => length * scale);
  const volume = mesh.volume * scale ** 3;
  const valid = (linked || !targetField.validity.badInput) && scale > 0 &&
    Number.isFinite(volume) && volume > 0 && Number.isInteger(mass) && mass >= 0;
  const stiffness = currentStiffness();
  const inverse = valid ? inverseFill(size, volume, mass, density, stiffness) : null;
  const emptyScales = inverse?.map((value, axis) => value * targetScales[axis]);
  experiment = {valid, targetScales, emptyScales, mass, stiffness};
  uiText(el('model-response'), el('response-model').value === 'legacy'
    ? '原示範參數；尚未校正。'
    : '採用球體資料估計的有效外殼剛度。此估計也可能包含針目間距與織圖誤差；小熊與其他形狀尚待實物驗證。');
  document.dispatchEvent(new Event('experiment-change'));
  const dimensions = axes => axes.map(format).join(' × ') + ' cm';
  uiText(el('target-size'), valid ? dimensions(size) : '—');
  uiText(el('empty-size'), emptyScales ? dimensions(mesh.size.map((x, i) => x * emptyScales[i])) : '—');
  function filledDimensions(emptySize, emptyVolume) {
    const totalLength = emptySize.reduce((sum, length) => sum + length, 0);
    const weights = emptySize.map(length => length / totalLength);
    const scales = equilibrium(mass / (density * emptyVolume), weights);
    return dimensions(emptySize.map((length, axis) => length * scales[axis]));
  }
  uiText(el('target-filled'), valid ? filledDimensions(size, volume) : '—');
  const emptyVolume = inverse?.reduce((value, axisScale) => value * axisScale, volume);
  const emptySize = inverse?.map((axisScale, axis) => size[axis] * axisScale);
  uiText(el('empty-filled'), emptySize ? filledDimensions(emptySize, emptyVolume) : '—');
  el('export-target').disabled = !valid || !!exportJob;
  el('export-empty').disabled = !inverse || !!exportJob;
  if (!valid) {
    uiText(el('experiment-result'), '請輸入大於 0 的成品尺寸，以及 0 或正整數的棉花重量（g）。');
  } else if (!inverse) {
    const maxMass = maxCompensationMass(volume, density, stiffness);
    uiText(el('experiment-result'), '此重量超過 B 的可反推範圍。請將重量降至 ' + Math.floor(maxMass) +
      ' g 以下或調大目標尺寸。仍可單獨生成 A。');

  } else if (inverse.every(x => x === 1)) {
    uiText(el('experiment-result'), '此重量下模型未預測外殼伸長，因此 A 與 B 的尺寸相同。');
  } else {
    uiText(el('experiment-result'), '空殼尺寸相對於目標縮小 ' +
      inverse.map(x => ((1 - x) * 100).toFixed(1) + '%').join(' × ') + '（X × Y × Z）。');
  }
}
function presetFile(faces, name) {
  const data = new DataView(new ArrayBuffer(84 + 50 * faces.length));
  data.setUint32(80, faces.length, true);
  faces.forEach(([a,b,c], index) => {
    const u = b.map((value, axis) => value - a[axis]);
    const v = c.map((value, axis) => value - a[axis]);
    const normal = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    const length = Math.hypot(...normal);
    [normal.map(value => value / length), a, b, c].flat().forEach((value, i) => {
      data.setFloat32(84 + 50 * index + 4 * i, value, true);
    });
  });
  return new File([data.buffer], name + '.stl', {type: 'model/stl'});
}

function meshInput(compensated) {
  const file = source?.file ?? presetFile(mesh.faces, el('shape').value);
  const unitToMillimeters = source?.file ? Math.max(...mesh.size) / Math.max(...source.size) * 10 : 10;
  const axes = compensated ? experiment.emptyScales : experiment.targetScales;
  const scales = axes.map(axis => axis * unitToMillimeters);
  return {file, scales, name: file.name.replace(/\.stl$/i, '') +
    (compensated ? '-B-' + (experiment.stiffness === 1 ? 'legacy' : 'reference') + '-compensated-mm.stl' : '-A-target-mm.stl')};
}
function exportMesh(compensated) {
  if (!experiment.valid || exportJob || (compensated && !experiment.emptyScales)) return;
  const {file, scales, name} = meshInput(compensated);
  const worker = new Worker('export-worker.js');
  exportJob = worker;
  uiText(el('export-status'), '正在準備完整網格…');
  function finish(message) {
    worker.terminate();
    exportJob = null;
    uiText(el('export-status'), message);
    updateExperiment();
  }
  worker.onerror = () => finish('匯出中止，請嘗試簡化 STL 網格後再試。');
  worker.onmessage = ({data}) => {
    if (data.error) return finish('匯出失敗：' + data.error);
    const url = URL.createObjectURL(data.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    finish('已準備下載 ' + name);
  };
  worker.postMessage({file, scales});
  updateExperiment();
}
el('link-preview').addEventListener('change', updateExperiment);
el('target-length').addEventListener('input', updateExperiment);
el('target-mass').addEventListener('input', updateExperiment);
el('export-target').addEventListener('click', () => exportMesh(false));
el('export-empty').addEventListener('click', () => exportMesh(true));
el('reset').click();
