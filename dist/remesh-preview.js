function createRemeshComparison() {
  const root = el('comparison');
  const angles = { '3d': [0.5, 0.35], xz: [0, 0], yz: [Math.PI / 2, 0], xy: [0, -Math.PI / 2] };
  const angle = el('compare-angle');
  const overlay = el('overlay-canvas');
  const views = [
    {group: 'A', canvas: el('canvas-a'), panel: el('view-a'), color: '#16768c', hue: 191},
    {group: 'B', canvas: el('canvas-b'), panel: el('view-b'), color: '#b14b32', hue: 17}
  ];
  const meshes = new Map();
  let [yaw, pitch] = angles['3d'];
  let isOverlay = false;
  let frame;
  let mass;

  function draw() {
    if (!meshes.size) return;
    const width = overlay.width, height = overlay.height;
    const radius = Math.max(...Array.from(meshes.values(), mesh => Math.hypot(...mesh.size) / 2)) || 1;
    const scale = height * 0.75 / (2 * radius);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

    function project(mesh) {
      return mesh.vertices.map(vertex => {
        const [x, y, z] = orientForDisplay(vertex);
        const depth = sy * x + cy * y;
        return [width / 2 + scale * (cy * x - sy * y),
          height / 2 - scale * (cp * z - sp * depth), cp * depth + sp * z];
      });
    }

    function trace(context, points, indices, orient = false) {
      const [p, q, r] = indices.map(index => points[index]);
      const reverse = orient && (q[0] - p[0]) * (r[1] - p[1]) < (q[1] - p[1]) * (r[0] - p[0]);
      const [second, third] = reverse ? [r, q] : [q, r];
      context.moveTo(p[0], p[1]);
      context.lineTo(second[0], second[1]);
      context.lineTo(third[0], third[1]);
      context.closePath();
    }

    function ruler(context) {
      const maxMm = 170 / scale;
      const power = 10 ** Math.floor(Math.log10(maxMm));
      const mm = [5, 2, 1].find(tick => tick * power <= maxMm) * power;
      const length = mm * scale;
      context.beginPath();
      context.moveTo(27, height - 33);
      context.lineTo(27 + length, height - 33);
      for (const x of [27, 27 + length]) {
        context.moveTo(x, height - 38);
        context.lineTo(x, height - 28);
      }
      context.lineWidth = 2;
      context.strokeStyle = '#294349';
      context.stroke();
      context.font = '22px system-ui';
      context.fillStyle = '#294349';
      context.fillText(Number(mm.toPrecision(2)) + ' mm', 27, height - 47);
    }

    if (isOverlay) {
      const context = overlay.getContext('2d');
      context.clearRect(0, 0, width, height);
      context.save();
      context.globalCompositeOperation = 'multiply';
      for (const view of views) {
        const mesh = meshes.get(view.group);
        const points = project(mesh);
        context.beginPath();
        // Match winding so overlapping projected triangles form a union, including concavities.
        for (const indices of mesh.triangles) trace(context, points, indices, true);
        context.fillStyle = view.group === 'A' ? '#58c4d9' : '#f5a07d';
        context.fill();
      }
      context.restore();
      ruler(context);
      return;
    }

    for (const {group, canvas, color, hue} of views) {
      const mesh = meshes.get(group);
      if (!mesh) continue;
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, width, height);
      const points = project(mesh);
      const faces = mesh.triangles.map(indices => ({
        indices, depth: indices.reduce((sum, index) => sum + points[index][2], 0) / 3
      })).sort((a, b) => a.depth - b.depth);
      for (const {indices, depth} of faces) {
        context.beginPath();
        trace(context, points, indices);
        context.fillStyle = `hsl(${hue} 55% ${71 + 15 * depth / radius}%)`;
        context.fill();
        context.strokeStyle = color;
        context.lineWidth = 0.8;
        context.stroke();
      }
      context.beginPath();
      for (const [start, end] of mesh.seams) {
        if (!points[start] || !points[end]) continue;
        context.moveTo(points[start][0], points[start][1]);
        context.lineTo(points[end][0], points[end][1]);
      }
      context.setLineDash([5, 4]);
      context.strokeStyle = '#683d21';
      context.lineWidth = 2;
      context.stroke();
      context.setLineDash([]);
      ruler(context);
    }
  }

  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  function update() {
    const a = meshes.get('A'), b = meshes.get('B');
    const both = !!(a && b);
    root.hidden = !meshes.size;
    if (!both) isOverlay = false;
    el('overlay-mode').disabled = !both;
    el('comparison-views').hidden = isOverlay;
    el('overlay-view').hidden = !isOverlay;
    el('mesh-mode').setAttribute('aria-pressed', String(!isOverlay));
    el('overlay-mode').setAttribute('aria-pressed', String(isOverlay));
    for (const {group, panel} of views) panel.hidden = !meshes.has(group);
    uiText(el('comparison-context'), meshes.size
      ? `預定填充 ${Number(mass.toFixed(2))} g／組 · 針目間距 ${(a ?? b).stitchMm.toFixed(2)} mm · 填充前的生成織面`
      : '');
    uiText(el('compare-help'), isOverlay
      ? '以兩組外接範圍的中心對齊。彩色邊緣代表該視角下只有其中一組覆蓋的區域。'
      : '兩窗共用毫米比例與視角。拖曳任一模型或用方向鍵旋轉。虛線標示接合處。');
    const measures = el('compare-measures');
    measures.replaceChildren();
    const rows = [['織面數', a?.faces, b?.faces, 0, ''],
      ...['X 寬度', 'Y 深度', 'Z 高度'].map((label, axis) => [label, a?.size[axis], b?.size[axis], 2, ' mm'])];
    for (const [label, left, right, decimals, unit] of rows) {
      const row = measures.insertRow();
      const name = document.createElement('th');
      name.scope = 'row';
      uiText(name, label);
      row.append(name);
      const formatValue = value => value.toLocaleString('zh-TW', {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }) + unit;
      uiText(row.insertCell(), left === undefined ? '—' : formatValue(left));
      uiText(row.insertCell(), right === undefined ? '—' : formatValue(right));
      const difference = both ? Number((right - left).toFixed(decimals)) : 0;
      const percentage = both && !unit && left ? '（' + ((right - left) / left * 100).toFixed(1) + '%）' : '';
      uiText(row.insertCell(), both ? (difference > 0 ? '+' : '') + formatValue(difference) + percentage : '—');
    }
    schedule();
  }

  function rotate(horizontal, vertical) {
    yaw += horizontal;
    pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch + vertical));
    angle.value = 'free';
    schedule();
  }

  for (const canvas of [...views.map(view => view.canvas), overlay]) {
    let pointer;
    canvas.addEventListener('pointerdown', event => {
      if (pointer) return;
      pointer = {id: event.pointerId, x: event.clientX, y: event.clientY};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      rotate((event.clientX - pointer.x) * 0.012, (event.clientY - pointer.y) * 0.012);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    });
    canvas.addEventListener('lostpointercapture', event => {
      if (event.pointerId === pointer?.id) pointer = null;
    });
    canvas.addEventListener('keydown', event => {
      const movement = {ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0],
        ArrowUp: [0, -0.12], ArrowDown: [0, 0.12]}[event.key];
      if (!movement) return;
      event.preventDefault();
      rotate(...movement);
    });
  }
  document.addEventListener('view-orientation-change', schedule);
  angle.addEventListener('change', () => {
    if (angles[angle.value]) [yaw, pitch] = angles[angle.value];
    schedule();
  });
  el('mesh-mode').onclick = () => { isOverlay = false; update(); };
  el('overlay-mode').onclick = () => { isOverlay = true; update(); };

  return {
    set(group, result, grams, defer = false) {
      const minimum = [Infinity, Infinity, Infinity], maximum = [-Infinity, -Infinity, -Infinity];
      for (const vertex of result.vertices) {
        vertex.forEach((value, axis) => {
          minimum[axis] = Math.min(minimum[axis], value);
          maximum[axis] = Math.max(maximum[axis], value);
        });
      }
      const center = minimum.map((value, axis) => (value + maximum[axis]) / 2);
      const size = minimum.map((value, axis) => maximum[axis] - value);
      const vertices = result.vertices.map(vertex => vertex.map((value, axis) => value - center[axis]));
      meshes.set(group, {...result, size, vertices});
      mass = grams;
      if (!defer) update();
    },
    flush() { update(); cancelAnimationFrame(frame); draw(); },
    remove(group) { meshes.delete(group); update(); },
    clear() { meshes.clear(); update(); }
  };
}
