import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export interface Project {
  _id: string; // Mongo ID
  name: string;
  description?: string;
  teamId: string;
}

export function useProjects(teamId: string) {
  return useQuery({
    queryKey: ["/api/projects", teamId],
    queryFn: () => apiRequest("GET", `/api/projects?teamId=${teamId}`),
    enabled: !!teamId,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: { name: string; description?: string; teamId: string }) =>
      apiRequest("POST", "/api/projects", data),
    onSuccess: (_, variables) => {
      // Invalidate list
      queryClient.invalidateQueries({ queryKey: ["/api/projects", variables.teamId] });
      toast({ title: "Project created", description: "Ready to add tasks." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/projects/${id}`);
    },
    onSuccess: () => {
      // We can't easily invalidate specific team query without knowing teamId here, 
      // but we can invalidate all projects queries? Or refactor to pass teamId.
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({ title: "Project deleted", description: "Project has been removed." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
