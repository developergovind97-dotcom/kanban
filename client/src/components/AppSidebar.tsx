import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  LogOut,
  Bot,
  Briefcase,
  Users
} from "lucide-react";
import { useTeam } from "@/hooks/use-teams";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";

interface Props {
  teamId: string;
}

export function AppSidebar({ teamId }: Props) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: team } = useTeam(teamId);

  const isActive = (path: string) => location === path;

  return (
    <div className="w-64 h-screen bg-card border-r border-white/5 flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-white/5">
        <h1 className="font-display text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-400">
          SyncSpace
        </h1>
        {team && (
          <p className="text-xs text-muted-foreground mt-1 font-medium truncate">
            {team.name}
          </p>
        )}
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        <div className="text-xs font-semibold text-muted-foreground/50 uppercase tracking-wider mb-4 px-2">
          Workspace
        </div>

        <Link href="/teams" className={`
          flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all
          ${isActive('/teams')
            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
            : "text-muted-foreground hover:bg-white/5 hover:text-white"}
        `}>
          <Users className="w-4 h-4 mr-3" />
          All Teams
        </Link>

        <Link href={`/teams/${teamId}`} className={`
          flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all
          ${isActive(`/teams/${teamId}`)
            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
            : "text-muted-foreground hover:bg-white/5 hover:text-white"}
        `}>
          <LayoutDashboard className="w-4 h-4 mr-3" />
          Dashboard
        </Link>

        <Link href={`/teams/${teamId}/projects`} className={`
          flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all
          ${location.includes('/projects')
            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
            : "text-muted-foreground hover:bg-white/5 hover:text-white"}
        `}>
          <Briefcase className="w-4 h-4 mr-3" />
          Projects
        </Link>

        <Link href={`/teams/${teamId}/chat`} className={`
          flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all
          ${isActive(`/teams/${teamId}/chat`)
            ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
            : "text-muted-foreground hover:bg-white/5 hover:text-white"}
        `}>
          <MessageSquare className="w-4 h-4 mr-3" />
          Team Chat
        </Link>

        <div className="mt-8 text-xs font-semibold text-muted-foreground/50 uppercase tracking-wider mb-4 px-2">
          Tools
        </div>

        <Link href={`/teams/${teamId}/assistant`} className={`
          flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all
          ${isActive(`/teams/${teamId}/assistant`)
            ? "bg-purple-500/10 text-purple-400 shadow-sm ring-1 ring-purple-500/20"
            : "text-muted-foreground hover:bg-white/5 hover:text-white"}
        `}>
          <Bot className="w-4 h-4 mr-3" />
          AI Assistant
        </Link>
      </nav>

      <div className="p-4 border-t border-white/5 bg-secondary/20">
        <div className="flex items-center mb-4">
          <Avatar className="w-9 h-9 border border-white/10">
            {/* <AvatarImage src={user?.profileImageUrl} /> */}
            <AvatarFallback className="bg-primary text-white text-xs">
              {user?.name?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">
              {user?.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="w-full text-xs h-8 border-white/10 bg-transparent hover:bg-white/5">
            <Settings className="w-3.5 h-3.5 mr-2" />
            Settings
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-8 border-white/10 bg-transparent hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20"
            onClick={logout}
          >
            <LogOut className="w-3.5 h-3.5 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
