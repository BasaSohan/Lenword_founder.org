import process from "node:process";

function env(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  try {
    const viteEnv = (import.meta as { env?: Record<string, string> }).env;
    if (viteEnv?.[key]) return viteEnv[key];
  } catch {
    /* import.meta.env not available */
  }
  return undefined;
}

export function getServerConfig() {
  return {
    nodeEnv: process.env.NODE_ENV,
    supabaseUrl: env("VITE_SUPABASE_URL") ?? env("SUPABASE_URL")!,
    supabaseAnonKey: env("VITE_SUPABASE_ANON_KEY") ?? env("SUPABASE_ANON_KEY")!,
    supabaseServiceKey: env("SUPABASE_SERVICE_ROLE_KEY")!,
    deepseekApiKey: env("DEEPSEEK_API_KEY"),
    geminiApiKey: env("GEMINI_API_KEY"),
    openaiApiKey: env("OPENAI_API_KEY"),
    groqApiKey: env("GROQ_API_KEY"),
    siteUrl: env("SITE_URL") ?? "http://localhost:3000",
  };
}
