import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSupabaseServerClient } from "../supabase/server";
import { runAIValidation } from "../ai/validate";
import { getServerConfig } from "../config.server";
import { requireSession } from "./helpers";
import type { QuestionnaireResponse, Profile, Startup, ValidationReport } from "../supabase/types";

export const generateReport = createServerFn({ method: "POST" })
  .validator(z.object({ startup_id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();
    const config = getServerConfig();

    const { data: startup, error: startupError } = await admin
      .from("startups")
      .select("*")
      .eq("id", data.startup_id)
      .eq("user_id", session.user.id)
      .single();
    if (startupError || !startup) throw new Error("Startup not found");
    const startupData = startup as unknown as Startup;

    const { data: questionnaire, error: qError } = await admin
      .from("questionnaire_responses")
      .select("*")
      .eq("startup_id", data.startup_id)
      .eq("user_id", session.user.id)
      .single();
    if (qError || !questionnaire) throw new Error("Questionnaire not found");
    const qData = questionnaire as unknown as QuestionnaireResponse;
    if (!qData.is_complete) throw new Error("Complete all 9 questionnaire sections first");

    const { data: profile } = await admin
      .from("profiles")
      .select("plan, reports_used, reports_limit")
      .eq("id", session.user.id)
      .single();

    const profileData = profile as unknown as Profile | null;
    if (
      profileData &&
      profileData.reports_limit !== -1 &&
      profileData.reports_used >= profileData.reports_limit
    ) {
      throw new Error("Report limit reached. Please upgrade your plan.");
    }

    const { data: report, error: reportError } = await admin
      .from("validation_reports")
      .insert({
        startup_id: data.startup_id,
        user_id: session.user.id,
        questionnaire_id: qData.id,
        status: "generating",
      } as never)
      .select()
      .single();
    if (reportError) throw new Error(reportError.message);
    const reportData = report as unknown as ValidationReport;

    const startTime = Date.now();

    try {
      const aiResult = await runAIValidation(qData, startupData.name, config.groqApiKey);

      const { data: updatedReport, error: updateError } = await admin
        .from("validation_reports")
        .update({
          status: "ready",
          composite_score: Math.round(aiResult.overallScore * 10),
          verdict: aiResult.verdict,
          fatal_flaw: aiResult.fatalFlaw,
          dimension_scores: aiResult.dimensionScores,
          problem_validation: aiResult.problemValidation,
          customer_specificity: aiResult.customerSpecificity,
          market_validation: aiResult.marketValidation,
          monetization_validation: aiResult.monetizationValidation,
          competitive_landscape: aiResult.competitiveLandscape,
          execution_feasibility: aiResult.executionFeasibility,
          wrong_assumptions: aiResult.wrongAssumptions,
          why_it_will_fail: aiResult.whyItWillFail,
          next_moves: aiResult.nextMoves,
          ai_model_used: "llama-3.1-70b-versatile",
          tokens_used: aiResult.tokens_used,
          processing_time_ms: Date.now() - startTime,
          updated_at: new Date().toISOString(),
        } as never)
        .eq("id", reportData.id)
        .select()
        .single();

      if (updateError) throw new Error(updateError.message);

      await admin
        .from("profiles")
        .update({ reports_used: (profileData?.reports_used ?? 0) + 1 } as never)
        .eq("id", session.user.id);

      return { report: updatedReport as unknown as ValidationReport, reportId: reportData.id };
    } catch (aiError: unknown) {
      await admin
        .from("validation_reports")
        .update({
          status: "failed",
          generation_error: aiError instanceof Error ? aiError.message : "Unknown error",
          updated_at: new Date().toISOString(),
        } as never)
        .eq("id", reportData.id);

      throw aiError;
    }
  });

export const getReports = createServerFn({ method: "GET" }).handler(async () => {
  const session = await requireSession();
  const admin = getSupabaseServerClient();

  const { data, error } = await admin
    .from("validation_reports")
    .select("*, startups(name, industry, stage)")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return { reports: data ?? [] };
});

export const getReport = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();

    const { data: report, error } = await admin
      .from("validation_reports")
      .select("*, startups(name, industry, stage, tagline)")
      .eq("id", data.id)
      .eq("user_id", session.user.id)
      .single();

    if (error) throw new Error(error.message);
    return { report: report as unknown as ValidationReport };
  });

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
  const session = await requireSession();
  const admin = getSupabaseServerClient();

  const { data: latestReport } = await admin
    .from("validation_reports")
    .select("composite_score, verdict, created_at, startups(name)")
    .eq("user_id", session.user.id)
    .eq("status", "ready")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: reportsHistory } = await admin
    .from("validation_reports")
    .select("composite_score, created_at")
    .eq("user_id", session.user.id)
    .eq("status", "ready")
    .order("created_at", { ascending: true })
    .limit(20);

  const { count: totalReports } = await admin
    .from("validation_reports")
    .select("*", { count: "exact", head: true })
    .eq("user_id", session.user.id);

  const { count: totalStartups } = await admin
    .from("startups")
    .select("*", { count: "exact", head: true })
    .eq("user_id", session.user.id)
    .eq("is_active", true);

  return {
    latestReport: latestReport ?? null,
    reportsHistory: reportsHistory ?? [],
    totalReports: totalReports ?? 0,
    totalStartups: totalStartups ?? 0,
  };
});
