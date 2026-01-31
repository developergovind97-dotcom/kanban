import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProject } from "@/hooks/use-projects";
import { Plus } from "lucide-react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import Joi from "joi";

const insertProjectSchema = Joi.object({
  name: Joi.string().required().messages({ "string.empty": "Name is required" }),
  description: Joi.string().allow("").optional(),
});

interface InsertProject {
  name: string;
  description?: string;
}

interface Props {
  teamId: string;
}

export function CreateProjectDialog({ teamId }: Props) {
  const [open, setOpen] = useState(false);
  const createProject = useCreateProject();

  const form = useForm<InsertProject>({
    resolver: joiResolver(insertProjectSchema),
    defaultValues: {
      name: "",
      description: ""
    }
  });

  const onSubmit = (data: InsertProject) => {
    createProject.mutate({
      name: data.name,
      description: data.description || "",
      teamId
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
        <Button size="sm" className="bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">Create Project</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              {...form.register("name")}
              placeholder="Q4 Marketing Campaign"
              className="bg-secondary/50 border-white/10 focus:border-primary/50"
            />
            {form.formState.errors.name && (
              <p className="text-xs text-red-400">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              {...form.register("description")}
              placeholder="Project goals and details..."
              className="bg-secondary/50 border-white/10 focus:border-primary/50 resize-none"
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={createProject.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {createProject.isPending ? "Creating..." : "Create Project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
