/**
 * Anye Bad-Case Taxonomy Mapper & Report Formatter (JSON + Markdown).
 */

export const BC_CATALOG = {
  "BC-01": { name: "空间归属失序与视觉膨胀", domain: "UI", principle: "格式塔亲密性 + 单一归属权 + 真实光学净空" },
  "BC-02": { name: "边界过度编码 / 牢笼效应", domain: "UI", principle: "信噪比最大化 + 用面不用框" },
  "BC-03": { name: "几何曲率断裂与光学失衡", domain: "UI", principle: "同心圆连续性 + 光学重心平衡" },
  "BC-04": { name: "平面权重通胀 / 伪层级", domain: "UI", principle: "强调靠退让 + 单一视觉焦点" },
  "BC-05": { name: "阅读生理违背与字形窒息", domain: "UI", principle: "眼跳极限 + 暗底光晕补偿 + 字形度量" },
  "BC-06": { name: "跨色域浑浊与极性失真", domain: "UI", principle: "APCA 非线性极性对比 + 顶光物理" },
  "BC-07": { name: "色彩语义失焦与色盲单通道", domain: "UI", principle: "语义稀缺性 + 多通道编码" },
  "BC-08": { name: "装饰性材质污染", domain: "UI", principle: "悬浮控制层空间边界" },
  "BC-09": { name: "认知过载与记忆桥", domain: "UX", principle: "Cowan 4±1 组块 + Hick 定律" },
  "BC-10": { name: "静态美化、行为残缺", domain: "UX", principle: "状态机完整 + 系统诚实" },
  "BC-11": { name: "破坏性纠错与无路可退", domain: "UX", principle: "人类容错 + 可逆恢复" },
  "BC-12": { name: "人体工学与通道排斥", domain: "UX", principle: "Fitts 热区 + 全通道平等可达" },
  "BC-13": { name: "虚假材料与操控性阻力", domain: "UX", principle: "真实文案即材料 + 用户自主权" },
  "BC-14": { name: "运动学失真", domain: "Motion", principle: "经典惯性 + 物体恒常 + 空间溯源" },
  "BC-15": { name: "不可打断与状态锁死", domain: "Motion", principle: "Fluid Interfaces 实时打断" },
  "BC-16": { name: "时间阻滞与高频磨损", domain: "Motion", principle: "Doherty 400ms + 高频反比律" },
  "BC-17": { name: "周边视觉劫持与交互逃逸", domain: "Motion", principle: "周边视觉预警 + 热区稳定" },
  "BC-18": { name: "渲染重排与静默能耗空转", domain: "Motion", principle: "合成层管线 + 零空转纪律" },
};

export function buildAuditReport({ target, resolvedUrl, viewports, scopes, findings, screenshots, durationMs }) {
  // Deduplicate identical findings across passes
  const seen = new Set();
  const deduped = [];
  for (const f of findings) {
    const key = `${f.rule}|${f.viewport}|${f.selector || ""}|${f.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const meta = BC_CATALOG[f.bc] || { name: "未分类", domain: "General", principle: "" };
    deduped.push({
      ...f,
      priority: f.severity === "ERROR" ? "P0" : "P2",
      bcName: meta.name,
      domain: meta.domain,
      principle: meta.principle,
    });
  }

  // Sort: ERROR first, then by BC code
  deduped.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === "ERROR" ? -1 : 1;
    return (a.bc || "").localeCompare(b.bc || "");
  });

  const errorCount = deduped.filter((f) => f.severity === "ERROR").length;
  const warnCount = deduped.filter((f) => f.severity === "WARN").length;
  const passed = errorCount === 0;
  const scoreCap = errorCount > 0 ? 4 : 10;

  const byBc = {};
  for (const f of deduped) {
    if (!byBc[f.bc]) {
      byBc[f.bc] = { bc: f.bc, name: f.bcName, domain: f.domain, errors: 0, warns: 0 };
    }
    if (f.severity === "ERROR") byBc[f.bc].errors++;
    else byBc[f.bc].warns++;
  }

  return {
    tool: "anye-audit",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    target,
    resolvedUrl,
    viewports,
    scopes,
    durationMs,
    summary: {
      passed,
      exitCode: passed ? 0 : 1,
      errorCount,
      warnCount,
      scoreCap,
      triggeredBadCases: Object.values(byBc),
    },
    screenshots,
    findings: deduped,
  };
}

export function formatMarkdownReport(report) {
  const { summary, findings, screenshots } = report;
  const statusBadge = summary.passed ? "PASS (Gate 1 Cleared)" : "BLOCKED (Gate 1 Failed — Score Capped <= 4/10)";

  const lines = [
    `# Anye Gate 1 Audit Report`,
    ``,
    `- **Status**: ${statusBadge}`,
    `- **Target**: \`${report.target}\``,
    `- **Summary**: \`ERROR ${summary.errorCount}\` · \`WARN ${summary.warnCount}\` · Duration \`${report.durationMs}ms\``,
    `- **Score Cap for Gate 3**: \`${summary.scoreCap} / 10\``,
    ``,
  ];

  if (summary.triggeredBadCases.length > 0) {
    lines.push(`## Triggered First-Principles Bad Cases`);
    lines.push(``);
    lines.push(`| Code | Failure Mode | Domain | Errors | Warns |`);
    lines.push(`| --- | --- | --- | :---: | :---: |`);
    for (const bc of summary.triggeredBadCases) {
      lines.push(`| \`${bc.bc}\` | ${bc.name} | ${bc.domain} | ${bc.errors} | ${bc.warns} |`);
    }
    lines.push(``);
  }

  lines.push(`## Detailed Findings`);
  lines.push(``);
  if (findings.length === 0) {
    lines.push(`No Gate 1 engineering, optical, geometric, or motion violations detected. Proceed to Gate 2 (UX Protocol) and Gate 3 (Visual Blind Review).`);
  } else {
    for (const f of findings) {
      const loc = f.selector ? ` \`${f.selector}\`` : "";
      lines.push(`- **[${f.severity}][${f.bc} ${f.bcName}]** (${f.viewport}${loc}) — ${f.message}`);
    }
  }
  lines.push(``);

  if (screenshots && Object.keys(screenshots).length > 0) {
    lines.push(`## Evidence Pack Screenshots`);
    lines.push(``);
    for (const [label, path] of Object.entries(screenshots)) {
      lines.push(`- **${label}**: \`${path}\``);
    }
    lines.push(``);
  }

  return lines.join("\n");
}
