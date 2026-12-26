#!/usr/bin/env node
/** Anye 2.0 task-evidence contract. No dependencies. Run from the target project. */
import { mkdirSync, existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const MODES = ["new", "refine", "audit", "concept"];
const REVIEW_MODES = ["independent", "self-review", "not-reviewed"];
const good = (v) => typeof v === "string" && v.trim().length >= 3 && !/^(todo|tbd|n\/a|placeholder|待填写|待补充|未填写)$/i.test(v.trim());
const strings = (v, count) => Array.isArray(v) && v.length >= count && v.every(good);
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const dirSafeFile = (dir, path) => {
  if (!good(path) || isAbsolute(path)) return false;
  const full = resolve(dir, path);
  const rel = relative(dir, full);
  return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel) && existsSync(full) && statSync(full).isFile() && statSync(full).size > 0;
};
const write = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + "\n", "utf8");
const read = (file) => JSON.parse(readFileSync(file, "utf8"));

export function initSession(dir, mode = "new") {
  if (!MODES.includes(mode)) throw new Error("Invalid mode; use " + MODES.join(", "));
  const root = resolve(dir);
  const intentFile = resolve(root, "intent.json"), reviewFile = resolve(root, "review.json");
  if (existsSync(intentFile) || existsSync(reviewFile)) throw new Error("Session already exists; do not overwrite evidence.");
  mkdirSync(root, { recursive: true });
  write(intentFile, {
    version: "2.0.0", mode, goal: "", userAndContext: "", primaryTask: "",
    successCriteria: [], constraints: [], assumptions: [],
    brandSignals: [], antiGoals: [],
    directionOptions: [{ name: "", thesis: "", composition: "", evidenceVisual: "", tradeoff: "" },
      ...(mode === "new" || mode === "concept" ? [{ name: "", thesis: "", composition: "", evidenceVisual: "", tradeoff: "" }] : [])],
    selectedDirection: "", decisionRationale: "", focalPoint: "", readingOrder: [],
    preserve: [], layout: { desktop: "", mobile: "" },
    visualGrammar: { type: "", color: "", space: "", shape: "", imagery: "" },
    journey: [{ action: "", feedback: "", recoveryOrProof: "" }],
    motion: { intent: "", interruption: "", reducedMotion: "" },
    references: [{ source: "", observation: "", transfer: "", status: "uninspected" }]
  });
  write(reviewFile, {
    version: "2.0.0", status: "unverified",
    reviewMode: "not-reviewed", artifactType: "web",
    evidence: [], // path relative to this session directory
    engineering: { status: "not-tested", report: "", note: "" },
    ux: { status: "not-tested", tasks: [], note: "" },
    visual: { verdict: "", evidenceNote: "", preserve: [], improve: [], craftStatus: "unreviewed", feedbackEvidence: "" },
    motion: { status: "not-tested", note: "", evidence: [] },
    limitations: [], residualRisks: []
  });
  return root;
}

