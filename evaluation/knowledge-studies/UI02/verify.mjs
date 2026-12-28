import { launchBrowser } from "../../../scripts/lib/cdp.mjs";
import { readFileSync,writeFileSync,mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname,join } from "node:path";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url));
const html=readFileSync(join(dir,"../../../kits/craft-studies/spatial-grouping.html"),"utf8");
const out=process.env.ANYE_EVIDENCE_OUT?join(process.env.ANYE_EVIDENCE_OUT,"UI02"):join(dir,"evidence");mkdirSync(out,{recursive:true});
const browser=await launchBrowser();
const results=[];
try{
 for(const [name,width,height] of [["desktop",1440,1050],["mobile",390,844],["tablet",768,1024]]){
  const page=await browser.openPage({width,height,mobile:name==="mobile"});
  const frame=await page.send("Page.getFrameTree");
  await page.send("Page.setDocumentContent",{frameId:frame.frameTree.frame.id,html});
  await new Promise(r=>setTimeout(r,350));
  const check=await page.evalJS("({metrics:lab.metrics(),viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,table:lab.densityMetrics()})");
  assert.equal(check.overflow,false);
  assert.deepEqual(check.metrics.map(m=>m.inside),[[16,16,16],[8,8,8],[24,24,24]]);
  assert.deepEqual(check.metrics.map(m=>m.outside),[[16,16],[28,28],[4,4]]);
  assert.deepEqual(check.metrics.map(m=>m.total),[80,80,80]);
  assert.equal(new Set(check.metrics.map(m=>m.contentHeight)).size,1);
  // Regression for the orphaned Chinese heading glyph seen in actual 390px screenshots.
  // This is intentionally scoped to these plain-text study headings; not a global typography scoring formula.
  const headingLines=await page.evalJS(`Array.from(document.querySelectorAll('.sec-head h2'),h=>{
    const node=h.firstChild, lines=new Map(), range=document.createRange();
    for(let i=0;i<node.textContent.length;i++){
      range.setStart(node,i);range.setEnd(node,i+1);
      const r=range.getBoundingClientRect(),key=Math.round(r.top);
      lines.set(key,(lines.get(key)||'')+node.textContent[i]);
    }
    return Array.from(lines.values());
  })`);
  for(const lines of headingLines)assert.ok(lines.length<2||lines.every(line=>line.trim().length>1),"Heading has a one-glyph line: "+JSON.stringify(lines));
  if(name==="mobile"){
    const idleHeight=await page.evalJS("document.querySelector('.testspace').getBoundingClientRect().height");
    assert.ok(idleHeight<150,"Idle state still reserves an unused trial area");
  }
  await page.screenshot(join(out,name+".png"),{fullPage:true});
  const interaction=await page.evalJS("(()=>{const positions=()=>Array.from(document.querySelectorAll('.dot'),d=>{const r=d.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});const before=positions();document.querySelector('#rulers').click();let measured=lab.metrics();const rulers=[...document.querySelectorAll('.ruler')].filter(r=>getComputedStyle(r).display!=='none').length;document.querySelector('#region').click();const after=positions();const common=document.querySelector('#cueView').classList.contains('region-on');const relaxed=lab.density('open');const compact=lab.density('compact');return {before,after,common,relaxed,compact,measured,rulers}})()");
  assert.equal(interaction.rulers,15);
  assert.equal(interaction.common,true);
  // Measurement toggle might reflow on tablet; dots compare after changing its ancestor height? compare relative positions, not absolute page y.
  const rel = positions=>positions.map(([x,y,w,h])=>[x-positions[0][0],y-positions[0][1],w,h]);
  assert.deepEqual(rel(interaction.before),rel(interaction.after));
  assert.deepEqual(interaction.measured.map(m=>m.total),[80,80,80]);
  assert.ok(interaction.compact.rowHeight<interaction.relaxed.rowHeight);
  assert.ok(interaction.compact.fullyVisible>interaction.relaxed.fullyVisible);
  await page.screenshot(join(out,name+"-annotated.png"),{fullPage:true});
  const pilot=await page.evalJS("(()=>{document.querySelector('#start').click();for(let i=0;i<6;i++){document.querySelector('#choices button').click()}const result=lab.getState();return {result,complete:!document.querySelector('#results').hidden,visibleExport:!document.querySelector('#export').hidden}})()");
  assert.equal(pilot.complete,true);assert.equal(pilot.visibleExport,true);assert.equal(pilot.result.answers.length,6);assert.equal(pilot.result.active,false);
  assert.deepEqual(Object.fromEntries(["equal","grouped","reversed"].map(id=>[id,pilot.result.answers.filter(a=>a.condition===id).length])),{equal:2,grouped:2,reversed:2});
  const restart=await page.evalJS("(()=>{document.querySelector('#start').click();return lab.getState()})()");
  assert.equal(restart.active,true);assert.equal(restart.answers.length,0);
  const errors=page.getErrors();assert.deepEqual(errors,{consoleErrors:[],pageExceptions:[]});
  results.push({name,check,headingLines,measurement:{measured:interaction.measured,visibleRulers:interaction.rulers},unchangedDotGeometry:true,commonRegionEnabled:interaction.common,density:{compact:interaction.compact,relaxed:interaction.relaxed},pilot:{trials:6,conditions:"two per condition",completed:true,restart:true,source:"synthetic click-path test, not a human result"},errors});
  await page.close();
 }
 writeFileSync(join(out,"results.json"),JSON.stringify({date:new Date().toISOString(),result:"rendered and interaction verified; no human observation collected",results},null,2)+"\n");
 console.log(JSON.stringify(results.map(r=>({name:r.name,viewport:r.check.viewport,headingLines:r.headingLines,metrics:r.check.metrics,density:r.density,pilot:r.pilot})),null,2))
}finally{await browser.close()}
