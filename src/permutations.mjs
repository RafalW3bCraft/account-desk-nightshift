export function* permutations(items) {
  if (items.length === 0) {
    yield [];
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const rest = items.slice(0, i).concat(items.slice(i + 1));
    for (const p of permutations(rest)) {
      yield [items[i], ...p];
    }
  }
}
