import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {unlink} from 'node:fs/promises';
const filename='.settings-test-build.mjs';
await build({entryPoints:['src/site-settings.ts'],outfile:filename,bundle:true,platform:'node',format:'esm',packages:'external'});
try{
 const {readSiteSettings,writeSiteSettings}=await import('../'+filename);
 let table=false,row=null,reads=0,fail=false,race=false;
 const sql=async(strings,...args)=>{
  const q=strings.join('?');
  if(fail)throw Error('Connection failed');
  if(q.startsWith('CREATE TABLE')){table=true;return []}
  if(!table)throw Object.assign(Error('Missing table'),{code:'42P01'});
  if(q.startsWith('SELECT'))return row?[{value:structuredClone(row)}]:[];
  if(q.includes('DO NOTHING')){if(race){row={...JSON.parse(args[0]),headline:'New concurrent settings'};return []}if(row)return [];row=JSON.parse(args[0]);return [{value:structuredClone(row)}]}
  if(q.includes('DO UPDATE')){row=JSON.parse(args[0]);return [{value:structuredClone(row)}]}
  throw Error('Unexpected query');
 };
 const legacy=async()=>{reads++;return {admissionOpen:false,fee:'999',copy:{teacherName:'Example'}}};
 const initial=await readSiteSettings(sql,legacy);
 assert.equal(initial.fee,'999');assert.equal(initial.admissionOpen,false);assert.equal(initial.copy.teacherName,'Example');assert.equal(reads,1);
 assert.equal((await writeSiteSettings(sql,{...initial,fee:'1299'})).fee,'1299');
 assert.equal((await readSiteSettings(sql,legacy)).fee,'1299');assert.equal(reads,1);
 fail=true;await assert.rejects(()=>readSiteSettings(sql,legacy),/Connection failed/);assert.equal(reads,1);
 fail=false;row=null;race=true;assert.equal((await readSiteSettings(sql,legacy)).headline,'New concurrent settings');
 console.log('PASS: legacy settings migrated once, PostgreSQL authoritative, concurrent writes preserved, connection failure never reuses stale content');
}finally{await unlink(filename)}
