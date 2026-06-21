import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Filter,
  Search,
  MoreHorizontal,
  FileText,
  Sparkles,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import { useReports } from "@/hooks/use-reports";

interface ReportItem {
  id: string;
  status: string;
  composite_score: number;
  created_at: string;
  startups?: { name: string; stage: string };
}

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports — LENWORD Validate" }] }),
  component: Reports,
});

const statusStyles: Record<string, string> = {
  ready:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60",
  generating:
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/60",
  failed:
    "bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-400 dark:border-red-800/60",
};

function Reports() {
  const navigate = useNavigate();
  const { data, isLoading } = useReports();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const reports = data?.reports ?? [];

  const filtered = reports.filter((r: ReportItem) => {
    const startupName = r.startups?.name ?? "";
    const matchesSearch = startupName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || r.status === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-primary uppercase tracking-[0.2em]">History</div>
          <h1
            className="mt-2 text-4xl font-semibold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Reports <span className="gradient-text italic">history</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every validation run, scored, versioned, and shareable.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/app/validate"
            className="btn-primary rounded-xl px-4 py-2 text-sm font-medium inline-flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" /> New report
          </Link>
        </div>
      </div>

      <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by startup name\u2026"
            className="w-full bg-white/70 rounded-xl border border-border/60 pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        {["All", "Ready", "Generating", "Failed"].map((t, i) => (
          <button
            key={t}
            onClick={() => setStatusFilter(t)}
            className={`px-3 py-1.5 text-xs rounded-lg ${statusFilter === t ? "bg-foreground text-background" : "bg-white border border-border/60 text-muted-foreground hover:text-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="rounded-2xl bg-white border border-border/60 overflow-hidden"
      >
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No reports yet</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              Complete your first startup validation to generate an AI-powered report.
            </p>
            <Link
              to="/app/validate"
              className="mt-4 btn-primary rounded-xl px-4 py-2 text-sm font-medium inline-flex items-center gap-2"
            >
              <Sparkles className="h-4 w-4" /> Start validation
            </Link>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs">
                <tr>
                  <th className="text-left font-medium px-5 py-3">Report</th>
                  <th className="text-left font-medium px-5 py-3">Validation Score</th>
                  <th className="text-left font-medium px-5 py-3">Stage</th>
                  <th className="text-left font-medium px-5 py-3">Status</th>
                  <th className="text-left font-medium px-5 py-3">Updated</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r: ReportItem, i: number) => {
                  const name = r.startups?.name ?? "Startup";
                  const initials = name[0]?.toUpperCase() ?? "S";
                  const score = r.composite_score ?? 0;
                  return (
                    <motion.tr
                      key={r.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.04 }}
                      className="border-t border-border/60 hover:bg-muted/30 transition group cursor-pointer"
                      onClick={() =>
                        navigate({ to: "/app/reports/$reportId", params: { reportId: r.id } })
                      }
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-md font-bold">
                            {initials}
                          </div>
                          <div>
                            <div className="font-medium">{name}</div>
                            <div className="text-xs text-muted-foreground capitalize">
                              {r.status === "ready" ? "Validation complete" : r.status}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-28 h-1.5 rounded-full bg-muted overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${score}%` }}
                              transition={{ duration: 1, delay: 0.1 + i * 0.04 }}
                              className="h-full"
                              style={{ background: "var(--gradient-primary)" }}
                            />
                          </div>
                          <span className="text-sm font-medium tabular-nums">
                            {r.status === "ready" ? score : "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs px-2 py-1 rounded-full bg-muted">
                          {r.startups?.stage?.replace("_", " ") ?? "—"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`text-xs px-2 py-1 rounded-full border capitalize ${statusStyles[r.status] ?? statusStyles.ready}`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className="inline-flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition">
                          Open <ArrowRight className="h-3 w-3" />
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
            <div className="flex items-center justify-between px-5 py-3 border-t border-border/60 text-xs text-muted-foreground">
              <span>
                Showing {filtered.length} of {reports.length} reports
              </span>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
