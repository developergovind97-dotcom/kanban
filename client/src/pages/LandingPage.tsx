import { useAuth } from "@/hooks/use-auth";
import { Redirect, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Bot, CheckCircle2, Zap, Layout, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const { user, loading, loginAsDemo } = useAuth();
  const [, setLocation] = useLocation();

  if (loading) return null;
  if (user) return <Redirect to="/teams" />;

  const handleDemoMode = () => {
    loginAsDemo();
    setLocation("/teams");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden relative">
      {/* Abstract Background Blobs */}
      <div className="absolute top-0 -left-64 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] opacity-30 pointer-events-none" />
      <div className="absolute bottom-0 -right-64 w-[600px] h-[600px] bg-purple-500/20 rounded-full blur-[120px] opacity-30 pointer-events-none" />

      {/* Nav */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10">
        <h1 className="font-display text-2xl font-bold text-gradient">SyncSpace</h1>
        <div className="flex gap-4">
            <a href="/auth">
            <Button variant="ghost" className="hover:bg-white/5">Sign In</Button>
          </a>
          <a href="/auth">
            <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25">
              Get Started
            </Button>
          </a>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col justify-center items-center text-center px-6 z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-primary-foreground backdrop-blur-sm animate-fade-in">
            <Zap className="w-3 h-3 mr-2 text-primary" />
            <span className="text-white/80">New: AI Assistant for task management</span>
          </div>
          
          <h2 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
            Collaboration made <br/>
            <span className="text-gradient-primary">effortlessly intelligent</span>
          </h2>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Manage projects, track tasks, and chat with your team in one unified workspace.
            Powered by AI to help you get more done, faster.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a href="/auth">
              <Button size="lg" className="h-12 px-8 text-base bg-white text-black hover:bg-white/90">
                Start for free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </a>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-12 px-8 text-base border-white/10 bg-white/5 hover:bg-white/10"
              onClick={handleDemoMode}
            >
              View Demo
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-24">
          <FeatureCard 
            icon={<Layout className="w-6 h-6 text-blue-400" />}
            title="Kanban Boards"
            desc="Visual task management with drag-and-drop simplicity. Custom workflows that fit your team."
          />
          <FeatureCard 
            icon={<Bot className="w-6 h-6 text-purple-400" />}
            title="AI Assistant"
            desc="Built-in AI to help you draft tasks, summarize chats, and answer questions instantly."
          />
          <FeatureCard 
            icon={<CheckCircle2 className="w-6 h-6 text-green-400" />}
            title="Real-time Sync"
            desc="Chat, tasks, and updates sync instantly across all devices. Never miss a beat."
          />
        </div>
      </main>

      <footer className="w-full border-t border-white/5 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          © 2024 SyncSpace.
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="p-6 rounded-2xl bg-card border border-white/5 hover:border-white/10 transition-colors text-left group">
      <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
