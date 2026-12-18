export async function measureBatch(start, size, read, save, inspect) {
  let drift = 0;
  const categories = new Set();
  const leaders = new Set();
  for (let id = start; id < start + size; id++) {
    let result = read(id);
    if (result === undefined) {
      result = await inspect(id);
      save(id,result);
    }
    if (result.findings.length > 0) {
      drift++;
      for (const item of result.findings) categories.add(item);
    }
    leaders.add(result.mcp[0]);
  }
  return {
    summary: JSON.stringify({
      start, size, drift, categories:[...categories], distinctLeaders:leaders.size,
      scope:'Controlled eight-item cutoff and assignment permutations'
    })
  };
}
