import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { ChevronLeft, ChevronRight, Loader2, Sparkles } from "lucide-react";
import { useQuestionnaire, useSaveSection } from "@/hooks/use-questionnaire";
import { useStartups } from "@/hooks/use-startups";
import { useGenerateReport } from "@/hooks/use-reports";
import { ScoreRing } from "@/components/ScoreRing";
import type { Startup } from "@/lib/supabase/types";

export const Route = createFileRoute("/app/validate/$startupId")({
  component: QuestionnairePage,
});

const SECTIONS = [
  {
    id: 1,
    title: "The Problem",
    subtitle: "Define the pain you're solving",
    icon: "\uD83C\uDFAF",
    fields: [
      {
        name: "problem_statement",
        label: "What problem are you solving?",
        type: "textarea",
        placeholder:
          "Describe the specific problem your startup addresses. Be specific and concrete.",
        required: true,
        minLength: 20,
      },
      {
        name: "problem_target_audience",
        label: "Who experiences this problem?",
        type: "textarea",
        placeholder: "Describe your target audience in detail.",
        required: true,
      },
      {
        name: "problem_urgency",
        label: "How urgent is this problem?",
        type: "select",
        required: true,
        options: [
          { value: "critical", label: "Critical — people actively seek solutions" },
          { value: "important", label: "Important — but not top priority" },
          { value: "nice-to-have", label: "Nice to have — not actively sought" },
        ],
      },
      {
        name: "problem_evidence",
        label: "What evidence do you have?",
        type: "textarea",
        placeholder: "Customer interviews, surveys, personal experience, data.",
        required: false,
      },
    ],
  },
  {
    id: 2,
    title: "Your Solution",
    subtitle: "How you uniquely solve the problem",
    icon: "\uD83D\uDCA1",
    fields: [
      {
        name: "solution_description",
        label: "Describe your solution",
        type: "textarea",
        placeholder: "What exactly does your product or service do?",
        required: true,
        minLength: 20,
      },
      {
        name: "solution_unique_value",
        label: "What is your unique value proposition?",
        type: "textarea",
        placeholder: "Why is your solution better than alternatives?",
        required: true,
      },
      {
        name: "solution_how_it_works",
        label: "How does it work?",
        type: "textarea",
        placeholder: "Walk through the core user journey or workflow.",
        required: true,
      },
      {
        name: "solution_unfair_advantage",
        label: "What is your unfair advantage?",
        type: "textarea",
        placeholder: "Proprietary data, patents, exclusive partnerships.",
        required: false,
      },
    ],
  },
  {
    id: 3,
    title: "Market Opportunity",
    subtitle: "Size and timing of the market",
    icon: "\uD83D\uDCCA",
    fields: [
      {
        name: "market_tam_size",
        label: "Total Addressable Market (TAM)",
        type: "input",
        placeholder: "e.g. $12B global market",
        required: true,
      },
      {
        name: "market_sam_size",
        label: "Serviceable Addressable Market (SAM)",
        type: "input",
        placeholder: "e.g. $2B for SMB in North America",
        required: false,
      },
      {
        name: "market_som_size",
        label: "Serviceable Obtainable Market (SOM)",
        type: "input",
        placeholder: "e.g. $50M over 3 years",
        required: false,
      },
      {
        name: "market_growth_rate",
        label: "Market growth rate",
        type: "input",
        placeholder: "e.g. Growing at 18% YoY",
        required: false,
      },
      {
        name: "market_timing_why_now",
        label: "Why is NOW the right time?",
        type: "textarea",
        placeholder: "What recent changes make now the right moment?",
        required: false,
      },
    ],
  },
  {
    id: 4,
    title: "Your Customers",
    subtitle: "Who you serve",
    icon: "\uD83D\uDC65",
    fields: [
      {
        name: "icp_description",
        label: "Ideal Customer Profile (ICP)",
        type: "textarea",
        placeholder: "Describe your perfect customer in detail.",
        required: true,
      },
      {
        name: "customer_segments",
        label: "Customer segments",
        type: "input",
        placeholder: "e.g. Segment 1: Solo founders, Segment 2: 2-10 person startups",
        required: false,
      },
      {
        name: "customer_interviews_done",
        label: "How many customer interviews?",
        type: "number",
        placeholder: "0",
        required: false,
      },
      {
        name: "customer_evidence",
        label: "What did you learn?",
        type: "textarea",
        placeholder: "Key insights, quotes, pain points confirmed.",
        required: false,
      },
      {
        name: "customer_pain_intensity",
        label: "How intense is the pain?",
        type: "input",
        placeholder: "e.g. High — spend 8+ hours/week on this problem",
        required: false,
      },
    ],
  },
  {
    id: 5,
    title: "Revenue Model",
    subtitle: "How your business makes money",
    icon: "\uD83D\uDCB0",
    fields: [
      {
        name: "business_model",
        label: "Business model",
        type: "select",
        required: true,
        options: [
          { value: "saas_monthly", label: "SaaS — Monthly subscription" },
          { value: "saas_annual", label: "SaaS — Annual subscription" },
          { value: "usage_based", label: "Usage-based / Pay as you go" },
          { value: "marketplace", label: "Marketplace (transaction %)" },
          { value: "freemium", label: "Freemium" },
          { value: "one_time", label: "One-time purchase / license" },
          { value: "services", label: "Services / Consulting" },
          { value: "ads", label: "Advertising" },
          { value: "other", label: "Other" },
        ],
      },
      {
        name: "pricing_model",
        label: "Pricing structure",
        type: "input",
        placeholder: "e.g. 3 tiers: Starter $29/mo, Pro $79/mo",
        required: false,
      },
      {
        name: "price_point",
        label: "Primary price point",
        type: "input",
        placeholder: "e.g. $49/month per seat",
        required: false,
      },
      {
        name: "revenue_current",
        label: "Current revenue",
        type: "input",
        placeholder: "e.g. $0, $2,400 MRR",
        required: false,
      },
      {
        name: "unit_economics",
        label: "Unit economics",
        type: "textarea",
        placeholder: "CAC, LTV, gross margin, payback period.",
        required: false,
      },
    ],
  },
  {
    id: 6,
    title: "Competition",
    subtitle: "Competitive landscape",
    icon: "\u2694\uFE0F",
    fields: [
      {
        name: "main_competitors",
        label: "Who are your main competitors?",
        type: "textarea",
        placeholder: "List direct and indirect competitors.",
        required: true,
      },
      {
        name: "competitive_advantages",
        label: "How are you better?",
        type: "textarea",
        placeholder: "10x faster, 50% cheaper, better UX, etc.",
        required: true,
      },
      {
        name: "market_differentiation",
        label: "Key differentiator",
        type: "input",
        placeholder: "The one thing competitors cannot easily copy",
        required: false,
      },
      {
        name: "defensibility_moat",
        label: "Defensibility moat",
        type: "textarea",
        placeholder: "Network effects, proprietary data, switching costs.",
        required: false,
      },
    ],
  },
  {
    id: 7,
    title: "The Team",
    subtitle: "Who is building this",
    icon: "\uD83D\uDE80",
    fields: [
      {
        name: "founders_description",
        label: "Describe the founding team",
        type: "textarea",
        placeholder: "Who are the founders and why are they uniquely qualified?",
        required: true,
      },
      {
        name: "team_size",
        label: "Total team size",
        type: "number",
        placeholder: "1",
        required: false,
      },
      {
        name: "relevant_experience",
        label: "Most relevant experience",
        type: "textarea",
        placeholder: "Domain expertise, industry experience, previous exits.",
        required: false,
      },
      {
        name: "advisors",
        label: "Advisors / mentors",
        type: "input",
        placeholder: "Notable advisors and how they help",
        required: false,
      },
      {
        name: "team_gaps",
        label: "Key team gaps",
        type: "input",
        placeholder: "e.g. Need a VP Sales, ML engineer",
        required: false,
      },
    ],
  },
  {
    id: 8,
    title: "Traction",
    subtitle: "Proof people want this",
    icon: "\uD83D\uDCC8",
    fields: [
      {
        name: "current_users",
        label: "Current users / customers",
        type: "number",
        placeholder: "0",
        required: false,
      },
      {
        name: "revenue_monthly",
        label: "Monthly recurring revenue",
        type: "input",
        placeholder: "e.g. $0, $1,200 MRR",
        required: false,
      },
      {
        name: "growth_rate",
        label: "Month-over-month growth",
        type: "input",
        placeholder: "e.g. 25% MoM user growth",
        required: false,
      },
      {
        name: "key_milestones",
        label: "Key milestones achieved",
        type: "textarea",
        placeholder: "Launched MVP, first paying customer, press coverage.",
        required: false,
      },
      {
        name: "notable_customers",
        label: "Notable customers",
        type: "input",
        placeholder: "Company names under NDA? Describe anonymized.",
        required: false,
      },
    ],
  },
  {
    id: 9,
    title: "Funding",
    subtitle: "Funding history and ask",
    icon: "\uD83D\uDC8E",
    fields: [
      {
        name: "funding_raised",
        label: "Total funding raised so far",
        type: "input",
        placeholder: "e.g. $0, $500K pre-seed",
        required: false,
      },
      {
        name: "current_investors",
        label: "Current investors",
        type: "input",
        placeholder: "e.g. Y Combinator, 3 angels",
        required: false,
      },
      {
        name: "funding_seeking",
        label: "How much are you raising?",
        type: "input",
        placeholder: "e.g. $1.5M seed round",
        required: false,
      },
      {
        name: "use_of_funds",
        label: "Use of funds",
        type: "textarea",
        placeholder: "Hiring plan, product development, marketing.",
        required: false,
      },
      {
        name: "runway_months",
        label: "Current runway (months)",
        type: "number",
        placeholder: "e.g. 18",
        required: false,
      },
    ],
  },
];

