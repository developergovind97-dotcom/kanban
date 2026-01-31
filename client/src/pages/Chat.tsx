import { useEffect, useRef, useState } from "react";
import { useRoute } from "wouter";
import { AppSidebar } from "@/components/AppSidebar";
import { useMessages, useSendMessage, Message } from "@/hooks/use-messages";
import { useAuth } from "@/lib/auth-context";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function Chat() {
  const [match, params] = useRoute("/teams/:teamId/chat");
  const teamId = params?.teamId || "";
  const { data: messages, isLoading } = useMessages(teamId);
  const sendMessage = useSendMessage();
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    sendMessage.mutate({ teamId, content }, {
      onSuccess: () => setContent("")
    });
  };

  if (!match) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar teamId={teamId} />

      <main className="flex-1 flex flex-col h-full overflow-hidden bg-background">
        <header className="h-16 border-b border-white/5 flex items-center px-8 flex-shrink-0 bg-background/50 backdrop-blur-sm z-10">
          <h2 className="font-display text-lg font-bold text-white">Team Chat</h2>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            // @ts-ignore
            messages?.map((msg: Message) => {
              const isMe = msg.senderId?._id === user?._id;
              // Handle case where populate might fail or structure is different
              const senderName = msg.senderId?.name || "Unknown";

              return (
                <div key={msg._id} className={`flex gap-4 ${isMe ? "flex-row-reverse" : ""}`}>
                  <Avatar className="w-10 h-10 border border-white/10 mt-1">
                    {/* <AvatarImage src={msg.sender.profileImageUrl} /> */}
                    <AvatarFallback className="bg-secondary text-xs">
                      {senderName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`max-w-[70%] ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-sm font-medium text-white">
                        {senderName}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {msg.createdAt && format(new Date(msg.createdAt), "h:mm a")}
                      </span>
                    </div>
                    <div className={`
                      px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                      ${isMe
                        ? "bg-primary text-white rounded-tr-none"
                        : "bg-secondary text-gray-200 rounded-tl-none border border-white/5"}
                    `}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-white/5 bg-background/50 backdrop-blur-sm">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex gap-2">
            <Input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type a message..."
              className="bg-secondary/50 border-white/10 focus:border-primary/50 pr-12 h-12 rounded-xl"
            />
            <Button
              type="submit"
              size="icon"
              disabled={sendMessage.isPending || !content.trim()}
              className="absolute right-1 top-1 h-10 w-10 bg-primary hover:bg-primary/90 text-white rounded-lg"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
