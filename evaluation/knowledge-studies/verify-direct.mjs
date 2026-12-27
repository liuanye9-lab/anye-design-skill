/** Direct Chromium/Edge file-based DOM and screenshot verification.
 * No remote service; useful when regular headless rendering works but CDP sessions time out.
 * Screenshots are default state; DOM probes exercise controls separately.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import {fileURLToPath,pathToFileURL} from "node:url";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {findBrowserBinary} from "../../scripts/lib/cdp.mjs";
import {sampleCorner,capsuleLayout} from "../../scripts/lib/contour-offset.mjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../.."),browser=findBrowserBinary();
const cases={
 UI03:{file:"typography-optics.html",probe:`
  const current=()=>({rows:document.querySelectorAll("#bars .row").length,metrics:lab.renderLive(),reading:lab.readMetrics(),viewport:[innerWidth,innerHeight],docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight});
  const initial=current();
  const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input"))};
  s("nominal",64);s("glyph","g");s("liveSize",64);s("readingSize",28);s("measure",180);document.getElementById("override").click();
  const changed={...current(),override:lab.getOverride(),value:document.getElementById("numSize").textContent};
  return {initial,changed};
 `,validate(r){assert.equal(r.initial.rows,7);assert.equal(r.changed.rows,7);assert.equal(r.changed.value,"64 px");assert.equal(r.changed.override,true);assert.ok(r.initial.metrics.font);for(const k of ["initial","changed"]){const x=r[k];assert.ok(x.docWidth<=x.viewport[0]);assert.ok(Math.abs(x.metrics.ink.inkCenter-x.metrics.ink.containerCenter)<.001);assert.ok(x.reading.zh.height>0&&x.reading.en.height>0)}assert.ok(parseFloat(r.changed.reading.zh.lineHeight)>=42-.01)}},
 UI04:{file:"nested-contours.html",probe:`
  const current=()=>({model:lab.render(),viewport:[innerWidth,innerHeight],docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight,paths:document.querySelectorAll("#cornerPlot polyline").length});
  const initial=current();
  const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input"))};
  s("inset",39);s("pillWidth",100);const changed=current();
  return {initial,changed};
 `,validate(r){for(const k of ["initial","changed"]){assert.ok(r[k].docWidth<=r[k].viewport[0]);assert.ok(r[k].paths>3)}const ref=sampleCorner(40,10);assert.ok(Math.abs(r.initial.model.maxResidual-ref.maxResidual)<1e-8);assert.ok(r.changed.model.minRegularity<0);assert.equal(r.initial.model.capsule.fits,true);assert.equal(r.changed.model.capsule.fits,false)}},
 UI05:{file:"visual-encoding.html",probe:`const current=()=>({model:lab.render(),viewport:[innerWidth,innerHeight],docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight});const initial=current();const p=document.getElementById("preset");p.value="newMobile";p.dispatchEvent(new Event("change"));const v=document.getElementById("value");v.value=50;v.dispatchEvent(new Event("input"));const changed=current();return {initial,changed};`,validate(r){for(const k of ["initial","changed"])assert.ok(r[k].docWidth<=r[k].viewport[0]);assert.ok(Math.abs(r.initial.model.correctAreaRatio-.25)<1e-8);assert.ok(Math.abs(r.initial.model.wrongAreaRatio-.0625)<1e-8);assert.ok(Math.abs(r.changed.model.correctAreaRatio-.5)<1e-8);assert.ok(r.changed.model.crop.sourceAreaFraction>r.initial.model.crop.sourceAreaFraction)}},
 Promotion:{file:"promotion-narrative.html",probe:`const initial=lab.inspect();document.getElementById("inspect").click();const zoom=lab.inspect();document.getElementById("inspect").click();const unzoom=lab.inspect();document.getElementById("ritual").click();const alternate=lab.inspect();document.getElementById("mainCta").click();const anchor=lab.inspect().lastAnchor;const anchorTop=lab.inspect().anchorTop;document.querySelector("#specs summary").click();const opened=lab.inspect();document.getElementById("material").click();const back=lab.inspect();return {initial,zoom,unzoom,alternate,opened,back,anchor,anchorTop};`,validate(r){for(const k of ["initial","alternate","opened","back"]){const x=r[k];assert.ok(x.docWidth<=x.viewport[0]);assert.ok(x.images.every(i=>i.loaded&&i.natural[0]===1536&&i.natural[1]===1024));assert.equal(x.images[0].fit,"contain");assert.ok(Math.abs(x.images[0].box[0]/x.images[0].box[1]-1.5)<.01);assert.equal(x.action,"#details");assert.equal(x.detailsExists,true)}assert.equal(r.initial.route,"material");assert.equal(r.zoom.zoomed,true);assert.equal(r.zoom.zoomPress,"true");assert.equal(r.unzoom.zoomed,false);assert.equal(r.unzoom.zoomPress,"false");assert.ok(r.zoom.docWidth<=r.zoom.viewport[0]);assert.equal(r.alternate.route,"ritual");assert.notEqual(r.initial.headline,r.alternate.headline);assert.equal(r.anchor,"#details");assert.ok(Math.abs(r.anchorTop)<2);assert.equal(r.opened.specOpen,true);assert.equal(r.back.route,"material")}},
 Motion:{file:"motion-continuity.html",probe:`const sleep=ms=>new Promise(r=>setTimeout(r,ms)),click=id=>document.getElementById(id).click(),set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("input"))};const reduce=document.getElementById("reduce");if(reduce.checked)reduce.click();const initial=lab.inspect();set("time",.26);set("rankTime",.5);const changed=lab.inspect();set("rankTime",1);const finalRank=lab.inspect();reduce.click();click("play");click("rankPlay");const reduced=lab.inspect();reduce.click();click("reset");click("play");await sleep(320);click("pause");const paused=lab.inspect();click("interrupt");const interrupted=lab.inspect();return {initial,changed,finalRank,reduced,paused,interrupted};`,validate(r){for(const k of Object.keys(r))assert.ok(r[k].docWidth<=r[k].viewport[0]);assert.ok(Math.abs(r.initial.jumps.carry.positionJump)<1e-9&&Math.abs(r.initial.jumps.carry.velocityJump)<1e-9);assert.ok(r.initial.jumps.reset.velocityJump < -1&&r.initial.jumps.snap.positionJump>.1);assert.ok(r.changed.positions[0]>r.changed.positions[1]);assert.equal(r.changed.rank[4].value,42);assert.equal(r.changed.rank[4].position,"translateY(0px)");assert.deepEqual(r.finalRank.rank.slice(0,3),r.finalRank.rank.slice(3));assert.equal(r.reduced.reduced,true);assert.deepEqual(r.reduced.positions,[22,22,22]);assert.equal(r.reduced.time,1.15);assert.equal(r.reduced.rankTime,1);assert.equal(r.paused.playing,false);assert.equal(r.interrupted.time,.25)}} ,
 UX:{file:"task-and-feedback.html",probe:`const sleep=ms=>new Promise(r=>setTimeout(r,ms));const click=id=>document.getElementById(id).click();const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event("change"))};const current=()=>({...lab.inspect(),viewport:[innerWidth,innerHeight],docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight});const initial=current();set("scope","all");click("review");const blocked=current();set("scope","own");click("review");const reviewed=current();click("failNext");click("save");const saving=current();await sleep(430);const failed=current();click("retry");await sleep(430);const scheduled=current();click("pause");const paused=current();click("resume");const resumed=current();lab.reset();click("stepMode");click("next");click("next");click("review");const alternate=current();click("save");click("cancel");await sleep(430);const canceled=current();return {initial,blocked,reviewed,saving,failed,scheduled,paused,resumed,alternate,canceled};`,validate(r){for(const k of Object.keys(r))assert.ok(r[k].docWidth<=r[k].viewport[0]&&!r[k].overflow);assert.equal(r.blocked.state.error,"scope");assert.equal(r.blocked.state.snapshot,null);assert.equal(r.reviewed.state.phase,"review");assert.deepEqual(r.reviewed.state.snapshot,r.alternate.state.snapshot);assert.equal(r.saving.state.phase,"saving");assert.equal(r.failed.state.phase,"failed");assert.equal(r.failed.state.commitCount,0);assert.deepEqual(r.failed.state.snapshot,r.reviewed.state.snapshot);assert.equal(r.scheduled.state.phase,"scheduled");assert.equal(r.scheduled.state.commitCount,1);assert.equal(r.paused.state.phase,"paused");assert.equal(r.resumed.state.phase,"scheduled");assert.equal(r.canceled.state.phase,"review");assert.equal(r.canceled.state.commitCount,0)}}
};
function launch(args,timeout=50000){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),"anye-direct-render-"));
 const res=spawnSync(browser,["--headless=new","--no-first-run","--disable-extensions","--disable-background-networking","--user-data-dir="+profile,...args],{encoding:"utf8",timeout,maxBuffer:12*1024*1024});
 // Only delete the directory created for this exact invocation, not any user browser profile.
 const temp=path.resolve(os.tmpdir()),target=path.resolve(profile);
 if(path.dirname(target)===temp&&path.basename(target).startsWith("anye-direct-render-"))try{fs.rmSync(target,{recursive:true,force:true,maxRetries:1})}catch{}
 if(res.status!==0)throw Error("Direct browser failed: "+res.status+" "+res.error?.message+" "+res.stderr?.slice(-300));
 return res
}
const choose=process.argv.slice(2);for(const [name,item] of Object.entries(cases)){
 if(choose.length&&!choose.includes(name))continue;
 const out=path.join(root,"evaluation/knowledge-studies",name,"evidence");fs.mkdirSync(out,{recursive:true});
 const real=path.join(root,"kits/craft-studies",item.file);let source=fs.readFileSync(real,"utf8");if(name==="Promotion"){const asset=fs.readFileSync(path.join(root,"kits/craft-studies/promotion-assets/rill-hero.jpg")).toString("base64");source=source.replaceAll("promotion-assets/rill-hero.jpg","data:image/jpeg;base64,"+asset)}
 const errors='<script>window.anyeErrors=[];addEventListener("error",e=>anyeErrors.push(e.message||"error"));addEventListener("unhandledrejection",e=>anyeErrors.push(String(e.reason)))</script>';
 const probe='<script>setTimeout(async()=>{try{const result=await(async()=>{'+item.probe+'})();const e=document.createElement("pre");e.id="anye-probe";e.textContent=JSON.stringify({result,errors:window.anyeErrors});document.body.append(e)}catch(e){const p=document.createElement("pre");p.id="anye-probe";p.textContent=JSON.stringify({error:String(e)});document.body.append(p)}},180)</script>';
 const temp=path.join(out,".probe-"+process.pid+".html");fs.writeFileSync(temp,source.replace("</head>",errors+"</head>").replace("</body>",probe+"</body>"));
 const results=[];
 const wrapper=path.join(out,".frame-"+process.pid+".html"),shotWrapper=path.join(out,".frame-shot-"+process.pid+".html");
 const esc=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
 const frame=(content,withProbe,height=900)=>'<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#deded9}iframe{display:block;margin:14px auto;width:390px;height:'+height+'px;border:0;background:#fff}</style><iframe title="390px viewport" id="frame" srcdoc="'+esc(content)+'"></iframe>'+(withProbe?'<script>const timer=setInterval(()=>{const item=document.getElementById("frame").contentDocument.getElementById("anye-probe");if(item){const p=document.createElement("pre");p.id="anye-probe";p.textContent=item.textContent;document.body.append(p);clearInterval(timer)}},100)</script>':'');
 fs.writeFileSync(wrapper,frame(fs.readFileSync(temp,"utf8"),true));fs.writeFileSync(shotWrapper,frame(source,false));
 try{for(const [label,width,height] of [["desktop",1440,1050],["narrow",600,1050]]){
  const base=["--window-size="+width+","+height];
  const r=launch([...base,"--dump-dom","--virtual-time-budget=3000",pathToFileURL(label==="narrow"?wrapper:temp).href]);
  const raw=r.stdout.match(/<pre id="anye-probe">([^<]*)<\/pre>/)?.[1];assert.ok(raw,"DOM probe missing");
  const data=JSON.parse(raw.replaceAll("&amp;","&").replaceAll("&lt;","<").replaceAll("&gt;",">"));
  assert.ok(!data.error,data.error);assert.deepEqual(data.errors,[]);item.validate(data.result);if(label==="narrow")assert.equal(data.result.initial.viewport[0],390);
  const screenshot=path.join(out,"direct-"+label+".png");launch([...base,"--screenshot="+screenshot,pathToFileURL(label==="narrow"?shotWrapper:real).href]);const bytes=fs.readFileSync(screenshot);assert.equal(bytes.subarray(1,4).toString(),"PNG");
  const fullH=Math.min(4500,Math.ceil(data.result.initial.docHeight+100));
  const full=path.join(out,"direct-"+label+"-full.png");if(label==="narrow")fs.writeFileSync(shotWrapper,frame(source,false,Math.min(4380,Math.ceil(data.result.initial.docHeight+10))));
  launch(["--window-size="+width+","+fullH,"--screenshot="+full,pathToFileURL(label==="narrow"?shotWrapper:real).href]);const fullBytes=fs.readFileSync(full);assert.equal(fullBytes.subarray(1,4).toString(),"PNG");
  let alternateFull;
  if(name==="Promotion"){
    const alt=source.replace('setRoute("material");window.lab=', 'setRoute("ritual");window.lab=');
    assert.notEqual(alt,source,"alternate capture injection");
    const altFile=path.join(out,".alternate-shot-"+process.pid+".html"),altShot=path.join(out,"direct-"+label+"-ritual-full.png");
    const h=Math.min(4500,Math.ceil(data.result.alternate.docHeight+150));
    try{fs.writeFileSync(altFile,label==="narrow"?frame(alt,false,Math.ceil(data.result.alternate.docHeight+12)):alt);launch(["--window-size="+width+","+h,"--screenshot="+altShot,pathToFileURL(altFile).href]);const v=fs.readFileSync(altShot);assert.equal(v.subarray(1,4).toString(),"PNG");alternateFull=[v.readUInt32BE(16),v.readUInt32BE(20)]}finally{fs.unlinkSync(altFile)}
  }
  results.push({label,requested:[width,height],image:[bytes.readUInt32BE(16),bytes.readUInt32BE(20)],fullImage:[fullBytes.readUInt32BE(16),fullBytes.readUInt32BE(20)],alternateFull,...data.result,errors:data.errors});console.log(name,label,JSON.stringify({viewport:data.result.initial.viewport,image:results.at(-1).image,docWidth:data.result.initial.docWidth}))
 }}finally{fs.unlinkSync(temp);fs.unlinkSync(wrapper);fs.unlinkSync(shotWrapper)}
 fs.writeFileSync(path.join(out,"direct-browser-results.json"),JSON.stringify({status:"pass",method:"Chromium CLI dump-dom with control probe + separate default-state direct screenshots; narrow 390px same-origin iframe, not full mobile device emulation; browser stderr infrastructure warnings not audited; no human outcome/CLS",browser:path.basename(browser),results},null,2)+"\n");
}

