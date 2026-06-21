import { createClient } from "@supabase/supabase-js";
import { getServerConfig } from "../config.server";

export function getSupabaseServerClient() {
  const config = getServerConfig();
  return createClient(config.supabaseUrl, config.supabaseServiceKey, {
    auth: { persistSession: false },
  });
}

export function getSupabaseUserClient(accessToken: string) {
  const config = getServerConfig();
  const client = createClient(config.supabaseUrl, config.supabaseAnonKey);
  client.auth.setSession({ access_token: accessToken, refresh_token: "" });
  return client;
}
