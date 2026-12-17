export const id = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) =>
    n.toString(16).padStart(8, '0'),
  ).join('')
export const natural = (n: number) => Number.isSafeInteger(n) && n >= 0
