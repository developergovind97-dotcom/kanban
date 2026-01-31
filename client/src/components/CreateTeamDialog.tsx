import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateTeam } from "@/hooks/use-teams";
import { Plus } from "lucide-react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import Joi from "joi";

const insertTeamSchema = Joi.object({
  name: Joi.string().required().messages({ "string.empty": "Name is required" }),
  description: Joi.string().allow("").optional(),
});

interface InsertTeam {
  name: string;
  description?: string;
}

export function CreateTeamDialog() {
  const [open, setOpen] = useState(false);
  const createTeam = useCreateTeam();

  const form = useForm<InsertTeam>({
    resolver: joiResolver(insertTeamSchema),
    defaultValues: {
      name: "",
      description: ""
    }
  });

  const onSubmit = (data: InsertTeam) => {
    // Ensure description is a string
    const payload = {
      name: data.name,
      description: data.description || ""
    };

    createTeam.mutate(payload, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mx-2" />
          Create New Team
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">Create Team</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Team Name</Label>
            <Input
              id="name"
              {...form.register("name")}
              placeholder="Acme Corp Engineering"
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
              placeholder="What is this team about?"
              className="bg-secondary/50 border-white/10 focus:border-primary/50 resize-none"
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={createTeam.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              {createTeam.isPending ? "Creating..." : "Create Team"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
