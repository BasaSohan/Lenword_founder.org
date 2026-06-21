import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Loader2,
  ArrowLeft,
  AlertTriangle,
  TrendingUp,
  Shield,
  XCircle,
  Target,
  Users,
  BarChart3,
  DollarSign,
  Crosshair,
  Zap,
  Download,
  Printer,
} from "lucide-react";
import { useReport } from "@/hooks/use-reports";
import { ScoreRing } from "@/components/ScoreRing";
import { generateReportHTML } from "@/lib/pdf/report-generator";
import type { ValidationReport } from "@/lib/supabase/types";

interface ReportWithStartups extends ValidationReport {
  startups?: { name: string; industry: string; stage: string; tagline: string };
}

interface DimensionDetail {
  score: number;
  analysis: string;
  fix: string;
}

interface WrongAssumption {
  text: string;
  likelihood: number;
  impact: number;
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

export const Route = createFileRoute("/app/reports/$reportId")({
  component: ReportViewPage,
});

const verdictColors: Record<string, string> = {
  "not-ready": "text-red-400 border-red-800/60 bg-red-950/60",
  "needs-work": "text-amber-400 border-amber-800/60 bg-amber-950/60",
  "early-viable": "text-cyan-400 border-cyan-800/60 bg-cyan-950/60",
  "investor-ready": "text-emerald-400 border-emerald-800/60 bg-emerald-950/60",
};

const dimensionMeta: Record<string, { label: string; icon: typeof Target; color: string }> = {
  problemClarity: { label: "Problem Clarity", icon: Target, color: "#00BBCC" },
  customerSpecificity: { label: "Customer Specificity", icon: Users, color: "#6366F1" },
  marketRealism: { label: "Market Realism", icon: BarChart3, color: "#EC4899" },
  monetizationLogic: { label: "Monetization Logic", icon: DollarSign, color: "#22CC77" },
  competitiveAwareness: { label: "Competitive Awareness", icon: Crosshair, color: "#F59E0B" },
  executionFeasibility: { label: "Execution Feasibility", icon: Zap, color: "#8B5CF6" },
};

const sectionMeta: Record<string, { label: string; field: keyof ValidationReport }> = {
  problemValidation: { label: "Problem Validation", field: "problem_validation" },
  customerSpecificity: { label: "Customer Definition", field: "customer_specificity" },
  marketValidation: { label: "Market Validation", field: "market_validation" },
  monetizationValidation: { label: "Monetization", field: "monetization_validation" },
  competitiveLandscape: { label: "Competitive Landscape", field: "competitive_landscape" },
  executionFeasibility: { label: "Execution Feasibility", field: "execution_feasibility" },
};

function ScoreBar({
  label,
  value,
  color = "#00BBCC",
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value.toFixed(1)}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${value * 10}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

function ReportViewPage() {
  const { reportId } = Route.useParams();
  const { data, isLoading, error } = useReport(reportId);
  const report = data?.report;

  const dimScores = report?.dimension_scores as Record<string, number> | null;
  const problemVal = report?.problem_validation as DimensionDetail | null;
  const customerDet = report?.customer_specificity as DimensionDetail | null;
  const marketVal = report?.market_validation as DimensionDetail | null;
  const monetizationVal = report?.monetization_validation as DimensionDetail | null;
  const competitiveLand = report?.competitive_landscape as DimensionDetail | null;
  const executionFeas = report?.execution_feasibility as DimensionDetail | null;

  const wrongAssumptions = report?.wrong_assumptions as WrongAssumption[] | null;
  const failureModes = report?.why_it_will_fail as FailureMode[] | null;
  const nextMoves = report?.next_moves as NextMove[] | null;

  const detailSections = [
    { detail: problemVal, meta: sectionMeta.problemValidation },
    { detail: customerDet, meta: sectionMeta.customerSpecificity },
    { detail: marketVal, meta: sectionMeta.marketValidation },
    { detail: monetizationVal, meta: sectionMeta.monetizationValidation },
    { detail: competitiveLand, meta: sectionMeta.competitiveLandscape },
    { detail: executionFeas, meta: sectionMeta.executionFeasibility },
  ];

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  if (error || !report)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <XCircle className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-semibold">Report not found</h2>
        <Link to="/app/reports" className="text-primary hover:underline">
          Back to reports
        </Link>
      </div>
    );

  const startup = (report as unknown as ReportWithStartups).startups;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <Link
            to="/app/reports"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition mb-3"
          >
            <ArrowLeft className="h-4 w-4" /> All reports
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1
              className="text-3xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {startup?.name ?? "Validation Report"}
            </h1>
            {report.verdict && (
              <span
                className={`text-xs px-2.5 py-1 rounded-full border capitalize ${verdictColors[report.verdict] ?? verdictColors["needs-work"]}`}
              >
                {report.verdict.replace("-", " ")}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            {startup?.industry && <span>{startup.industry}</span>}
            {startup?.stage && <span>· {startup.stage.replace("_", " ")}</span>}
            <span>
              ·{" "}
              {new Date(report.created_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const html = generateReportHTML(report, startup?.name ?? "Startup");
              const blob = new Blob([html], { type: "text/html" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${startup?.name ?? "report"}-validation-report.html`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
            className="glass rounded-xl px-4 py-2.5 text-sm font-medium inline-flex items-center gap-2 hover:bg-white/10 transition"
          >
            <Download className="h-4 w-4" /> Download HTML
          </button>
          <button
            onClick={() => {
              const html = generateReportHTML(report, startup?.name ?? "Startup");
              const w = window.open("", "_blank");
              if (w) {
                w.document.write(html);
                w.document.close();
                w.focus();
                setTimeout(() => w.print(), 500);
              }
            }}
            className="btn-primary rounded-xl px-4 py-2.5 text-sm font-medium inline-flex items-center gap-2"
          >
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl p-8 relative overflow-hidden text-white flex flex-col items-center"
          style={{ background: "linear-gradient(135deg, #15102e 0%, #2c1a55 55%, #4f37b8 130%)" }}
        >
          <div
            className="absolute -top-20 -right-20 h-64 w-64 rounded-full blur-3xl opacity-40"
            style={{ background: "#EC4899" }}
          />
          <div className="relative text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/60 mb-4">
              Overall Score
            </div>
            <ScoreRing
              value={report.composite_score ?? 0}
              size={160}
              label="validation"
              gradientFrom="#00BBCC"
              gradientTo="#6366F1"
            />
            <div className="mt-4">
              <div className="text-xs text-white/60">Verdict</div>
              <div
                className={`text-xl font-bold mt-1 capitalize ${verdictColors[report.verdict ?? "needs-work"]?.split(" ")[0] ?? "text-amber-400"}`}
              >
                {report.verdict?.replace("-", " ") ?? "—"}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-2 space-y-5">
          {report.fatal_flaw && (
            <div className="glass-card rounded-2xl p-6 border-red-800/40">
              <h2 className="text-base font-semibold flex items-center gap-2 mb-3 text-red-400">
                <AlertTriangle className="h-4 w-4" /> Fatal Flaw
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{report.fatal_flaw}</p>
            </div>
          )}

          {dimScores && (
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-base font-semibold mb-4">Dimension Scores</h2>
              <div className="space-y-3">
                {Object.entries(dimensionMeta).map(([key, meta]) => {
                  const score = dimScores[key] ?? 0;
                  return <ScoreBar key={key} label={meta.label} value={score} color={meta.color} />;
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {detailSections.map(({ detail, meta }) => {
        if (!detail) return null;
        return (
          <motion.div
            key={meta.field}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl p-6"
          >
            <h2 className="text-base font-semibold mb-3">{meta.label}</h2>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${detail.score * 10}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: "var(--gradient-primary)" }}
                />
              </div>
              <span className="text-sm font-semibold tabular-nums">{detail.score.toFixed(1)}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">{detail.analysis}</p>
            <div className="text-xs text-primary flex items-start gap-1.5 p-3 rounded-xl bg-primary/5">
              <Shield className="h-3 w-3 mt-0.5 shrink-0" />
              <span>{detail.fix}</span>
            </div>
          </motion.div>
        );
      })}

      {failureModes && failureModes.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" /> Why It Will Fail
          </h2>
          <div className="space-y-3">
            {failureModes.map((item: FailureMode, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass-card rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{item.title}</h3>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border ${item.impactLevel >= 4 ? "bg-red-950/60 text-red-400 border-red-800/60" : item.impactLevel >= 3 ? "bg-amber-950/60 text-amber-400 border-amber-800/60" : "bg-blue-950/60 text-blue-400 border-blue-800/60"}`}
                      >
                        Impact {item.impactLevel}/5
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.explanation}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {wrongAssumptions && wrongAssumptions.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-400" /> Wrong Assumptions
          </h2>
          <div className="space-y-2">
            {wrongAssumptions.map((item: WrongAssumption, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass-card rounded-2xl p-4 flex items-start justify-between gap-4"
              >
                <p className="text-sm text-muted-foreground flex-1">{item.text}</p>
                <div className="flex gap-2 shrink-0 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-red-950/60 text-red-400">
                    L:{item.likelihood}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-950/60 text-amber-400">
                    I:{item.impact}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {nextMoves && nextMoves.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold tracking-tight mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> Next Moves
          </h2>
          <div className="space-y-3">
            {nextMoves.map((item: NextMove, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass-card rounded-2xl p-5 flex items-start gap-4"
              >
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  {i + 1}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">{item.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{item.task}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="text-xs text-muted-foreground text-center">
        Generated with {report.ai_model_used ?? "AI"} · {report.tokens_used?.toLocaleString()}{" "}
        tokens ·{" "}
        {report.processing_time_ms ? `${(report.processing_time_ms / 1000).toFixed(1)}s` : ""}{" "}
        processing time
      </div>
    </div>
  );
}
