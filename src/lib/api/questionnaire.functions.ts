import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSupabaseServerClient } from "../supabase/server";
import { requireSession } from "./helpers";
import type { QuestionnaireResponse } from "../supabase/types";

const sectionSchemas = {
  1: z.object({
    problem_statement: z.string().min(20),
    problem_target_audience: z.string().min(10),
    problem_urgency: z.enum(["critical", "important", "nice-to-have"]),
    problem_evidence: z.string().optional(),
  }),
  2: z.object({
    solution_description: z.string().min(20),
    solution_unique_value: z.string().min(10),
    solution_how_it_works: z.string().min(20),
    solution_unfair_advantage: z.string().optional(),
  }),
  3: z.object({
    market_tam_size: z.string().min(1),
    market_sam_size: z.string().optional(),
    market_som_size: z.string().optional(),
    market_growth_rate: z.string().optional(),
    market_timing_why_now: z.string().optional(),
  }),
  4: z.object({
    icp_description: z.string().min(10),
    customer_segments: z.string().optional(),
    customer_interviews_done: z.number().int().min(0),
    customer_evidence: z.string().optional(),
    customer_pain_intensity: z.string().optional(),
  }),
  5: z.object({
    business_model: z.string().min(5),
    pricing_model: z.string().optional(),
    price_point: z.string().optional(),
    revenue_current: z.string().optional(),
    unit_economics: z.string().optional(),
  }),
  6: z.object({
    main_competitors: z.string().min(5),
    competitive_advantages: z.string().min(10),
    market_differentiation: z.string().optional(),
    defensibility_moat: z.string().optional(),
  }),
  7: z.object({
    founders_description: z.string().min(10),
    team_size: z.number().int().min(1),
    relevant_experience: z.string().optional(),
    advisors: z.string().optional(),
    team_gaps: z.string().optional(),
  }),
  8: z.object({
    current_users: z.number().int().min(0),
    revenue_monthly: z.string().optional(),
    growth_rate: z.string().optional(),
    key_milestones: z.string().optional(),
    notable_customers: z.string().optional(),
  }),
  9: z.object({
    funding_raised: z.string().optional(),
    current_investors: z.string().optional(),
    funding_seeking: z.string().optional(),
    use_of_funds: z.string().optional(),
    runway_months: z.number().int().optional(),
  }),
};

export const saveQuestionnaireSection = createServerFn({ method: "POST" })
  .validator(
    z.object({
      startup_id: z.string().uuid(),
      section: z.number().int().min(1).max(9),
      data: z.record(z.unknown()),
      is_final: z.boolean().default(false),
    }),
  )
  .handler(async ({ data: payload }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();

    const sectionSchema = sectionSchemas[payload.section as keyof typeof sectionSchemas];
    if (!sectionSchema) throw new Error("Invalid section number");

    const validated = sectionSchema.safeParse(payload.data);
    if (!validated.success) throw new Error(`Validation error: ${validated.error.message}`);

    const updateData: Record<string, unknown> = {
      ...validated.data,
      current_section: payload.is_final ? 9 : Math.min(payload.section + 1, 9),
      updated_at: new Date().toISOString(),
    };

    if (payload.is_final && payload.section === 9) {
      updateData.is_complete = true;
      updateData.completed_at = new Date().toISOString();
    }

    const { data: response, error } = await admin
      .from("questionnaire_responses")
      .update(updateData as never)
      .eq("startup_id", payload.startup_id)
      .eq("user_id", session.user.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { response: response as never as QuestionnaireResponse };
  });

export const getQuestionnaire = createServerFn({ method: "GET" })
  .validator(z.object({ startup_id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();

    const { data: response, error } = await admin
      .from("questionnaire_responses")
      .select("*")
      .eq("startup_id", data.startup_id)
      .eq("user_id", session.user.id)
      .single();

    if (error) throw new Error(error.message);
    return { response: response as never as QuestionnaireResponse };
  });
