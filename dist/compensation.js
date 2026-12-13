// Dimensionless effective shell stiffness. This is not a measured elastic modulus.
// Legacy model: exp(L) + L = mass / (density * emptyVolume).
// Updated model: exp(L) + stiffness * L = mass / (density * emptyVolume).
function forwardFillScales(ratio, axisWeights, stiffness = 1) {
  if (!(stiffness > 0) || !Number.isFinite(stiffness)) throw new RangeError('Invalid stiffness');
  if (!(ratio > 1)) return axisWeights.map(() => 1);
  let low = 0, high = Math.log(ratio);
  for (let i = 0; i < 64; i++) {
    const load = (low + high) / 2;
    if (Math.exp(load) + stiffness * load < ratio) low = load;
    else high = load;
  }
  return axisWeights.map(weight => Math.exp((low + high) / 2 * weight));
}

function maxCompensationMass(volume, density, stiffness = 1) {
  return density * volume * (1 + stiffness / Math.E);
}

// Invert the same forward model on the branch connected to zero load.
function inverseFill(targetSize, targetVolume, mass, density, stiffness = 1) {
  if (!(stiffness > 0) || !Number.isFinite(stiffness)) throw new RangeError('Invalid stiffness');
  const excess = (mass / (density * targetVolume) - 1) / stiffness;
  if (excess <= 0) return [1, 1, 1];
  if (excess > 1 / Math.E + 1e-12) return null;
  let low = 0, high = 1;
  for (let i = 0; i < 64; i++) {
    const load = (low + high) / 2;
    if (load * Math.exp(-load) < excess) low = load;
    else high = load;
  }
  const load = (low + high) / 2;
  let empty = targetSize.slice();
  for (let i = 0; i < 100; i++) {
    const sum = empty.reduce((a, b) => a + b, 0);
    const next = targetSize.map((length, axis) => length * Math.exp(-load * empty[axis] / sum));
    const converged = next.every((length, axis) => Math.abs(length - empty[axis]) <= length * 1e-12);
    empty = next;
    if (converged) break;
  }
  return empty.map((length, axis) => length / targetSize[axis]);
}

function estimateSphereStiffness() {
  // Reference is the original full-compensation 8 cm / 8 g sphere B.
  // Its physical empty dimensions were NOT measured. Reconstruct the input
  // geometry with the original solver. This is an effective end-to-end estimate
  // and may include remeshing, gauge and measurement errors, not just filling.
  const density = 0.025, targetVolume = 256 * Math.PI / 3;
  const inputScale = inverseFill([8, 8, 8], targetVolume, 8, density, 1)[0];
  const inputDiameter = 8 * inputScale;
  const observedDiameter = 7.5;
  const stretch = observedDiameter / inputDiameter;
  const load = 3 * Math.log(stretch);
  const ratio = 8 / (density * targetVolume * inputScale ** 3);
  return (ratio - stretch ** 3) / load;
}
const sphereReferenceStiffness = estimateSphereStiffness();

if (typeof module !== 'undefined') module.exports = {
  forwardFillScales, inverseFill, maxCompensationMass,
  estimateSphereStiffness, sphereReferenceStiffness
};
