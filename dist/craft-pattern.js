// Human presentation; original engine instructions remain intact for export.
function craftPattern(text, {magicRing = true} = {}) {
  const parser = typeof module !== 'undefined' ? require('./pattern-rows.js') :
    {patternRows, splitPatternTokens, parseStitchReference, sewingPairs};
  const {patternRows: parseRows, splitPatternTokens: split, parseStitchReference: ref, sewingPairs: sew} = parser;
  const original = parseRows(text);
  const aliases = new Map(), markers = [];
  // Multiple labels on the same created top refer to ONE physical stitch.
  for (const row of original) for (const token of split(row.raw)) {
    const names = ref(token).references.filter(x => x.kind === 'label').map(x => x.name);
    if (!names.length) continue;
    const marker = {number:markers.length + 1, codes:names, sourceRow:row.row};
    markers.push(marker);
    names.forEach(name => aliases.set(name, marker));
  }
  const markerName = code => aliases.has(code) ? '記號' + aliases.get(code).number : '未找到的記號（' + code + '）';
  const humanize = value => {
    let result = value;
    for (const [code] of aliases) result = result.split(code).join(markerName(code));
    result = result.replace(/(記號\d+)(?:、\1)+/g, '$1');
    result = result.replace(/〔([^〕]+)〕/g, (_, content) => '〔' + [...new Set(content.split('；'))].join('；') + '〕');
    return result.replace(/放記號 記號/g, '放記號').replace(/到記號 記號/g, '到記號').replace(/sc (\d+) 針併一/g, 'sc$1tog').replace(/標記 記號/g, '放記號').replace(/接入 記號/g, '回接記號');
  };
  let magicCount = null;
  // A center chain plus an outer chain and N sc has N+1 working tops.
  // Replace the outer chain with the first sc in MR, NOT with MR Nsc.
  const prefix = /^ch,sc(\d+)inc$/.exec(original[1]?.raw || '');
  if (magicRing && original[0]?.raw === 'ch' && prefix && original[2]) {
    const n = Number(prefix[1]) + 1;
    const next = original[2].operations;
    const consumes = next.reduce((sum, op) => sum + (op.kind === 'increase' ? op.repeats :
      op.kind === 'stitch' ? (op.sameBase ? 0 : op.legs.length * op.repeats) :
      op.kind === 'skip' ? op.amount : NaN), 0);
    if (n >= 3 && n <= 30 && consumes === n &&
        next.every(op => !(op.references || []).some(x => x.kind === 'attach'))) magicCount = n;
  }
  const sourceRows = magicCount ? original.slice(2) : original;
  const offset = magicCount ? 1 : 0;
  const displayRow = sourceRow => magicCount ? sourceRow <= 2 ? 1 : sourceRow - 1 : sourceRow;
  const rows = sourceRows.map((row,index) => ({...row, row:index + 1 + offset,
    sourceRows:[row.row], instruction:humanize(row.instruction),
    steps:row.steps.map(step => humanize(step)),
    notes:[...new Set(row.notes.filter(note => !/^(在此指令的針目放記號|指定插針位置為|短針 \d+ 針併一)/.test(note)).map(note => humanize(note)
      .replace(/R(\d+)/g, (_, n) => '第' + displayRow(Number(n)) + '段')
      .replace(/ 的原始第 \d+ 段指令。/g, '，位置見該段的放記號提示。')))]}));
  if (magicCount) rows.unshift({row:1,sourceRows:[1,2],instruction:'MR ' + magicCount + 'sc',count:magicCount,
    steps:['魔術環內鉤 ' + magicCount + ' 個短針，再拉緊線尾。'],
    notes:['魔術環內鉤 ' + magicCount + ' 個短針，拉緊線尾。將起始鎖針的位置改作第一個短針，後續接針數維持不變。'],operations:[]});
  markers.forEach(marker => {marker.row=displayRow(marker.sourceRow)});
  return {rows, markers, humanize, magicCount, magicRequested:magicRing,
    sewing:sew(text).map(pair => pair.map(markerName))};
}
function craftPatternText(text, options) {
  const plan = craftPattern(text, options);
  const result = ['手作織圖：sc＝短針；inc＝同一針目鉤2sc；dec＝2個舊針目併成1sc；sc3tog＝3個舊針目併成1sc。',
    '以下是依操作順序排列的「段」，不保證每段是一整圈。',
    plan.magicRequested && !plan.magicCount ? '此起始段未通過魔術環轉譯條件，保留原鎖針。' : '', ''];
  for (const row of plan.rows) {
    result.push('第' + row.row + '段：' + row.instruction + '｜生成針目數：' + (row.count ?? '需核對接針'));
    row.steps.forEach((step,index) => result.push('  步驟' + (index+1) + '：' + step));
    for (const note of row.notes) result.push('  ' + note);
  }
  if (plan.sewing.length) result.push('', '收尾接合：', ...plan.sewing.map(([a,b]) => a + ' 與 ' + b + ' 接合。'));
  result.push('', '封口前填入本組指定重量。特殊接合與併針保留原始指令供核對；手作轉譯尚未經實物驗證。');
  const output = result.filter((line,i)=>line || result[i-1] !== '').join('\n');
  return typeof FillI18n !== 'undefined' ? FillI18n.translateLines(output) : output;
}
function renderCraftPattern(text, options) {
  const plan=craftPattern(text,options),wrapper=document.createElement('div');
  wrapper.className='pattern-rows';
  const note=document.createElement('p');note.className='note';
  note.textContent='sc＝短針；inc＝同一針目鉤2sc；dec＝二針併一；sc3tog＝三針併一。記號1、2…用記號扣或不同顏色線頭標示；同一針只需一個記號。放記號時夾在前一項指令最後完成的針目上。以下為操作段，不一定是一整圈。';
  wrapper.append(note);
  if(plan.magicRequested && !plan.magicCount){const p=document.createElement('p');p.className='note';p.textContent='此起始段無法安全轉成魔術環，保留原鎖針起針。';wrapper.append(p)}
  const table=document.createElement('table'),head=table.createTHead().insertRow();
  for(const title of ['操作段','鉤織指令','生成針目數']){const th=document.createElement('th');th.textContent=title;head.append(th)}
  const body=table.createTBody();
  for(const row of plan.rows){const tr=body.insertRow();tr.insertCell().textContent='第'+row.row+'段';
    const cell=tr.insertCell();cell.textContent=row.instruction;
    if(row.steps.length || row.notes.length){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='逐項操作說明';details.append(summary);
      const list=document.createElement('ol');for(const step of row.steps){const li=document.createElement('li');li.textContent=step;list.append(li)}details.append(list);
      if(row.operations.some(op => op.kind === 'anchor' || op.kind === 'stitch' && op.legs.length > 2))details.open=true;
      for(const text of row.notes){const p=document.createElement('p');p.textContent=text;details.append(p)}cell.append(details)}
    tr.insertCell().textContent=row.count??'需核對接針';
  }
  wrapper.append(table);
  if(plan.markers.length){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='記號扣位置與用途';details.append(summary);
    for(const mark of plan.markers){const p=document.createElement('p');p.textContent='記號'+mark.number+'：在第'+mark.row+'段看到「放記號'+mark.number+'」時夾上，保留至該處的回接與收尾全部完成。';details.append(p)}wrapper.append(details)}
  if(plan.sewing.length){const title=document.createElement('h4');title.textContent='收尾接合';wrapper.append(title);for(const [a,b]of plan.sewing){const p=document.createElement('p');p.textContent=a+' 與 '+b+' 接合，先保留記號，依原順序處理。';wrapper.append(p)}}
  const guide=document.createElement('details'),summary=document.createElement('summary');summary.textContent='MR、併針與收尾說明';guide.append(summary);
  for(const text of ['MR（Magic ring，魔術環）：用可拉緊的線圈起針，依本組指定數量鉤短針，再拉線尾收緊。MR 5sc 是5針，不是一律6針。',
    'sc3tog：接下來3個舊針目各插針、掛線拉出一圈，鉤針有4圈時掛線拉過全部，完成1個新針目；不是連鉤3個短針。sc4tog等依相同方式增加插入的舊針目數。',
    '「回接記號」代表插針位置改到先前標記的針目，不能忽略。若併針中含回接，需依原始針序核對。',
    '封口前秤好並填入本組棉花重量。完成所有接合後留線尾、收口、藏線。特殊接合與手作轉譯仍待實鉤驗證。']){const p=document.createElement('p');p.textContent=text;guide.append(p)}
  wrapper.append(guide);
  if (typeof FillI18n !== 'undefined') FillI18n.localize(wrapper);
  return wrapper;
}
if(typeof module!=='undefined')module.exports={craftPattern,craftPatternText};
