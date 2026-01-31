import { useState, useRef, useEffect } from "react";
import { useRoute } from "wouter";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, Send } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function Assistant() {
  const [match, params] = useRoute("/teams/:teamId/assistant");
  const teamId = params?.teamId || "";
  const { user } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi! I'm your AI assistant. How can I help you manage your tasks today?" }
  ]);
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setInputText("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsProcessing(true);

    try {
      const res = await apiRequest("POST", "/api/assistant", { prompt: userMsg });

      setMessages(prev => [...prev, { role: "assistant", content: res.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I encountered an error processing your request."
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (!match) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar teamId={teamId} />

      <main className="flex-1 flex flex-col h-full overflow-hidden bg-background">
        <header className="h-16 border-b border-white/5 flex items-center px-8 flex-shrink-0 bg-background/50 backdrop-blur-sm z-10">
          <Bot className="w-5 h-5 text-purple-400 mr-2" />
          <h2 className="font-display text-lg font-bold text-white">AI Assistant</h2>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <Avatar className={`w-8 h-8 border border-white/10 mt-1 ${msg.role === "assistant" ? "bg-purple-500/20" : ""}`}>
                {msg.role === "assistant" ? (
                  <div className="w-full h-full flex items-center justify-center text-purple-400">
                    <Bot className="w-4 h-4" />
                  </div>
                ) : (
                  // <AvatarImage src={user?.profileImageUrl} />
                  <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                )}
                {/* <AvatarFallback>{msg.role === "assistant" ? "AI" : "ME"}</AvatarFallback> */}
              </Avatar>
              <div className={`max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col`}>
                <div className={`
                  px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === "user"
                    ? "bg-secondary text-white rounded-tr-none"
                    : "bg-purple-500/10 text-purple-100 rounded-tl-none border border-purple-500/20 shadow-[0_0_15px_-3px_rgba(168,85,247,0.15)]"}
                `}>
                  {msg.content}
                  {msg.role === "assistant" && idx === messages.length - 1 && isProcessing && (
                    <span className="inline-block w-1.5 h-3 ml-1 bg-purple-400 animate-pulse" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-white/5 bg-background/50 backdrop-blur-sm">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex gap-2">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask me to create tasks or summarize projects..."
              className="bg-secondary/50 border-white/10 focus:border-purple-500/50 pr-24 h-12 rounded-xl"
              disabled={isProcessing}
            />
            <div className="absolute right-1 top-1 flex gap-1">
              <Button
                type="submit"
                size="icon"
                disabled={isProcessing || !inputText.trim()}
                className="h-10 w-10 bg-purple-600 hover:bg-purple-500 text-white rounded-lg"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
