import { useRoute, useLocation } from "wouter";
import { useProjects } from "@/hooks/use-projects";
import { CreateProjectDialog } from "@/components/CreateProjectDialog";
import { Loader2, FolderKanban, ChevronRight } from "lucide-react";
import ProjectBoard from "./ProjectBoard";
import { AppSidebar } from "@/components/AppSidebar";

export default function Projects() {
  const [match, params] = useRoute("/teams/:teamId/projects/:projectId?");
  const teamId = params?.teamId || "";
  const projectId = params?.projectId;
  const { data: projects, isLoading } = useProjects(teamId);
  const [, setLocation] = useLocation();

  if (!match) return null;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-white/5 flex items-center px-8 justify-between flex-shrink-0 bg-background/50 backdrop-blur-sm z-10">
        <div className="flex items-center text-sm font-medium text-muted-foreground">
          <span
            className="hover:text-white cursor-pointer transition-colors"
            onClick={() => setLocation(`/teams/${teamId}/projects`)}
          >
            Projects
          </span>
          {projectId && (
            <>
              <ChevronRight className="w-4 h-4 mx-2" />
              <span className="text-white">
                {/* @ts-ignore */}
                {projects?.find((p: any) => p._id === projectId || p.id === projectId)?.name || "Loading..."}
              </span>
            </>
          )}
        </div>

        {!projectId && <CreateProjectDialog teamId={teamId} />}
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : projectId ? (
          <ProjectBoard projectId={projectId} teamId={teamId} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.length === 0 ? (
              <div className="col-span-full text-center py-20 bg-card/50 rounded-3xl border border-white/5 border-dashed">
                <FolderKanban className="w-16 h-16 text-muted-foreground/30 mx-auto mb-6" />
                <h2 className="text-xl font-bold text-white mb-2">No projects yet</h2>
                <p className="text-muted-foreground mb-6">Create a project to start tracking tasks.</p>
              </div>
            ) : (
              // @ts-ignore
              projects?.map((project: any) => (
                <div
                  key={project._id || project.id}
                  onClick={() => setLocation(`/teams/${teamId}/projects/${project._id || project.id}`)}
                  className="group cursor-pointer p-6 rounded-2xl bg-card border border-white/5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                      <FolderKanban className="w-6 h-6" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-2 group-hover:text-primary transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {project.description || "No description provided."}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
