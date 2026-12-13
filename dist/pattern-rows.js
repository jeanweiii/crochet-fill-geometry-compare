// Preserve attachment syntax and combine headless decreases with their preceding top.
// Upstream defines *dec without a new top node. See CROCHET_DEFS and handle_Ntog.
const crochetNames = {sc: '短針', ss: '引拔針', hdc: '中長針', dc: '長針', tr: '長長針', dtr: '三捲長針'};

function splitPatternTokens(line) {
  const tokens = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < line.length; i++) {
    if ('[({'.includes(line[i])) depth++;
    if ('])}'.includes(line[i])) depth--;
    if (line[i] === ',' && depth === 0) {
      tokens.push(line.slice(start, i).trim());
      start = i + 1;
    }
  }
  tokens.push(line.slice(start).trim());
  return tokens;
}

// These labels are upstream vertex references, not front-loop/back-loop instructions.
function parseStitchReference(raw) {
  let core = raw.trim();
  const references = [];
  for (;;) {
    const suffix = /([.@])([A-Za-z]+\[[0-9,]+\])$/.exec(core);
    if (suffix) {
      references.unshift({kind: suffix[1] === '.' ? 'label' : 'attach', name: suffix[2]});
      core = core.slice(0, suffix.index);
      continue;
    }
    if (core[0] === '(' && core.at(-1) === ')') {
      let depth = 0, encloses = true;
      for (let i = 0; i < core.length - 1; i++) {
        if (core[i] === '(') depth++;
        if (core[i] === ')') depth--;
        if (depth === 0) { encloses = false; break; }
      }
      if (encloses) { core = core.slice(1, -1); continue; }
    }
    break;
  }
  return {core, references};
}
function sewingPairs(text) {
  const pairs = [];
  let sewing = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^#(Sewing|Zips)/i.test(line.trim())) sewing = true;
    if (!sewing) continue;
    const endpoints = [...line.matchAll(/@Z\[(\d+)\]/g)].map(match => 'Z[' + match[1] + ']');
    if (endpoints.length === 2) pairs.push(endpoints);
  }
  return pairs;
}

function explainPatternOperation(op) {
  const labels = (op.references || []).filter(ref => ref.kind === 'label').map(ref => ref.name);
  const labelText = labels.length ? '完成這項最後一個新針目後放記號 ' + labels.join('、') + '。' : '';
  if (op.kind === 'anchor') return '在 ' + (op.references || []).filter(ref => ref.kind === 'attach').map(ref => ref.name).join('、') + ' 接上新工作線，接著按下一項開始鉤。';
  if (op.kind === 'skip') return '移過 ' + op.amount + ' 個舊針目，不生成新針目。';
  if (op.kind === 'unknown') return '此項尚未確認手作方式，請核對原始指令：' + op.text;
  if (op.kind === 'increase') return (op.repeats === 1
    ? '在下一個舊針目內鉤 ' + op.amount + ' 個 ' + op.base + '，再移到下一個舊針目。'
    : '接下來 ' + op.repeats + ' 個舊針目，每個各鉤 ' + op.amount + ' 個 ' + op.base + '，共生成 ' + op.repeats * op.amount + ' 針。') + labelText;
  if (op.uncertainAttachment) return '此複合指令的定位作用範圍尚未確認，暫不提供逐針操作；請核對原始指令。';
  const legs = op.legs;
  const legRefs = op.legReferences || legs.map(() => []);
  if (legs.length === 1) {
    const targets = legRefs[0].map(ref => ref.name);
    return (targets.length ? '在 ' + targets.join('、') + ' 所在的舊針目鉤 ' + op.repeats + ' 個 ' + legs[0] + '。' :
      op.sameBase ? '在前一針使用的同一個舊針目，再鉤 ' + op.repeats + ' 個 ' + legs[0] + '。' :
      '接下來 ' + op.repeats + ' 個舊針目，各鉤 1 個 ' + legs[0] + '。') + labelText;
  }
  if (!legs.every(base => base === 'sc')) return '此項含不同針法的併針，手作步驟尚未驗證；請先停止，核對原始指令。';
  let result = op.repeats > 1 ? '連做 ' + op.repeats + ' 次以下併針，每次生成 1 個新針目。' : '';
  result += '把 ' + legs.length + ' 個指定插入處併成 1 個短針；先保留各次拉出的線圈。';
  legs.forEach((_,i) => {
    const targets = legRefs[i].map(ref => ref.name);
    const where = targets.length ? '改插 ' + targets.join('、') + ' 所在的針目' :
      i === 0 ? op.sameBase ? '前一針使用的同一個舊針目' : '接下來的舊針目' : '上一個插入處之後的下一個舊針目';
    result += '第' + (i+1) + '個插入處：' + where + '，掛線拉出一圈。';
  });
  return result + '鉤針有 ' + (legs.length+1) + ' 圈時，掛線拉過全部線圈，完成 1 針。' + labelText;
}

