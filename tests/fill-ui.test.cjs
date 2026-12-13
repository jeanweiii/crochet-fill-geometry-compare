const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../dist'),elements=new Map(),jobs=[];
const canvas=new Proxy({}, {get:()=>()=>{}});
class Element {
  constructor(id){this.id=id;this.value='';this.checked=false;this.validity={valid:true,badInput:false};this.listeners={};}
  get valueAsNumber(){return this.value===''?NaN:Number(this.value)}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
  dispatchEvent(event){for(const fn of this.listeners[event.type]??[])fn(event)}
  setAttribute(name,value){this[name]=value}
  click(){this.dispatchEvent({type:'click'})}
  getContext(){return canvas}
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<[^>]*\bid="([^"]+)"[^>]*>/g)){
 const el=new Element(m[1]),attr=m[0];el.checked=/\schecked[\s>]/.test(attr);el.value=/\svalue="([^"]*)"/.exec(attr)?.[1]??'';elements.set(el.id,el);
}
const el=id=>{assert(elements.has(id),'missing DOM element: '+id);return elements.get(id)};
el('shape').value='sphere';el('unit').value='0.1';el('response-model').value='sphere-reference';
class LocalWorker {
 constructor(file){this.file=file;this.stopped=false}
 terminate(){this.stopped=true}
 postMessage(data){
  const context={self:{},postMessage:value=>{if(!this.stopped)this.onmessage?.({data:value})},TextDecoderStream,Blob};
  vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,this.file),'utf8'),context);
  jobs.push(context.self.onmessage({data}));
 }
}
const box={document:{getElementById:el,dispatchEvent(){}},Event,performance:{now:()=>0},console,Blob,File,
 Worker:LocalWorker,navigator:{deviceMemory:8},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
 fetch:async url=>new Response(fs.readFileSync(path.join(root,url)))};
vm.createContext(box);vm.runInContext(fs.readFileSync(path.join(root,'compensation.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'fill-lab.js'),'utf8'),box);
const run=code=>vm.runInContext(code,box);
assert.equal(run('mesh.size[2]'),8);el('mass').value='8';el('mass').dispatchEvent(new Event('input'));
assert.equal(run('experiment.mass'),8);assert(run('experiment.stiffness')>8);
assert.equal(el('empty-filled').textContent,'8 × 8 × 8 cm');
(async()=>{
 await el('load-bear').listeners.click[0]();await Promise.all(jobs);
 assert.equal(run('source.file.name'),'Teddy_Bear_63mm.stl');assert(Math.abs(run('mesh.size[2]')-6.3)<1e-12);
 assert.equal(run('experiment.mass'),1);assert.equal(run('meshInput(false).scales[2]'),1);
 const scale=run('meshInput(true).scales[2]');assert(scale>.98 && scale<.99);
 assert.equal(el('empty-filled').textContent,'4.33 × 2.75 × 6.3 cm');
 assert.equal(el('export-empty').disabled,false);
 const settingsBefore=run('JSON.stringify([experiment,meshInput(false).scales,meshInput(true).scales,meshRevision,mesh.size])');
 el('flip-display').click();
 assert.equal(run('displayFlipped'),true);assert.equal(el('flip-comparison')['aria-pressed'],'true');
 assert.equal(run('JSON.stringify(orientForDisplay([1,2,3]))'),'[1,-2,-3]');
 assert.equal(run('JSON.stringify([experiment,meshInput(false).scales,meshInput(true).scales,meshRevision,mesh.size])'),settingsBefore);
 el('flip-comparison').click();assert.equal(run('displayFlipped'),false);
 assert.equal(run('JSON.stringify(orientForDisplay([1,2,3]))'),'[1,2,3]');

 el('response-model').value='legacy';el('response-model').dispatchEvent(new Event('change'));
 assert(run('meshInput(true).scales[2]')<.76);assert.equal(Number(el('mass').max),1);
 el('response-model').value='sphere-reference';el('response-model').dispatchEvent(new Event('change'));
 assert.equal(run('meshInput(true).scales[2]'),scale);assert.equal(Number(el('mass').max),3);
 el('link-preview').checked=false;el('target-mass').value='1.5';run('updateExperiment()');assert.equal(run('experiment.valid'),false);
 run("importStl(new File([source.file],'Easy_Bear_Head_40mm.stl'))");await Promise.all(jobs);
 assert.equal(run('displayFlipped'),true);
 assert.equal(el('stitch-policy').value,'single');assert.equal(el('seed-mode').value,'magic_ring');
 console.log('PASS: fill settings, units, two-way display flip, synchronized buttons, unchanged mesh/export settings and automatic upright bear-head display.');
})().catch(error=>{console.error(error);process.exitCode=1});
