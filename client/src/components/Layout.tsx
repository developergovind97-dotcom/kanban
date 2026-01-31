import { AppSidebar } from "./AppSidebar";

export function Layout({ children, teamId }: { children: React.ReactNode; teamId?: string }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {teamId && <AppSidebar teamId={teamId} />}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
