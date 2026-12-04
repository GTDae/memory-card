// Returns a new array in random order. The original is left alone, because
// the array will be React state and state is never changed in place.
// random is passed in so a test can supply a predictable one.
export function shuffle(items, random = Math.random) {
  const result = [...items];
  // Fisher-Yates: walk back from the end, swapping each item with a random
  // one at or before it. Every order is equally likely.
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
