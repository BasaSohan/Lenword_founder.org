import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Plus, Rocket, ChevronRight, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useStartups, useCreateStartup, useDeleteStartup } from "@/hooks/use-startups";
import type { Startup } from "@/lib/supabase/types";

export const Route = createFileRoute("/app/validate")({
  head: () => ({ meta: [{ title: "Validate — LENWORD" }] }),
  component: ValidatePage,
});

const createSchema = z.object({
  name: z.string().min(2, "At least 2 characters").max(100),
  tagline: z.string().max(200).optional().or(z.literal("")),
  industry: z.string().optional().or(z.literal("")),
  stage: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.enum(["idea", "validation", "mvp", "early_revenue"]).optional(),
  ),
});

const INDUSTRIES = [
  "SaaS / Software",
  "Fintech",
  "HealthTech",
  "EdTech",
  "eCommerce",
  "Marketplace",
  "AI / ML",
  "Developer Tools",
  "B2B Services",
  "Consumer",
  "Other",
];
const STAGES = [
  { value: "idea", label: "Idea stage" },
  { value: "validation", label: "Validation stage" },
  { value: "mvp", label: "MVP stage" },
  { value: "early_revenue", label: "Early revenue" },
];

function ValidatePage() {
  const navigate = useNavigate();
  const { data, isLoading } = useStartups();
  const createStartup = useCreateStartup();
  const deleteStartup = useDeleteStartup();
  const [showCreate, setShowCreate] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createSchema),
  });

  const startups: Startup[] = data?.startups ?? [];

  const handleCreate = handleSubmit(async (formData) => {
    const cleaned = { ...formData };
    if (!cleaned.tagline) delete cleaned.tagline;
    if (!cleaned.industry) delete cleaned.industry;
    if (!cleaned.stage) delete cleaned.stage;
    const result = await createStartup.mutateAsync(cleaned);
    if (result?.startup) {
      reset();
      setShowCreate(false);
      navigate({ to: "/app/validate/$startupId", params: { startupId: result.startup.id } });
    }
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <div className="text-xs text-primary uppercase tracking-[0.2em]">Step 1 of 2</div>
        <h1
          className="mt-2 text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Which startup are you <span className="gradient-text italic">validating?</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Select an existing startup or create a new one to begin.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {startups.map((s) => (
            <motion.button
              key={s.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() =>
                navigate({ to: "/app/validate/$startupId", params: { startupId: s.id } })
              }
              className="group glass-card rounded-2xl p-5 text-left relative hover:-translate-y-1 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center text-white text-lg font-bold shrink-0"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  {s.name[0].toUpperCase()}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteStartup.mutate(s.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition h-8 w-8 rounded-lg hover:bg-destructive/20 flex items-center justify-center"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </button>
              </div>
              <h3 className="mt-3 font-semibold">{s.name}</h3>
              {s.tagline && (
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{s.tagline}</p>
              )}
              <div className="mt-3 flex items-center gap-2">
                {s.industry && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {s.industry}
                  </span>
                )}
                {s.stage && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
                    {s.stage.replace("_", " ")}
                  </span>
                )}
              </div>
              <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition">
                <ChevronRight className="h-5 w-5 text-primary" />
              </div>
            </motion.button>
          ))}

          {!showCreate ? (
            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setShowCreate(true)}
              className="glass rounded-2xl p-5 border-2 border-dashed border-primary/30 hover:border-primary/60 flex flex-col items-center justify-center gap-3 min-h-[160px] transition-all hover:-translate-y-1 group"
            >
              <div className="h-12 w-12 rounded-xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition">
                <Plus className="h-6 w-6 text-primary" />
              </div>
              <div className="text-center">
                <div className="font-medium">New startup</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Add a startup to validate
                </div>
              </div>
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card rounded-2xl p-5"
            >
              <h3 className="font-semibold flex items-center gap-2">
                <Rocket className="h-4 w-4 text-primary" /> New startup
              </h3>
              <form onSubmit={handleCreate} className="mt-4 space-y-3">
                <div>
                  <input
                    {...register("name")}
                    placeholder="Startup name *"
                    className="w-full rounded-xl border border-border bg-input px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  {errors.name && (
                    <p className="mt-0.5 text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <input
                    {...register("tagline")}
                    placeholder="One-liner (optional)"
                    className="w-full rounded-xl border border-border bg-input px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  {errors.tagline && (
                    <p className="mt-0.5 text-xs text-destructive">
                      {errors.tagline.message as string}
                    </p>
                  )}
                </div>
                <div>
                  <select
                    {...register("industry")}
                    className="w-full rounded-xl border border-border bg-input px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 text-muted-foreground"
                  >
                    <option value="">Industry (optional)</option>
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                  {errors.industry && (
                    <p className="mt-0.5 text-xs text-destructive">
                      {errors.industry.message as string}
                    </p>
                  )}
                </div>
                <div>
                  <select
                    {...register("stage")}
                    className="w-full rounded-xl border border-border bg-input px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 text-muted-foreground"
                  >
                    <option value="">Stage (optional)</option>
                    {STAGES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  {errors.stage && (
                    <p className="mt-0.5 text-xs text-destructive">
                      {errors.stage.message as string}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="flex-1 glass rounded-xl py-2 text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createStartup.isPending}
                    className="flex-1 btn-primary rounded-xl py-2 text-sm font-medium flex items-center justify-center gap-2"
                  >
                    {createStartup.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                    Create
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
