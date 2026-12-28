import assert from 'node:assert/strict';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
const here=dirname(fileURLToPath(import.meta.url));
const cdpPath=process.env.ANYE_CDP_PATH?pathToFileURL(resolve(process.env.ANYE_CDP_PATH)).href:new URL('../../../scripts/lib/cdp.mjs',import.meta.url).href;
const {launchBrowser}=await import(cdpPath);
const out=join(process.env.ANYE_EVIDENCE_OUT??join(here,'evidence'),'edition-desk');mkdirSync(out,{recursive:true});
const pkg=JSON.parse(readFileSync(join(here,'node_modules/@tanstack/table-core/package.json'),'utf8'));
assert.equal(pkg.version,'8.21.3');assert.equal(pkg.license,'MIT');
const target=pathToFileURL(join(here,'index.html')).href;
const browser=await launchBrowser();const results=[];
const check=(label,actual,expected)=>{assert.deepEqual(actual,expected,label);results.push({label,passed:true,actual});};
async function click(page,selector){const point=await page.evalJS(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('missing selector');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await page.send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await page.send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});}
async function space(page, selector){await page.evalJS(`document.querySelector(${JSON.stringify(selector)}).focus()`);await page.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});await page.send('Input.dispatchKeyEvent',{type:'char',key:' ',code:'Space',text:' ',unmodifiedText:' ',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});await page.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});}
const text=(page,id)=>page.evalJS(`document.getElementById(${JSON.stringify(id)}).textContent`);
try{
 for(const [name,width,height] of [['desktop',1440,1000],['tablet',820,1000],['mobile',390,844]]){
  const page=await browser.openPage({width,height,reducedMotion:name==='mobile'});
  await page.navigate(target);
  await page.evalJS(`(()=>{try{localStorage.removeItem('fieldnotes-edition04-v1')}catch{};})()`);await page.navigate(target);
  check(`${name}: runtime loaded`,await page.evalJS(`document.documentElement.dataset.ready==='true'&&typeof TableCore.createTable==='function'`),true);
  check(`${name}: no overflow`,await page.evalJS('document.documentElement.scrollWidth<=innerWidth'),true);
  check(`${name}: expanded checkbox hit area`,await page.evalJS(`Array.from(document.querySelectorAll('td.check-cell label')).every(el=>{const r=el.getBoundingClientRect();return r.width>=24&&r.height>=44})`),true);
  if(name==='mobile')check('mobile: lineup aligns to inventory edges',await page.evalJS(`(()=>{const a=document.querySelector('.inventory').getBoundingClientRect(),b=document.querySelector('.lineup').getBoundingClientRect();return Math.abs(a.left-b.left)<1&&Math.abs(a.right-b.right)<1})()`),true);
  check(`${name}: exactly loaded declared typography`,await page.evalJS(`Array.from(document.fonts).filter(f=>f.status==='loaded').length`),4);
  check(`${name}: initial allocation`,await text(page,'selected-words'),'3,180');
  check(`${name}: initial count`,await text(page,'selection-count'),'2 / 3');
  check(`${name}: only ready rows selectable`,await page.evalJS(`document.querySelectorAll('#stories input:disabled').length`),6);
  await page.screenshot(join(out,`${name}-initial.png`),{fullPage:true});
  if(name==='mobile')await page.screenshot(join(out,'mobile-viewport.png'));
  await click(page,'[data-filter="Editing"]');
  check(`${name}: editing filter`,await page.evalJS(`document.querySelectorAll('[data-row]').length`),4);
  check(`${name}: hidden selection retained`,await text(page,'table-status'),'2 selected · 2 outside this view');
  await click(page,'[data-filter="Ready"]');
  check(`${name}: ready filter`,await page.evalJS(`document.querySelectorAll('[data-row]').length`),6);
  await click(page,'[data-sort="words"]');
  const sorted=await page.evalJS(`Array.from(document.querySelectorAll('td.words'),el=>Number(el.textContent.replaceAll(',','')))`);
  check(`${name}: sorting is monotonic`,sorted.every((n,i)=>i===0||n<=sorted[i-1])||sorted.every((n,i)=>i===0||n>=sorted[i-1]),true);
  check(`${name}: sort preserves row identities`,await page.evalJS(`document.querySelector('[data-select-id="seed"]').checked&&document.querySelector('[data-select-id="canal"]').checked`),true);
  await click(page,'[data-select-id="maps"]');
  check(`${name}: over budget counted`,await text(page,'selected-words'),'5,160');
  check(`${name}: invalid save disabled`,await page.evalJS(`document.querySelector('#save').disabled`),true);
  await click(page,'[data-remove="maps"]');
  check(`${name}: removed story also unchecked`,await page.evalJS(`!document.querySelector('[data-select-id="maps"]').checked`),true);
  await space(page,'[data-select-id="stairs"]');
  check(`${name}: keyboard selection`,await text(page,'selected-words'),'4,050');
  check(`${name}: valid save enabled`,await page.evalJS(`!document.querySelector('#save').disabled`),true);
  await page.screenshot(join(out,`${name}-valid.png`),{fullPage:true});
  if(name==='mobile'){
    await click(page,'.mobile-summary a');
    await page.evalJS('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
    check('mobile: review link exposes entire save action above fixed summary',await page.evalJS(`(()=>{const s=document.querySelector('#save').getBoundingClientRect(),m=document.querySelector('.mobile-summary').getBoundingClientRect();return s.top>=0&&s.bottom<=m.top})()`),true);
    await page.screenshot(join(out,'mobile-lineup-viewport.png'));
  }
  await click(page,'#save');
  check(`${name}: saved locally`,await text(page,'save-status'),'Saved locally');
  await page.navigate(target);
  check(`${name}: persisted after reload`,await text(page,'selected-words'),'4,050');
  await page.evalJS(`(()=>{const q=document.querySelector('#query');q.value='canal';q.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  check(`${name}: search + hidden selection`,await text(page,'table-status'),'3 selected · 2 outside this view');
  await page.evalJS(`(()=>{const q=document.querySelector('#query');q.value='not-a-story';q.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  check(`${name}: empty state`,await page.evalJS(`document.querySelector('.empty')?.textContent.startsWith('No stories match')`),true);
  await click(page,'#clear');
  check(`${name}: clear selection with active filters`,await text(page,'selected-words'),'0');
  check(`${name}: save guard after clear`,await page.evalJS('document.querySelector("#save").disabled'),true);
  if(name==='mobile')check('mobile: reduced-motion meter instant',await page.evalJS(`getComputedStyle(document.querySelector('#meter-fill')).transitionDuration`),'0s');
  check(`${name}: no browser exceptions`,page.getErrors().pageExceptions,[]);
  await page.close();
 }
}finally{await browser.close();writeFileSync(join(out,'results.json'),JSON.stringify({package:pkg.version,browser:browser.binary,checks:results},null,2));console.log(`${results.length} checks passed; evidence: ${out}`);}
