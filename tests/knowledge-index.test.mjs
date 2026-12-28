import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
const root=resolve(import.meta.dirname,".."),core=resolve(root,"references/knowledge-core"),index=JSON.parse(readFileSync(resolve(core,"index.json"),"utf8"));
test("each core candidate has a discoverable route, source IDs and study",()=>{
 const ids=index.units.map(x=>x.id),ledger=readFileSync(resolve(core,"SOURCES.md"),"utf8"),router=readFileSync(resolve(core,"QUICK-ROUTER.md"),"utf8"),sourceRows=[...ledger.matchAll(/^\|\s*(S\d+)\s*\|/gm)].map(x=>x[1]),sources=new Set(sourceRows);
 assert.equal(new Set(ids).size,20);assert.equal(ids.length,20);assert.equal(sources.size,sourceRows.length,"duplicate source IDs");
 for(const p of ["UI","UX","M","P"])assert.equal(ids.filter(x=>new RegExp("^"+p+"0[1-5]$").test(x)).length,5);
 for(const u of index.units){assert.ok(existsSync(resolve(core,u.doc)));assert.ok(existsSync(resolve(core,u.study)));assert.ok(u.source_ids.length&&u.source_ids.every(id=>sources.has(id)));assert.ok(router.includes(" "+u.id+" "));assert.equal(u.status,"explained")}
});
test("held-out shared asset matches the freeze",()=>{
 const dir=resolve(root,"evaluation/held-out/sill/assets"),manifest=JSON.parse(readFileSync(resolve(dir,"manifest.json"),"utf8"));
 for(const a of manifest.assets){const b=readFileSync(resolve(dir,a.path));assert.equal(b.length,a.bytes);assert.equal(createHash("sha256").update(b).digest("hex"),a.sha256);assert.deepEqual([...b.subarray(0,2)],[255,216])}
});