function QuestionnairePage() {
  const { startupId } = Route.useParams();
  const navigate = useNavigate();
  const { data: startupsData } = useStartups();
  const { data: qData, isLoading } = useQuestionnaire(startupId);
  const saveSection = useSaveSection();
  const generateReport = useGenerateReport();

  const startup: Startup | undefined = startupsData?.startups?.find(
    (s: Startup) => s.id === startupId,
  );
  const questionnaire = qData?.response;

  const [currentSection, setCurrentSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!questionnaire) return;
    setCurrentSection(questionnaire.current_section || 1);

    const completed = new Set<number>();
    for (let i = 1; i < (questionnaire.current_section || 1); i++) {
      completed.add(i);
    }
    setCompletedSections(completed);
  }, [questionnaire]);

  useEffect(() => {
    if (!questionnaire) return;
    const section = SECTIONS.find((s) => s.id === currentSection);
    if (!section) return;
    const values: Record<string, unknown> = {};
    section.fields.forEach((f) => {
      const key = f.name as keyof typeof questionnaire;
      if (questionnaire[key] !== null && questionnaire[key] !== undefined) {
        values[f.name] = questionnaire[key];
      }
    });
    reset(values);
  }, [questionnaire, currentSection, reset]);

  const section = SECTIONS.find((s) => s.id === currentSection)!;
  const progress = ((currentSection - 1) / 9) * 100;
  const isLastSection = currentSection === 9;

  const onSubmit = handleSubmit(async (formData) => {
    const processedData: Record<string, unknown> = { ...formData };
    section.fields.forEach((f) => {
      if (f.type === "number") {
        const val = processedData[f.name];
        if (val === "" || val === null || val === undefined) {
          delete processedData[f.name];
        } else {
          const parsed = parseInt(String(val), 10);
          processedData[f.name] = isNaN(parsed) ? 0 : parsed;
        }
      }
    });

    const isFinal = isLastSection;
    await saveSection.mutateAsync({
      startup_id: startupId,
      section: currentSection,
      data: processedData,
      is_final: isFinal,
    });

    setCompletedSections((prev) => new Set([...prev, currentSection]));

    if (isFinal) {
      setIsGenerating(true);
      try {
        const result = await generateReport.mutateAsync(startupId);
        if (result?.reportId) {
          navigate({ to: "/app/reports/$reportId", params: { reportId: result.reportId } });
        }
      } finally {
        setIsGenerating(false);
      }
    } else {
      setCurrentSection((prev) => prev + 1);
      reset();
    }
  });

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  if (isGenerating)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <ScoreRing value={0} size={160} label="Analyzing..." />
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Generating your validation report</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Our AI is analyzing your startup across 6 dimensions. This takes ~30 seconds.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Processing with Llama 3.1 70B...
        </div>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <button
            onClick={() => navigate({ to: "/app/validate" })}
            className="hover:text-foreground transition flex items-center gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            {startup?.name ?? "Startup"}
          </button>
          <span>/</span>
          <span>Questionnaire</span>
        </div>
        <h1
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {section.icon} {section.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{section.subtitle}</p>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>Section {currentSection} of 9</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{ background: "var(--gradient-primary)" }}
          />
        </div>
        <div className="mt-2 flex gap-1.5">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() =>
                s.id <= (questionnaire?.current_section ?? 1) && setCurrentSection(s.id)
              }
              className={`flex-1 h-1 rounded-full transition ${
                completedSections.has(s.id)
                  ? "opacity-100"
                  : s.id === currentSection
                    ? "opacity-70"
                    : "opacity-20"
              }`}
              style={{
                background: completedSections.has(s.id)
                  ? "var(--gradient-primary)"
                  : "currentColor",
              }}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.form
          key={currentSection}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          onSubmit={onSubmit}
          className="glass-card rounded-3xl p-8 space-y-6"
        >
          {section.fields.map((field) => (
            <div key={field.name}>
              <label className="text-sm font-medium flex items-center gap-1.5">
                {field.label}
                {field.required && <span className="text-primary">*</span>}
              </label>

              {(() => {
                const rules: Record<string, unknown> = {};
                if (field.required) rules.required = "This field is required";
                if (field.minLength)
                  rules.minLength = {
                    value: field.minLength,
                    message: `Minimum ${field.minLength} characters`,
                  };
                if (field.type === "number")
                  rules.pattern = { value: /^\d*$/, message: "Numbers only" };

                if (field.type === "textarea") {
                  return (
                    <textarea
                      {...register(field.name, rules)}
                      placeholder={field.placeholder}
                      rows={4}
                      className="mt-1.5 w-full rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition resize-none"
                    />
                  );
                } else if (field.type === "select") {
                  return (
                    <select
                      {...register(field.name, rules)}
                      className="mt-1.5 w-full rounded-xl border border-border bg-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition"
                    >
                      <option value="">Select an option...</option>
                      {field.options?.map((opt: { value: string; label: string }) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  );
                }
                return (
                  <input
                    {...register(field.name, rules)}
                    type={field.type === "number" ? "text" : field.type}
                    inputMode={field.type === "number" ? "numeric" : undefined}
                    placeholder={field.placeholder}
                    className="mt-1.5 w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition"
                  />
                );
              })()}

              {errors[field.name] && (
                <p className="mt-1 text-xs text-destructive">
                  {errors[field.name]?.message as string}
                </p>
              )}
            </div>
          ))}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => currentSection > 1 && setCurrentSection((prev) => prev - 1)}
              disabled={currentSection === 1}
              className="glass rounded-xl px-4 py-2.5 text-sm font-medium flex items-center gap-2 disabled:opacity-40 hover:-translate-x-0.5 transition"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            <button
              type="submit"
              disabled={saveSection.isPending}
              className="btn-primary rounded-xl px-6 py-2.5 text-sm font-medium flex items-center gap-2 hover:translate-x-0.5 transition"
            >
              {saveSection.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isLastSection ? (
                <Sparkles className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
              {isLastSection ? "Generate AI Report" : "Next section"}
            </button>
          </div>
        </motion.form>
      </AnimatePresence>

      <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
        {SECTIONS.map((s) => (
          <div
            key={s.id}
            className={`text-center p-2 rounded-xl text-xs transition ${
              s.id === currentSection
                ? "bg-primary/20 text-primary"
                : completedSections.has(s.id)
                  ? "bg-emerald-950/40 text-emerald-500"
                  : "text-muted-foreground"
            }`}
          >
            <div className="text-base">{completedSections.has(s.id) ? "\u2713" : s.icon}</div>
            <div className="mt-0.5 hidden sm:block truncate">{s.title.split(" ")[0]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
