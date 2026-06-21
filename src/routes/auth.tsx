import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { AuroraBackground } from "@/components/AuroraBackground";

export const Route = createFileRoute("/auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <AuroraBackground />
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-2">
            <div
              className="h-9 w-9 rounded-xl flex items-center justify-center text-white"
              style={{ background: "var(--gradient-primary)" }}
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">LENWORD</span>
          </Link>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
