/** Actual Chromium proof for the original fictional exhibition website.
 * Does not claim independent generation, human taste, real event or bookings.
 */
import {launchBrowser} from "../../../../scripts/lib/cdp.mjs";
import {fileURLToPath,pathToFileURL} from "node:url";
import {dirname,resolve,join} from "node:path";
import {mkdirSync,writeFileSync,readFileSync} from "node:fs";
import assert from "node:assert/strict";
const dir=dirname(fileURLToPath(import.meta.url));
const root=process.env.ANYE_EVIDENCE_OUT?resolve(process.env.ANYE_EVIDENCE_OUT,"low-water"):resolve(dir,"../evidence/site");
mkdirSync(root,{recursive:true});
const browser=await launchBrowser(),results=[];
const inspect=`(()=>{
 const bounds=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
 const photo=document.querySelector(".hero-image img"),f=document.querySelector(".filters"),count=document.getElementById("count");
 return {viewport:[innerWidth,innerHeight],scrollWidth:document.documentElement.scrollWidth,bodyHeight:document.documentElement.scrollHeight,
  image:{loaded:photo.complete&&photo.naturalWidth>0,natural:[photo.naturalWidth,photo.naturalHeight],rect:bounds(photo),objectPosition:getComputedStyle(photo).objectPosition},
  fontFaces:[...document.fonts].map(x=>({family:x.family,weight:x.weight,status:x.status})),title:[...document.querySelectorAll("h1 span")].map(bounds),heroCopy:bounds(document.querySelector(".hero-copy")),
  selected:[...f.querySelectorAll("button[aria-pressed=true]")].map(b=>b.dataset.day),visible:[...document.querySelectorAll(".session:not([hidden])")].map(x=>x.dataset.session),
  open:[...document.querySelectorAll(".session[open]:not([hidden])")].map(x=>x.dataset.session),count:count.textContent,
  motionDuration:getComputedStyle(document.querySelector(".waterline")).transitionDuration,hash:location.hash};
})()`;
const expectViewport=(s,w,h)=>{
 assert.deepEqual(s.viewport,[w,h]);assert.ok(s.scrollWidth<=w,"horizontal overflow");
 assert.ok(s.image.loaded);assert.deepEqual(s.image.natural,[1122,1402]);assert.ok(s.image.rect.width>200);
 assert.ok(s.fontFaces.filter(x=>x.status==="loaded").length>=3,"Font faces not loaded");
 for(const a of s.title)assert.ok(a.left>=s.heroCopy.left-1&&a.right<=s.heroCopy.right+1,"Title outside its column");
};
try{
 for(const [name,width,height] of [["desktop",1440,1000],["tablet",768,1024],["mobile",390,844]]){
  const page=await browser.openPage({width,height,mobile:name==="mobile"});
  try{
   await page.navigate(pathToFileURL(resolve(dir,"index.html")).href);
   const initial=await page.evalJS(inspect);expectViewport(initial,width,height);
   assert.deepEqual(initial.selected,["all"]);assert.equal(initial.visible.length,5);assert.equal(initial.count,"5 sessions");
   await page.screenshot(join(root,name+"-viewport.png"));
   await page.screenshot(join(root,name+"-full.png"),{fullPage:true});
   await page.evalJS('document.querySelector(".hero-visit a").click()');
   const anchored=await page.evalJS(inspect);assert.equal(anchored.hash,"#programme");
   // Rapid filter changes must settle on the last actual state without stale content.
   await page.evalJS('document.querySelector("[data-day=sat]").click();document.querySelector("[data-day=sun]").click();document.querySelector("[data-day=mon]").click()');
   const monday=await page.evalJS(inspect);expectViewport(monday,width,height);
   assert.deepEqual(monday.selected,["mon"]);assert.deepEqual(monday.visible,["closing"]);assert.equal(monday.count,"1 session");
   await page.evalJS('document.querySelector("[data-day=sat]").click();document.querySelector("[data-session=walk] summary").click()');
   const saturday=await page.evalJS(inspect);assert.deepEqual(saturday.visible,["walk","reading"]);assert.deepEqual(saturday.open,["walk"]);
   // Retain expanded decision context when a day is hidden, then restored.
   await page.evalJS('document.querySelector("[data-day=sun]").click();document.querySelector("[data-day=sat]").click()');
   const restored=await page.evalJS(inspect);assert.deepEqual(restored.open,["walk"]);assert.equal(restored.count,"2 sessions");
   await new Promise(r=>setTimeout(r,280));
   await page.screenshot(join(root,name+"-programme.png"));
   // A real keyboard activation of the focused All Days button.
   await page.evalJS('document.querySelector("[data-day=all]").focus()');
   await page.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
   await page.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
   await new Promise(r=>setTimeout(r,30));
   const keyboard=await page.evalJS(inspect);assert.deepEqual(keyboard.selected,["all"]);assert.equal(keyboard.visible.length,5);
   await page.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
   const reduced=await page.evalJS(inspect);assert.ok(reduced.motionDuration.split(",").every(x=>parseFloat(x)===0),"Waterline animation not disabled");
   const errors=page.getErrors();assert.deepEqual(errors,{consoleErrors:[],pageExceptions:[]});
   results.push({name,initial,anchored,monday,saturday,restored,keyboard,reduced,errors});
   console.log(JSON.stringify({name,viewport:initial.viewport,imageLoaded:initial.image.loaded,fonts:initial.fontFaces.map(x=>x.status),horizontalOverflow:false,monday:monday.visible,saturday:saturday.visible,restored:restored.open,keyboard:keyboard.selected,reduced:reduced.motionDuration}));
  }finally{await page.close()}
 }
 const files=results.flatMap(r=>["viewport","full","programme"].map(k=>join(root,r.name+"-"+k+".png")));
 for(const p of files)assert.equal(readFileSync(p).subarray(1,4).toString(),"PNG");
 writeFileSync(join(root,"results.json"),JSON.stringify({date:new Date().toISOString(),status:"actual browser behavior tested",method:"Chromium CDP; synthetic interaction task, not human preference",results},null,2)+"\n");
}finally{await browser.close()}
