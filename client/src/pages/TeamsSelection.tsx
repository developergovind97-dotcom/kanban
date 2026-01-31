import { useTeams } from "@/hooks/use-teams";
import { CreateTeamDialog } from "@/components/CreateTeamDialog";
import { Card } from "@/components/ui/card";
import { Users, ArrowRight, Loader2 } from "lucide-react";
import { Link, Redirect } from "wouter";
import { useAuth } from "@/lib/auth-context";

export default function TeamsSelection() {
  const { data: teams, isLoading } = useTeams();
  const { user, loading: authLoading } = useAuth();

  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (!user) return <Redirect to="/auth" />;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="font-display text-3xl font-bold text-white mb-2">Welcome, {user.name}</h1>
            <p className="text-muted-foreground">Select a team to jump into your workspace.</p>
          </div>
          <div className="flex items-center gap-2 max-w-sm">
          <CreateTeamDialog />
          </div>
        </div>

        {teams?.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-white/5 border-dashed">
            <Users className="w-16 h-16 text-muted-foreground/30 mx-auto mb-6" />
            <h2 className="text-xl font-bold text-white mb-2">No teams yet</h2>
            <p className="text-muted-foreground mb-6">Create your first team to get started.</p>
            <CreateTeamDialog />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* @ts-ignore - _id vs id mismatch possible, handling both */}
            {teams?.map((team: any) => (
              <Link key={team._id || team.id} href={`/teams/${team._id || team.id}`}>
                <Card className="p-6 bg-card border-white/5 hover:border-primary/50 transition-all cursor-pointer group h-full flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                      <Users className="w-5 h-5" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mb-2">{team.name}</h3>
                  <p className="text-sm text-muted-foreground flex-1">
                    {team.description || "No description provided."}
                  </p>
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center text-xs text-muted-foreground font-medium">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2" />
                    Active Workspace
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
