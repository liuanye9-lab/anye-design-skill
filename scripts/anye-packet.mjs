#!/usr/bin/env node
/**
 * Prepare one task input bundle, not an Agent run. Coordinator receipts stay
 * outside the generator bundle. The caller still has to provide actual
 * context isolation, identical tools/budget, and honest execution records.
 */
import {existsSync,statSync,lstatSync,readdirSync,realpathSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,renameSync,rmSync} from "node:fs";
import {resolve,relative,isAbsolute,dirname,join,sep} from "node:path";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const hex=x=>typeof x==="string"&&/^[0-9a-f]{64}$/.test(x);
const inside=(root,path)=>{const rel=relative(root,path);return rel===""||(!isAbsolute(rel)&&rel!==".."&&!rel.startsWith(".."+sep))};
function safe(p){
 if(typeof p!=="string"||!p||p.includes("\\")||p.includes(":")||isAbsolute(p)||p.split("/").some(x=>!x||x==="."||x===".."||x===".git"))throw Error("Unsafe relative path: "+p);
 return p;
}
function fileBytes(root,p){
 const base=realpathSync(root),path=realpathSync(resolve(base,safe(p)));
 if(!inside(base,path)||!statSync(path).isFile())throw Error("Not a regular input inside source: "+p);
 return readFileSync(path);
}
function verified(bytes,expected,path){
 if(!hex(expected)||sha(bytes)!==expected)throw Error("Frozen input hash mismatch: "+path);
 return bytes;
}
export function loadCommon(inputRoot,id){
 const tasks=read(resolve(inputRoot,"tasks.json")).tasks;
 const manifest=read(resolve(inputRoot,"packet-inputs.json"));
 if(manifest.version!==1||!Array.isArray(manifest.tasks)||new Set(manifest.tasks.map(t=>t.id)).size!==manifest.tasks.length)throw Error("Invalid packet manifest");
 const entries=manifest.tasks.filter(t=>t.id===id);
 if(entries.length!==1)throw Error("No unique frozen input: "+id);
 const entry=entries[0],task=tasks.find(t=>t.id===id);
 if(!task||!Array.isArray(entry.assets))throw Error("Invalid task");
 if(Boolean(entry.briefFile)===Boolean(entry.briefFromTasks))throw Error("Set exactly one brief source");
 const brief=verified(entry.briefFile?fileBytes(inputRoot,entry.briefFile):Buffer.from(task.brief,"utf8"),entry.briefSha256,"brief");
 const seen=new Set();
 const assets=entry.assets.map(a=>{
  const path=safe(a.destination);
  if(!path.startsWith("assets/")||seen.has(path))throw Error("Ambiguous asset path: "+path);
  seen.add(path);
  return {path,bytes:verified(fileBytes(inputRoot,a.source),a.sha256,a.source)};
 }).sort((a,b)=>a.path.localeCompare(b.path));
 const files=[{path:"BRIEF.md",bytes:brief},...assets];
 const inventory=assets.map(a=>({path:a.path,bytes:a.bytes.length,sha256:sha(a.bytes)}));
 return {files,briefHash:sha(brief),assetsHash:assets.length?sha(JSON.stringify(inventory)):"none",inventory};
}
function git(checkout,args){
 return execFileSync("git",["-C",checkout,...args],{maxBuffer:64*1024*1024,stdio:["ignore","pipe","pipe"]});
}
// Explicit runtime surface. Do not expose evaluation/, reports, test fixtures,
// private maps, Git history, candidate outputs, or other variants to generators.
// This tests a declared deployment projection, not the entire repository.
function runtimePath(p){
 return p==="SKILL.md"||p==="package.json"||p.startsWith("references/")||p.startsWith("kits/")||p.startsWith("know-how/")||
   (p.startsWith("scripts/")&&!/^scripts\/anye-(benchmark|packet|qualification|review)\.mjs$/.test(p));
}
export function pinnedSkill(checkout,revision){
 if(!/^[0-9a-f]{40}$/.test(revision??""))throw Error("Use a full 40-character pinned Git commit");
 const base=realpathSync(checkout),commit=git(base,["rev-parse",revision+"^{commit}"]).toString("utf8").trim();
 if(commit!==revision)throw Error("Revision not exactly pinned");
 const files=[];
 for(const row of git(base,["ls-tree","-r","-z",commit]).toString("utf8").split("\0").filter(Boolean)){
  const tab=row.indexOf("\t");const [mode,type,blob]=row.slice(0,tab).split(" ");
  const p=row.slice(tab+1);
  if(!runtimePath(p))continue;
  if(!["100644","100755"].includes(mode)||type!=="blob"||!/^[0-9a-f]{40}$/.test(blob))throw Error("Non-regular skill entry: "+p);
  safe(p);
  files.push({path:".skill/anye-design/"+p,bytes:git(base,["cat-file","blob",blob])});
 }
 if(!files.some(f=>f.path===".skill/anye-design/SKILL.md"))throw Error("Pinned revision lacks SKILL.md");
 return files.sort((a,b)=>a.path.localeCompare(b.path));
}
// Alternative for a coordinator using an authorized GitHub connector rather
// than a Git checkout: manifest must be captured from a complete, non-truncated
// pinned commit tree listing and every projected blob fetched at that revision.
// The local check authenticates file bytes against that recorded Git blob ID;
// it does not independently authenticate the upstream commit/tree API response.
export function pinnedSnapshot(snapshot,revision){
 if(!/^[0-9a-f]{40}$/.test(revision??""))throw Error("Use a full 40-character pinned Git commit");
 const root=realpathSync(snapshot),m=read(resolve(root,"snapshot.private.json"));
 if(m.version!==1||m.projection!=="declared-runtime-v1"||m.revision!==revision||!m.repository||!/^[0-9a-f]{40}$/.test(m.tree??"")||!Array.isArray(m.files))throw Error("Invalid pinned runtime snapshot manifest");
 const seen=new Set(),files=[];
 for(const f of m.files){
  const path=safe(f.path);
  if(!runtimePath(path)||seen.has(path)||!["100644","100755"].includes(f.mode)||!/^[0-9a-f]{40}$/.test(f.blob??""))throw Error("Unexpected runtime snapshot entry: "+path);
  seen.add(path);
  const bytes=fileBytes(resolve(root,"runtime"),path);
  const gitHash=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
  if(bytes.length!==f.bytes||gitHash!==f.blob)throw Error("Pinned snapshot blob changed: "+path);
  files.push({path:".skill/anye-design/"+path,bytes});
 }
 if(!seen.has("SKILL.md"))throw Error("Pinned snapshot lacks SKILL.md");
 return files.sort((a,b)=>a.path.localeCompare(b.path));
}
function selected(plan,artifact){
 const assignments=read(resolve(plan,"assignments.private.json")).assignments;
 const hits=[];
 if(!/^[0-9a-f]{16}$/.test(artifact))throw Error("Use an actual planned anonymous artifact ID");
 for(const a of assignments)for(const side of ["left","right"])if(a[side].id===artifact)hits.push({id:artifact,task:a.task,run:a.run,variant:a[side].variant});
 if(!hits.length||hits.some(h=>JSON.stringify(h)!==JSON.stringify(hits[0])))throw Error("No unique matching assignment");
 return hits[0];
}
export function preparePacket({plan,inputRoot,artifact,out,revisions={}}){
 const p=realpathSync(plan),source=realpathSync(inputRoot),a=selected(p,artifact);
 const common=loadCommon(source,a.task);
 const cfg=revisions[a.variant];
 let skill=[],revision="no-skill",checkout=null;
 if(a.variant!=="baseline"){
  if(!cfg||!cfg.revision||Boolean(cfg.checkout)===Boolean(cfg.snapshot))throw Error("Missing pinned skill revision or unique source for "+a.variant);
  checkout=realpathSync(cfg.checkout??cfg.snapshot);
  revision=cfg.revision;skill=cfg.snapshot?pinnedSnapshot(checkout,revision):pinnedSkill(checkout,revision);
 }
 const destination=resolve(out),parent=realpathSync(dirname(destination)),target=join(parent,destination.split(sep).pop());
 const sourceProject=resolve(source,"../..");
 if([p,source,sourceProject,checkout].filter(Boolean).some(root=>inside(root,target)))throw Error("Place generator bundle outside the source/plan/checkout");
 if(existsSync(target))throw Error("Generator bundle exists; do not overwrite");
 const receiptDir=resolve(p,"packets.private");
 mkdirSync(receiptDir,{recursive:true});
 const receiptPath=resolve(receiptDir,artifact+".json");
 if(existsSync(receiptPath))throw Error("Packet receipt already exists; do not overwrite");
 const all=[...common.files,...skill];
 const inventory=all.map(f=>({path:f.path,bytes:f.bytes.length,sha256:sha(f.bytes)}));
 const receipt={version:1,assignment:a,promptRevision:revision,briefHash:common.briefHash,assetsHash:common.assetsHash,
  skillProjectionHash:skill.length?sha(JSON.stringify(inventory.filter(f=>f.path.startsWith(".skill/")))):"none",
  files:inventory,receiptStatus:"prepared-only",independentContext:false,
  note:"The receipt proves prepared bytes, not the generator's actual context, model, tool availability, budget, execution, screenshots or human preference."};
 let moved=false;
 const staging=mkdtempSync(join(parent,".anye-packet-"));
 try{
  for(const f of all){
   const dest=resolve(staging,safe(f.path));mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,f.bytes,{flag:"wx"});
  }
  renameSync(staging,target);moved=true;
  writeFileSync(receiptPath,JSON.stringify(receipt,null,2)+"\n",{flag:"wx"});
 }catch(error){
  rmSync(staging,{recursive:true,force:true});if(moved)rmSync(target,{recursive:true,force:true});throw error;
 }
 return {packet:target,receipt:receiptPath,files:all.length,briefHash:common.briefHash,assetsHash:common.assetsHash,preparedOnly:true};
}
// Coordinator-side preflight, before giving control of the bundle to the generator.
// Exact inventory only: no hidden project, accidental instruction, symlink or
// modified input. It still does not establish actual context isolation.
export function verifyPacket(out,receiptPath){
 const root=realpathSync(out),receipt=read(receiptPath);
 if(receipt.version!==1||receipt.receiptStatus!=="prepared-only"||!Array.isArray(receipt.files))throw Error("Invalid preparation receipt");
 const expected=new Map();
 for(const f of receipt.files){
  const path=safe(f.path);
  if(expected.has(path)||!hex(f.sha256)||!Number.isInteger(f.bytes)||f.bytes<0)throw Error("Invalid receipt entry: "+path);
  expected.set(path,f);
 }
 const found=new Set();
 function scan(dir,prefix=""){
  for(const name of readdirSync(dir)){
   const path=prefix+name,dest=resolve(dir,name),entry=lstatSync(dest);
   safe(path);
   if(entry.isSymbolicLink())throw Error("Unexpected symbolic link: "+path);
   if(entry.isDirectory()){
    if(![...expected.keys()].some(p=>p.startsWith(path+"/")))throw Error("Unexpected directory: "+path);
    scan(dest,path+"/");continue;
   }
   const f=expected.get(path);
   if(!entry.isFile()||!f)throw Error("Unexpected file: "+path);
   const b=readFileSync(dest);
   if(b.length!==f.bytes||sha(b)!==f.sha256)throw Error("Prepared file changed: "+path);
   found.add(path);
  }
 }
 scan(root);
 if(found.size!==expected.size)throw Error("Missing prepared file(s)");
 return {verifiedPreparedBytes:true,files:found.size,independentContext:false};
}
function main(){
 const args=process.argv.slice(2);
 function opt(k,required=true){const i=args.indexOf(k);if(i<0&&!required)return undefined;if(i<0||!args[i+1]||args[i+1].startsWith("--"))throw Error("Missing "+k);return args[i+1]}
 if(args[0]==="verify"){console.log(JSON.stringify(verifyPacket(opt("--out"),opt("--receipt")),null,2));return;}
 const config=opt("--revisions",false);
 console.log(JSON.stringify(preparePacket({plan:opt("--plan"),inputRoot:opt("--inputs"),artifact:opt("--artifact"),out:opt("--out"),revisions:config?read(resolve(config)):{} }),null,2));
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){try{main()}catch(e){console.error(e.message);process.exitCode=1}}
