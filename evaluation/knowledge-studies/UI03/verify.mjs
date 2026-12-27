import {launchBrowser} from "../../../scripts/lib/cdp.mjs";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname,join} from "node:path";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url)),html=readFileSync(join(dir,"../../../kits/craft-studies/typography-optics.html"),"utf8"),out=join(dir,"evidence");mkdirSync(out,{recursive:true});
const browser=await launchBrowser(),results=[];
try{
 for(const [name,width,height] of [["desktop",1440,1050],["tablet",768,1024],["mobile",390,844]]){
  const page=await browser.openPage({width,height,mobile:name==="mobile"});const frame=await page.send("Page.getFrameTree");await page.send("Page.setDocumentContent",{frameId:frame.frameTree.frame.id,html});await new Promise(r=>setTimeout(r,400));
  const check=await page.evalJS("({viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth,rows:document.querySelectorAll('#bars .row').length,metrics:lab.renderLive(),reading:lab.readMetrics()})");
  assert.equal(check.overflow,false);assert.equal(check.rows,7);assert.ok(check.metrics.ink&&check.metrics.font);assert.ok(Math.abs(check.metrics.ink.inkCenter-check.metrics.ink.containerCenter)<.001);assert.ok(check.reading.zh.height>0&&check.reading.en.height>0);await page.screenshot(join(out,name+".png"),{fullPage:true});
  const changed=await page.evalJS("(()=>{const s=(id,value)=>{const e=document.getElementById(id);e.value=value;e.dispatchEvent(new Event('input'))};s('nominal',64);s('glyph','g');s('liveSize',64);s('readingSize',28);s('measure',180);document.getElementById('override').click();const data={value:document.getElementById('numSize').textContent,metrics:lab.renderLive(),reading:lab.readMetrics(),override:lab.getOverride(),overflow:document.documentElement.scrollWidth>innerWidth};return data})()");
  assert.equal(changed.value,"64 px");assert.equal(changed.override,true);assert.equal(changed.overflow,false);assert.ok(Math.abs(changed.metrics.ink.inkCenter-changed.metrics.ink.containerCenter)<.001);assert.ok(parseFloat(changed.reading.zh.lineHeight)>=42-.01);await page.screenshot(join(out,name+"-stress.png"),{fullPage:true});
  const errors=page.getErrors();assert.deepEqual(errors,{consoleErrors:[],pageExceptions:[]});results.push({name,check,changed,errors});await page.close()
 }
 writeFileSync(join(out,"browser-results.json"),JSON.stringify({date:"2026-12-27",status:"rendered and controls verified, no human reading outcome or CSS swap performance check",results},null,2)+"\n");console.log(JSON.stringify(results.map(r=>({name:r.name,check:r.check.viewport,overflow:r.check.overflow,stressOverflow:r.changed.overflow})),null,2))
}finally{await browser.close()}
