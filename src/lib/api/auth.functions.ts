import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSupabaseServerClient } from "../supabase/server";
import { getServerConfig } from "../config.server";

async function getServerSupabase() {
  const { getRequest, setCookie } = await import("@tanstack/react-start/server");
  const config = getServerConfig();
  const { createServerClient } = await import("@supabase/ssr");

  const request = getRequest();
  const cookieHeader = request?.headers.get("cookie") ?? "";

  const isProduction = config.nodeEnv === "production";

  return createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookies: {
      getAll() {
        if (!cookieHeader) return [];
        return cookieHeader
          .split(";")
          .filter(Boolean)
          .map((c: string) => {
            const [name, ...rest] = c.trim().split("=");
            return { name: name.trim(), value: rest.join("=") };
          });
      },
      setAll(cookies) {
        cookies.forEach(({ name, value, options }) => {
          setCookie(name, value, {
            path: options?.path ?? "/",
            maxAge: options?.maxAge,
            sameSite: options?.sameSite ?? "lax",
            secure: options?.secure ?? isProduction,
            httpOnly: options?.httpOnly ?? isProduction,
            domain: options?.domain,
          });
        });
      },
    },
  });
}

export const getSession = createServerFn({ method: "GET" }).handler(async () => {
  console.log("[getSession] start");
  const supabase = await getServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  console.log("[getSession] result:", session ? "has session" : "NO session");
  return { session };
});

export const signUp = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      password: z.string().min(8),
      full_name: z.string().min(2),
    }),
  )
  .handler(async ({ data }) => {
    const adminAuth = getSupabaseServerClient().auth;

    const { data: authData, error } = await adminAuth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.full_name },
    });

    if (error) throw new Error(error.message);
    
    return {
      user: authData.user,
      needsVerification: false,
      access_token: null,
      refresh_token: null,
    };
  });

export const signIn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    console.log("[signIn] attempting login for:", data.email);
    const supabase = await getServerSupabase();

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      console.error("[signIn] supabase error:", error.message);
      throw new Error(error.message);
    }
    console.log("[signIn] success, got tokens");
    return {
      access_token: authData.session!.access_token,
      refresh_token: authData.session!.refresh_token,
    };
  });

export const signInWithGoogle = createServerFn({ method: "POST" }).handler(async () => {
  const config = getServerConfig();
  const supabase = await getServerSupabase();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${config.siteUrl}/auth/callback`,
    },
  });

  if (error) throw new Error(error.message);
  return { url: data.url };
});

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  const supabase = await getServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (session) await supabase.auth.signOut();
  return { success: true };
});

export const getProfile = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await getServerSupabase();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Unauthorized");

  const admin = getSupabaseServerClient();
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (error) {
    console.log("[getProfile] Profile not found, attempting to create one:", error.message);
    const { data: newProfile, error: createError } = await admin
      .from("profiles")
      .insert({
        id: session.user.id,
        email: session.user.email!,
        full_name: session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || null,
        role: "user",
        plan: "free",
        reports_used: 0,
        reports_limit: 1,
        onboarded: false,
      })
      .select()
      .single();

    if (createError) {
      console.error("[getProfile] failed to auto-create profile:", createError);
      throw new Error(createError.message);
    }
    return { profile: newProfile };
  }
  return { profile: data };
});

export const updateProfile = createServerFn({ method: "POST" })
  .validator(
    z.object({
      full_name: z.string().min(2).optional(),
      company_name: z.string().optional(),
      avatar_url: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const supabase = await getServerSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) throw new Error("Unauthorized");

    const admin = getSupabaseServerClient();
    const { data: profile, error } = await admin
      .from("profiles")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", session.user.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { profile };
  });
