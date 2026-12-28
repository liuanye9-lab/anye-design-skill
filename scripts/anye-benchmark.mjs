#!/usr/bin/env node
/** Blinded experiment planner + preference aggregation. No model execution or fabricated ratings. */
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes, randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
const VARIANTS = ["baseline", "v1.4", "v2.0", "v2.1", "v2.2-dis"];
const DEFAULT_VARIANTS = ["baseline", "v2.0", "v2.1"];
const DIMENSIONS = ["intent", "hierarchy", "usability", "motion", "overall"];
const read = file => JSON.parse(readFileSync(file, "utf8"));
const write = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8");
export function initBenchmark(dir, tasks, runs = 2, variants = DEFAULT_VARIANTS) {
  if (!Number.isInteger(runs) || runs < 1 || runs > 20) throw new Error("runs must be integer 1–20");
  if (!Array.isArray(tasks) || !tasks.length || new Set(tasks.map(t => t.id)).size !== tasks.length) throw new Error("tasks must contain unique IDs");
  if (!Array.isArray(variants) || variants.length < 2 || new Set(variants).size !== variants.length || variants.some(v => !VARIANTS.includes(v))) throw new Error("Choose at least two distinct supported variants: "+VARIANTS.join(","));
  const root = resolve(dir);
  const names = ["assignments.private.json", "reviews.json", "run-metrics.json"];
  if (names.some(n => existsSync(resolve(root,n)))) throw new Error("Benchmark exists; do not overwrite trials.");
  mkdirSync(root, { recursive: true });
  const assignments = [], reviews = [], metrics = [];
  for (const task of tasks) for (let run = 1; run <= runs; run++) {
    const ids = variants.map(variant => ({ id: randomBytes(8).toString("hex"), variant }));
    for (const a of ids) metrics.push({ task: task.id, run, artifact: a.id, variant: a.variant, model: "", promptVersion: "", timeSeconds: null, iterations: null, engineering: "not-tested", ux: "not-tested", evidence: "", contextId: "", independentContext: false, briefHash: "", assetsHash: "", skillProjectionHash: "", toolsHash: "", budget: "", actualTaskEvidence: "", visualEvidence: [], motionEvidence: "" });
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const pair = [ids[i], ids[j]];
      if (randomInt(2)) pair.reverse();
      const trialId = randomBytes(8).toString("hex");
      assignments.push({ trialId, task: task.id, run, left: pair[0], right: pair[1] });
      reviews.push({ trialId, task: task.id, brief: task.brief, left: pair[0].id, right: pair[1].id, reviewerMode: "pending", verdicts: Object.fromEntries(DIMENSIONS.map(d=>[d,"pending"])), absoluteCraft: {left:"pending",right:"pending"}, absoluteNote:"", evidenceNote: "", tradeoff: "" });
    }
  }
  write(resolve(root, names[0]), { version: 1, runs, variants, assignments });
  write(resolve(root, names[1]), { version: 1, reviews });
  write(resolve(root, names[2]), { version: 1, metrics });
  return { tasks: tasks.length, runs, artifacts: metrics.length, pairs: reviews.length };
}
export function aggregate(assignments, reviews) {
  const map = new Map(assignments.map(a => [a.trialId,a])), seen = new Set(), groups = {}, invalid = [], modes = {};
  let completed = 0, pending = 0;
  for (const r of reviews) {
    const a = map.get(r.trialId);
    if (!a || seen.has(r.trialId) || r.task !== a.task || r.left !== a.left.id || r.right !== a.right.id) { invalid.push(r.trialId || "(unknown)"); continue; }
    seen.add(r.trialId);
    if (r.reviewerMode === "pending" || r.verdicts?.overall === "pending") { pending++; continue; }
    if (!["human", "independent", "self-review"].includes(r.reviewerMode) || !r.verdicts ||
      DIMENSIONS.some(d => !["left","right","tie",...(d === "motion" ? ["not-applicable"] : [])].includes(r.verdicts[d])) ||
      typeof r.evidenceNote !== "string" || r.evidenceNote.trim().length < 10 ||
      typeof r.tradeoff !== "string" || r.tradeoff.trim().length < 3) { invalid.push(r.trialId); continue; }
    completed++; modes[r.reviewerMode] = (modes[r.reviewerMode] || 0) + 1;
    const pair = [a.left.variant, a.right.variant].sort((x,y) => VARIANTS.indexOf(x)-VARIANTS.indexOf(y)).join(" vs ");
    const key = pair + " / " + r.reviewerMode;
    const g = groups[key] ||= { pair, reviewerMode:r.reviewerMode, completed:0, wins:{[a.left.variant]:0,[a.right.variant]:0}, ties:0, absoluteReviewed:0, bothRejected:0, accepted:{[a.left.variant]:0,[a.right.variant]:0}, rejected:{[a.left.variant]:0,[a.right.variant]:0} };
    g.completed++;
    if (r.verdicts.overall === "tie") g.ties++;
    else g.wins[a[r.verdicts.overall].variant]++;
    if (["left","right"].every(side=>["accepted","rejected"].includes(r.absoluteCraft?.[side])) && typeof r.absoluteNote==="string" && r.absoluteNote.trim().length>=10) {
      g.absoluteReviewed++;
      for(const side of ["left","right"]) g[r.absoluteCraft[side]][a[side].variant]++;
      if(r.absoluteCraft.left==="rejected" && r.absoluteCraft.right==="rejected")g.bothRejected++;
    }
  }
  pending += assignments.length - seen.size;
  return { planned:assignments.length, completed, pending, invalid, reviewerModes:modes, groups:Object.values(groups),
    note:completed ? "Preferences grouped by reviewer mode; no aesthetic claim beyond completed trials." : "No completed comparisons: preference not measured." };
}
function arg(argv, key, fallback) {
  const i = argv.indexOf(key); if (i < 0) return fallback;
  if (!argv[i+1] || argv[i+1].startsWith("--")) throw new Error("Missing " + key);
  return argv[i+1];
}
function main(){
  const [cmd,...argv] = process.argv.slice(2);
  if (cmd === "init") {
    const tasks = read(resolve(arg(argv,"--tasks",resolve(import.meta.dirname,"../evaluation/tasks.json")))).tasks;
    const result = initBenchmark(arg(argv,"--out",".anye-benchmark"),tasks,Number(arg(argv,"--runs","2")),arg(argv,"--variants",DEFAULT_VARIANTS.join(",")).split(",").map(x=>x.trim()));
    console.log(JSON.stringify({...result, status:"planned only; no design generated or reviewed"},null,2));
  } else if (cmd === "report") {
    const dir=resolve(arg(argv,"--dir",".anye-benchmark"));
    const a=read(resolve(dir,"assignments.private.json")).assignments;
    const r=read(resolve(dir,"reviews.json")).reviews;
    const result=aggregate(a,r);
    write(resolve(dir,"preferences-report.json"),result);
    console.log(JSON.stringify(result,null,2));
    if(result.invalid.length) process.exitCode=1;
  } else { console.log("Usage: anye-benchmark.mjs init --out .anye-benchmark --runs 2 [--tasks evaluation/tasks.json] [--variants baseline,v2.0,v2.1]\n       anye-benchmark.mjs report --dir .anye-benchmark"); process.exitCode=2; }
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try { main(); } catch(e){ console.error(e.message); process.exitCode=2; }
}
