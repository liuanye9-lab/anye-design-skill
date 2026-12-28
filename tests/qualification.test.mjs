import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {resolve} from "node:path";
import {initBenchmark,aggregate} from "../scripts/anye-benchmark.mjs";
import {qualify} from "../scripts/anye-qualification.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8")),candidate="v2.2-dis";
function scenario(fn){
 const dir=mkdtempSync(resolve(tmpdir(),"anye-q-"));
 try{
  initBenchmark(dir,[{id:"brand",brief:"Brand"},{id:"workflow",brief:"Workflow"}],2,["baseline",candidate]);
  fn({dir,a:read(resolve(dir,"assignments.private.json")).assignments,r:read(resolve(dir,"reviews.json")).reviews,m:read(resolve(dir,"run-metrics.json")).metrics});
 }finally{rmSync(dir,{recursive:true,force:true})}
}
// Synthetic records exercise program logic only. Never use them as participant evidence.
function fakeReady({dir,a,r,m}){
 for(const v of m){
  const files=["index.html","task.json","desktop.png","mobile.png"].map(p=>v.artifact+"-"+p);
  for(const p of files)writeFileSync(resolve(dir,p),"synthetic program-test fixture");
  Object.assign(v,{model:"same-model",promptVersion:v.variant,contextId:v.artifact,independentContext:true,briefHash:"a".repeat(64),assetsHash:"none",toolsHash:"b".repeat(64),budget:"same",timeSeconds:20,engineering:"pass",ux:"pass",evidence:files[0],actualTaskEvidence:files[1],visualEvidence:files.slice(2),motionEvidence:"not-applicable"});
 }
 for(const v of r){
  const x=a.find(q=>q.trialId===v.trialId),side=x.left.variant===candidate?"left":"right";
  Object.assign(v,{reviewerMode:"human",verdicts:{intent:side,hierarchy:side,usability:"tie",motion:"not-applicable",overall:side},absoluteCraft:{left:"accepted",right:"accepted"},absoluteNote:"Synthetic acceptance logic test only.",evidenceNote:"Synthetic fixture: not a real reviewer.",tradeoff:"Synthetic tradeoff."});
 }
}
test("empty plan never qualifies or generates a win rate",()=>scenario(o=>{const {dir,a,r,m}=o;assert.equal(qualify(dir,a,r,m).status,"not-ready");assert.equal(aggregate(a,r).completed,0)}));
test("relative winner can be absolutely rejected",()=>scenario(o=>{fakeReady(o);const {dir,a,r,m}=o;r[0].absoluteCraft={left:"rejected",right:"rejected"};const g=aggregate(a,r).groups[0];assert.equal(g.wins[candidate],4);assert.equal(g.bothRejected,1);assert.ok(qualify(dir,a,r,m).issues.some(x=>x.includes("Candidate rejected")))}));
test("eligibility is not release; duplicated context and altered tools block",()=>scenario(o=>{fakeReady(o);const {dir,a,r,m}=o;assert.equal(qualify(dir,a,r,m).status,"eligible-for-human-release-review");m[1].contextId=m[0].contextId;m[1].toolsHash="c".repeat(64);const result=qualify(dir,a,r,m);assert.equal(result.status,"not-ready");assert.ok(result.issues.some(x=>x.includes("Context reused")));assert.ok(result.issues.some(x=>x.includes("Mismatched common conditions")))}));
test("self-review and missing files cannot qualify",()=>scenario(o=>{fakeReady(o);const {dir,a,r,m}=o;r[0].reviewerMode="self-review";m[0].evidence="../outside.html";const v=qualify(dir,a,r,m);assert.equal(v.status,"not-ready");assert.ok(v.issues.some(x=>x.includes("Missing valid human")));assert.ok(v.issues.some(x=>x.includes("Missing runnable")))}));

test("held-out qualification requires prepared input receipts that match actual declared execution",()=>scenario(o=>{
 fakeReady(o);const {dir,a,r,m}=o;
 assert.ok(qualify(dir,a,r,m,candidate,true).issues.some(x=>x.includes("prepared input receipt")));
 const receipts=resolve(dir,"packets.private");mkdirSync(receipts);
 for(const v of m){
  v.skillProjectionHash=v.variant==="baseline"?"none":"d".repeat(64);
  writeFileSync(resolve(receipts,v.artifact+".json"),JSON.stringify({receiptStatus:"prepared-only",assignment:{id:v.artifact,task:v.task,run:v.run,variant:v.variant},promptRevision:v.promptVersion,briefHash:v.briefHash,assetsHash:v.assetsHash,skillProjectionHash:v.skillProjectionHash}));
 }
 assert.equal(qualify(dir,a,r,m,candidate,true).status,"eligible-for-human-release-review");
 m.find(v=>v.variant===candidate).skillProjectionHash="e".repeat(64);
 assert.ok(qualify(dir,a,r,m,candidate,true).issues.some(x=>x.includes("prepared input receipt")));
}));
