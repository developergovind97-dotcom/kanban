import { Draggable, DraggableProvided, DraggableStateSnapshot } from "react-beautiful-dnd";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useDeleteTask } from "@/hooks/use-tasks";
import { Button } from "./ui/button";

interface Task {
  _id: string;
  id?: string; // Fallback
  title: string;
  description?: string;
  status: string;
  projectId: string;
  createdAt?: string;
  assignee?: {
    name: string;
    email: string;
  };
}

interface Props {
  task: Task;
  index: number;
}

export function TaskCard({ task, index }: Props) {
  const deleteTask = useDeleteTask();
  const id = task._id || task.id;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this task?")) {
      // @ts-ignore
      deleteTask.mutate({ id, projectId: task.projectId });
    }
  };

  return (
    <Draggable draggableId={String(id)} index={index}>
      {(provided: DraggableProvided, snapshot: DraggableStateSnapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`
            p-4 mb-3 rounded-xl bg-card border border-white/5 shadow-sm
            hover:border-primary/50 hover:shadow-md transition-all group
            ${snapshot.isDragging ? "shadow-xl ring-2 ring-primary rotate-2" : ""}
          `}
        >
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-medium text-sm leading-tight text-white/90">{task.title}</h4>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 -mr-2 -mt-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>

          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center text-[10px] text-muted-foreground bg-secondary/50 px-2 py-1 rounded-full">
              <Calendar className="w-3 h-3 mr-1" />
              {task.createdAt && format(new Date(task.createdAt), "MMM d")}
            </div>

            {task.assignee ? (
              <Avatar className="w-6 h-6 border border-background">
                {/* <AvatarImage src={task.assignee.profileImageUrl} /> */}
                <AvatarFallback className="text-[9px] bg-primary/20 text-primary">
                  {task.assignee.name?.[0]}
                </AvatarFallback>
              </Avatar>
            ) : (
              <div className="w-6 h-6 rounded-full bg-secondary border border-white/5 flex items-center justify-center">
                <span className="text-[10px] text-muted-foreground">?</span>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
