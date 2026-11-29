// Invert the original fill model on the branch connected to zero load.
function inverseFill(targetSize, targetVolume, mass, density) {
  const excess = mass / (density * targetVolume) - 1;
  if (excess <= 0) return [1, 1, 1];
  if (excess > 1 / Math.E) return null;

  let low = 0;
  let high = 1;
  for (let i = 0; i < 48; i++) {
    const load = (low + high) / 2;
    if (load * Math.exp(-load) < excess) low = load;
    else high = load;
  }
  const load = (low + high) / 2;
  let empty = targetSize.slice();
  for (let i = 0; i < 80; i++) {
    const sum = empty.reduce((a, b) => a + b, 0);
    const next = targetSize.map((length, axis) => length * Math.exp(-load * empty[axis] / sum));
    const converged = next.every((length, axis) => Math.abs(length - empty[axis]) <= length * 1e-12);
    empty = next;
    if (converged) break;
  }
  return empty.map((length, axis) => length / targetSize[axis]);
}

if (typeof module !== 'undefined') module.exports = {inverseFill};
