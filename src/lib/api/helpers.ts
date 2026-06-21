export async function requireSession() {
  const { getRequest } = await import("@tanstack/react-start/server");
  const config = (await import("../config.server")).getServerConfig();
  const { createServerClient } = await import("@supabase/ssr");

  const request = getRequest();
  const cookieHeader = request?.headers.get("cookie") ?? "";

  const supabase = createServerClient(config.supabaseUrl, config.supabaseAnonKey, {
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
      setAll() {},
    },
  });

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}
