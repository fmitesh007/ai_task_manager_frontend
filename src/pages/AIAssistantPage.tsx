import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getTasksSummary } from "@/lib/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, Bot, Loader2, FileText } from "lucide-react";

export default function AIAssistantPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) navigate("/auth");
  }, [isAuthenticated]);

  const handleSummary = async () => {
    setLoading(true);
    try {
      const res = await getTasksSummary();
      setSummary(typeof res.summary === "string" ? res.summary : JSON.stringify(res.summary, null, 2));
      toast.success("Summary generated!");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate summary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)]">
      <div className="flex-1 overflow-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center h-full max-w-lg mx-auto text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6 glow-primary">
            <Sparkles className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-lg font-bold mb-2">AI Task Intelligence</h2>
          <p className="text-sm text-muted-foreground mb-8">
            Use AI features directly on your tasks — generate subtasks, rewrite descriptions, and estimate complexity from the task detail view.
          </p>

          <div className="w-full space-y-3">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={handleSummary} disabled={loading} className="w-full" size="lg">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
                Generate Task Summary
              </Button>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="outline" onClick={() => navigate("/tasks")} className="w-full border-border/50" size="lg">
                <Sparkles className="w-4 h-4 mr-2 text-primary" />
                Open Tasks for AI Actions
              </Button>
            </motion.div>
          </div>

          <AnimatePresence>
            {summary && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full mt-8 text-left"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Bot className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-semibold">AI Summary</h3>
                </div>
                <div className="glass rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
                  {summary}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 p-4 rounded-lg bg-muted/30 border border-border/30 w-full text-left">
            <p className="text-xs text-muted-foreground leading-relaxed">
              💡 <strong>Per-task AI actions</strong> are available when you click on any task:
            </p>
            <ul className="text-xs text-muted-foreground mt-2 space-y-1 ml-4 list-disc">
              <li><strong>Generate Subtasks</strong> — Break down a task into actionable steps</li>
              <li><strong>Rewrite</strong> — Get a clearer title and description</li>
              <li><strong>Estimate</strong> — Get complexity level, time estimate, and breakdown</li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
