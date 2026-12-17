export function pickFiftyFiftyEliminations(
  correctIndex: number,
  seedOffset = 0
): [number, number] {
  const wrongIndices = [0, 1, 2, 3].filter((idx) => idx !== correctIndex);
  const start = Math.abs(seedOffset) % wrongIndices.length;
  const first = wrongIndices[start];
  const second = wrongIndices[(start + 1) % wrongIndices.length];
  return first < second ? [first, second] : [second, first];
}
