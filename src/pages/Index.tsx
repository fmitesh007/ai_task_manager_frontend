import { useAuth } from "@/contexts/AuthContext";
import { Navigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Zap,
  ArrowRight,
  ListTree,
  PenLine,
  Clock,
  Sparkles,
  Bot,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ListTree,
    title: "Auto Subtasks",
    desc: "AI breaks complex tasks into manageable pieces",
  },
  {
    icon: PenLine,
    title: "Smart Rewrite",
    desc: "Get clearer, more actionable task descriptions",
  },
  {
    icon: Clock,
    title: "Time Estimates",
    desc: "AI predicts complexity and completion time",
  },
  {
    icon: Bot,
    title: "AI Assistant",
    desc: "Chat-based interface for task intelligence",
  },
  {
    icon: Sparkles,
    title: "Task Summary",
    desc: "Intelligent overview of all your work",
  },
  {
    icon: Shield,
    title: "Secure Auth",
    desc: "JWT-based authentication keeps data safe",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />

      {/* Nav */}
      <nav className="relative container flex items-center justify-between h-16">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold">AI Task Manager</span>
        </div>
        <Link to="/auth">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs border-border/50"
            >
              Sign In
            </Button>
          </motion.div>
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative container pt-24 pb-20 text-center">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="inline-flex items-center gap-1.5 glass rounded-full px-3 py-1 text-[10px] text-muted-foreground mb-6">
            <Sparkles className="w-3 h-3 text-primary" />
            AI-powered task management
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.08] mb-6">
            Tasks managed by <span className="text-gradient">intelligence</span>
          </h1>
          <p className="text-base text-muted-foreground max-w-lg mx-auto mb-8 leading-relaxed">
            Create tasks and let AI generate subtasks, rewrite descriptions,
            estimate complexity, and summarize your progress.
          </p>
          <Link to="/auth">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button size="lg" className="text-sm px-8 group glow-primary">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
            </motion.div>
          </Link>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative container pb-24">
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.08 } },
          }}
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0 },
              }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass rounded-xl p-5 cursor-default transition-shadow hover:glow-primary"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <f.icon className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-sm font-semibold mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
