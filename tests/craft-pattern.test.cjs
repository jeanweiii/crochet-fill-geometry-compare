const assert=require('node:assert/strict');
const {craftPattern:plan,craftPatternText:txt}=require('../dist/craft-pattern.js');
const prefix='ch\nch,sc4inc\nsc2inc,sc,sc2inc,sc2inc,sc2inc\n';
const source=prefix+'sc,(sc).Z[0],sc3tog,((sc).Z[1]).FL[0,0]\n(sc)@FL[0,0],2sc\n#Sewing together\n#Zips/Caps\n(ss1start)@Z[0],(ss0)@Z[1]';
const p=plan(source);assert.equal(p.magicCount,5);assert.equal(p.rows[0].instruction,'MR 5sc');assert.equal(p.rows[0].count,5);
assert.equal(p.rows[1].count,9);assert.equal(p.markers.length,2);assert.deepEqual(p.markers[1].codes,['Z[1]','FL[0,0]']);
assert(p.rows[2].instruction.includes('sc3tog'));assert.equal((p.rows[2].instruction.match(/放記號2/g)||[]).length,1);
assert(p.rows[3].instruction.includes('回接記號2'));assert.deepEqual(p.sewing,[['記號1','記號2']]);
assert(!/Z\[|FL\[/.test(txt(source)));assert.equal(plan(source,{magicRing:false}).magicCount,null);
assert.equal(plan(prefix.replace('ch,sc4inc','ch,sc5inc')).magicCount,null); // Next segment consumes 5, not 6.
assert.equal(plan(prefix.replace('ch\n','(ch).Z[0]\n')).magicCount,null); // No guess when center carries a reference.
assert.equal(plan('5ch\n6sc').magicCount,null); // Slit/chain starts are never turned into MR.
console.log('PASS: MR working-top count, unchanged next segment, safe fallback, co-located label aliases, human markers, multi-decreases and sewing pairs.');
