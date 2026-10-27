import Card from "carbon-react/lib/components/card";
import Heading from "carbon-react/lib/components/heading";
import Link from "carbon-react/lib/components/link";
import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import Typography from "carbon-react/lib/components/typography";

import { useCompanies } from "../../_data/companies";
import { getProjectProgress, useProjects } from "../../_data/projects";
import { useTeam } from "../../_data/team";
import { formatDate } from "../../utils/format";

import styles from "./Projects.module.css";

function Projects() {
  const { projects, getTasksForProject } = useProjects();
  const { getCompany } = useCompanies();
  const { getMember } = useTeam();

  return (
    <>
      <Heading
        title="Projects"
        subheader="Projects are created automatically when a deal is won."
        divider={false}
      />
      {projects.length === 0 ? (
        <Typography>
          No projects yet. Move a deal to Won in the{" "}
          <Link href="/pipeline">sales pipeline</Link> to start one.
        </Typography>
      ) : (
        <ul className={styles["project-list"]} aria-label="Projects">
          {projects.map((project) => {
            const tasks = getTasksForProject(project.id);
            const openTasks = tasks.filter((t) => t.status !== "Done").length;

            return (
              <li key={project.id}>
                <Card spacing="medium" height="100%">
                  <Typography variant="h2" fontSize="18px" mb={1}>
                    <Link href={`/projects/${project.id}`}>{project.name}</Link>
                  </Typography>
                  <Typography color="subtle" mb={2}>
                    {getCompany(project.companyId)?.name} · Owner{" "}
                    {getMember(project.ownerId)?.name ?? "Unassigned"}
                  </Typography>
                  <ProgressTracker
                    progress={getProjectProgress(tasks)}
                    description="Tasks complete"
                    length="100%"
                  />
                  <Typography mt={2}>
                    {openTasks} open {openTasks === 1 ? "task" : "tasks"} · Due{" "}
                    {formatDate(project.dueDate)}
                  </Typography>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default Projects;
