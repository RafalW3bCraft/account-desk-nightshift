import fs from "node:fs";

export const exportLog = (db, file) => {
  const query = 'SELECT seq, at, name, payload FROM events ORDER BY seq';
  const stmt = db.prepare(query);
  const rows = stmt.iterate();

  const tmpFile = file + '.tmp';
  const fd = fs.openSync(tmpFile, 'w');

  try {
    for (const row of rows) {
      const payload = JSON.parse(row.payload);
      fs.writeFileSync(fd, JSON.stringify({...row,payload}) + '\n', 'utf-8');
    }
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpFile,file);
};
