/**
 * Read static/default-instance OpenType font geometry without a browser or native dependency.
 * No font binaries, glyph outlines, or absolute local paths are emitted. This is not a shaper/rasterizer.
 * WOFF2: read untransformed tables only; transformed outlines are intentionally not reconstructed.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync } from "node:zlib";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const KNOWN = ["cmap","head","hhea","hmtx","maxp","name","OS/2","post","cvt ","fpgm","glyf","loca","prep","CFF ","VORG","EBDT","EBLC","gasp","hdmx","kern","LTSH","PCLT","VDMX","vhea","vmtx","BASE","GDEF","GPOS","GSUB","EBSC","JSTF","MATH","CBDT","CBLC","COLR","CPAL","SVG ","sbix","acnt","avar","bdat","bloc","bsln","cvar","fdsc","feat","fmtx","fvar","gvar","hsty","just","lcar","mort","morx","opbd","prop","trak","Zapf","Silf","Glat","Gloc","Feat","Sill"];
const tag = (b,o)=>b.toString("ascii",o,o+4);
const u16=(b,o)=>b.readUInt16BE(o),s16=(b,o)=>b.readInt16BE(o),u32=(b,o)=>b.readUInt32BE(o);
const fixed=(b,o)=>b.readInt32BE(o)/65536;
const round=(n,d=4)=>Number(n.toFixed(d));

function prefix128(b,p) {
 let v=0;
 for(let i=0;i<5;i++){
  const c=b[p.pos++];
  assert.ok(c!==undefined && !(i===0&&c===0x80),"Invalid UIntBase128");
  v=v*128+(c&127);assert.ok(v<=0xffffffff,"Invalid UIntBase128 length");
  if(!(c&128))return v;
 }
 throw Error("Invalid UIntBase128 length");
}
function getTables(b,face=0) {
 const tables=new Map();
 if(tag(b,0)==="wOF2"){
  assert.equal(face,0,"WOFF2 collection/face selection not implemented");
  assert.notEqual(tag(b,4),"ttcf","WOFF2 collections not supported");
  assert.equal(u32(b,8),b.length,"WOFF2 length mismatch");
  const count=u16(b,12),compressedLength=u32(b,20),p={pos:48},entries=[];
  for(let i=0;i<count;i++){
   const flags=b[p.pos++],kind=flags&63,version=flags>>>6;
   const t=kind===63?tag(b,p.pos):KNOWN[kind];if(kind===63)p.pos+=4;
   const original=prefix128(b,p);
   const transformed=t==="glyf"||t==="loca"?version!==3:version!==0;
   const length=transformed?prefix128(b,p):original;
   entries.push({t,transformed,length});
  }
  const data=brotliDecompressSync(b.subarray(p.pos,p.pos+compressedLength));
  let offset=0;
  for(const {t,transformed,length} of entries){
   assert.ok(offset+length<=data.length,"WOFF2 table exceeds data");
   if(!transformed)tables.set(t,data.subarray(offset,offset+length));
   offset+=length;
  }
  assert.equal(offset,data.length,"WOFF2 decompressed length mismatch");
  return {format:"woff2",tables};
 }
 let base=0,format="sfnt";
 if(tag(b,0)==="ttcf"){
  const count=u32(b,8);assert.ok(face>=0&&face<count,"Invalid TTC face");
  base=u32(b,12+face*4);format="ttc";
 }else assert.equal(face,0,"Face index only applies to TTC collections");
 assert.ok(tag(b,base)==="OTTO"||u32(b,base)===0x00010000||tag(b,base)==="true","Unsupported OpenType signature");
 const count=u16(b,base+4);
 for(let i=0;i<count;i++){
  const p=base+12+i*16,t=tag(b,p),offset=u32(b,p+8),length=u32(b,p+12);
  assert.ok(offset+length<=b.length,"Table exceeds file: "+t);
  tables.set(t,b.subarray(offset,offset+length))
 }
 return {format,tables};
}
function familyName(name,id) {
 if(!name)return null;
 const n=u16(name,2),start=u16(name,4),values=[];
 for(let i=0;i<n;i++){
  const p=6+12*i,platform=u16(name,p),language=u16(name,p+4),kind=u16(name,p+6);
  if(kind!==id||!(platform===0||platform===3))continue;
  const len=u16(name,p+8),off=start+u16(name,p+10);
  if(off+len>name.length)continue;
  const val=new TextDecoder("utf-16be").decode(name.subarray(off,off+len));
  values.push({val,priority:platform===3&&language===0x409?0:platform===0?1:2})
 }
 return values.sort((x,y)=>x.priority-y.priority)[0]?.val||null;
}
function cmapGlyph(cmap,cp) {
 if(!cmap)return null;
 const choices=[];
 for(let i=0;i<u16(cmap,2);i++){
  const p=4+i*8,platform=u16(cmap,p),enc=u16(cmap,p+2),offset=u32(cmap,p+4);
  if(offset+2>cmap.length||!(platform===0||(platform===3&&(enc===1||enc===10))))continue;
  const f=u16(cmap,offset);if(f===4||f===12)choices.push({offset,f});
 }
 for(const {offset,f} of choices.sort((a,b)=>b.f-a.f)){
  if(f===12){
   const groups=u32(cmap,offset+12);let low=0,high=groups-1;
   while(low<=high){const mid=(low+high)>>1,p=offset+16+mid*12,lo=u32(cmap,p),hi=u32(cmap,p+4);
    if(cp<lo)high=mid-1;else if(cp>hi)low=mid+1;else return u32(cmap,p+8)+(cp-lo)}
  }else if(cp<=0xffff){
   const seg=u16(cmap,offset+6)/2,end=offset+14,start=end+2*seg+2,delta=start+2*seg,range=delta+2*seg;
   for(let j=0;j<seg;j++){
    if(cp>u16(cmap,end+j*2))continue;
    if(cp<u16(cmap,start+j*2))break;
    const d=s16(cmap,delta+j*2),r=u16(cmap,range+j*2);
    if(r===0)return (cp+d)&0xffff;
    const pos=range+j*2+r+2*(cp-u16(cmap,start+j*2));
    if(pos+2>cmap.length)break;const g=u16(cmap,pos);return g===0?0:(g+d)&0xffff;
   }
  }
 }
 return null
}
function glyphMetrics(tables,cp,units,size){
 const gid=cmapGlyph(tables.get("cmap"),cp);
 if(gid===null||gid===0)return null;
 const glyf=tables.get("glyf"),loca=tables.get("loca"),head=tables.get("head"),hhea=tables.get("hhea"),hmtx=tables.get("hmtx"),maxp=tables.get("maxp");
 if(!maxp||gid>=u16(maxp,4))return null;
 const result={glyphId:gid};
 if(hhea&&hmtx){const n=u16(hhea,34);if(n>0){const p=Math.min(gid,n-1)*4;if(p+2<=hmtx.length){result.advanceEm=round(u16(hmtx,p)/units);result.advancePx=round(u16(hmtx,p)/units*size,3)}}}
 if(glyf&&loca&&head){
  const long=s16(head,50)===1;
  const from=id=>long?u32(loca,4*id):2*u16(loca,2*id);
  const start=from(gid),end=from(gid+1);
  if(end>start&&start+10<=glyf.length&&end<=glyf.length){
   const yMin=s16(glyf,start+4),yMax=s16(glyf,start+8);
   result.yMinEm=round(yMin/units);result.yMaxEm=round(yMax/units);result.heightEm=round((yMax-yMin)/units);
   result.inkHeightPx=round((yMax-yMin)/units*size,3);
  }
 }
 return result
}
function readFont(path,size,face=0){
 const bytes=readFileSync(path),{format,tables}=getTables(bytes,face);
 const head=tables.get("head"),os=tables.get("OS/2"),hhea=tables.get("hhea"),name=tables.get("name");
 assert.ok(head&&os&&hhea,"Required OpenType metrics missing");
 const units=u16(head,18),osVersion=u16(os,0),sampleChars=["H","x","g","O","0","1","中","汉","国","，"];
 assert.ok(units>0);
 const glyphs=Object.fromEntries(sampleChars.map(c=>[c,glyphMetrics(tables,c.codePointAt(0),units,size)]));
 const x=osVersion>=2&&os.length>=90?s16(os,86):0,cap=osVersion>=2&&os.length>=90?s16(os,88):0;
 const getHeight=(value,letter)=>value>0?{em:round(value/units),px:round(value/units*size,3),source:"OS/2"}:glyphs[letter]?.yMaxEm>0?{em:glyphs[letter].yMaxEm,px:round(glyphs[letter].yMaxEm*size,3),source:"glyf bounding box top"}:null;
 const metrics={
  xHeight:getHeight(x,"x"),capHeight:getHeight(cap,"H"),
  typo:{ascentEm:round(s16(os,68)/units),descentEm:round(s16(os,70)/units),lineGapEm:round(s16(os,72)/units),useTypoMetrics:!!(u16(os,62)&128)},
  hhea:{ascentEm:round(s16(hhea,4)/units),descentEm:round(s16(hhea,6)/units),lineGapEm:round(s16(hhea,8)/units)},
  win:{ascentEm:round(u16(os,74)/units),descentEm:round(u16(os,76)/units)}
 };
 const axes=[];const f=tables.get("fvar");
 if(f){const offset=u16(f,4),count=u16(f,8),stride=u16(f,10);for(let i=0;i<count;i++){const p=offset+stride*i;axes.push({tag:tag(f,p),min:fixed(f,p+4),default:fixed(f,p+8),max:fixed(f,p+12)})}}
 return {file:basename(path),format,face,family:familyName(name,16)||familyName(name,1),subfamily:familyName(name,17)||familyName(name,2),fontVersion:familyName(name,5),sha256:createHash("sha256").update(bytes).digest("hex"),unitsPerEm:units,osVersion,nominalSizePx:size,axes,metrics,glyphs,
  note:"Default design-unit geometry scaled to nominal CSS px; no hinting, shaping, optical-axis change, browser line box or perceived-size measurement."};
}
function candidateMatch(target,fallback){
 const t=target.metrics.xHeight?.em,f=fallback.metrics.xHeight?.em;if(!t||!f)return null;
 const scale=t/f;const tm=target.metrics.typo.useTypoMetrics?target.metrics.typo:target.metrics.hhea;
 return {target:target.family,fallback:fallback.family,scalePercent:round(scale*100,3),ascentOverridePercent:round(tm.ascentEm/scale*100,3),descentOverridePercent:round(Math.abs(tm.descentEm)/scale*100,3),lineGapOverridePercent:round(Math.max(0,tm.lineGapEm)/scale*100,3),
  selectedTargetMetric:target.metrics.typo.useTypoMetrics?"OS/2 typo (bit 7 set)":"hhea (candidate)",
  note:"One-default-instance x-height estimate only; not matching advances, other glyphs, variable optical-size axis, browser line metrics, or layout shift. Must verify actual loaded files and rendered text before use."};
}
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,"../../..");
const argv=process.argv.slice(2);let size=32,out=null;const explicit=[];
for(let i=0;i<argv.length;i++){if(argv[i]==="--size")size=Number(argv[++i]);else if(argv[i]==="--out")out=argv[++i];else explicit.push(argv[i])}
assert.ok(Number.isFinite(size)&&size>0&&size<=1024,"Invalid --size");
const defaults=[join(root,"kits/fonts/InterVariable.woff2")];
if(process.platform==="win32"){const fd=join(process.env.WINDIR||"C:\\Windows","Fonts");defaults.push(...["arial.ttf","verdana.ttf","times.ttf","georgia.ttf","msyh.ttc","simsun.ttc"].map(f=>join(fd,f)))}
const files=explicit.length?explicit:defaults.filter(existsSync);assert.ok(files.length,"Provide one or more TTF/TTC/WOFF2 files");
const fonts=files.map(path=>readFont(path,size));
const target=fonts.find(f=>f.file.toLowerCase()==="intervariable.woff2");
const matches=target?fonts.filter(f=>f!==target).map(f=>candidateMatch(target,f)).filter(Boolean):[];
const result={schema:"anye-open-type-geometry-v1",sizePx:size,fontCount:fonts.length,method:"OpenType head/OS/2/hhea/fvar and available cmap/glyf/hmtx; only untransformed WOFF2 tables, TTC first face; no copies of font binaries or glyph outlines.",fonts,matches};
if(out){mkdirSync(dirname(resolve(out)),{recursive:true});writeFileSync(resolve(out),JSON.stringify(result,null,2)+"\n")}
console.log(JSON.stringify({sizePx:size,fonts:fonts.map(f=>({family:f.family,file:f.file,xHeightPx:f.metrics.xHeight?.px,capHeightPx:f.metrics.capHeight?.px,axes:f.axes.map(a=>a.tag),hanGlyphHeight:f.glyphs["中"]?.inkHeightPx,hanAdvance:f.glyphs["中"]?.advancePx,typo:f.metrics.typo,hhea:f.metrics.hhea})),matches},null,2));
