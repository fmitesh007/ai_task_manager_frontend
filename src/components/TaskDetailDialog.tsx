import { useState } from "react";
import { Task } from "@/types/task";
import { generateSubtasks, rewriteTask, estimateTask, updateTask } from "@/lib/api";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { Sparkles, ListTree, PenLine, Clock, Calendar, Loader2, Check, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface TaskDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task;
  onTaskUpdate: (task: Task) => void;
}

export function TaskDetailDialog({ open, onOpenChange, task, onTaskUpdate }: TaskDetailDialogProps) {
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [subtasks, setSubtasks] = useState<any[]>([]);
  const [estimate, setEstimate] = useState<any>(null);
  const [rewritten, setRewritten] = useState<{ title: string; description: string } | null>(null);

  const handleAI = async (action: string) => {
    setAiLoading(action);
    try {
      if (action === "subtasks") {
        const res = await generateSubtasks(task._id);
        const subs = res.subtasks;
        setSubtasks(Array.isArray(subs) ? subs : []);
        toast.success("Subtasks generated!");
      } else if (action === "rewrite") {
        const res = await rewriteTask(task._id);
        const rw = res.rewritten;
        if (typeof rw === "object" && rw.title) {
          setRewritten(rw);
        } else {
          setRewritten({ title: rw?.title || task.title, description: rw?.description || String(rw) });
        }
        toast.success("Rewrite ready — review and accept!");
      } else if (action === "estimate") {
        const res = await estimateTask(task._id);
        setEstimate(res.estimate);
        toast.success("Estimation complete!");
      }
    } catch (err: any) {
      toast.error(err.message || "AI action failed");
    } finally {
      setAiLoading(null);
    }
  };

  const acceptRewrite = async () => {
    if (!rewritten) return;
    try {
      const res = await updateTask(task._id, { title: rewritten.title, description: rewritten.description });
      const updated = res.updatedTask || res.task || { ...task, ...rewritten };
      onTaskUpdate(updated);
      setRewritten(null);
      toast.success("Task updated with rewrite!");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto glass-strong border-border/50">
        <DialogHeader>
          <DialogTitle className="text-base">{task.title}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">Task details and AI actions</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-[10px] border-border/50">{task.priority}</Badge>
            <Badge variant="secondary" className="text-[10px]">{task.status.replace("_", " ")}</Badge>
            {task.dueDate && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(task.dueDate), "MMM d, yyyy")}
              </span>
            )}
          </div>

          {task.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{task.description}</p>
          )}

          <Separator className="bg-border/50" />

          {/* AI Actions */}
          <div>
            <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> AI Actions
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "subtasks", icon: ListTree, label: "Subtasks" },
                { key: "rewrite", icon: PenLine, label: "Rewrite" },
                { key: "estimate", icon: Clock, label: "Estimate" },
              ].map(({ key, icon: Icon, label }) => (
                <motion.div key={key} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button variant="outline" size="sm" onClick={() => handleAI(key)} disabled={!!aiLoading} className="w-full text-xs border-border/50 h-8">
                    {aiLoading === key ? <Loader2 className="w-3 h-3 animate-spin" /> : <Icon className="w-3 h-3 mr-1" />}
                    {label}
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* AI Results */}
          <AnimatePresence>
            {subtasks.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
                <h4 className="text-xs font-semibold">Generated Subtasks</h4>
                <ul className="space-y-1.5">
                  {subtasks.map((s: any, i: number) => (
                    <li key={i} className="text-xs bg-muted/50 rounded-lg px-3 py-2 flex items-start gap-2">
                      <input type="checkbox" className="mt-0.5 rounded border-border/50" />
                      <span className="font-medium">{typeof s === "string" ? s : s.title || s.name || JSON.stringify(s)}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {rewritten && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                <h4 className="text-xs font-semibold">Rewritten Task Preview</h4>
                <div className="bg-muted/50 rounded-lg px-3 py-2 text-xs space-y-1">
                  <p><strong>Title:</strong> {rewritten.title}</p>
                  <p><strong>Description:</strong> {rewritten.description}</p>
                </div>
                <Button size="sm" onClick={acceptRewrite} className="w-full h-7 text-xs">
                  <Check className="w-3 h-3 mr-1" /> Accept Rewrite
                </Button>
              </motion.div>
            )}

            {estimate && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                <h4 className="text-xs font-semibold">Complexity Estimate</h4>
                <div className="bg-muted/50 rounded-lg px-3 py-2 text-xs space-y-1.5">
                  {typeof estimate === "string" ? (
                    <p>{estimate}</p>
                  ) : (
                    <>
                      {estimate.complexity_level && (
                        <div className="flex items-center gap-2">
                          <strong>Complexity:</strong>
                          <Badge variant="outline" className="text-[10px]">{estimate.complexity_level}</Badge>
                          {estimate.confidence && <span className="text-muted-foreground">({estimate.confidence}% confidence)</span>}
                        </div>
                      )}
                      {estimate.estimated_total_minutes && (
                        <p><strong>Est. Time:</strong> {estimate.estimated_total_minutes} minutes</p>
                      )}
                      {estimate.breakdown && Array.isArray(estimate.breakdown) && (
                        <div>
                          <strong>Breakdown:</strong>
                          <ul className="ml-3 mt-1 space-y-0.5">
                            {estimate.breakdown.map((b: any, i: number) => (
                              <li key={i} className="text-muted-foreground">• {typeof b === "string" ? b : `${b.task || b.step}: ${b.minutes || b.time} min`}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {estimate.risks && Array.isArray(estimate.risks) && (
                        <div className="flex items-start gap-1">
                          <AlertTriangle className="w-3 h-3 text-priority-high mt-0.5 shrink-0" />
                          <span className="text-muted-foreground">{estimate.risks.join(", ")}</span>
                        </div>
                      )}
                      {estimate.assumptions && Array.isArray(estimate.assumptions) && (
                        <p className="text-muted-foreground text-[10px]">Assumptions: {estimate.assumptions.join(", ")}</p>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
