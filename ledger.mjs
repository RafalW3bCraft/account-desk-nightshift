import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';

export function ledger(directory) {
  const db = new DatabaseSync(join(directory,'ledger.db'));
  db.exec(`PRAGMA synchronous=FULL;
    CREATE TABLE IF NOT EXISTS completed(id INTEGER PRIMARY KEY,result TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY,at TEXT NOT NULL,name TEXT NOT NULL,payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS saved(key TEXT PRIMARY KEY,value TEXT NOT NULL);`);
  return db;
}

function transaction(db,action) {
  db.exec('BEGIN IMMEDIATE');
  try {
    action();
    db.exec('COMMIT');
  } catch(error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function event(db,name,payload) {
  db.prepare('INSERT INTO events(at,name,payload) VALUES(?,?,?)')
    .run(new Date().toISOString(),name,JSON.stringify(payload));
}

export function finish(db,id,result) {
  transaction(db,()=>{
    db.prepare('INSERT INTO completed(id,result) VALUES(?,?)').run(id,JSON.stringify(result));
    event(db,'case',{id,...result});
  });
}

export function readCase(db,id) {
  const row=db.prepare('SELECT result FROM completed WHERE id=?').get(id);
  return row && JSON.parse(row.result);
}

export function saved(db,key) {
  const row=db.prepare('SELECT value FROM saved WHERE key=?').get(key);
  return row && JSON.parse(row.value);
}

export function persist(db,key,value,name,payload) {
  transaction(db,()=>{
    db.prepare('INSERT OR REPLACE INTO saved(key,value) VALUES(?,?)').run(key,JSON.stringify(value));
    event(db,name,payload);
  });
  console.log(JSON.stringify({name,...payload}));
}
