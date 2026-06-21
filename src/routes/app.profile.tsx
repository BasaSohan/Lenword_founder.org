import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Loader2,
  User,
  Mail,
  Building2,
  Shield,
  FileText,
  Sparkles,
  Save,
  XCircle,
  CheckCircle2,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { useProfile, useSignOut, useUpdateProfile } from "@/hooks/use-auth";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile — LENWORD Validate" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const signOut = useSignOut();
  const profile = data?.profile;

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [companyName, setCompanyName] = useState(profile?.company_name ?? "");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateProfile.mutate(
      { full_name: fullName, company_name: companyName },
      {
        onSuccess: () => {
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
      },
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <XCircle className="h-12 w-12 text-destructive" />
        <h2 className="text-xl font-semibold">Profile not found</h2>
        <Link to="/app/dashboard" className="text-primary hover:underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/app/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition mb-3"
      >
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6 flex flex-col items-center text-center"
        >
          <div
            className="h-20 w-20 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg"
            style={{ background: "var(--gradient-primary)" }}
          >
            {initials}
          </div>
          <h2 className="mt-4 text-lg font-semibold">{profile.full_name ?? "User"}</h2>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
          {profile.company_name && (
            <p className="text-xs text-muted-foreground mt-1">{profile.company_name}</p>
          )}
          <div className="mt-4 w-full space-y-2">
            <div className="flex items-center justify-between text-sm py-2 px-3 rounded-xl bg-muted/50">
              <span className="text-muted-foreground">Plan</span>
              <span className="font-medium capitalize">{profile.plan}</span>
            </div>
            <div className="flex items-center justify-between text-sm py-2 px-3 rounded-xl bg-muted/50">
              <span className="text-muted-foreground">Reports</span>
              <span className="font-medium">
                {profile.reports_used} /{" "}
                {profile.reports_limit === -1 ? "∞" : profile.reports_limit}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm py-2 px-3 rounded-xl bg-muted/50">
              <span className="text-muted-foreground">Role</span>
              <span className="font-medium capitalize">{profile.role}</span>
            </div>
          </div>
          <button
            onClick={() => signOut.mutate()}
            className="mt-4 w-full glass rounded-xl px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-5"
        >
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
              <User className="h-4 w-4 text-primary" /> Profile Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium flex items-center gap-2 mb-1.5">
                  <User className="h-3.5 w-3.5 text-muted-foreground" /> Full name
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition"
                />
              </div>
              <div>
                <label className="text-sm font-medium flex items-center gap-2 mb-1.5">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground" /> Email
                </label>
                <input
                  value={profile.email}
                  disabled
                  className="w-full rounded-xl border border-border bg-muted/50 px-4 py-2.5 text-sm text-muted-foreground cursor-not-allowed"
                />
                <p className="mt-1 text-xs text-muted-foreground">Email cannot be changed</p>
              </div>
              <div>
                <label className="text-sm font-medium flex items-center gap-2 mb-1.5">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" /> Company
                </label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Your startup or company name"
                  className="w-full rounded-xl border border-border bg-input px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition"
                />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={updateProfile.isPending}
                className="btn-primary rounded-xl px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 disabled:opacity-60"
              >
                {updateProfile.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save changes
              </button>
              {saved && (
                <span className="text-xs text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                </span>
              )}
              {updateProfile.error && (
                <span className="text-xs text-destructive flex items-center gap-1">
                  <XCircle className="h-3.5 w-3.5" /> {updateProfile.error.message}
                </span>
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
              <Shield className="h-4 w-4 text-primary" /> Account
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Plan: {profile.plan}</div>
                    <div className="text-xs text-muted-foreground">
                      {profile.reports_used} of{" "}
                      {profile.reports_limit === -1 ? "unlimited" : profile.reports_limit} reports
                      used
                    </div>
                  </div>
                </div>
                <button className="text-xs btn-primary rounded-lg px-3 py-1.5 font-medium inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Upgrade
                </button>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <div>
                    <div className="text-sm font-medium">Email verified</div>
                    <div className="text-xs text-muted-foreground">{profile.email}</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Member since</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(profile.created_at).toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
