import {launchBrowser} from "../../../scripts/lib/cdp.mjs";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname,join} from "node:path";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url));
const html=readFileSync(join(dir,"../../../kits/craft-studies/visual-hierarchy.html"),"utf8");
const out=process.env.ANYE_EVIDENCE_OUT?join(process.env.ANYE_EVIDENCE_OUT,"UI01"):join(dir,"evidence");mkdirSync(out,{recursive:true});
const browser=await launchBrowser();const results=[];
try{
 for(const [name,width,height] of [["desktop",1440,1050],["tablet",768,1024],["mobile",390,844]]){
  const page=await browser.openPage({width,height,mobile:name==="mobile"});
  const frame=await page.send("Page.getFrameTree");await page.send("Page.setDocumentContent",{frameId:frame.frameTree.frame.id,html});
  await new Promise(r=>setTimeout(r,350));
  const initial=await page.evalJS("(()=>{const specimens=Array.from(document.querySelectorAll('.specimen'),p=>{const board=p.querySelector('.board'),origin=board.getBoundingClientRect();return{variant:p.dataset.variant,tiles:Array.from(board.querySelectorAll('.tile'),t=>{const r=t.getBoundingClientRect(),style=getComputedStyle(t),metric=getComputedStyle(t.querySelector('.metric'));return{id:t.dataset.metric,text:t.textContent,highlight:t.dataset.highlight,rect:[r.x-origin.x,r.y-origin.y,r.width,r.height].map(n=>Math.round(n*100)/100),font:metric.fontSize,bg:style.backgroundColor}})}});return {viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,specimens}})()");
  assert.equal(initial.overflow,false);
  assert.deepEqual(initial.specimens.map(p=>p.tiles.filter(t=>t.highlight==="true").map(t=>t.id)),[[],["pending"],["duration"]]);
  const base=initial.specimens[0].tiles;
  for(const other of initial.specimens.slice(1))for(let i=0;i<base.length;i++){
   const a=base[i],b=other.tiles[i];assert.deepEqual([a.id,a.text,a.font],[b.id,b.text,b.font]);assert.ok(a.rect.every((x,j)=>Math.abs(x-b.rect[j])<=.05),"subpixel geometry changed");
  }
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
    const idleHeight=await page.evalJS("document.querySelector('.pilot').getBoundingClientRect().height");
    assert.ok(idleHeight<150,"Idle state still reserves an unused trial area");
  }
  await page.screenshot(join(out,name+".png"),{fullPage:true});
  const controls=await page.evalJS("(()=>{document.querySelector('#taskDuration').click();document.querySelector('#explain').click();document.querySelector('#blur').click();return {title:document.querySelector('#taskTitle').textContent,hypothesis:document.querySelector('#interpretation').textContent,blur:getComputedStyle(document.querySelector('.previewboard')).filter,explainVisible:!document.querySelector('#interpretation').hidden}})()");
  assert.ok(controls.title.includes("采集时长"));assert.ok(controls.hypothesis.includes("C / 采集优先"));assert.ok(controls.blur.includes("blur"));assert.equal(controls.explainVisible,true);
  await page.screenshot(join(out,name+"-coarse.png"),{fullPage:true});
  const pilot=await page.evalJS("(()=>{document.querySelector('#start').click();for(let i=0;i<12;i++){const s=lab.getState();document.querySelector('#reveal').click();document.querySelector('#trialBoard [data-metric='+s.trials[s.index].taskId+']').click()}const state=lab.getState();return{finished:!state.active,count:state.answers.length,allSyntheticCorrect:state.answers.every(a=>a.correct),visible:!document.querySelector('#results').hidden,export:!document.querySelector('#export').hidden,conditionCounts:lab.summarize(state.answers).map(s=>[s.condition,s.count])}})()");
  assert.equal(pilot.finished,true);assert.equal(pilot.count,12);assert.equal(pilot.allSyntheticCorrect,true);assert.equal(pilot.visible,true);assert.equal(pilot.export,true);
  assert.deepEqual(pilot.conditionCounts,[["neutral",4],["matched",4],["conflict",4]]);
  const reset=await page.evalJS("(()=>{document.querySelector('#start').click();document.querySelector('#stop').click();return {complete:!lab.getState().active,count:lab.getState().answers.length,exportHidden:document.querySelector('#export').hidden}})()");
  assert.deepEqual(reset,{complete:true,count:0,exportHidden:true});
  const errors=page.getErrors();assert.deepEqual(errors,{consoleErrors:[],pageExceptions:[]});
  results.push({name,initial,headingLines,controls,pilot:{count:12,conditionCounts:pilot.conditionCounts,source:"synthetic click-path only, not participant"},reset,errors});await page.close()
 }
 writeFileSync(join(out,"results.json"),JSON.stringify({date:new Date().toISOString(),status:"render and interactions verified; no participant data",results},null,2)+"\n");
 console.log(JSON.stringify(results.map(r=>({name:r.name,viewport:r.initial.viewport,overflow:r.initial.overflow,headingLines:r.headingLines,pilot:r.pilot})),null,2))
}finally{await browser.close()}
