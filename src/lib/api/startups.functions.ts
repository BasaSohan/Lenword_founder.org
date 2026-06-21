import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSupabaseServerClient } from "../supabase/server";
import { requireSession } from "./helpers";
import type { Profile, Startup } from "../supabase/types";

export const getStartups = createServerFn({ method: "GET" }).handler(async () => {
  const session = await requireSession();
  const admin = getSupabaseServerClient();

  const { data, error } = await admin
    .from("startups")
    .select(
      "*, questionnaire_responses(id, current_section, is_complete), validation_reports(id, composite_score, status, created_at)",
    )
    .eq("user_id", session.user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return { startups: data ?? [] };
});

export const createStartup = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2).max(100),
      tagline: z.string().max(200).optional(),
      industry: z.string().optional(),
      stage: z.enum(["idea", "validation", "mvp", "early_revenue"]).optional(),
      website: z.string().url().optional().or(z.literal("")),
    }),
  )
  .handler(async ({ data }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();

    const { data: profile } = await admin
      .from("profiles")
      .select("plan, reports_used, reports_limit")
      .eq("id", session.user.id)
      .single();

    const { count } = await admin
      .from("startups")
      .select("*", { count: "exact", head: true })
      .eq("user_id", session.user.id)
      .eq("is_active", true);

    const profileData = profile as Profile | null;
    const maxStartups = profileData?.plan === "free" ? 3 : profileData?.plan === "pro" ? 20 : 999;
    if ((count ?? 0) >= maxStartups) {
      throw new Error("Plan limit reached. Upgrade to create more startups.");
    }

    const { data: startup, error } = await admin
      .from("startups")
      .insert({ ...data, user_id: session.user.id } as never)
      .select()
      .single();

    if (error) throw new Error(error.message);

    await admin.from("questionnaire_responses").insert({
      startup_id: startup.id,
      user_id: session.user.id,
      current_section: 1,
    } as never);

    return { startup: startup as never as Startup };
  });

export const updateStartup = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().uuid(),
      name: z.string().min(2).max(100).optional(),
      tagline: z.string().max(200).optional(),
      industry: z.string().optional(),
      stage: z.enum(["idea", "validation", "mvp", "early_revenue"]).optional(),
      website: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();
    const { id, ...updates } = data;

    const { data: startup, error } = await admin
      .from("startups")
      .update({ ...updates, updated_at: new Date().toISOString() } as never)
      .eq("id", id)
      .eq("user_id", session.user.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { startup: startup as never as Startup };
  });

export const deleteStartup = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const session = await requireSession();
    const admin = getSupabaseServerClient();

    const { error } = await admin
      .from("startups")
      .update({ is_active: false, updated_at: new Date().toISOString() } as never)
      .eq("id", data.id)
      .eq("user_id", session.user.id);

    if (error) throw new Error(error.message);
    return { success: true };
  });
