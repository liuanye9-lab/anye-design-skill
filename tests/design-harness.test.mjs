import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { initSession, verifyIntent, verifyDelivery } from "../scripts/anye-session.mjs";
import { initBenchmark, aggregate } from "../scripts/anye-benchmark.mjs";
const read = f=>JSON.parse(readFileSync(f,"utf8"));
function withTemp(fn){const dir=mkdtempSync(resolve(tmpdir(),"anye-v2-")); try{return fn(dir);}finally{rmSync(dir,{recursive:true,force:true});}}
function validIntent(mode="new") {
 return {version:"2.0.0", mode, goal:"Read and capture an insight", userAndContext:"Reader on a desktop",primaryTask:"Open article and save insight",
 successCriteria:["Readable article and saved proof"],constraints:[],assumptions:[],brandSignals:["quiet","evidence-led"],antiGoals:["generic dashboard"],
 directionOptions:[{name:"Editorial",thesis:"Quiet reading",composition:"Prose and notes",evidenceVisual:"Source excerpts",tradeoff:"Less simultaneous data"},{name:"Library",thesis:"Evidence workspace",composition:"Objects and inspector",evidenceVisual:"Source previews",tradeoff:"More chrome"}],
 selectedDirection:"Editorial",decisionRationale:"Focus on reading outcome",focalPoint:"Article argument",readingOrder:["Title","Paragraph","Notes"],preserve:["Existing note data"],layout:{desktop:"Column plus notes",mobile:"Single column with sheet"},
 visualGrammar:{type:"Serif title and sans UI",color:"Neutral and one accent",space:"Reading rhythm",shape:"Subtle edges",imagery:"Evidence excerpt"},
 journey:[{action:"Save note",feedback:"Saved note appears",recoveryOrProof:"Editable persisted note"}],motion:{intent:"Continuity on opening",interruption:"Cancel safely",reducedMotion:"Instant no travel"},
 references:[{source:"Original sketch",observation:"Reading column",transfer:"Keep focus",status:"original"}]};
}
test("session init refuses overwrite and blank intent cannot pass",()=>withTemp(dir=>{
 initSession(dir,"new");
 assert.ok(verifyIntent(read(resolve(dir,"intent.json"))).length>8);
 assert.throws(()=>initSession(dir,"new"),/already exists/);
}));
test("valid intent passes; same compositions or unselected direction fail",()=>{
 const i=validIntent();assert.deepEqual(verifyIntent(i),[]);
 i.directionOptions[1].composition=i.directionOptions[0].composition;assert.ok(verifyIntent(i).some(x=>x.includes("distinct compositions")));
 i.selectedDirection="missing";assert.ok(verifyIntent(i).some(x=>x.includes("selectedDirection")));
});
test("delivery cannot pass without actual evidence or tested UX",()=>withTemp(dir=>{
 const i=validIntent();initSession(dir,"new");const r=read(resolve(dir,"review.json"));
 r.status="verified"; r.reviewMode="self-review";r.evidence=[{label:"Screenshot",path:"fake.png"}];
 assert.ok(verifyDelivery(dir,i,r).some(x=>x.includes("real, nonempty")));
 assert.ok(verifyDelivery(dir,i,r).some(x=>x.includes("passed engineering and user task")));
}));
test("concept review has valid limited status and actual local evidence",()=>withTemp(dir=>{
 const i=validIntent("concept");initSession(dir,"concept");const r=read(resolve(dir,"review.json"));
 writeFileSync(resolve(dir,"sketch.txt"),"original concept sketch");
 Object.assign(r,{status:"concept-reviewed",artifactType:"concept",reviewMode:"self-review",
 evidence:[{label:"Sketch",path:"sketch.txt"}],engineering:{status:"not-applicable",note:"No implementation."},ux:{status:"not-tested",note:"Concept only.",tasks:[]},
 visual:{verdict:"Concept matches reading intent.",evidenceNote:"The main reading column is distinct.",preserve:["Reading focus"],improve:["Test real typography."]},motion:{status:"not-tested",note:"Concept only.",evidence:[]}});
 assert.deepEqual(verifyDelivery(dir,i,r),[]);
}));
test("benchmark initializes planned trials but no win rate before reviewed",()=>withTemp(dir=>{
 const plan=initBenchmark(dir,[{id:"scene",brief:"One design scene"}],2);
 assert.equal(plan.artifacts,6); assert.equal(plan.pairs,6);
 const a=read(resolve(dir,"assignments.private.json")).assignments;
 const r=read(resolve(dir,"reviews.json")).reviews;
 assert.equal(aggregate(a,r).completed,0);
 assert.equal(aggregate(a,r).pending,6);
 assert.ok(!JSON.stringify(r).includes("v2.0"));
 assert.throws(()=>initBenchmark(dir,[{id:"scene",brief:"One"}],1),/exists/);
}));
test("benchmark correctly unmasks a reviewed result, rejects duplicate or incomplete observations",()=>withTemp(dir=>{
 initBenchmark(dir,[{id:"scene",brief:"One scene"}],1);
 const a=read(resolve(dir,"assignments.private.json")).assignments;
 const r=read(resolve(dir,"reviews.json")).reviews;
 Object.assign(r[0],{reviewerMode:"human", verdicts:{intent:"left",hierarchy:"left",usability:"tie",motion:"not-applicable",overall:"left"},evidenceNote:"Left has clearer focal order.",tradeoff:"Right has denser detail."});
 const result=aggregate(a,r);assert.equal(result.completed,1);assert.equal(result.pending,2);assert.equal(result.groups[0].wins[a[0].left.variant],1);
 assert.equal(aggregate(a,[...r,r[0]]).invalid.length,1);
 r[0].evidenceNote="";assert.equal(aggregate(a,r).invalid.length,1);
}));

