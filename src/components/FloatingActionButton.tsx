import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Sparkles, FileText, Brain, X } from "lucide-react";

const actions = [
  { icon: Sparkles, label: "New validation", tint: "from-violet-500 to-fuchsia-500" },
  { icon: FileText, label: "New report", tint: "from-pink-500 to-rose-500" },
  { icon: Brain, label: "Ask AI", tint: "from-emerald-500 to-teal-500" },
];

export function FloatingActionButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open &&
          actions.map((a, i) => (
            <motion.button
              key={a.label}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.8 }}
              transition={{ duration: 0.25, delay: i * 0.04, ease: "easeOut" }}
              className="group flex items-center gap-3 pl-4 pr-2 py-2 rounded-2xl glass-strong shadow-[var(--shadow-elev)] hover:-translate-y-0.5 transition"
            >
              <span className="text-sm font-medium pr-1">{a.label}</span>
              <span
                className={`h-9 w-9 rounded-xl bg-gradient-to-br ${a.tint} text-white flex items-center justify-center shadow-md`}
              >
                <a.icon className="h-4 w-4" />
              </span>
            </motion.button>
          ))}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative h-14 w-14 rounded-2xl text-white shadow-[var(--shadow-elev)] overflow-hidden"
        style={{ background: "var(--gradient-primary)" }}
        aria-label="Quick actions"
      >
        <span
          className="absolute inset-0 animate-pulse-glow"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4), transparent 60%)",
          }}
        />
        <motion.span
          className="relative flex items-center justify-center h-full w-full"
          animate={{ rotate: open ? 135 : 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {open ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
        </motion.span>
      </motion.button>
    </div>
  );
}
