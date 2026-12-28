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
 const photo=document.querySelector(".hero-image img"),imageRect=bounds(photo),style=getComputedStyle(photo),f=document.querySelector(".filters"),count=document.getElementById("count");
 const natural=[photo.naturalWidth,photo.naturalHeight],scale=Math.max(imageRect.width/natural[0],imageRect.height/natural[1]);
 const [ox,oy]=style.objectPosition.split(" ").map(v=>parseFloat(v)/100);
 const src={left:(natural[0]-imageRect.width/scale)*ox,top:(natural[1]-imageRect.height/scale)*oy,width:imageRect.width/scale,height:imageRect.height/scale};
 // Approximate observed source-space region of the raincoat wearer, deliberately
 // tied to this one asset, not a global rule that any other image be uncropped.
 const subject={left:natural[0]*.69,right:natural[0]*.75,top:natural[1]*.16,bottom:natural[1]*.245};
 const subjectVisible=subject.left>=src.left-.1&&subject.right<=src.left+src.width+.1&&subject.top>=src.top-.1&&subject.bottom<=src.top+src.height+.1;
 return {viewport:[innerWidth,innerHeight],scrollWidth:document.documentElement.scrollWidth,bodyHeight:document.documentElement.scrollHeight,
  image:{loaded:photo.complete&&photo.naturalWidth>0,natural:[photo.naturalWidth,photo.naturalHeight],rect:imageRect,objectPosition:style.objectPosition,objectFit:style.objectFit,sourceCrop:src,subject,subjectVisible},
  fontFaces:[...document.fonts].map(x=>({family:x.family,weight:x.weight,status:x.status})),title:[...document.querySelectorAll("h1 span")].map(bounds),heroCopy:bounds(document.querySelector(".hero-copy")),
  selected:[...f.querySelectorAll("button[aria-pressed=true]")].map(b=>b.dataset.day),visible:[...document.querySelectorAll(".session:not([hidden])")].map(x=>x.dataset.session),
  open:[...document.querySelectorAll(".session[open]:not([hidden])")].map(x=>x.dataset.session),count:count.textContent,
  motionDuration:getComputedStyle(document.querySelector(".waterline")).transitionDuration,hash:location.hash};
})()`;
const expectViewport=(s,w,h)=>{
 assert.deepEqual(s.viewport,[w,h]);assert.ok(s.scrollWidth<=w,"horizontal overflow");
 assert.ok(s.image.loaded);assert.deepEqual(s.image.natural,[1122,1402]);assert.ok(s.image.rect.width>200);assert.equal(s.image.objectFit,"cover");assert.equal(s.image.subjectVisible,true,"Observed human subject cropped out");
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
   // Native Space activation on a focused HTML button, sent as actual CDP
   // keyboard input. Bring the target to the front and verify real focus first.
   await page.send("Page.bringToFront");
   const focus=await page.evalJS(`(()=>{window.__keyboardProbe=[];const target=document.querySelector("[data-day=all]");for(const type of ["keydown","keyup","click"])target.addEventListener(type,e=>window.__keyboardProbe.push({type,key:e.key??null,trusted:e.isTrusted}));target.focus();return document.activeElement.dataset.day})()`);
   assert.equal(focus,"all","Actual keyboard focus did not reach the All days button");
   await page.send("Input.dispatchKeyEvent",{type:"rawKeyDown",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
   await page.send("Input.dispatchKeyEvent",{type:"keyUp",key:" ",code:"Space",windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
   await new Promise(r=>setTimeout(r,100));
   const keyboard=await page.evalJS(inspect),keyboardEvents=await page.evalJS("window.__keyboardProbe");
   assert.deepEqual(keyboard.selected,["all"],"Native keyboard activation: "+JSON.stringify(keyboardEvents));assert.equal(keyboard.visible.length,5);
   assert.ok(keyboardEvents.some(e=>e.type==="click"&&e.trusted),"Expected real trusted keyboard-generated click");
   await page.send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
   const reduced=await page.evalJS(inspect);assert.ok(reduced.motionDuration.split(",").every(x=>parseFloat(x)===0),"Waterline animation not disabled");
   const errors=page.getErrors();assert.deepEqual(errors,{consoleErrors:[],pageExceptions:[]});
   results.push({name,initial,anchored,monday,saturday,restored,keyboard,keyboardEvents,reduced,errors});
   console.log(JSON.stringify({name,viewport:initial.viewport,imageLoaded:initial.image.loaded,fonts:initial.fontFaces.map(x=>x.status),horizontalOverflow:false,monday:monday.visible,saturday:saturday.visible,restored:restored.open,keyboard:keyboard.selected,keyboardEvents,subjectVisible:initial.image.subjectVisible,reduced:reduced.motionDuration}));
  }finally{await page.close()}
 }
 const files=results.flatMap(r=>["viewport","full","programme"].map(k=>join(root,r.name+"-"+k+".png")));
 for(const p of files)assert.equal(readFileSync(p).subarray(1,4).toString(),"PNG");
 writeFileSync(join(root,"results.json"),JSON.stringify({date:new Date().toISOString(),status:"actual browser behavior tested",method:"Chromium CDP; synthetic interaction task, not human preference",results},null,2)+"\n");
}finally{await browser.close()}
