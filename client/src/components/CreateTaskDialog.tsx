import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateTask } from "@/hooks/use-tasks";
import { Plus } from "lucide-react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import { useTeamMembers } from "@/hooks/use-teams";
import Joi from "joi";

const insertTaskSchema = Joi.object({
  title: Joi.string().required().messages({ "string.empty": "Title is required" }),
  description: Joi.string().allow("").optional(),
  status: Joi.string().valid("todo", "in-progress", "done").default("todo"),
  assignedTo: Joi.string().allow("").optional(),
});

interface User {
  _id: string;
  name: string;
  email: string;
}

interface InsertTask {
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  assignedTo?: string;
}

interface Props {
  projectId: string;
  teamId: string;
  defaultStatus?: "todo" | "in-progress" | "done";
}

export function CreateTaskDialog({ projectId, teamId, defaultStatus = "todo" }: Props) {
  const [open, setOpen] = useState(false);
  const createTask = useCreateTask();
  const { data: members } = useTeamMembers(teamId);

  const form = useForm<InsertTask>({
    resolver: joiResolver(insertTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: defaultStatus,
    }
  });

  const onSubmit = (data: InsertTask) => {
    createTask.mutate({
      title: data.title,
      description: data.description,
      status: data.status,
      assignedTo: data.assignedTo === "unassigned" ? undefined : data.assignedTo,
      projectId
    }, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground hover:text-primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">Create Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              {...form.register("title")}
              placeholder="Fix navigation bug"
              className="bg-secondary/50 border-white/10 focus:border-primary/50"
            />
            {form.formState.errors.title && (
              <p className="text-xs text-red-400">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...form.register("description")}
              placeholder="Details about this task..."
              className="bg-secondary/50 border-white/10 focus:border-primary/50 resize-none h-24"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                defaultValue={defaultStatus}
                onValueChange={(val: string) => form.setValue("status", val as InsertTask["status"])}
              >
                <SelectTrigger className="bg-secondary/50 border-white/10">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Assignee</Label>
              <Select onValueChange={(val: string) => form.setValue("assignedTo", val)}>
                <SelectTrigger className="bg-secondary/50 border-white/10">
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {members?.map((user: User) => (
                    // Logic for member might vary based on API response structure (User object vs TeamMember object).
                    // Let's assume endpoint returns Users directly for simplicity or TeamMembers with populated User.
                    <SelectItem key={user._id} value={user._id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={createTask.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {createTask.isPending ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
