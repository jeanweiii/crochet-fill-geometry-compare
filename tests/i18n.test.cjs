const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.resolve(__dirname,'../dist');
function session(lang){
 const saved=new Map([['crochet-fill-language',lang]]),doc={addEventListener(){}};
 const box={localStorage:{getItem:key=>saved.get(key)},document:doc};
 vm.createContext(box);
 for(const name of ['i18n.js','pattern-rows.js','craft-pattern.js']) vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),box);
 return box;
}
const en=session('en'),zh=session('zh-Hant');
const chinese=/[\u3400-\u9fff]/;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const literals=[...html.matchAll(/>([^<>]+)</g)].map(x=>x[1]).concat([...html.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g)].map(x=>x[1]));
for(const text of literals.filter(s=>chinese.test(s) && s.trim()!=='繁中')) {
 assert(!chinese.test(en.FillI18n.translate(text)), 'Untranslated static text: '+text);
 assert.equal(zh.FillI18n.translate(text),text,'Chinese text must remain unchanged');
}
for(const group of ['A','B']) {
 const raw=fs.readFileSync(path.join(__dirname,'fixtures/easy-head-'+group+'-engine.txt'),'utf8');
 const canonical=JSON.stringify(zh.craftPattern(raw));
 assert.equal(JSON.stringify(en.craftPattern(raw)),canonical,'Locale must not change parsing or topology');
 const output=en.craftPatternText(raw);
 assert(!chinese.test(output),'Untranslated readable '+group+' export: '+output.split('\n').filter(x=>chinese.test(x)).join('\n'));
 assert(output.includes('Segment 2: 3sc (in the same existing stitch), 4inc | Stitches created: 11'));
 if(group==='A') {
  assert(output.includes('sc5tog[insertion 2 into marker 5]'));
  assert(output.includes('Insertion 2: Insert into the stitch at marker 5'));
  assert(output.includes('Segment 10:'));
  assert(output.includes('After completing the last new stitch of this operation, place marker'));
 }
}
const edgeCases=[
 'ch\nch,sc4inc\nsc2inc,sc,sc2inc,sc2inc,sc2inc\n(sc).Z[0],scdec@Z[0],sc3tog\nstart_at@Z[0],2sk,3scinc',
 'sc,ssdec\nsc,hdcdec\nsc3tog@FL[0,0]\nsc,2scdec@Z[0]\nunknown',
 '5ch\n6sc\n#Sewing together\n(ss1start)@Z[0],(ss0)@Z[1]'
];
for(const raw of edgeCases){
 const output=en.craftPatternText(raw);
 assert(!chinese.test(output),'Untranslated special-attachment message: '+output.split('\n').filter(x=>chinese.test(x)).join('\n'));
}
assert.equal(en.FillI18n.translate('目前模型｜小熊.stl（120 面）'),'Current model | 小熊.stl (120 faces)');
assert.equal(en.FillI18n.translate('空殼尺寸相對於目標縮小 1.2% × 3.4% × 5.6%（X × Y × Z）。'),'Empty-shell reduction relative to target: 1.2% × 3.4% × 5.6% (X × Y × Z).');
assert(!chinese.test(en.FillI18n.translate('目前模型｜直徑 8 cm 球體。匯入失敗：STL 網格有開口，無法可靠計算體積。')));
console.log('PASS: complete static translation, original Chinese, real A/B attachment indices and counts, English readable exports, special-join messages and unchanged user filenames.');
