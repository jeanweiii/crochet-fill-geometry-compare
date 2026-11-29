self.onmessage = async ({data: {file, preview}}) => {
  try {
    const header = new DataView(await file.slice(0, 84).arrayBuffer());
    const count = header.byteLength === 84 ? header.getUint32(80, true) : 0;
    const binary = count > 0 && 84 + 50 * count === file.size;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    const vertices = new Map(), edges = new Map(), faces = [];
    let origin, total = 0, signedVolume = 0, stride = 1;
    const edgeBase = 2 ** 26;
    function accept(face) {
      const ids = face.map(v => {
        v.forEach((x, axis) => {
          if (!Number.isFinite(x)) throw Error('STL 含有無效座標。');
          min[axis] = Math.min(min[axis], x);
          max[axis] = Math.max(max[axis], x);
        });
        const key = v.join(',');
        if (!vertices.has(key)) vertices.set(key, vertices.size);
        return vertices.get(key);
      });
      if (new Set(ids).size !== 3) throw Error('STL 含有重複頂點的三角面。');
      for (let i = 0; i < 3; i++) {
        const a = ids[i], b = ids[(i+1)%3];
        const key = Math.max(a,b) < edgeBase
          ? Math.min(a,b)*edgeBase + Math.max(a,b)
          : Math.min(a,b) + '|' + Math.max(a,b);
        const direction = a < b ? 1 : -1;
        const previous = edges.get(key);
        if (previous === 0 || previous === direction) throw Error('STL 網格有重疊邊或面方向不一致。');
        edges.set(key, previous === undefined ? direction : 0);
      }
      origin ??= face[0];
      const [a,b,c] = face.map(v => v.map((x,i)=>x-origin[i]));
      signedVolume += (a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6;
      if (total % stride === 0) faces.push(face);
      total++;
      if (faces.length > preview) {
        for (let i = 0; i < Math.ceil(faces.length/2); i++) faces[i] = faces[i*2];
        faces.length = Math.ceil(faces.length/2);
        stride *= 2;
      }
      if (total % 10000 === 0) postMessage({progress: total});
    }
    if (binary) {
      stride = Math.max(1, Math.ceil(count / preview));
      const batch = 8192;
      for (let first = 0; first < count; first += batch) {
        const end = Math.min(count, first + batch);
        const view = new DataView(await file.slice(84+first*50, 84+end*50).arrayBuffer());
        for (let i = 0; i < end-first; i++) {
          const start = i*50+12;
          accept([0,12,24].map(offset => [0,4,8].map(axis => view.getFloat32(start+offset+axis,true))));
        }
      }
    } else {
      const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
      let pending = '', face = [];
      for (;;) {
        const {value,done} = await reader.read();
        const lines = (pending + (value ?? '')).split(/\r?\n/);
        pending = done ? '' : lines.pop();
        if (pending.length > 65536) throw Error('無法辨識 STL 格式。');
        for (const line of lines) {
          const match = /^\s*vertex\s+(\S+)\s+(\S+)\s+(\S+)\s*$/i.exec(line);
          if (!match) continue;
          face.push(match.slice(1).map(Number));
          if (face.length === 3) {
            accept(face);
            face = [];
          }
        }
        if (done) break;
      }
      if (face.length) throw Error('STL 三角面資料不完整。');
    }
    if (!total) throw Error('無法辨識 STL 格式。');
    for (const edge of edges.values()) {
      if (edge) throw Error('STL 網格有開口，無法可靠計算體積。');
    }
    const size = max.map((x,i)=>x-min[i]);
    const volume = Math.abs(signedVolume);
    if (!(volume>0 && Number.isFinite(volume)) || !size.every(x=>x>0 && Number.isFinite(x))) {
      throw Error('模型的體積或尺寸無效。');
    }
    const centered = faces.map(face=>face.map(v=>v.map((x,i)=>x-(min[i]+size[i]/2))));
    postMessage({faces:centered,size,volume,count:total});
  } catch (error) {
    postMessage({error:error.message});
  }
};
