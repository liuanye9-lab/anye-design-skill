#!/usr/bin/env node
/** Checks release-review readiness, not aesthetic quality or authenticity. */
import {readFileSync,writeFileSync,statSync,realpathSync} from "node:fs";
import {resolve,relative,isAbsolute} from "node:path";
import {fileURLToPath} from "node:url";
import {aggregate} from "./anye-benchmark.mjs";
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const digest=x=>/^[a-f0-9]{64}$/i.test(x??"");
const read=p=>JSON.parse(readFileSync(p,"utf8"));
function validFile(root,p){
 if(!nonempty(p)||isAbsolute(p))return false;
 try{const target=realpathSync(resolve(root,p)),rel=relative(realpathSync(root),target);return !!rel&&!rel.startsWith("..")&&!isAbsolute(rel)&&statSync(target).isFile()&&statSync(target).size>0}catch{return false}
}
export function qualify(dir,assignments,reviews,metrics,candidate="v2.2-dis",requirePackets=false){
 const issues=[],expected=new Map(),actual=new Map(),contexts=new Set(),conditions=new Map(),revisions=new Map(),byReview=new Map();
 const runs=new Map(),stats=new Map();
 for(const a of assignments)for(const side of ["left","right"]){
  const x=a[side],e={task:a.task,run:a.run,variant:x.variant};
  if(expected.has(x.id)&&JSON.stringify(expected.get(x.id))!==JSON.stringify(e))issues.push("Conflicting assignment "+x.id);
  expected.set(x.id,e);
 }
 for(const m of metrics){if(actual.has(m.artifact))issues.push("Duplicate metric "+m.artifact);actual.set(m.artifact,m);if(!expected.has(m.artifact))issues.push("Unplanned artifact "+m.artifact)}
 for(const r of reviews){if(byReview.has(r.trialId))issues.push("Duplicate review "+r.trialId);byReview.set(r.trialId,r)}
 for(const [id,e] of expected){
  const m=actual.get(id);if(!m){issues.push("Missing record "+id);continue}
  if(m.task!==e.task||m.run!==e.run||m.variant!==e.variant)issues.push("Wrong assignment "+id);
  if(requirePackets){
   try{
    if(!/^[0-9a-f]{16}$/.test(id))throw Error("Invalid artifact ID");
    const receipt=read(resolve(dir,"packets.private",id+".json")),a=receipt.assignment;
    if(receipt.receiptStatus!=="prepared-only"||a?.id!==id||a.task!==e.task||a.run!==e.run||a.variant!==e.variant||
      receipt.briefHash!==m.briefHash||receipt.assetsHash!==m.assetsHash||receipt.promptRevision!==m.promptVersion||
      receipt.skillProjectionHash!==m.skillProjectionHash||
      (e.variant==="baseline"?receipt.skillProjectionHash!=="none":!digest(receipt.skillProjectionHash)))throw Error("Mismatch");
   }catch{issues.push("Missing or mismatched prepared input receipt "+id)}
  }

  if(m.independentContext!==true||!nonempty(m.contextId))issues.push("Fresh independent context not attested "+id);
  else if(contexts.has(m.contextId))issues.push("Context reused "+id);else contexts.add(m.contextId);
  if(!nonempty(m.model)||!nonempty(m.promptVersion)||!nonempty(m.budget)||!digest(m.briefHash)||!digest(m.toolsHash)||!(digest(m.assetsHash)||m.assetsHash==="none"))issues.push("Unpinned conditions or variant revision "+id);
  const signature=JSON.stringify([m.model,m.briefHash,m.assetsHash,m.toolsHash,m.budget]);
  if(conditions.has(m.task)&&conditions.get(m.task)!==signature)issues.push("Mismatched common conditions "+m.task);else conditions.set(m.task,signature);
  if(revisions.has(m.variant)&&revisions.get(m.variant)!==m.promptVersion)issues.push("Changed variant revision "+m.variant);else revisions.set(m.variant,m.promptVersion);
  if(!Number.isFinite(m.timeSeconds)||m.timeSeconds<=0)issues.push("Missing observed effort "+id);
  if(!["pass","fail"].includes(m.engineering)||!["pass","fail"].includes(m.ux))issues.push("Unverified engineering or task "+id);
  if(m.variant===candidate&&(m.engineering!=="pass"||m.ux!=="pass"))issues.push("Candidate task or engineering not passed "+id);
  if(!validFile(dir,m.evidence)||!validFile(dir,m.actualTaskEvidence))issues.push("Missing runnable artifact or task evidence "+id);
  if(!Array.isArray(m.visualEvidence)||new Set(m.visualEvidence).size<2||!m.visualEvidence.every(p=>validFile(dir,p)))issues.push("Missing distinct desktop/narrow visual evidence "+id);
  if(m.motionEvidence!=="not-applicable"&&!validFile(dir,m.motionEvidence))issues.push("Missing applicable state/motion evidence "+id);
 }
 const pref=aggregate(assignments,reviews);
 if(pref.invalid.length)issues.push("Invalid preference record(s): "+pref.invalid.join(", "));
 let pairs=0;
 for(const a of assignments){
  const side=a.left.variant===candidate?"left":a.right.variant===candidate?"right":null;
  if(!side)continue;pairs++;
  if(!runs.has(a.task))runs.set(a.task,new Set());runs.get(a.task).add(a.run);
  const other=side==="left"?"right":"left",against=a[other].variant,r=byReview.get(a.trialId);
  if(!r||r.reviewerMode!=="human"||pref.invalid.includes(a.trialId)||!["left","right","tie"].includes(r.verdicts?.overall)||!["left","right"].every(s=>["accepted","rejected"].includes(r.absoluteCraft?.[s]))||!nonempty(r.absoluteNote)||r.absoluteNote.trim().length<10){
   issues.push("Missing valid human absolute + relative review "+a.trialId);continue
  }
  if(r.absoluteCraft[side]!=="accepted")issues.push("Candidate rejected by human "+a.trialId);
  const key=JSON.stringify([a.task,against]);if(!stats.has(key))stats.set(key,{task:a.task,against,win:0,loss:0,tie:0});
  stats.get(key)[r.verdicts.overall==="tie"?"tie":r.verdicts.overall===side?"win":"loss"]++;
 }
 if(!pairs)issues.push("No candidate comparisons");
 if(runs.size<2)issues.push("Fewer than two distinct transfer tasks");
 for(const [task,ids] of runs)if(ids.size<2)issues.push("Fewer than two attempts: "+task);
 // Require each planned task/run to include a baseline and each candidate comparator arm.
 const expectedVariants=new Set([...expected.values()].map(x=>x.variant));
 for(const [task,ids] of runs)for(const run of ids)for(const against of expectedVariants)if(against!==candidate&&!assignments.some(a=>a.task===task&&a.run===run&&[a.left.variant,a.right.variant].includes(candidate)&&[a.left.variant,a.right.variant].includes(against)))issues.push("Missing matched pair "+task+" "+run+" "+against);
 const totals={};
 for(const s of stats.values()){
  if(s.loss>s.win)issues.push("Candidate loses on task "+s.task+" vs "+s.against);
  const t=totals[s.against]??={win:0,loss:0,tie:0};t.win+=s.win;t.loss+=s.loss;t.tie+=s.tie;
 }
 if(!totals.baseline)issues.push("No completed human comparison against no-skill baseline");
 for(const [v,s] of Object.entries(totals))if(s.win<=s.loss)issues.push("No positive comparative signal against "+v);
 return {status:issues.length?"not-ready":"eligible-for-human-release-review",candidate,expectedArtifacts:expected.size,candidatePairs:pairs,relativeByTask:[...stats.values()],issues,warnings:["Files and declared records do not certify authentic screenshots, isolation, or human judgment; inspect actual evidence. Small exploratory samples do not establish population-level effects. This is not an aesthetic scorer or automated release."]};
}
function main(){
 const option=(key,fallback)=>{const i=process.argv.indexOf(key);return i<0?fallback:process.argv[i+1]};
 const dir=resolve(option("--dir",".anye-held-out")),candidate=option("--candidate","v2.2-dis");
 const result=qualify(dir,read(resolve(dir,"assignments.private.json")).assignments,read(resolve(dir,"reviews.json")).reviews,read(resolve(dir,"run-metrics.json")).metrics,candidate,process.argv.includes("--require-packets"));
 writeFileSync(resolve(dir,"qualification-report.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));if(result.status==="not-ready")process.exitCode=1;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){try{main()}catch(e){console.error(e.message);process.exitCode=2}}
