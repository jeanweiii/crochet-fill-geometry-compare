import assert from 'node:assert/strict';
import {buildRemeshConfig as config} from '../dist/remesh-config.mjs';
const defaults={seed_mode:'point',priority_normal:[[0,.5]],slip_allowed:true};
let c=config(defaults,{stitch_policy:'single',seed_mode:'magic_ring'},.05);
assert.equal(c.seed_mode,'point');assert.equal(c.slip_allowed,false);assert.equal(c.l,.05);
for(const key of ['priority_normal','priority_closing','priority_forced_closure','priority_rewrite'])for(const item of c[key])if(Array.isArray(item))assert.equal(item[1],1);
c=config(defaults,{stitch_policy:'prefer_sc'},.05);assert.equal(c.slip_allowed,false);assert(c.priority_closing.some(x=>Array.isArray(x)&&x[1]===1.5));assert(c.priority_normal.every(x=>!Array.isArray(x)||x[1]===1));
c=config(defaults,{stitch_policy:'original',seed_mode:'slit_chain'},.05);assert.deepEqual(c.priority_normal,defaults.priority_normal);assert.equal(c.seed_mode,'slit_chain');
console.log('PASS: SC engine priorities, closure fallback, original mode and magic-ring point seed.');
