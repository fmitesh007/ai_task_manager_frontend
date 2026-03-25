import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { getUserTasks, deleteTask, updateTask, searchTasks } from "@/lib/api";
import { Task } from "@/types/task";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { TaskCard } from "@/components/TaskCard";
import { TaskFormDialog } from "@/components/TaskFormDialog";
import { TaskDetailDialog } from "@/components/TaskDetailDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, LayoutGrid, List, Columns3, Search, RefreshCw } from "lucide-react";

type FilterStatus = "ALL" | "TODO" | "IN_PROGRESS" | "DONE";
type ViewMode = "grid" | "list" | "kanban";

export default function TasksPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [detailTask, setDetailTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { navigate("/auth"); return; }
    fetchTasks();
  }, [isAuthenticated]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getUserTasks();
      const t = data.tasks || data || [];
      setTasks(Array.isArray(t) ? t : []);
    } catch (err: any) {
      setError(err.message || "Failed to load tasks");
      toast.error(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) { fetchTasks(); return; }
    try {
      setLoading(true);
      const data = await searchTasks(q);
      const t = data.tasks || data || [];
      setTasks(Array.isArray(t) ? t : []);
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast.success("Task deleted");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateTask(id, { status });
      setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, status: status as Task["status"] } : t)));
      toast.success("Status updated");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const filteredTasks = filterStatus === "ALL" ? tasks : tasks.filter((t) => t.status === filterStatus);

  const statusCounts = {
    ALL: tasks.length,
    TODO: tasks.filter((t) => t.status === "TODO").length,
    IN_PROGRESS: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    DONE: tasks.filter((t) => t.status === "DONE").length,
  };

  const kanbanColumns = [
    { key: "TODO" as const, label: "To Do", color: "bg-status-todo" },
    { key: "IN_PROGRESS" as const, label: "In Progress", color: "bg-status-progress" },
    { key: "DONE" as const, label: "Done", color: "bg-status-done" },
  ];

  return (
    <div className="p-6 space-y-6 min-h-full">
      {/* Toolbar */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {(["ALL", "TODO", "IN_PROGRESS", "DONE"] as const).map((s) => (
            <motion.button key={s} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${filterStatus === s ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"}`}>
              {s === "ALL" ? "All" : s === "IN_PROGRESS" ? "In Progress" : s === "TODO" ? "To Do" : "Done"}
              <span className="ml-1.5 opacity-60">{statusCounts[s]}</span>
            </motion.button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input placeholder="Search tasks..." value={searchQuery} onChange={(e) => handleSearch(e.target.value)} className="w-48 h-8 pl-8 text-xs bg-muted/50 border-border/50" />
          </div>
          <div className="flex items-center glass rounded-lg p-0.5">
            {([{ mode: "grid" as const, icon: LayoutGrid }, { mode: "list" as const, icon: List }, { mode: "kanban" as const, icon: Columns3 }]).map(({ mode, icon: Icon }) => (
              <button key={mode} onClick={() => setViewMode(mode)} className={`p-1.5 rounded-md transition-all ${viewMode === mode ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button onClick={() => setCreateOpen(true)} size="sm" className="h-8">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> New Task
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Error state with retry */}
      {error && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-xl p-8 text-center">
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button onClick={fetchTasks} variant="outline" size="sm">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Retry
          </Button>
        </motion.div>
      )}

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass rounded-xl p-5 space-y-3 animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-full" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : !error && filteredTasks.length === 0 ? (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="glass rounded-xl p-12 text-center">
          <p className="text-muted-foreground mb-4 text-sm">
            {tasks.length === 0 ? "No tasks yet. Create your first task!" : "No tasks match this filter."}
          </p>
          {tasks.length === 0 && (
            <Button onClick={() => setCreateOpen(true)} size="sm">
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Create Task
            </Button>
          )}
        </motion.div>
      ) : viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {kanbanColumns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key);
            return (
              <motion.div key={col.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-xl p-4 min-h-[300px]">
                <div className="flex items-center gap-2 mb-4">
                  <div className={`w-2 h-2 rounded-full ${col.color}`} />
                  <h3 className="text-xs font-semibold uppercase tracking-wider">{col.label}</h3>
                  <span className="text-[10px] text-muted-foreground ml-auto">{colTasks.length}</span>
                </div>
                <div className="space-y-2">
                  <AnimatePresence>
                    {colTasks.map((task, i) => (
                      <motion.div key={task._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ delay: i * 0.03 }}>
                        <TaskCard task={task} viewMode="grid" index={i} onDelete={handleDelete} onEdit={() => setEditTask(task)} onDetail={() => setDetailTask(task)} onStatusChange={handleStatusChange} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-2"} initial="hidden" animate="show"
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } }}>
          <AnimatePresence>
            {filteredTasks.map((task, i) => (
              <motion.div key={task._id} variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }} exit={{ opacity: 0, scale: 0.95 }}>
                <TaskCard task={task} viewMode={viewMode} index={i} onDelete={handleDelete} onEdit={() => setEditTask(task)} onDetail={() => setDetailTask(task)} onStatusChange={handleStatusChange} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Dialogs */}
      <TaskFormDialog open={createOpen} onOpenChange={setCreateOpen} onSuccess={fetchTasks} />
      {editTask && <TaskFormDialog open={!!editTask} onOpenChange={(o) => !o && setEditTask(null)} task={editTask} onSuccess={fetchTasks} />}
      {detailTask && (
        <TaskDetailDialog open={!!detailTask} onOpenChange={(o) => !o && setDetailTask(null)} task={detailTask}
          onTaskUpdate={(updated) => { setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t))); setDetailTask(updated); }} />
      )}
    </div>
  );
}
