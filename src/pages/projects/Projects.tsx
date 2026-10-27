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
        // A11Y-FAIL (1.3.1 Info and Relationships): list semantics stripped with role="presentation".
        <ul className={styles["project-list"]} role="presentation">
          {projects.map((project) => {
            const tasks = getTasksForProject(project.id);
            const openTasks = tasks.filter((t) => t.status !== "Done").length;

            return (
              <li key={project.id} role="presentation">
                {/* A11Y-FAIL (2.1.1 Keyboard): whole card clickable by mouse only; the project name is no longer a link. */}
                <Card
                  spacing="medium"
                  height="100%"
                  onClick={() =>
                    (window.location.href = `/projects/${project.id}`)
                  }
                >
                  <Typography variant="h2" fontSize="18px" mb={1}>
                    {project.name}
                  </Typography>
                  <Typography color="subtle" mb={2}>
                    {getCompany(project.companyId)?.name} · Owner{" "}
                    {getMember(project.ownerId)?.name ?? "Unassigned"}
                  </Typography>
                  {/* A11Y-FAIL (1.1.1 Non-text Content / 4.1.2 Name, Role, Value): progress bar has no label or description. */}
                  <ProgressTracker
                    progress={getProjectProgress(tasks)}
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
