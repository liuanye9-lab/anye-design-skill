import { launchBrowser } from "../../scripts/lib/cdp.mjs";
import { readFileSync,writeFileSync,mkdirSync } from "node:fs";
import { resolve } from "node:path";
import {fileURLToPath} from "node:url";
const base=resolve(fileURLToPath(new URL(".",import.meta.url))), mapping={a:"a",b:"b"};
mkdirSync(base+"/renders",{recursive:true});
const hero="data:image/jpeg;base64,"+readFileSync(base+"/assets/hero.jpg").toString("base64");
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await launchBrowser();
const notes=[];
try{
for(const [label,suffix] of Object.entries(mapping).filter(([l,s])=>!process.argv[2]||s===process.argv[2])){
 const html=readFileSync(base+"/candidate-"+suffix+"/index.html","utf8").replaceAll("../assets/hero.jpg",hero);
 for(const [device,width,height] of [["desktop",1440,900],["mobile",390,844]]){
  const p=await browser.openPage({width,height,mobile:device==="mobile"});
  try{
   const frame=await p.send("Page.getFrameTree");
   await p.send("Page.setDocumentContent",{frameId:frame.frameTree.frame.id,html});
   await p.evalJS("document.fonts.ready.then(()=>true)");
   await delay(900);
   const details=await p.evalJS(`({title:document.title,mainHeading:document.querySelector("h1")?.innerText, viewport:[innerWidth,innerHeight], scrollWidth:document.documentElement.scrollWidth, height:document.documentElement.scrollHeight, images:[...document.images].map(i=>({ok:i.complete&&i.naturalWidth>0,w:i.naturalWidth,alt:i.alt})), controls:[...document.querySelectorAll("button,input,select,[role=button],[role=radio]")].map(e=>({tag:e.tagName,text:(e.innerText||"").slice(0,120),id:e.id,aria:e.getAttribute("aria-label"),pressed:e.getAttribute("aria-pressed"),checked:e.getAttribute("aria-checked"),type:e.type})), links:[...document.querySelectorAll("a[href^='#']")].map(e=>({label:e.innerText,href:e.getAttribute("href"),valid:e.hash&&!!document.querySelector(e.hash)}))})`);
   const save=async(name,options={})=>{const result=await p.send("Page.captureScreenshot",{format:"jpeg",quality:83,fromSurface:true,...options});writeFileSync(base+"/renders/"+label+"-"+device+"-"+name+".jpg",Buffer.from(result.data,"base64"));};
   await save("fold");
   await p.setMedia({reducedMotion:true});
   const reduced=await p.evalJS("matchMedia('(prefers-reduced-motion: reduce)').matches");
   await p.evalJS("window.scrollTo({top:0,behavior:'instant'});true");
   for(let y=height-70;y<details.height;y+=height-70){await p.evalJS("window.scrollTo({top:"+y+",behavior:'instant'});true");await delay(40)}
   await p.evalJS("window.scrollTo({top:0,behavior:'instant'});true");await delay(250);
   // Full-page shot scales CSS pixels without altering layout. No cap on content height.
   await save("full",{clip:{x:0,y:0,width,height:details.height,scale:device==="desktop"?0.55:0.85},captureBeyondViewport:true});
   const state = () => p.evalJS(`({selected:[...document.querySelectorAll("input[type=radio]:checked")].map(e=>e.value),pressed:[...document.querySelectorAll("button[aria-pressed=true],[role=radio][aria-checked=true]")].map(e=>e.innerText),status:[...document.querySelectorAll("[role=status],[aria-live]")].map(e=>e.innerText),stage:document.querySelector("[data-level]")?.getAttribute("data-level"),glow:[...document.querySelectorAll(".wall-light,.lamp-glow,.desk-light")].map(e=>({opacity:getComputedStyle(e).opacity,transition:getComputedStyle(e).transitionDuration}))})`);
const before=await state();
const focused=await p.evalJS(`(()=>{const e=document.querySelector("input[type=radio]:checked");if(!e)return false;e.focus();return document.activeElement===e})()`);
await save("interaction-before"); if(focused){await p.send("Input.dispatchKeyEvent",{type:"rawKeyDown",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39,nativeVirtualKeyCode:39});await p.send("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39,nativeVirtualKeyCode:39});}
else {await p.evalJS(`(()=>{const options=[...document.querySelectorAll("button[aria-pressed],[role=radio]")];const target=options.find(x=>x.getAttribute("aria-pressed")==="false"||x.getAttribute("aria-checked")==="false");if(target)target.click();return !!target})()`)}
await delay(250);
const after=await state();
const changed=JSON.stringify(before)!==JSON.stringify(after);
await save("interaction");
notes.push({label,device,details,reducedMediaMatches:reduced,interaction:{focused,keyboard:focused,before,after,changed},errors:p.getErrors()});
  }finally{await p.close()}
 }
}
}finally{await browser.close();writeFileSync(base+"/renders/initial-checks-"+(process.argv[2]||"all")+".json",JSON.stringify(notes,null,2));}
console.log(JSON.stringify(notes,null,2));




