#!/usr/bin/env node
/** Optional offline review surface for real anonymous screenshots. No generated ratings. */
import {readFileSync,writeFileSync,realpathSync,statSync} from "node:fs";
import {resolve,relative,isAbsolute} from "node:path";
import {fileURLToPath} from "node:url";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const safeJSON=x=>JSON.stringify(x).replaceAll("<","\\u003c").replaceAll("\u2028","\\u2028").replaceAll("\u2029","\\u2029");
function imageData(root,p){
 if(typeof p!=="string"||isAbsolute(p))throw Error("Evidence path must be relative");
 const abs=realpathSync(resolve(root,p)),rel=relative(realpathSync(root),abs);
 if(!rel||rel.startsWith("..")||isAbsolute(rel)||!statSync(abs).isFile())throw Error("Evidence must be inside run directory");
 const b=readFileSync(abs),mime=b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?"image/png":b[0]===255&&b[1]===216?"image/jpeg":null;
 if(!mime||b.length<64)throw Error("Only nontrivial PNG or JPEG image evidence is accepted");
 if(mime==="image/png"&&(b.subarray(12,16).toString()!=="IHDR"||b.readUInt32BE(16)<100||b.readUInt32BE(20)<100))throw Error("Invalid or implausibly small PNG evidence");
 return "data:"+mime+";base64,"+b.toString("base64");
}
export function prepareReview(root,reviews,metrics){
 const m=new Map(metrics.map(x=>[x.artifact,x])),pairs=[],pending=[];
 const shots=new Map();
 function load(id){
  if(shots.has(id))return shots.get(id);
  const record=m.get(id);if(!record||!Array.isArray(record.visualEvidence)||record.visualEvidence.length<2)throw Error("Missing desktop/narrow screenshots");
  const image=record.visualEvidence.slice(0,2).map(p=>imageData(root,p));shots.set(id,image);return image
 }
 for(const r of reviews){
  try{
   load(r.left);load(r.right);
   pairs.push({trialId:r.trialId,task:r.task,brief:r.brief,left:r.left,right:r.right});
  }catch{pending.push(r.trialId)}
 }
 return {pairs,pending,shots:Object.fromEntries(shots),reviews:reviews.map(r=>({trialId:r.trialId,task:r.task,brief:r.brief,left:r.left,right:r.right,reviewerMode:r.reviewerMode,verdicts:r.verdicts,absoluteCraft:r.absoluteCraft??{left:"pending",right:"pending"},absoluteNote:r.absoluteNote??"",evidenceNote:r.evidenceNote??"",tradeoff:r.tradeoff??""}))};
}
export function renderReview(data){
 if(!data.pairs.length)throw Error("No complete actual screenshot pairs. Generate and capture artifacts first; no placeholder review.");
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Anye anonymous review</title><style>
 :root{font:16px/1.5 system-ui,sans-serif;color:#23251f;background:#f6f5f1}*{box-sizing:border-box}body{margin:0}main{max-width:1440px;margin:auto;padding:28px 32px 64px}header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #cecec4;padding-bottom:18px;gap:16px}h1{font-size:24px;margin:0;letter-spacing:-.025em}h2{font-size:22px;font-weight:600;margin:12px 0}p{margin:10px 0}button,select,input,textarea{font:inherit}button,select{padding:9px 13px;border:1px solid #bcbfb4;background:#fff;color:inherit;border-radius:4px}button{cursor:pointer}button[aria-pressed=true],button.primary{background:#273c31;color:#fff;border-color:#273c31}button:disabled{opacity:.4;cursor:not-allowed}.brief{max-width:90ch;white-space:pre-wrap;font-size:14px}.compare{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start;margin:22px 0}.pane{min-width:0}.pane h2{display:flex;justify-content:space-between;align-items:center}.pane img{display:block;width:100%;height:auto;background:#ecebe4;border:1px solid #d2d1c8}.pane a{display:block;color:inherit;text-decoration:none}.tabs,.nav{display:flex;gap:8px;flex-wrap:wrap}.fields{max-width:930px;margin:36px auto 0;border-top:1px solid #cecec4;padding-top:20px}.field{display:grid;grid-template-columns:minmax(140px,.7fr) 1fr;gap:18px;align-items:center;margin:12px 0}textarea{width:100%;min-height:75px;padding:9px;border:1px solid #bdc0b5;border-radius:4px;background:white;color:inherit}label{font-weight:500}.warn{color:#664c2c;font-size:14px}details summary{cursor:pointer}#status{min-height:1.5em;color:#314a37}.actions{margin-top:24px;display:flex;gap:12px;flex-wrap:wrap}.absolute{display:grid;grid-template-columns:1fr 1fr;gap:12px} @media(max-width:680px){main{padding:18px 14px 42px}header{align-items:start;flex-direction:column}.compare{gap:8px}.field{grid-template-columns:1fr;gap:4px}.pane h2{font-size:17px}.absolute{grid-template-columns:1fr}.brief{font-size:13px}}:focus-visible{outline:2px solid #446d53;outline-offset:3px}
 </style></head><body><main><header><div><h1>Design review</h1><span id="progress"></span></div><div class="nav"><button id="prev">Previous</button><button id="next">Next</button><button id="export">Export reviews</button></div></header><div id="task"></div><details><summary>Task brief</summary><p id="brief" class="brief"></p></details><p class="warn">Review the actual work, not the instructions behind it. Both may be unacceptable. Screenshots alone do not establish behavior; inspect the corresponding anonymous runnable outputs and state evidence before judging usability or motion.</p><div class="tabs"><button id="desktop" aria-pressed="true">Desktop</button><button id="narrow" aria-pressed="false">Narrow</button></div><div class="compare"><section class="pane"><h2>Left</h2><img id="left" alt="Left artifact, current viewport"></section><section class="pane"><h2>Right</h2><img id="right" alt="Right artifact, current viewport"></section></div><section class="fields"><h2>Judgment</h2><p>Choose what better serves the brief. Then decide whether each one independently meets the quality bar.</p><form id="review"><div id="choices"></div><div class="absolute"><label>Left absolute quality<select id="absLeft" required></select></label><label>Right absolute quality<select id="absRight" required></select></label></div><p><label for="absoluteNote">Why accepted or rejected?</label><textarea id="absoluteNote" required minlength="10"></textarea></p><p><label for="evidenceNote">Concrete visible or behavioral observation</label><textarea id="evidenceNote" required minlength="10"></textarea></p><p><label for="tradeoff">What does the less preferred design do better, or what is the tradeoff?</label><textarea id="tradeoff" required minlength="3"></textarea></p><label><input id="attest" type="checkbox" required> I personally inspected the actual work and applicable interaction evidence without knowing which intervention was used.</label><div class="actions"><button type="submit" class="primary">Save this judgment</button><p id="status" role="status"></p></div></form></section></main><script type="application/json" id="payload">${safeJSON(data)}</script><script>
 const data=JSON.parse(document.getElementById("payload").textContent),$=id=>document.getElementById(id),map=new Map(data.reviews.map(r=>[r.trialId,r])),dims=["intent","hierarchy","usability","motion","overall"];let i=0,viewport=0,dirty=false;
 const titles={intent:"Intent / identity",hierarchy:"Visual hierarchy & craft",usability:"Task usability",motion:"Motion / feedback",overall:"Overall preference"};
 function options(s,vals){s.replaceChildren(...vals.map(([v,t])=>new Option(t,v)))}
 for(const d of dims){const row=document.createElement("div");row.className="field";const label=document.createElement("label");label.htmlFor=d;label.textContent=titles[d];const s=document.createElement("select");s.id=d;s.required=true;options(s,[["","Choose"],["left","Left"],["right","Right"],["tie","Tie"],...(d==="motion"?[["not-applicable","Not applicable"]]:[])]);row.append(label,s);$("choices").append(row)}
 for(const id of ["absLeft","absRight"])options($(id),[["","Choose"],["accepted","Acceptable"],["rejected","Not acceptable"]]);
 function images(){const p=data.pairs[i];for(const side of ["left","right"])$(side).src=data.shots[p[side]][viewport];$("desktop").setAttribute("aria-pressed",String(viewport===0));$("narrow").setAttribute("aria-pressed",String(viewport===1))}
 function load(){const p=data.pairs[i],r=map.get(p.trialId);$("progress").textContent=(i+1)+" of "+data.pairs.length+" ready pairs · "+data.pending.length+" awaiting evidence";$("task").textContent=p.task;$("brief").textContent=p.brief;$("prev").disabled=i===0;$("next").disabled=i===data.pairs.length-1;for(const d of dims)$(d).value=r.verdicts[d]==="pending"?"":r.verdicts[d];$("absLeft").value=r.absoluteCraft.left==="pending"?"":r.absoluteCraft.left;$("absRight").value=r.absoluteCraft.right==="pending"?"":r.absoluteCraft.right;for(const k of ["absoluteNote","evidenceNote","tradeoff"])$(k).value=r[k]||"";$("attest").checked=false;$("status").textContent=r.reviewerMode==="human"?"Previously saved.":"";dirty=false;images()}
 $("desktop").onclick=()=>{viewport=0;images()};$("narrow").onclick=()=>{viewport=1;images()};$("review").oninput=()=>{dirty=true;$("status").textContent="Unsaved judgment."};function move(n){if(dirty&&!confirm("Discard unsaved changes?"))return;i=n;load();window.scrollTo(0,0)}$("prev").onclick=()=>move(i-1);$("next").onclick=()=>move(i+1);
 $("review").onsubmit=e=>{e.preventDefault();const r=map.get(data.pairs[i].trialId);r.reviewerMode="human";r.verdicts=Object.fromEntries(dims.map(d=>[d,$(d).value]));r.absoluteCraft={left:$("absLeft").value,right:$("absRight").value};for(const k of ["absoluteNote","evidenceNote","tradeoff"])r[k]=$(k).value.trim();dirty=false;$("status").textContent="Saved in this page. Export before closing."};
 $("export").onclick=()=>{if(dirty&&!confirm("Export only saved judgments?"))return;const blob=new Blob([JSON.stringify({version:1,reviews:[...map.values()]},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="reviews.json";a.click();URL.revokeObjectURL(url)};load();
 </script></body></html>`
}
function main(){
 const arg=(key,defaultValue)=>{const i=process.argv.indexOf(key);return i<0?defaultValue:process.argv[i+1]};
 const root=resolve(arg("--dir",".anye-held-out")),output=resolve(arg("--out","anonymous-review.html"));
 const data=prepareReview(root,read(resolve(root,"reviews.json")).reviews,read(resolve(root,"run-metrics.json")).metrics);
 writeFileSync(output,renderReview(data));console.log(JSON.stringify({readyPairs:data.pairs.length,pendingPairs:data.pending.length,output,notes:"Screenshot review surface only; inspect actual runnable behavior separately. No private assignment map included. Human export required."}));
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){try{main()}catch(e){console.error(e.message);process.exitCode=1}}
