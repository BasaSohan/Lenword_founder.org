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
      const { supabase } = await import("@/lib/supabase/client");
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (error) {
        console.error("[useSignIn] login failed:", error);
        throw error;
      }
      return authData;
    },
    onSuccess: (authData) => {
      if (authData?.session) {
        queryClient.setQueryData(["session"], { session: authData.session });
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
      // 1. Create user on server using admin client (bypasses email confirmation)
      await signUp({ data });

      // 2. Sign in the user in the browser to establish session and cookies
      const { supabase } = await import("@/lib/supabase/client");
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) throw error;
      
      return {
        user: authData.user,
        session: authData.session,
        needsVerification: false,
      };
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
