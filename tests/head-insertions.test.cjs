const fs=require('node:fs'),assert=require('node:assert/strict');
const {craftPattern}=require('../dist/craft-pattern.js');
const read=g=>craftPattern(fs.readFileSync(__dirname+'/fixtures/easy-head-'+g+'-engine.txt','utf8'));
const a=read('A'),b=read('B');
assert.equal(a.rows[1].instruction,'3sc（同一舊針目）, 4inc');assert.equal(a.rows[1].count,11);
assert.equal(b.rows[1].instruction,'3sc（同一舊針目）, 4inc');assert.equal(b.rows[1].count,11);
const a10=a.rows[9],a11=a.rows[10],b9=b.rows[8],b10=b.rows[9];
assert(a10.instruction.includes('sc5tog〔第2個插入處用 記號5〕'));
assert(a11.instruction.includes('dec〔第1個插入處用 記號2〕'));
assert(b9.instruction.includes('sc4tog〔第3個插入處用 記號7〕'));
assert(b10.instruction.includes('sc5tog〔第1個插入處用 記號3〕'));
assert.deepEqual([a10.count,a11.count,b9.count,b10.count],[8,2,16,1]);
assert(a10.steps.at(-1).includes('第2個插入處：改插 記號5'));
assert(b9.steps.at(-2).includes('第3個插入處：改插 記號7'));
for(const plan of [a,b]) {
 assert(!plan.rows.some(row=>row.count===null));
 assert(!plan.rows.some(row=>/混合|中長針|hdc/.test(row.instruction)));
 assert(!plan.rows.some(row=>/(記號\d+)、\1/.test(row.steps.join(''))));
 assert(!plan.rows.some(row=>row.instruction.includes('〔回接記號'))); // Insertions identify the specific leg instead.
}
assert(!a10.notes.some(note=>note.startsWith('短針 5 針併一')));
assert.equal(a.sewing.length,2);assert.equal(b.sewing.length,3);
console.log('PASS: actual bear-head A/B first increase, four explicit attachment-leg indices, row counts and sewing endpoints.');
