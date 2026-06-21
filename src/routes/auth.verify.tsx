import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Mail } from "lucide-react";

export const Route = createFileRoute("/auth/verify")({
  component: VerifyPage,
});

function VerifyPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-3xl p-8 text-center"
    >
      <div
        className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center"
        style={{ background: "var(--gradient-primary)" }}
      >
        <Mail className="h-8 w-8 text-white" />
      </div>
      <h1 className="mt-4 text-2xl font-semibold">Check your inbox</h1>
      <p className="mt-2 text-sm text-muted-foreground max-w-xs mx-auto">
        We sent a verification link to your email. Click it to activate your account.
      </p>
      <p className="mt-4 text-xs text-muted-foreground">Didn't get it? Check your spam folder.</p>
    </motion.div>
  );
}
