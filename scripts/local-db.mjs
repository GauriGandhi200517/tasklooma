// A tiny D1 API adapter for local development and deterministic tests with native SQLite.
// Production uses Cloudflare D1 directly; this adapter is not bundled into the Worker.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const migration=readFileSync(new URL('../migrations/0001_init.sql',import.meta.url),'utf8');
export function createLocalDB(path=':memory:'){
 const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');db.exec(migration);
 function make(sql,params=[]){return {
   _run(){const r=db.prepare(sql).run(...params);return {success:true,meta:{changes:Number(r.changes),last_row_id:Number(r.lastInsertRowid)}}},
   bind(...args){return make(sql,args)},
   async first(col){const row=db.prepare(sql).get(...params)||null;return col&&row?row[col]:row},
   async all(){return {success:true,results:db.prepare(sql).all(...params)}},
   async run(){return this._run()}
 }}
 return {
  prepare(sql){return make(sql)},
  async batch(statements){db.exec('BEGIN IMMEDIATE');try{const results=statements.map(s=>s._run());db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}},
  close(){db.close()},
  raw:db
 }
}
