import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSession,
  signIn,
  signUp,
  signInWithGoogle,
  signOut,
  getProfile,
  updateProfile,
} from "@/lib/api/auth.functions";
import { useNavigate } from "@tanstack/react-router";
import type { Profile } from "@/lib/supabase/types";

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: () => getSession(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useProfile() {
  const { data: sessionData } = useSession();
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => getProfile(),
    enabled: !!sessionData?.session,
    staleTime: 10 * 60 * 1000,
  });
}

export function useSignIn() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const result = await signIn({ data });
      const { supabase } = await import("@/lib/supabase/client");
      const { data: sessionData, error } = await supabase.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      if (error) {
        console.error("[useSignIn] setSession failed:", error);
        throw error;
      }
      console.log("[useSignIn] Session set successfully");
      return sessionData;
    },
    onSuccess: (sessionData) => {
      console.log("[useSignIn] onSuccess - setting session cache, navigating to dashboard");
      if (sessionData?.session) {
        queryClient.setQueryData(["session"], { session: sessionData.session });
      }
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      navigate({ to: "/app/dashboard" });
    },
    onError: (err) => {
      console.error("[useSignIn] mutation failed:", err);
    },
  });
}

export function useSignUp() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async (data: { email: string; password: string; full_name: string }) => {
      const result = await signUp({ data });
      if (!result.needsVerification && result.access_token) {
        const { supabase } = await import("@/lib/supabase/client");
        const { data: sessionData, error } = await supabase.auth.setSession({
          access_token: result.access_token!,
          refresh_token: result.refresh_token ?? "",
        });
        if (error) throw error;
        return { ...result, session: sessionData?.session ?? null };
      }
      return { ...result, session: null };
    },
    onSuccess: (result) => {
      if (result?.needsVerification) {
        navigate({ to: "/auth/verify" });
      } else {
        if (result?.session) {
          queryClient.setQueryData(["session"], { session: result.session });
        }
        queryClient.invalidateQueries({ queryKey: ["profile"] });
        navigate({ to: "/app/dashboard" });
      }
    },
  });
}

export function useSignInWithGoogle() {
  return useMutation({
    mutationFn: () => signInWithGoogle(),
    onSuccess: (data) => {
      if (data?.url) {
        window.location.href = data.url;
      }
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async () => {
      await signOut().catch(() => {});
      const { supabase } = await import("@/lib/supabase/client");
      await supabase.auth.signOut().catch(() => {});
    },
    onSuccess: () => {
      queryClient.clear();
      navigate({ to: "/auth/login" });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { full_name?: string; company_name?: string; avatar_url?: string }) =>
      updateProfile({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}