export function verifyIntent(intent) {
  const issues = [];
  if (!isObj(intent)) return ["intent.json must contain an object"];
  if (intent.version !== "2.0.0") issues.push("intent version must be 2.0.0");
  if (!MODES.includes(intent.mode)) issues.push("unknown task mode");
  for (const key of ["goal", "userAndContext", "primaryTask", "selectedDirection", "decisionRationale", "focalPoint"]) {
    if (!good(intent[key])) issues.push("intent: fill " + key);
  }
  for (const [key, min] of [["successCriteria", 1], ["brandSignals", 2], ["antiGoals", 1], ["readingOrder", 1]]) {
    if (!strings(intent[key], min)) issues.push("intent: give at least " + min + " meaningful " + key);
  }
  const options = intent.directionOptions || [];
  const min = ["new", "concept"].includes(intent.mode) ? 2 : 1;
  if (!Array.isArray(options) || options.length < min || options.some(o => !isObj(o) || ["name", "thesis", "composition", "evidenceVisual", "tradeoff"].some(k => !good(o[k])))) {
    issues.push("intent: supply " + min + " complete direction option(s)");
  } else {
    if (new Set(options.map(o => o.name.trim().toLowerCase())).size !== options.length) issues.push("direction names must be distinct");
    if (!options.some(o => o.name === intent.selectedDirection)) issues.push("selectedDirection must equal an option name");
    if (min > 1 && new Set(options.map(o => o.composition.trim().toLowerCase())).size < 2) issues.push("alternatives need distinct compositions");
  }
  if (!isObj(intent.layout) || !good(intent.layout.desktop) || !good(intent.layout.mobile)) issues.push("intent: desktop and mobile layout behavior required");
  if (!isObj(intent.visualGrammar) || ["type", "color", "space", "shape", "imagery"].some(k => !good(intent.visualGrammar[k]))) issues.push("intent: complete visualGrammar");
  if (!Array.isArray(intent.journey) || !intent.journey.length || intent.journey.some(j => !isObj(j) || ["action", "feedback", "recoveryOrProof"].some(k => !good(j[k])))) issues.push("intent: record at least one concrete task step");
  if (!isObj(intent.motion) || ["intent", "interruption", "reducedMotion"].some(k => !good(intent.motion[k]))) issues.push("intent: describe motion, interruption and reducedMotion; explain why static if applicable");
  if (!Array.isArray(intent.references) || !intent.references.length || intent.references.some(r => !isObj(r) || !good(r.source) || !good(r.observation) || !good(r.transfer) || !["inspected", "uninspected", "original"].includes(r.status))) issues.push("intent: record references or original inspiration; disclose uninspected");
  if (["refine", "audit"].includes(intent.mode) && !strings(intent.preserve, 1)) issues.push("intent: identify what to preserve");
  return issues;
}

export function verifyDelivery(dir, intent, review) {
  const issues = verifyIntent(intent);
  if (!isObj(review)) return [...issues, "review.json must contain an object"];
  if (review.version !== "2.0.0") issues.push("review version must be 2.0.0");
  if (!["verified", "partial", "blocked", "unverified", "concept-reviewed", "audit-reviewed"].includes(review.status)) issues.push("review: invalid status");
  if (!REVIEW_MODES.includes(review.reviewMode)) issues.push("review: invalid reviewer mode");
  if (review.reviewMode === "not-reviewed") issues.push("review: visual review has not been performed");
  if (!["web", "native", "design-artifact", "concept"].includes(review.artifactType)) issues.push("review: invalid artifactType");
  if (!Array.isArray(review.evidence) || !review.evidence.length || review.evidence.some(e => !isObj(e) || !good(e.label) || !dirSafeFile(dir, e.path))) issues.push("review: supply real, nonempty evidence files inside the session directory");
  if (!isObj(review.visual) || !good(review.visual.verdict) || !good(review.visual.evidenceNote) || !strings(review.visual.preserve, 1) || !strings(review.visual.improve, 1)) issues.push("review: visual verdict, evidence, preserve and improve (or reason why none) required");
  // Old 2.0 records remain valid but cannot imply human approval.
  const craftStatus = review.visual?.craftStatus ?? "unreviewed";
  if (!["unreviewed", "provisional", "rejected", "human-approved"].includes(craftStatus)) issues.push("review: invalid craftStatus");
  if (["rejected", "human-approved"].includes(craftStatus) && !dirSafeFile(dir, review.visual?.feedbackEvidence)) issues.push("review: rejected or human-approved craft requires actual feedback evidence file");
  if (craftStatus === "human-approved" && review.reviewMode === "self-review") issues.push("review: self-review cannot claim human-approved craft; record actual human feedback and independent review mode");
  if (!isObj(review.engineering) || !["passed", "failed", "not-tested", "not-applicable"].includes(review.engineering.status) || !good(review.engineering.note)) issues.push("review: engineering status and coverage note required");
  if (!isObj(review.ux) || !["passed", "failed", "not-tested", "not-applicable"].includes(review.ux.status) || !good(review.ux.note)) issues.push("review: UX status and coverage note required");
  if (!isObj(review.motion) || !["passed", "failed", "not-tested", "not-applicable"].includes(review.motion.status) || !good(review.motion.note)) issues.push("review: motion status and coverage note required");
  if (review.motion?.status === "passed" && (!Array.isArray(review.motion.evidence) || !review.motion.evidence.length || review.motion.evidence.some(p => !dirSafeFile(dir, p)))) issues.push("review: real motion evidence required for passed motion");
  if (review.ux?.status === "passed" && (!Array.isArray(review.ux.tasks) || !review.ux.tasks.length || review.ux.tasks.some(t => !isObj(t) || !good(t.step) || !good(t.expected) || !good(t.observed) || t.result !== "pass" || !dirSafeFile(dir, t.evidence)))) issues.push("review: passed UX requires concrete observed task records with evidence");
  if (review.status === "verified") {
    if (intent.mode === "concept" || intent.mode === "audit" || review.artifactType === "concept") issues.push("concept/audit cannot claim verified implementation");
    if (review.engineering?.status !== "passed" || review.ux?.status !== "passed") issues.push("verified implementation requires passed engineering and user task");
    if (!["passed", "not-applicable"].includes(review.motion?.status)) issues.push("verified implementation requires motion checked or justified not applicable");
    if (review.artifactType === "web") {
      const rp = review.engineering?.report;
      if (!dirSafeFile(dir, rp)) issues.push("verified web requires real audit report path");
      else {
        try {
          const a = read(resolve(dir, rp));
          if (a.summary?.passed !== true || a.summary?.errorCount !== 0) issues.push("audit report did not pass");
          if (!Array.isArray(a.stressSummary) || !a.stressSummary.length || a.stressSummary.some(s => s.passed !== true)) issues.push("web stress coverage incomplete or failed");
          if (!["desktop-light", "mobile-light"].every(k => typeof a.screenshots?.[k] === "string" && existsSync(isAbsolute(a.screenshots[k]) ? a.screenshots[k] : resolve(dir, a.screenshots[k])))) issues.push("web audit screenshots missing");
        } catch { issues.push("audit report is unreadable"); }
      }
    }
  }
  if (review.status === "concept-reviewed" && intent.mode !== "concept") issues.push("concept-reviewed requires concept route");
  if (review.status === "audit-reviewed" && intent.mode !== "audit") issues.push("audit-reviewed requires audit route");
  if (!["verified", "concept-reviewed", "audit-reviewed"].includes(review.status) && !strings(review.limitations, 1)) issues.push("review: state explicit limitations for incomplete work");
  return issues;
}

