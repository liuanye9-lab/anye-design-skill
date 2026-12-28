/**
 * Real-time Chromium study, not virtual-time or model-only simulation.
 * rAF callbacks are timing observations, not displayed/presented GPU frames.
 * The geometry checks and timed screenshots are separate passes so that
 * layout reads and screenshot capture do not contaminate the cadence sample.
 */
import {launchBrowser} from "../../../scripts/lib/cdp.mjs";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname,join,resolve} from "node:path";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url));
const html=readFileSync(join(dir,"../../../kits/craft-studies/motion-continuity.html"),"utf8");
const out=process.env.ANYE_EVIDENCE_OUT?resolve(process.env.ANYE_EVIDENCE_OUT,"Motion-live"):join(dir,"evidence/live");
mkdirSync(out,{recursive:true});
const browser=await launchBrowser(),results=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const q=(x)=>JSON.stringify(x);
const snapshot=`(()=>{const model=lab.inspect();const knobs=[...document.querySelectorAll(".knob")].map(e=>{const r=e.getBoundingClientRect(),t=e.closest(".track-inner").getBoundingClientRect();return (r.x+r.width/2-t.x)/t.width});return {...model,knobs,hidden:document.hidden,rankNodes:[...document.querySelectorAll(".rank .r")].map(e=>({id:e.dataset.id,label:e.querySelector("span").textContent,value:e.querySelector("output").textContent}))}})()`;
const cadence=(kind)=>`(async()=>{
 const isRank=${q(kind)}==="rank",button=document.getElementById(isRank?"rankPlay":"play");
 const range=document.getElementById(isRank?"rankTime":"time"),label=document.getElementById(isRank?"rankText":"timeText");
 range.value="0";range.dispatchEvent(new Event("input",{bubbles:true}));
 const active=()=>button.disabled, samples=[], startedAt=performance.now();
 if(document.hidden)throw Error("hidden document");
 button.click();
 return await new Promise((ok,fail)=>{
  const deadline=setTimeout(()=>fail(Error("real rAF playback timeout")),7000);
  const tick=ts=>{
   // No computed style, no geometry, no screenshot in this observation pass.
   const t=Number(range.value), values=isRank?[...document.querySelectorAll(".rank .r output")].map(e=>Number(e.textContent)):[...document.querySelectorAll(".knob")].map(e=>parseFloat(e.style.left)/100);
   samples.push({timestamp:ts,at:performance.now(),t,label:label.textContent,values,active:active()});
   if(active())requestAnimationFrame(tick);else{clearTimeout(deadline);ok({startedAt,finishedAt:performance.now(),samples,hidden:document.hidden})}
  };
  requestAnimationFrame(tick)
 })
})()`;
function stats(samples){
 const deltas=samples.slice(1).map((s,i)=>s.timestamp-samples[i].timestamp).filter(n=>n>0);
 const sorted=[...deltas].sort((a,b)=>a-b),pct=p=>sorted[Math.min(sorted.length-1,Math.floor(p*(sorted.length-1)))];
 return {callbackCount:samples.length,medianIntervalMs:pct(.5),p95IntervalMs:pct(.95),maxIntervalMs:Math.max(...deltas),gapsOver50ms:deltas.filter(n=>n>50).length};
}
function verifyProgress(c,finish,minMs,maxMs){
 assert.equal(c.hidden,false);assert.ok(c.samples.length>4,"real elapsed callback sequence missing");
 assert.ok(c.samples.slice(1).every((s,i)=>s.timestamp>c.samples[i].timestamp),"nonmonotonic rAF timestamps");
 assert.ok(c.samples.slice(1).every((s,i)=>s.t>=c.samples[i].t),"clock reversed unexpectedly");
 assert.ok(c.samples.some(s=>s.t>0&&s.t<finish),"no observed intermediate states");
 assert.ok(Math.abs(c.samples.at(-1).t-finish)<.006,"wrong terminal time");
 assert.ok(c.finishedAt-c.startedAt>=minMs&&c.finishedAt-c.startedAt<=maxMs,"elapsed run outside harness bounds");
}
const expectPositions=(s)=>{assert.ok(s.knobs.every((x,i)=>Math.abs(x-s.positions[i]/100)<.004),"actual knob centers differ from inline model");};
try{
 for(const [name,width,height] of [["desktop",1440,1050],["mobile",390,844]]){
  const page=await browser.openPage({width,height,mobile:name==="mobile"});
  try{
   const frame=await page.send("Page.getFrameTree");await page.send("Page.setDocumentContent",{frameId:frame.frameTree.frame.id,html});await page.send("Page.bringToFront");await wait(300);
   const initial=await page.evalJS(snapshot);assert.deepEqual(initial.viewport,[width,height]);assert.ok(initial.docWidth<=width,"horizontal overflow");assert.equal(initial.hidden,false);expectPositions(initial);
   // Same lab, unpaced real elapsed time. Not a measured display refresh rate.
   const motion=await page.evalJS(cadence("motion"));verifyProgress(motion,1.15,1000,6500);
   const end=await page.evalJS(snapshot);expectPositions(end);assert.equal(end.playing,false);assert.ok(end.knobs.every(x=>Math.abs(x-.22)<.004));
   const ranking=await page.evalJS(cadence("rank"));verifyProgress(ranking,1,1350,6500);
   const rankEnd=await page.evalJS(snapshot);assert.equal(rankEnd.rankPlaying,false);
   assert.deepEqual(rankEnd.rank.map(r=>[r.id,r.position,r.value]),[["north","translateY(48px)",76],["east","translateY(0px)",86],["south","translateY(96px)",44],["north","translateY(48px)",76],["east","translateY(0px)",86],["south","translateY(96px)",44]]);
   // Pause/restart, user scrub interrupts old callbacks. Wait in real time,
   // then verify no late mutation instead of only asserting immediate state.
   const pause=await page.evalJS(`(async()=>{const b=id=>document.getElementById(id);b("reset").click();b("play").click();await new Promise(r=>setTimeout(r,180));b("pause").click();const a=lab.inspect();await new Promise(r=>setTimeout(r,180));return {a,b:lab.inspect()}})()`);
   assert.ok(pause.a.time>0&&pause.a.time<1.15);assert.equal(pause.a.frames,pause.b.frames);assert.equal(pause.a.time,pause.b.time);assert.equal(pause.b.playing,false);
   const scrub=await page.evalJS(`(async()=>{const b=id=>document.getElementById(id);b("play").click();await new Promise(r=>setTimeout(r,90));b("time").value=".61";b("time").dispatchEvent(new Event("input",{bubbles:true}));const a=lab.inspect();await new Promise(r=>setTimeout(r,180));return {a,b:lab.inspect()}})()`);
   assert.equal(scrub.a.time,.61);assert.equal(scrub.b.time,.61);assert.equal(scrub.a.frames,scrub.b.frames);assert.equal(scrub.b.playing,false);
   // Regression for observed actual playback jumping from an explicitly selected breakpoint to 0.
   const resumeAtBreakpoint=await page.evalJS(`(async()=>{const b=id=>document.getElementById(id);b("interrupt").click();const before=lab.inspect().time,label=b("play").textContent;b("play").click();const immediate=lab.inspect().time;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const after=lab.inspect().time;b("pause").click();return {before,immediate,after,label}})()`);
   assert.equal(resumeAtBreakpoint.before,.25);assert.equal(resumeAtBreakpoint.immediate,.25,"Selected breakpoint must not restart at zero");assert.ok(resumeAtBreakpoint.after>.25);assert.equal(resumeAtBreakpoint.label,"从当前位置播放");
   const controlWidths=await page.evalJS(`(()=>{const b=id=>document.getElementById(id),w=()=>b("play").getBoundingClientRect().width;b("reset").click();const a=w();b("interrupt").click();return [a,w()]})()`);
   assert.ok(Math.abs(controlWidths[0]-controlWidths[1])<.1,"Playback label changes shift neighboring controls");
   const rankPause=await page.evalJS(`(async()=>{const b=id=>document.getElementById(id);b("rankTime").value="0";b("rankTime").dispatchEvent(new Event("input",{bubbles:true}));b("rankPlay").click();await new Promise(r=>setTimeout(r,300));b("rankPause").click();const a=lab.inspect();await new Promise(r=>setTimeout(r,160));return {a,b:lab.inspect()}})()`);
   assert.ok(rankPause.a.rankTime>0&&rankPause.a.rankTime<1);assert.equal(rankPause.a.rankFrames,rankPause.b.rankFrames);assert.deepEqual(rankPause.a.rank,rankPause.b.rank);
   // Separately capture actual browser surfaces during a live playback.
   // Screenshot requests add overhead; these are NOT the cadence-measurement pass.
   // Record the source clock on both sides of each screenshot, rather than
   // invent a precise screenshot timestamp or claim a screen-recording frame rate.
   const liveCapture=[];
   if(name==="desktop"){
    await page.evalJS('document.getElementById("reset").click();document.getElementById("play").click()');
    for(const threshold of [.12,.26,.48,.76]){
     const first=await page.evalJS(`(async()=>{while(lab.inspect().playing&&lab.inspect().time<${threshold})await new Promise(r=>requestAnimationFrame(r));return {time:lab.inspect().time,now:performance.now(),playing:lab.inspect().playing}})()`);
     const filename="desktop-live-"+String(threshold).replace(".","")+".png";
     await page.screenshot(join(out,filename));
     const last=await page.evalJS('({time:lab.inspect().time,now:performance.now(),playing:lab.inspect().playing})');
     liveCapture.push({filename,requestedThreshold:threshold,before:first,after:last});
    }
    await page.evalJS('document.getElementById("pause").click()');
    assert.ok(liveCapture.some(f=>f.before.playing&&f.before.time>0&&f.before.time<1.15),"no live surface produced in motion");
   }
   // Actual screenshot state comparisons from deterministically paused times.
   // Model values are not business measurements. These stills are not video.
   const seek=async(t,p)=>page.evalJS(`(()=>{const b=id=>document.getElementById(id);b("time").value="${t}";b("time").dispatchEvent(new Event("input",{bubbles:true}));b("rankTime").value="${p}";b("rankTime").dispatchEvent(new Event("input",{bubbles:true}));return true})()`);
   await seek(.245,0);const before=await page.evalJS(snapshot);expectPositions(before);assert.ok(Math.max(...before.knobs)-Math.min(...before.knobs)<.004);
   await page.screenshot(join(out,name+"-before.png"),{fullPage:true});
   await seek(.26,.5);const after=await page.evalJS(snapshot);expectPositions(after);assert.ok(after.knobs[2]-after.knobs[0]>.10,"old-target jump not visible");assert.ok(after.knobs[0]>after.knobs[1],"carry vs rest not resolved");
   // Intercept actual Canvas plot drawing commands in a separate non-cadence
   // pass. A line across one-sided event limits would invent positions.
   const plotPath=await page.evalJS(`(()=>{
    const proto=CanvasRenderingContext2D.prototype,methods=["beginPath","moveTo","lineTo","stroke"],old=Object.fromEntries(methods.map(m=>[m,proto[m]]));let path=[],orange=[];
    try{
     proto.beginPath=function(...a){if(this.canvas.id==="plot")path=[];return old.beginPath.apply(this,a)};
     for(const m of ["moveTo","lineTo"])proto[m]=function(...a){if(this.canvas.id==="plot")path.push([m,...a]);return old[m].apply(this,a)};
     proto.stroke=function(...a){if(this.canvas.id==="plot"&&this.strokeStyle==="#b85a36"&&path.length>100)orange=path.slice();return old.stroke.apply(this,a)};
     const range=document.getElementById("time");range.dispatchEvent(new Event("input",{bubbles:true}));
     const moves=orange.map((p,i)=>p[0]==="moveTo"?i:-1).filter(i=>i>=0),i=moves[1];
     return {segments:moves.length,points:orange.length,prior:orange[i-1],next:orange[i],event:lab.inspect().curveEvent};
    }finally{for(const m of methods)proto[m]=old[m]}
   })()`);
   assert.equal(plotPath.segments,2);assert.equal(plotPath.prior[0],"lineTo");assert.equal(plotPath.next[0],"moveTo");
   assert.ok(Math.abs(plotPath.prior[1]-plotPath.next[1])<.001);assert.ok(Math.abs(plotPath.prior[2]-plotPath.next[2])>8);
   assert.equal(plotPath.event.snap[0].t,.25);assert.equal(plotPath.event.snap[1].t,.25);
   assert.ok(plotPath.event.snap[1].x-plotPath.event.snap[0].x>.1);
   await page.screenshot(join(out,name+"-retarget.png"),{fullPage:true});
   // Inspect apparent identity overlap using real geometry, without saying
   // whether a human could follow or compare the crossing.
   const crossing=await page.evalJS(`Array.from(document.querySelectorAll(".rank"),e=>{const r=Array.from(e.querySelectorAll(".r"),d=>({id:d.dataset.id,y:d.getBoundingClientRect().y,height:d.getBoundingClientRect().height}));return {rows:r,overlap:r.some((a,i)=>r.slice(i+1).some(b=>Math.abs(a.y-b.y)<(a.height+b.height)/2)),label:e.querySelector("p").textContent,warning:e.querySelector("p").dataset.overlap}})`);
   assert.deepEqual(crossing.map(x=>x.overlap),[true,false]);
   assert.deepEqual(crossing.map(x=>x.warning),["true","false"]);
   assert.ok(crossing[0].label.includes("遮挡"));
   await seek(.26,.25);
   const stagedCrossing=await page.evalJS(`Array.from(document.querySelectorAll(".rank"),e=>{const r=Array.from(e.querySelectorAll(".r"),d=>d.getBoundingClientRect());return {overlap:r.some((a,i)=>r.slice(i+1).some(b=>Math.abs(a.y-b.y)<(a.height+b.height)/2)),warning:e.querySelector("p").dataset.overlap}})`);
   assert.deepEqual(stagedCrossing.map(x=>x.overlap),[true,true],"Both strategies can obscure identity at intermediate points");
   assert.deepEqual(stagedCrossing.map(x=>x.warning),["true","true"]);
   const laneGeometry=await page.evalJS(`(()=>{const a=Array.from(document.querySelectorAll(".lane"),e=>e.getBoundingClientRect());return {from:a[0].top,to:a.at(-1).bottom,span:a.at(-1).bottom-a[0].top}})()`);
   // Trigger actual browser preference change while two timelines run.
   await seek(0,0);await page.evalJS('document.getElementById("play").click();document.getElementById("rankPlay").click()');await wait(80);
   await page.setMedia({reducedMotion:true});
   const reduced=await page.evalJS(snapshot);assert.equal(reduced.reduced,true);assert.equal(reduced.playing,false);assert.equal(reduced.rankPlaying,false);
   const atReducedEnd=await page.evalJS(`(async()=>{document.getElementById("play").click();document.getElementById("rankPlay").click();const a=lab.inspect();await new Promise(r=>setTimeout(r,150));return {a,b:lab.inspect()}})()`);
   assert.equal(atReducedEnd.a.time,1.15);assert.equal(atReducedEnd.a.rankTime,1);assert.equal(atReducedEnd.a.frames,atReducedEnd.b.frames);assert.equal(atReducedEnd.a.rankFrames,atReducedEnd.b.rankFrames);
   await page.screenshot(join(out,name+"-reduced.png"),{fullPage:true});
   const errors=page.getErrors();assert.deepEqual(errors,{consoleErrors:[],pageExceptions:[]});
   const summary={name,viewport:initial.viewport,motionElapsedMs:motion.finishedAt-motion.startedAt,motionCadence:stats(motion.samples),rankElapsedMs:ranking.finishedAt-ranking.startedAt,rankCadence:stats(ranking.samples),resumeAtBreakpoint,controlWidths,pausedTime:pause.a.time,scrubbedTime:scrub.b.time,rankPausedTime:rankPause.a.rankTime,beforeKnobs:before.knobs,afterKnobs:after.knobs,crossing:crossing.map(x=>x.overlap),stagedCrossing:stagedCrossing.map(x=>x.overlap),plotPath,laneGeometry,liveCapture,reducedSettled:true,errors};
   results.push({summary,motion,ranking,initial,end,rankEnd,pause,scrub,rankPause,before,after,crossing,stagedCrossing,plotPath,laneGeometry,reduced,atReducedEnd});console.log(JSON.stringify(summary));
  }finally{await page.close()}
 }
 writeFileSync(join(out,"results.json"),JSON.stringify({date:new Date().toISOString(),scope:"actual browser callback sequence; not display fps, hardware touch latency, scientific human study, or Skill uplift",results},null,2)+"\n");
}finally{await browser.close()}