function patternRows(text) {
  const rows = [];
  let sewing = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const raw = rawLine.trim();
    if (/^#(Sewing|Zips)/i.test(raw)) sewing = true;
    if (!raw || sewing || /^(DEF:|COLOR:|#)/.test(raw)) continue;
    const operations = [];
    let known = true;
    const notes = [];
    for (const rawToken of splitPatternTokens(raw)) {
      const {core: token, references} = parseStitchReference(rawToken);
      const refNotes = references.map(ref => ref.kind === 'label'
        ? '在此指令的針目放記號 ' + ref.name + '。'
        : '指定插針位置為 ' + ref.name + '；併針時請依逐項插針順序。');
      notes.push(...refNotes);
      if (token === 'start_at') {
        operations.push({kind: 'anchor', references});
        continue;
      }
      const extra = /^(\d*)(sc|ss|hdc|dc|tr|dtr)inc$/.exec(token);
      if (extra) {
        operations.push({kind:'stitch', legs:[extra[2]], repeats:Number(extra[1] || 1), sameBase:true, references, legReferences:[references.filter(ref => ref.kind === 'attach')]});
        continue;
      }
      const skip = /^(\d*)sk$/.exec(token);
      if (skip) {
        operations.push({kind: 'skip', amount: Number(skip[1] || 1)});
        continue;
      }
      const headless = /^(\d*)(sc|ss|hdc|dc|tr|dtr)dec$/.exec(token);
      if (headless) {
        const previous = operations[operations.length - 1];
        if (!previous || previous.kind !== 'stitch') {
          known = false;
          operations.push({kind: 'unknown', text: token + '（需核對前一針的接合）'});
          continue;
        }
        // A counted run is split so only its final stitch shares the extra legs.
        const stitch = {kind: 'stitch', legs: [...previous.legs], repeats: 1, sameBase:previous.sameBase, uncertainAttachment:previous.uncertainAttachment, references:[...(previous.references || []), ...references], legReferences:(previous.legReferences || previous.legs.map(() => [])).map(refs => refs.slice())};
        if (previous.repeats > 1) {
          previous.repeats--;
          previous.references = []; // A postfix label belongs to the final top only.
        } else operations.pop();
        const amount = Number(headless[1] || 1);
        stitch.legs.push(...Array(amount).fill(headless[2]));
        const attachments = references.filter(ref => ref.kind === 'attach');
        for (let i = 0; i < amount; i++) stitch.legReferences.push(i === 0 ? attachments : []);
        if (amount > 1 && attachments.length) { stitch.uncertainAttachment = true; known = false; notes.push('重複併針附帶定位，尚未確認各插入處；請核對原始指令。'); }
        operations.push(stitch);
        continue;
      }
      const match = /^(\d*)(sc|ss|hdc|dc|tr|dtr|ch)(?:(\d+)(inc|tog))?$/.exec(token);
      if (!match) {
        known = false;
        operations.push({kind: 'unknown', text: token});
        continue;
      }
      const repeats = Number(match[1] || 1);
      const base = match[2];
      const amount = Number(match[3] || 1);
      if (match[4] === 'inc') operations.push({kind: 'increase', base, amount, repeats, references});
      else {
        const legs = Array(match[4] === 'tog' ? amount : 1).fill(base);
        const attachments = references.filter(ref => ref.kind === 'attach');
        operations.push({kind: 'stitch', legs, repeats, references,
          legReferences:legs.map((_,i) => i === 0 ? attachments : []),
          uncertainAttachment:attachments.length > 0 && (legs.length > 1 || repeats > 1)});
        if (attachments.length && (legs.length > 1 || repeats > 1)) {
          known = false; notes.push('整組複合指令附帶定位，需核對定位作用於哪個插入處。');
        }
      }
    }
    let count = 0;
    const converted = operations.map(operation => {
      if (operation.kind === 'anchor') return '接新線' + operation.references.filter(ref => ref.kind === 'attach').map(ref => '於 ' + ref.name).join('');
      if (operation.kind === 'skip') return '跳過 ' + operation.amount + ' 個舊針目';
      if (operation.kind === 'unknown') return operation.text;
      const repeats = operation.repeats;
      count += repeats * (operation.kind === 'increase' ? operation.amount : 1);
      const prefix = repeats > 1 ? repeats : '';
      if (operation.kind === 'increase') {
        if (operation.base === 'sc' && operation.amount === 2) return prefix + 'inc';
        const action = operation.amount + operation.base + '（同一舊針目）';
        return repeats > 1 ? repeats + '次〔' + action + '〕' : action;
      }
      const legs = operation.legs;
      const base = legs[0];
      if (legs.length === 1) return prefix + (operation.sameBase ? '同前一舊針目再鉤 ' : '') + (base === 'ss' ? 'sl st' : base);
      if (legs.every(leg => leg === base)) {
        if (base === 'sc' && legs.length > 2) notes.push('短針 ' + legs.length + ' 針併一：依序在接下來 ' + legs.length + ' 個舊針目各插針、掛線拉出一個線圈，途中保留所有線圈。鉤針共有 ' + (legs.length + 1) + ' 圈時，掛線一次拉過所有線圈，形成 1 個新針目。');
        return prefix + (base === 'sc' && legs.length === 2 ? 'dec' : base + ' ' + legs.length + ' 針併一');
      }
      const description = legs.map(leg => crochetNames[leg]).join('＋');
      notes.push('混合併針依序使用 ' + legs.length + ' 個舊針目，各部分共用同一個完成後針目。針法順序為 ' + description + '。');
      if (legs.length === 2 && legs[0] === 'sc' && legs[1] === 'ss') {
        notes.push('短針＋引拔針二併一：①插入下一個舊針目，掛線拉出線圈，鉤針留 2 圈。②直接插入再下一個舊針目，掛線，將線一次拉過該舊針目與鉤針上的 2 圈，完成 1 個新針目。若已將前一段最後的短針鉤完，先退回該短針的最後一次掛線，再做此併針。此為依接針圖轉譯的操作，尚未實鉤驗證。');
      } else {
        notes.push('此混合組合仍需核對手作步驟，請先停在該組合前，保留原始指令與線圈。');
        known = false;
      }
      return prefix + '混合' + legs.length + '針併一（' + description + '）';
    });
    for (let i = 0; i < operations.length; i++) {
      const operation = operations[i];
      const allRefs = operation.references || [];
      const refs = operation.kind === 'stitch' && operation.legs.length > 1
        ? allRefs.filter(ref => ref.kind === 'label') : allRefs;
      if (operation.uncertainAttachment) converted[i] += '〔定位作用範圍需核對〕';
      else if (operation.kind === 'stitch' && operation.legs.length > 1) {
        const positions = (operation.legReferences || []).flatMap((leg,index) =>
          leg.map(ref => '第' + (index + 1) + '個插入處用 ' + ref.name));
        if (positions.length) converted[i] += '〔' + positions.join('；') + '〕';
      }
      if (refs.length && operations[i].kind !== 'anchor') converted[i] += '〔' + refs.map(ref =>
        (ref.kind === 'label' ? '標記 ' : '接入 ') + ref.name).join('；') + '〕';
    }
    const grouped = [];
    for (const token of converted) {
      const last = grouped[grouped.length - 1];
      if (last && last.token === token && /^(sc|inc|dec|ch|sl st|hdc|dc|tr|dtr)$/.test(token)) last.count++;
      else grouped.push({token, count: 1});
    }
    rows.push({row: rows.length + 1, raw, instruction: grouped.map(item =>
      (item.count > 1 ? item.count : '') + item.token).join(', '),
      count: known ? count : null, notes: [...new Set(notes)], operations, steps:operations.map(explainPatternOperation)});
  }
  const locations = new Map();
  rows.forEach(row => splitPatternTokens(row.raw).forEach((token, index) => {
    for (const ref of parseStitchReference(token).references) {
      if (ref.kind === 'label') locations.set(ref.name, {row:row.row, token:index + 1});
    }
  }));
  for (const row of rows) {
    for (const token of splitPatternTokens(row.raw)) {
      for (const ref of parseStitchReference(token).references.filter(ref => ref.kind === 'attach')) {
        const location = locations.get(ref.name);
        row.notes.push(location
          ? ref.name + ' 標記位於 R' + location.row + ' 的原始第 ' + location.token + ' 段指令。'
          : ref.name + ' 找不到對應標記，需核對原始指令。');
      }
    }
  }
  return rows;
}

function renderPatternRows(text) {
  const wrapper = document.createElement('div');
  wrapper.className = 'pattern-rows';
  const note = document.createElement('p');
  note.className = 'note';
  note.textContent = 'ROW 依原始指令換行編號，可能是圈內路徑段；不可直接當成完整回合。sc＝短針，inc＝二針加針，dec＝二針併一，ch＝鎖針，sl st＝引拔針，sk＝跳過舊針目。〔標記〕處請掛記號扣，〔接入〕代表改到該記號接針。FL 是定位標記，不是前半針。可展開各行說明。';
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  for (const title of ['ROW／行', '鉤織指令', '本行生成針目數']) {
    const cell = document.createElement('th');
    cell.textContent = title;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of patternRows(text)) {
    const tr = body.insertRow();
    tr.insertCell().textContent = 'R' + row.row;
    const instruction = tr.insertCell();
    instruction.textContent = row.instruction;
    if (row.notes.length) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = '查看本行接針與操作說明';
      details.append(summary);
      for (const text of row.notes) {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        details.append(paragraph);
      }
      instruction.append(details);
    }
    tr.insertCell().textContent = row.count ?? '待核對接針';
  }
  const sewing = sewingPairs(text);
  if (sewing.length) {
    const section = document.createElement('section');
    const heading = document.createElement('h4');
    heading.textContent = '織完後的接合位置';
    const list = document.createElement('ul');
    for (const [a, b] of sewing) {
      const item = document.createElement('li');
      item.textContent = a + ' ↔ ' + b + '：接合這兩個記號所代表的端點；依原始 Zips/Caps 接合順序處理。';
      list.append(item);
    }
    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = '這是引擎輸出的端點接合對照，並非已驗證的逐針縫合教學。請保留記號與原始指令，封口前確認填入指定棉花重量。';
    section.append(heading, list, note);
    wrapper.sewingSection = section;
  }
  const caution = document.createElement('p');
  caution.className = 'note';
  caution.textContent = '針目數包含本行鎖針。特殊定位與複合指令仍需核對。混合併針依原始針目圖轉譯，尚未實鉤驗證；完整圈界線與所有收尾尚待確認。';
  const guide = document.createElement('details');
  const title = document.createElement('summary');
  title.textContent = '查看基本針法與填充收尾說明';
  guide.append(title);
  const descriptions = [
    'sc 短針：插入下一個舊針目，掛線拉出一圈，掛線拉過鉤針上的兩圈。',
    'inc 二針加針：在同一個舊針目連續完成兩個短針，再前進至下一個舊針目。4inc 是在四個舊針目各鉤兩個短針，共八針。',
    'dec 二針併一：在接下來兩個舊針目各掛線拉出一圈，掛線拉過鉤針上的三圈，共完成一針。',
    'hdc 中長針：先掛線，再插入下一個舊針目，掛線拉出一圈，掛線一次拉過鉤針上的三圈。',
    'sk 是移動接針位置，跳過指定的舊針目，該操作不生成新針目。保留原始 ROW 邊界與指令順序。',
    '在開口縮小至無法放入棉花前，先依本組設定秤重並填充。完成最後指令及原始縫合步驟後，若仍有小開口，留線尾，用毛線針依序穿過開口邊緣針目的前半針，拉緊收口並藏線。'
  ];
  const rows = patternRows(text);
  if (rows[0]?.raw === 'ch' && rows[1]?.raw === 'ch,sc4inc') descriptions.unshift('本組起針：先鉤兩個鎖針，再在第一個鎖針內鉤四個短針。表格將這段分成 R1、R2，鎖針也計入本行生成針目數。');
  for (const text of descriptions) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    guide.append(paragraph);
  }
  wrapper.append(note, table);
  if (wrapper.sewingSection) wrapper.append(wrapper.sewingSection);
  wrapper.append(guide, caution);
  return wrapper;
}
if (typeof module !== 'undefined') module.exports = {patternRows, splitPatternTokens, parseStitchReference, sewingPairs};
