import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const {launchBrowser}=await import(process.env.ANYE_CDP_PATH?pathToFileURL(resolve(process.env.ANYE_CDP_PATH)).href:new URL('../../../../scripts/lib/cdp.mjs',import.meta.url).href);
const expected=JSON.parse(readFileSync(join(here,'results.json'),'utf8'));
const out=join(process.env.ANYE_EVIDENCE_OUT??join(here,'evidence'),'roles');mkdirSync(out,{recursive:true});
const browser=await launchBrowser();const checks=[];
try{for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844],['narrow',320,800]]){
 const page=await browser.openPage({width,height});
 await page.navigate(pathToFileURL(join(here,'index.html')).href);
 const check=(label,actual,want)=>{assert.deepEqual(actual,want,name+': '+label);checks.push({name,label,actual,passed:true});};
 check('all theme variants',await page.evalJS("document.querySelectorAll('.test-row').length"),expected.rows.length);
 check('all authored normal-text placements',await page.evalJS("document.querySelectorAll('.preview').length"),expected.rows.length*4);
 check('failed placements visibly labeled',await page.evalJS("document.querySelectorAll('.reading.fail').length"),expected.rows.flatMap(r=>r.pairs).filter(p=>!p.pass).length);
 check('no horizontal overflow',await page.evalJS('document.documentElement.scrollWidth<=innerWidth'),true);
 check('no sample clipped',await page.evalJS("Array.from(document.querySelectorAll('.preview,.name,.reading')).every(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)"),true);
 check('correct layout column count',await page.evalJS("getComputedStyle(document.querySelector('.test-row')).gridTemplateColumns.split(' ').length"),width>760?5:2);
 check('both color-control specimens rendered',await page.evalJS("Array.from(document.querySelectorAll('.contrast-surface')).every(el=>el.getBoundingClientRect().height>60)"),true);
 check('comparison surfaces align',await page.evalJS("(()=>{const [a,b]=document.querySelectorAll('.contrast-surface');const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();return Math.abs(ar.top-br.top)<=1&&Math.abs(ar.bottom-br.bottom)<=1})()"),true);
 check('no browser exceptions',page.getErrors().pageExceptions,[]);
 await page.screenshot(join(out,name+'.png'));
 if(name==='desktop')await page.screenshot(join(out,'desktop-full.png'),{fullPage:true});
 await page.close();
}}finally{await browser.close();writeFileSync(join(out,'browser-results.json'),JSON.stringify({browser:browser.binary,checks},null,2));}
console.log(checks.length+' browser assertions passed.');
