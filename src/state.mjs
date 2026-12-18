import fs from 'node:fs';
import path from 'node:path';

async function loadJournal(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const journalFile = path.join(dir, 'journal.json');

  try {
    const journal = await fs.promises.readFile(journalFile, 'utf8');
    return JSON.parse(journal);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

export function journal(dir, onEvent) {
  const file = path.join(dir, 'journal.json');
  function log(key, event) {
    const row = JSON.stringify({at:new Date().toISOString(), key, event});
    fs.appendFileSync(path.join(dir, 'events.jsonl'), row + '\n', {mode:0o600});
    onEvent?.({key,event});
    console.log(row);
  }
  return async function step(key, action) {
    const entries = await loadJournal(dir);
    const previous = entries.find(s => s.key === key);
    if (previous) {
      log(key, 'reuse');
      return previous.result;
    }
    log(key, 'start');
    try {
      const result = await action();
      if (result === undefined) throw new Error('Missing checkpoint result');
      entries.push({key, result});
      fs.writeFileSync(file+'.tmp', JSON.stringify(entries), {mode:0o600,flush:true});
      fs.renameSync(file+'.tmp', file);
      log(key, 'done');
      return result;
    } catch (error) {
      log(key, 'error');
      throw error;
    }
  };
}
