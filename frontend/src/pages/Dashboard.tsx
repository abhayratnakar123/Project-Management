import { useDashboard } from "@/hooks/userDashbord";
import { CreateProjectDialog } from "@/components/CreateProjecctdialog";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectEmptyState, ProjectLoadingState } from "@/pages/ProjectList";

export default function Dashboard() {
  const {
    projects,
    isLoading,
    createOpen,
    setCreateOpen,
    form,
    handleCreate,
    handleDelete,
    handleNavigate,
  } = useDashboard();

  const showLoader = isLoading && projects.length === 0;
  const showEmpty = !isLoading && projects.length === 0;
  const showGrid = projects.length > 0;

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      {/* Page header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            {projects.length} project{projects.length !== 1 && "s"}
          </p>
        </div>

        <CreateProjectDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          form={form}
          onSubmit={handleCreate}
          isLoading={isLoading}
        />
      </div>

      {/* Content states */}
      <ProjectLoadingState show={showLoader} />
      {showEmpty && (
        <ProjectEmptyState onCreateClick={() => setCreateOpen(true)} />
      )}
      {showGrid && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project._id || project.id}
              project={project}
              onClick={() => handleNavigate(project._id || project.id as string)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}