function arg(argv, name, fallback) {
  const i = argv.indexOf(name);
  if (i < 0) return fallback;
  if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Error("Missing value for " + name);
  return argv[i + 1];
}
function main() {
  const [command, ...argv] = process.argv.slice(2);
  if (command === "init") {
    const root = initSession(arg(argv, "--out", ".anye-design"), arg(argv, "--mode", "new"));
    console.log("Initialized blank evidence contract at " + root + ". Fill intent before implementation.");
  } else if (command === "verify") {
    const root = resolve(arg(argv, "--dir", ".anye-design")), phase = arg(argv, "--phase", "intent");
    if (!["intent", "delivery"].includes(phase)) throw new Error("Use --phase intent|delivery");
    const intent = read(resolve(root, "intent.json"));
    const review = phase === "delivery" ? read(resolve(root, "review.json")) : null;
    const issues = phase === "delivery" ? verifyDelivery(root, intent, review) : verifyIntent(intent);
    const incomplete = review && ["partial", "blocked", "unverified"].includes(review.status);
    console.log(JSON.stringify({ phase, valid: issues.length === 0, status: review?.status || "intent-recorded", ...(review ? { craftStatus: review.visual?.craftStatus ?? "unreviewed" } : {}), issues }, null, 2));
    process.exitCode = issues.length ? 1 : incomplete ? 2 : 0;
  } else {
    console.log("Usage: anye-session.mjs init --out .anye-design --mode new|refine|audit|concept\n       anye-session.mjs verify --dir .anye-design --phase intent|delivery");
    process.exitCode = 2;
  }
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try { main(); } catch(e) { console.error(e.message); process.exitCode = 2; }
}
