import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Filter, Download, Search, MoreHorizontal, FileText, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports — LENWORD Validate" }] }),
  component: Reports,
});

const reports = [
  { name: "Nimbus AI · v3", desc: "Full validation pass", score: 87, stage: "Seed", status: "Ready", date: "Jun 12, 2026", tint: "from-violet-500 to-fuchsia-500" },
  { name: "Pricing experiment", desc: "$29 vs $39 vs $49", score: 74, stage: "Validation", status: "In review", date: "Jun 11, 2026", tint: "from-pink-500 to-rose-500" },
  { name: "ICP narrowing", desc: "Persona deep-dive", score: 82, stage: "Discovery", status: "Ready", date: "Jun 10, 2026", tint: "from-emerald-500 to-teal-500" },
  { name: "Competitive moat", desc: "5-player market map", score: 68, stage: "Research", status: "Draft", date: "Jun 7, 2026", tint: "from-amber-500 to-orange-500" },
  { name: "GTM motion test", desc: "PLG vs sales-led", score: 79, stage: "GTM", status: "Ready", date: "Jun 4, 2026", tint: "from-cyan-500 to-blue-500" },
  { name: "Investor narrative", desc: "Seed deck audit", score: 91, stage: "Pitch", status: "Ready", date: "May 30, 2026", tint: "from-fuchsia-500 to-violet-500" },
  { name: "Activation funnel", desc: "Onboarding teardown", score: 65, stage: "Product", status: "Draft", date: "May 27, 2026", tint: "from-rose-500 to-pink-500" },
  { name: "Channel viability", desc: "X · LinkedIn · SEO", score: 72, stage: "GTM", status: "In review", date: "May 24, 2026", tint: "from-indigo-500 to-violet-500" },
];

const statusStyles: Record<string, string> = {
  Ready: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60",
  "In review": "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/60",
  Draft: "bg-muted text-muted-foreground border-border/60",
};

function Reports() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-primary uppercase tracking-[0.2em]">History</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            Reports <span className="gradient-text italic">history</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Every validation run, scored, versioned, and shareable.</p>
        </div>
        <div className="flex gap-2">
          <button className="glass rounded-xl px-4 py-2 text-sm font-medium inline-flex items-center gap-2"><Download className="h-4 w-4" /> Export CSV</button>
          <button className="btn-primary rounded-xl px-4 py-2 text-sm font-medium inline-flex items-center gap-2"><Sparkles className="h-4 w-4" /> New report</button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input placeholder="Search by name, tag, stage…" className="w-full bg-white/70 rounded-xl border border-border/60 pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        {["All", "Ready", "In review", "Draft"].map((t,i) => (
          <button key={t} className={`px-3 py-1.5 text-xs rounded-lg ${i===0 ? "bg-foreground text-background" : "bg-white border border-border/60 text-muted-foreground hover:text-foreground"}`}>{t}</button>
        ))}
        <button className="ml-auto px-3 py-1.5 text-xs rounded-lg bg-white border border-border/60 inline-flex items-center gap-1.5"><Filter className="h-3.5 w-3.5" /> Filters</button>
      </div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="rounded-2xl bg-white border border-border/60 overflow-hidden">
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
            {reports.map((r, i) => (
              <motion.tr key={r.name}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04 }}
                className="border-t border-border/60 hover:bg-muted/30 transition group">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${r.tint} flex items-center justify-center text-white shadow-md`}>
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.desc}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-28 h-1.5 rounded-full bg-muted overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${r.score}%` }} transition={{ duration: 1, delay: 0.1 + i * 0.04 }}
                        className="h-full" style={{ background: "var(--gradient-primary)" }} />
                    </div>
                    <span className="text-sm font-medium tabular-nums">{r.score}</span>
                  </div>
                </td>
                <td className="px-5 py-4"><span className="text-xs px-2 py-1 rounded-full bg-muted">{r.stage}</span></td>
                <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full border ${statusStyles[r.status]}`}>{r.status}</span></td>
                <td className="px-5 py-4 text-xs text-muted-foreground">{r.date}</td>
                <td className="px-5 py-4 text-right">
                  <button className="h-8 w-8 rounded-lg hover:bg-muted inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-5 py-3 border-t border-border/60 text-xs text-muted-foreground">
          <span>Showing 8 of 24 reports</span>
          <div className="flex gap-1">
            <button className="px-3 py-1 rounded-lg hover:bg-muted">Previous</button>
            <button className="px-3 py-1 rounded-lg bg-foreground text-background">1</button>
            <button className="px-3 py-1 rounded-lg hover:bg-muted">2</button>
            <button className="px-3 py-1 rounded-lg hover:bg-muted">3</button>
            <button className="px-3 py-1 rounded-lg hover:bg-muted">Next</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
