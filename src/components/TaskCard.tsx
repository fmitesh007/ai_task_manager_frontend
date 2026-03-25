import { Task } from "@/types/task";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2, Calendar, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

const priorityStyles: Record<string, string> = {
  LOW: "bg-priority-low/10 text-priority-low border-priority-low/20",
  MEDIUM: "bg-priority-medium/10 text-priority-medium border-priority-medium/20",
  HIGH: "bg-priority-high/10 text-priority-high border-priority-high/20",
};

const statusStyles: Record<string, string> = {
  TODO: "bg-status-todo/10 text-status-todo",
  IN_PROGRESS: "bg-status-progress/10 text-status-progress",
  DONE: "bg-status-done/10 text-status-done",
};

const statusLabels: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

interface TaskCardProps {
  task: Task;
  viewMode: "grid" | "list";
  index: number;
  onDelete: (id: string) => void;
  onEdit: () => void;
  onDetail: () => void;
  onStatusChange: (id: string, status: string) => void;
}

export function TaskCard({ task, viewMode, index, onDelete, onEdit, onDetail, onStatusChange }: TaskCardProps) {
  const isGrid = viewMode === "grid";

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={`glass rounded-xl transition-all duration-200 cursor-pointer group ${
        isGrid ? "p-4" : "p-3 flex items-center gap-4"
      }`}
      onClick={onDetail}
    >
      <div className={isGrid ? "space-y-3" : "flex-1 min-w-0"}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-semibold truncate ${isGrid ? "text-sm" : "text-sm"}`}>
            {task.title}
          </h3>
          {isGrid && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass-strong">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                  <Pencil className="w-3 h-3 mr-2" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete(task._id); }} className="text-destructive">
                  <Trash2 className="w-3 h-3 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {isGrid && task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{task.description}</p>
        )}

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full border ${priorityStyles[task.priority]}`}>
            {task.priority}
          </span>
          <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${statusStyles[task.status]}`}>
            {statusLabels[task.status]}
          </span>
          {task.dueDate && isGrid && !isNaN(new Date(task.dueDate).getTime()) && (
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Calendar className="w-2.5 h-2.5" />
              {format(new Date(task.dueDate), "MMM d")}
            </span>
          )}
        </div>
      </div>

      {!isGrid && (
        <div className="flex items-center gap-2">
          {task.dueDate && !isNaN(new Date(task.dueDate).getTime()) && (
            <span className="text-[10px] text-muted-foreground hidden sm:flex items-center gap-1">
              <Calendar className="w-2.5 h-2.5" />
              {format(new Date(task.dueDate), "MMM d")}
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass-strong">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                <Pencil className="w-3 h-3 mr-2" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete(task._id); }} className="text-destructive">
                <Trash2 className="w-3 h-3 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      )}
    </motion.div>
  );
}
