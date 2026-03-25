import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { getUserTasks, getTasksSummary } from "@/lib/api";
import { Task } from "@/types/task";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, ListTodo, TrendingUp, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function Dashboard() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { navigate("/auth"); return; }
    fetchData();
  }, [isAuthenticated]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getUserTasks();
      const t = data.tasks || data || [];
      setTasks(Array.isArray(t) ? t : []);
    } catch {
      // silent — cold start loader handles UX
    } finally {
      setLoading(false);
    }
  };

  const handleSummary = async () => {
    setSummaryLoading(true);
    try {
      const res = await getTasksSummary();
      setSummary(typeof res.summary === "string" ? res.summary : JSON.stringify(res.summary, null, 2));
    } catch (err: any) {
      toast.error(err.message || "Failed to get summary");
    } finally {
      setSummaryLoading(false);
    }
  };

  const stats = [
    { label: "Total Tasks", value: tasks.length, icon: ListTodo, color: "from-primary/20 to-primary/5", iconColor: "text-primary", border: "border-primary/20" },
    { label: "In Progress", value: tasks.filter((t) => t.status === "IN_PROGRESS").length, icon: Clock, color: "from-status-progress/20 to-status-progress/5", iconColor: "text-status-progress", border: "border-status-progress/20" },
    { label: "Completed", value: tasks.filter((t) => t.status === "DONE").length, icon: CheckCircle2, color: "from-status-done/20 to-status-done/5", iconColor: "text-status-done", border: "border-status-done/20" },
    { label: "High Priority", value: tasks.filter((t) => t.priority === "HIGH").length, icon: TrendingUp, color: "from-accent/20 to-accent/5", iconColor: "text-accent", border: "border-accent/20" },
  ];

  const recentTasks = tasks.slice(0, 5);

  return (
    <div className="p-6 space-y-8 gradient-mesh min-h-full">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h2 className="text-2xl font-bold">Welcome back{user?.name ? `, ${user.name}` : ""} 👋</h2>
        <p className="text-sm text-muted-foreground mt-1">Here's what's happening with your tasks today.</p>
      </motion.div>

      <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" variants={container} initial="hidden" animate="show">
        {stats.map((stat) => (
          <motion.div key={stat.label} variants={item} whileHover={{ scale: 1.02, y: -2 }} className={`glass rounded-xl p-5 cursor-default transition-shadow hover:glow-primary ${stat.border}`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
              </div>
            </div>
            <p className="text-2xl font-bold tabular-nums">{loading ? "—" : stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div className="lg:col-span-2 glass rounded-xl p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Recent Tasks</h3>
            <Link to="/tasks">
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground h-7">
                View all <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 rounded-lg bg-muted/50 animate-pulse" />
              ))}
            </div>
          ) : recentTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No tasks yet. Create your first task!</p>
              <Link to="/tasks"><Button size="sm" className="mt-3">Get Started</Button></Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTasks.map((task, i) => (
                <motion.div key={task._id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer"
                  onClick={() => navigate("/tasks")}
                >
                  <div className={`w-2 h-2 rounded-full shrink-0 ${task.status === "DONE" ? "bg-status-done" : task.status === "IN_PROGRESS" ? "bg-status-progress" : "bg-status-todo"}`} />
                  <span className="text-sm truncate flex-1">{task.title}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${task.priority === "HIGH" ? "bg-priority-high/10 text-priority-high" : task.priority === "MEDIUM" ? "bg-priority-medium/10 text-priority-medium" : "bg-priority-low/10 text-priority-low"}`}>
                    {task.priority}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div className="glass rounded-xl p-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }}>
          <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Link to="/tasks" className="block">
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20 cursor-pointer hover:bg-primary/15 transition-colors">
                <ListTodo className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Manage Tasks</span>
              </motion.div>
            </Link>
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button variant="outline" className="w-full justify-start border-accent/20 bg-accent/10 hover:bg-accent/15" onClick={handleSummary} disabled={summaryLoading}>
                {summaryLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2 text-accent" />}
                AI Summary
              </Button>
            </motion.div>
          </div>

          {summary && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-lg bg-muted/50 border border-border/30">
              <p className="text-xs leading-relaxed whitespace-pre-wrap">{summary}</p>
            </motion.div>
          )}

          <div className="mt-6 p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/10">
            <p className="text-xs text-muted-foreground leading-relaxed">
              💡 Tip: Open a task to use AI features like subtask generation, rewriting, and estimation.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
