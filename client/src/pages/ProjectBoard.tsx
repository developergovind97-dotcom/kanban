import { DragDropContext, Droppable, DropResult } from "react-beautiful-dnd";
import { useTasks, useUpdateTask } from "@/hooks/use-tasks";
import { TaskCard } from "@/components/TaskCard";
import { CreateTaskDialog } from "@/components/CreateTaskDialog";
import { Loader2 } from "lucide-react";
// Remove shared schema import

interface Props {
  projectId: string;
  teamId: string;
}

type TaskStatus = "todo" | "in-progress" | "done";

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "in-progress", label: "In Progress" },
  { id: "done", label: "Done" },
];

export default function ProjectBoard({ projectId, teamId }: Props) {
  const { data: tasks, isLoading } = useTasks(projectId);
  const updateTask = useUpdateTask();

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) return;

    // draggableId is string (mongo _id)
    const taskId = draggableId;
    const newStatus = destination.droppableId as TaskStatus;

    updateTask.mutate({ id: taskId, status: newStatus });
  };

  if (isLoading) {
    return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }

  const getTasksByStatus = (status: TaskStatus) => {
    // @ts-ignore
    return tasks?.filter((t: any) => t.status === status) || [];
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full overflow-x-auto gap-6 pb-4">
        {COLUMNS.map(column => (
          <div key={column.id} className="flex-shrink-0 w-80 flex flex-col">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="font-display font-semibold text-white flex items-center">
                {column.label}
                <span className="ml-2 text-xs font-normal text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">
                  {getTasksByStatus(column.id).length}
                </span>
              </h3>
            </div>

            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className={`
                    flex-1 bg-secondary/20 rounded-2xl p-3 border border-white/5
                    ${snapshot.isDraggingOver ? "bg-secondary/40 border-primary/20" : ""}
                    transition-colors min-h-[150px]
                  `}
                >
                  {/* @ts-ignore */}
                  {getTasksByStatus(column.id).map((task: any, index: number) => (
                    // @ts-ignore
                    <TaskCard key={task._id || task.id} task={task} index={index} />
                  ))}
                  {provided.placeholder}

                  <div className="mt-2 pt-2 border-t border-white/5">
                    <CreateTaskDialog
                      projectId={projectId}
                      teamId={teamId}
                      defaultStatus={column.id}
                    />
                  </div>
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