test("craft verdict remains separate; actual review feedback required for accepted or rejected status",()=>withTemp(dir=>{
  const i=validIntent("concept");initSession(dir,"concept");const r=read(resolve(dir,"review.json"));
  writeFileSync(resolve(dir,"sketch.txt"),"original concept sketch");
  Object.assign(r,{status:"concept-reviewed",artifactType:"concept",reviewMode:"self-review",
    evidence:[{label:"Sketch",path:"sketch.txt"}],engineering:{status:"not-applicable",note:"No implementation."},ux:{status:"not-tested",note:"Concept only.",tasks:[]},
    visual:{verdict:"Review preliminary.",evidenceNote:"Visual record.",preserve:["Reading focus"],improve:["Compare with human judgment."],craftStatus:"provisional"},
    motion:{status:"not-tested",note:"Concept only.",evidence:[]}});
  assert.deepEqual(verifyDelivery(dir,i,r),[]);
  r.visual.craftStatus="human-approved";assert.ok(verifyDelivery(dir,i,r).some(x=>x.includes("feedback evidence")));
  r.visual.feedbackEvidence="sketch.txt";assert.ok(verifyDelivery(dir,i,r).some(x=>x.includes("self-review cannot claim")));
  r.visual.craftStatus="rejected";r.visual.feedbackEvidence="";assert.ok(verifyDelivery(dir,i,r).some(x=>x.includes("feedback evidence")));
  writeFileSync(resolve(dir,"feedback.txt"),"Recorded reviewer rejected this composition.");
  r.visual.feedbackEvidence="feedback.txt";assert.deepEqual(verifyDelivery(dir,i,r),[]);
}));

test("craft benchmark default compares baseline, v2.0 and v2.1; historical variants supported",()=>withTemp(dir=>{
  initBenchmark(dir,[{id:"case",brief:"Case"}],1);
  const plan=read(resolve(dir,"assignments.private.json"));
  assert.deepEqual(plan.variants,["baseline","v2.0","v2.1"]);
  assert.equal(plan.assignments.length,3);
  assert.throws(()=>initBenchmark(resolve(dir,"bad"),[{id:"case",brief:"Case"}],1,["baseline","baseline"]),/distinct/);
  const legacy=initBenchmark(resolve(dir,"legacy"),[{id:"case",brief:"Case"}],1,["baseline","v1.4","v2.0"]);
  assert.equal(legacy.pairs,3);
}));
