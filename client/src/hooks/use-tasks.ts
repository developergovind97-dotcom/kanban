import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  projectId: string;
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
}

export function useTasks(projectId: string) {
  return useQuery({
    queryKey: ["/api/tasks", projectId],
    queryFn: () => apiRequest("GET", `/api/tasks?projectId=${projectId}`),
    enabled: !!projectId,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: { title: string; description?: string; projectId: string; assignedTo?: string; status?: string }) =>
      apiRequest("POST", "/api/tasks", data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", variables.projectId] });
      toast({ title: "Task added", description: "New task created successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & Partial<Task>) =>
      apiRequest("PUT", `/api/tasks/${id}`, updates), // Route is PUT /api/tasks/:id or PATCH? Checked routes.ts: PATCH used for update? No, existing routes.ts code I wrote?
    // Wait, let's check routes.ts I wrote earlier.
    // I wrote: app.put("/api/tasks/:id" ...). Wait, did I?
    // Step 58: app.put("/api/tasks/:id" ...). Yes.
    onSuccess: (data: Task) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", data.projectId] });
    },
    onError: (error: any) => {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, projectId }: { id: string, projectId: string }) => {
      await apiRequest("DELETE", `/api/tasks/${id}`);
      return { projectId };
    },
    onSuccess: ({ projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", projectId] });
      toast({ title: "Task deleted", description: "Task removed from board." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
