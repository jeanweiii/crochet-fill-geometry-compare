self.onmessage = async ({data: {file, scales}}) => {
  try {
    const header = await file.slice(0, 84).arrayBuffer();
    const view = new DataView(header);
    const count = header.byteLength === 84 ? view.getUint32(80, true) : 0;
    const chunks = [];
    function transformNormal(normal) {
      const transformed = normal.map((value, axis) => value / scales[axis]);
      const length = Math.hypot(...transformed) || 1;
      return transformed.map(value => value / length);
    }
    if (count > 0 && 84 + 50 * count === file.size) {
      chunks.push(header);
      for (let first = 0; first < count; first += 8192) {
        const last = Math.min(count, first + 8192);
        const block = await file.slice(84 + first * 50, 84 + last * 50).arrayBuffer();
        const data = new DataView(block);
        for (let offset = 0; offset < block.byteLength; offset += 50) {
          const normal = [0, 4, 8].map(axis => data.getFloat32(offset + axis, true));
          transformNormal(normal).forEach((value, axis) => data.setFloat32(offset + 4 * axis, value, true));
          for (let vertex = 12; vertex < 48; vertex += 12) {
            scales.forEach((scale, axis) => {
              const address = offset + vertex + 4 * axis;
              const value = data.getFloat32(address, true) * scale;
              if (!Number.isFinite(Math.fround(value))) throw Error('匯出座標超出 STL 可表示的範圍。');
              data.setFloat32(address, value, true);
            });
          }
        }
        chunks.push(block);
      }
    } else {
      const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
      let trailing = '';
      for (;;) {
        const {value, done} = await reader.read();
        const lines = (trailing + (value ?? '')).split(/\r?\n/);
        trailing = done ? '' : lines.pop();
        chunks.push(lines.map(line => line.replace(
          /^(\s*)(vertex|facet\s+normal)\s+(\S+)\s+(\S+)\s+(\S+)\s*$/i,
          (_, indent, type, x, y, z) => {
            const values = [x,y,z].map(Number);
            const result = /^vertex$/i.test(type)
              ? values.map((coordinate, axis) => coordinate * scales[axis])
              : transformNormal(values);
            if (!result.every(Number.isFinite)) throw Error('匯出座標無效。');
            return indent + type + ' ' + result.join(' ');
          }
        )).join('\n') + '\n');
        if (done) break;
      }
    }
    postMessage({blob: new Blob(chunks, {type: 'model/stl'})});
  } catch (error) {
    postMessage({error: error.message});
  }
};
