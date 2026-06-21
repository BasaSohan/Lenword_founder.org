import type { ValidationReport } from "../supabase/types";

interface DimensionDetail {
  score: number;
  analysis: string;
  fix: string;
}
interface FailureMode {
  title: string;
  explanation: string;
  impactLevel: number;
}
interface NextMove {
  title: string;
  task: string;
}

export function generateReportHTML(report: ValidationReport, startupName: string): string {
  const dimScores = report.dimension_scores as Record<string, number> | null;
  const failureModes = report.why_it_will_fail as FailureMode[] | null;
  const nextMoves = report.next_moves as NextMove[] | null;

  const dimLabels: Record<string, string> = {
    problemClarity: "Problem Clarity",
    customerSpecificity: "Customer Specificity",
    marketRealism: "Market Realism",
    monetizationLogic: "Monetization Logic",
    competitiveAwareness: "Competitive Awareness",
    executionFeasibility: "Execution Feasibility",
  };

  const scoreBars = dimScores
    ? Object.entries(dimLabels)
        .map(
          ([key, label]) => `
    <div style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
        <span style="color:#94a3b8">${label}</span>
        <span style="font-weight:600">${(dimScores[key] ?? 0).toFixed(1)}</span>
      </div>
      <div style="height:6px;background:#1e293b;border-radius:4px;overflow:hidden">
        <div style="width:${(dimScores[key] ?? 0) * 10}%;height:100%;background:linear-gradient(90deg,#00BBCC,#6366F1);border-radius:4px"></div>
      </div>
    </div>
  `,
        )
        .join("")
    : "";

  const sections = [
    { label: "Problem Validation", data: report.problem_validation as DimensionDetail | null },
    { label: "Customer Definition", data: report.customer_specificity as DimensionDetail | null },
    { label: "Market Validation", data: report.market_validation as DimensionDetail | null },
    { label: "Monetization", data: report.monetization_validation as DimensionDetail | null },
    {
      label: "Competitive Landscape",
      data: report.competitive_landscape as DimensionDetail | null,
    },
    {
      label: "Execution Feasibility",
      data: report.execution_feasibility as DimensionDetail | null,
    },
  ]
    .filter((s) => s.data)
    .map(
      (s) => `
    <div style="margin-bottom:20px;padding:16px;border:1px solid #1e293b;border-radius:12px;background:#0f172a">
      <h3 style="font-size:14px;margin:0 0 8px 0">${s.label} <span style="color:#6366f1">${s.data!.score.toFixed(1)}/10</span></h3>
      <p style="font-size:13px;color:#94a3b8;line-height:1.5;margin:0 0 8px 0">${s.data!.analysis}</p>
      <p style="font-size:12px;color:#6366f1;margin:0"><strong>Fix:</strong> ${s.data!.fix}</p>
    </div>
  `,
    )
    .join("");

  const failureModesList = failureModes
    ? failureModes
        .map(
          (f: FailureMode) => `
    <div style="margin-bottom:12px;padding:12px;border:1px solid ${f.impactLevel >= 4 ? "#7f1d1d" : f.impactLevel >= 3 ? "#78350f" : "#1e3a5f"};border-radius:8px;background:#0f172a">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
        <strong style="font-size:13px">${f.title}</strong>
        <span style="font-size:11px;padding:2px 8px;border-radius:4px;background:${f.impactLevel >= 4 ? "#450a0a" : f.impactLevel >= 3 ? "#451a03" : "#0c1929"};color:${f.impactLevel >= 4 ? "#fca5a5" : f.impactLevel >= 3 ? "#fcd34d" : "#93c5fd"}">Impact ${f.impactLevel}/5</span>
      </div>
      <p style="margin:0;font-size:12px;color:#94a3b8">${f.explanation}</p>
    </div>
  `,
        )
        .join("")
    : "";

  const nextMovesList = nextMoves
    ? nextMoves
        .map(
          (m: NextMove, i: number) => `
    <div style="margin-bottom:12px;padding:12px;border:1px solid #1e293b;border-radius:8px;display:flex;gap:12px;background:#0f172a">
      <div style="width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#00BBCC,#6366F1);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:13px;flex-shrink:0">${i + 1}</div>
      <div>
        <strong style="font-size:13px">${m.title}</strong>
        <p style="margin:4px 0 0 0;font-size:12px;color:#94a3b8">${m.task}</p>
      </div>
    </div>
  `,
        )
        .join("")
    : "";

  const verdictColor =
    report.verdict === "investor-ready"
      ? "#34d399"
      : report.verdict === "early-viable"
        ? "#22d3ee"
        : report.verdict === "needs-work"
          ? "#fbbf24"
          : "#f87171";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Validation Report - ${startupName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body style="margin:0;padding:40px;background:#090C14;color:#e2e8f0;font-family:'Inter',sans-serif">
  <div style="max-width:800px;margin:0 auto">
    <div style="text-align:center;margin-bottom:40px">
      <h1 style="font-family:'Space Grotesk',sans-serif;font-size:28px;margin:0">${startupName}</h1>
      <p style="color:#64748b;font-size:14px;margin:4px 0 0 0">Validation Report · ${new Date(report.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
    </div>

    <div style="display:flex;gap:24px;margin-bottom:40px">
      <div style="flex:1;text-align:center;padding:24px;border-radius:16px;background:linear-gradient(135deg,#15102e,#2c1a55,#4f37b8)">
        <div style="font-size:13px;color:rgba(255,255,255,0.6);margin-bottom:8px">Overall Score</div>
        <div style="font-size:48px;font-weight:700;font-family:'Space Grotesk',sans-serif">${report.composite_score ?? "—"}</div>
        <div style="margin-top:16px">
          <div style="font-size:13px;color:rgba(255,255,255,0.6)">Verdict</div>
          <div style="font-size:24px;font-weight:700;color:${verdictColor};text-transform:capitalize">${report.verdict?.replace(/-/g, " ") ?? "—"}</div>
        </div>
      </div>
      <div style="flex:2;padding:24px;border-radius:16px;background:#0f172a;border:1px solid #1e293b">
        <h2 style="font-size:15px;margin:0 0 12px 0;display:flex;align-items:center;gap:8px">
          <span style="color:#f87171">⚠</span> Fatal Flaw
        </h2>
        <p style="font-size:13px;color:#94a3b8;line-height:1.6;margin:0">${report.fatal_flaw ?? "No fatal flaw identified."}</p>
      </div>
    </div>

    <div style="margin-bottom:40px;padding:24px;border-radius:16px;background:#0f172a;border:1px solid #1e293b">
      <h2 style="font-size:15px;margin:0 0 16px 0">Dimension Scores</h2>
      ${scoreBars}
    </div>

    <div style="margin-bottom:40px;padding:24px;border-radius:16px;background:#0f172a;border:1px solid #1e293b">
      <h2 style="font-size:15px;margin:0 0 16px 0">Detailed Analysis</h2>
      ${sections}
    </div>

    ${
      failureModesList
        ? `<div style="margin-bottom:40px;padding:24px;border-radius:16px;background:#0f172a;border:1px solid #1e293b">
      <h2 style="font-size:15px;margin:0 0 16px 0">⚠ Why It Will Fail</h2>
      ${failureModesList}
    </div>`
        : ""
    }

    ${
      nextMovesList
        ? `<div style="margin-bottom:40px;padding:24px;border-radius:16px;background:#0f172a;border:1px solid #1e293b">
      <h2 style="font-size:15px;margin:0 0 16px 0">Next Moves</h2>
      ${nextMovesList}
    </div>`
        : ""
    }

    <div style="text-align:center;margin-top:40px;font-size:12px;color:#64748b;border-top:1px solid #1e293b;padding-top:20px">
      Generated with ${report.ai_model_used ?? "AI"} · ${report.tokens_used?.toLocaleString() ?? 0} tokens · ${report.processing_time_ms ? `${(report.processing_time_ms / 1000).toFixed(1)}s` : ""} processing time<br>
      LENWORD Validate
    </div>
  </div>
</body>
</html>`;
}
