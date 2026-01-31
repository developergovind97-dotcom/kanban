import { useTeams } from "@/hooks/use-teams";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, Briefcase, MessageSquare, Plus, Loader2 } from "lucide-react";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { CreateProjectDialog } from "@/components/CreateProjectDialog";
import { useProjects } from "@/hooks/use-projects";

export default function TeamDashboard() {
  const [, params] = useRoute("/teams/:teamId");
  const teamId = params?.teamId;
  const { user } = useAuth();
  const { data: teams } = useTeams();
  const { data: projects, isLoading: projectsLoading } = useProjects(teamId || "");

  const team = teams?.find((t: any) => String(t._id || t.id) === teamId);

  if (!team) return null;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{team.name}</h1>
          <p className="text-muted-foreground">{team.description || "Team Dashboard"}</p>
        </div>
        <div className="flex gap-2">
           <Link href={`/teams/${teamId}/chat`}>
            <Button variant="outline" size="sm">
              <MessageSquare className="w-4 h-4 mr-2" />
              Team Chat
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Projects</CardTitle>
            <Briefcase className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Team Role</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{team.role.toLowerCase()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Active Projects</h2>
        <CreateProjectDialog teamId={teamId || ""} />
      </div>

      {projectsLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : projects?.length === 0 ? (
        <Card className="p-12 text-center bg-card border-dashed border-white/10">
          <p className="text-muted-foreground mb-4">No projects yet in this team.</p>
          <CreateProjectDialog teamId={teamId || ""} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects?.map((project: any) => (
            <Link key={project._id || project.id} href={`/teams/${teamId}/projects/${project._id || project.id}`}>
              <Card className="p-4 hover-elevate cursor-pointer bg-card border-white/5">
                <h3 className="font-semibold mb-1">{project.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {project.description || "No description"}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
