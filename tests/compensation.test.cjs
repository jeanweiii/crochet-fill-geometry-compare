const assert = require('node:assert/strict');
const {forwardFillScales: forward, inverseFill: inverse, maxCompensationMass: maxMass,
  sphereReferenceStiffness: k} = require('../dist/compensation.js');
const close = (a,b,tol=1e-9) => assert(Math.abs(a-b) < tol, `${a} != ${b}`);
const sphereV = 256*Math.PI/3;
const legacy = inverse([8,8,8],sphereV,8,.025,1);
close(8*legacy[0],7.3647081133355305);
close(k,8.676797407560482);
const inputD = 8*legacy[0], inputV = sphereV*legacy[0]**3;
close(inputD*forward(8/(.025*inputV),[1/3,1/3,1/3],k)[0],7.5);
const aPrediction = 8*forward(8/(.025*sphereV),[1/3,1/3,1/3],k)[0];
assert(aPrediction>8 && aPrediction<8.06); // Rounded A measurement is not exact fit evidence.
const cases = [
  {size:[8,8,8],volume:sphereV},
  {size:[4.331987380981445,2.7548036575317383,6.3],volume:29.917162343240975},
  {size:[8,5,4],volume:160},
];
for (const stiffness of [1,k]) for (const {size,volume} of cases) {
  const max = maxMass(volume,.025,stiffness);
  for (const mass of [0,.025*volume*.8,.025*volume,max*.8,max]) {
    const inv=inverse(size,volume,mass,.025,stiffness);
    assert(inv && inv.every(x=>x>0 && x<=1));
    const empty=size.map((x,i)=>x*inv[i]), emptyV=volume*inv.reduce((a,b)=>a*b,1);
    const total=empty.reduce((a,b)=>a+b,0),weights=empty.map(x=>x/total);
    const s=forward(mass/(.025*emptyV),weights,stiffness);
    empty.forEach((x,i)=>close(x*s[i],size[i],1e-8));
  }
  assert.equal(inverse(size,volume,max*1.01,.025,stiffness),null);
}
const bear = inverse(cases[1].size,cases[1].volume,1,.025,k);
close(bear[2]*63,61.816980131665765);
assert.throws(()=>inverse([1,1,1],1,1,.025,0),RangeError);
console.log('PASS: reference estimate, sphere residual, bear 1 g, forward/inverse consistency, zero load and inverse limits.');
