import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export interface Message {
  _id: string;
  content: string;
  senderId: {
    _id: string;
    name: string;
  };
  teamId: string;
  createdAt: string;
}

export function useMessages(teamId: string) {
  return useQuery({
    queryKey: ["/api/messages", teamId],
    queryFn: () => apiRequest("GET", `/api/messages?teamId=${teamId}`),
    refetchInterval: 2000,
    enabled: !!teamId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: { teamId: string; content: string }) =>
      apiRequest("POST", "/api/messages", data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", variables.teamId] });
    },
    onError: (error: any) => {
      toast({ title: "Failed to send", description: error.message, variant: "destructive" });
    },
  });
}
