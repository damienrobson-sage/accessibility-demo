import Box from "carbon-react/lib/components/box";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
  FlatTableRowHeader,
} from "carbon-react/lib/components/flat-table";
import Heading from "carbon-react/lib/components/heading";
import Link from "carbon-react/lib/components/link";
import Pill from "carbon-react/lib/components/pill";
import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import { Tile } from "carbon-react/lib/components/tile";
import Typography from "carbon-react/lib/components/typography";

import { DEAL_STAGES, isOpenStage, useDeals } from "../../_data/deals";
import { useProjects } from "../../_data/projects";
import { addDays, todayIso } from "../../_data/storage";
import { useTeam } from "../../_data/team";
import { formatCurrency, formatDate } from "../../utils/format";

const DEADLINE_WINDOW_DAYS = 30;

function Dashboard() {
  const { deals } = useDeals();
  const { projects, tasks, getProject } = useProjects();
  const { members } = useTeam();

  const today = todayIso();
  const windowEnd = addDays(today, DEADLINE_WINDOW_DAYS);
  const currentYear = today.slice(0, 4);

  const wonThisYear = deals
    .filter((d) => d.stage === "won" && d.closedAt?.startsWith(currentYear))
    .reduce((sum, d) => sum + d.value, 0);
  const openDeals = deals.filter((d) => isOpenStage(d.stage));
  const openPipeline = openDeals.reduce((sum, d) => sum + d.value, 0);
  const weightedForecast = openDeals.reduce(
    (sum, d) =>
      sum +
      d.value * (DEAL_STAGES.find((s) => s.id === d.stage)?.probability ?? 0),
    0,
  );

  const openTasks = tasks.filter((t) => t.status !== "Done");
  const upcomingTasks = openTasks
    .filter((t) => t.dueDate <= windowEnd)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const kpis = [
    { label: `Revenue won in ${currentYear}`, value: formatCurrency(wonThisYear) },
    { label: "Open pipeline", value: formatCurrency(openPipeline) },
    { label: "Weighted forecast", value: formatCurrency(weightedForecast) },
    { label: "Active projects", value: String(projects.length) },
  ];

  return (
    <>
      <Heading title="Dashboard" divider={false} />

      <Box as="section" aria-labelledby="revenue-heading" mb={5}>
        <Typography variant="h2" id="revenue-heading" mb={2}>
          Revenue
        </Typography>
        <Box
          as="dl"
          display="grid"
          gridTemplateColumns="repeat(auto-fit, minmax(200px, 1fr))"
          gap={2}
          m={0}
        >
          {kpis.map((kpi) => (
            <Tile key={kpi.label} orientation="vertical">
              <Typography as="dt" color="subtle" mb={1}>
                {kpi.label}
              </Typography>
              <Typography as="dd" variant="h3" fontSize="24px" m={0}>
                {kpi.value}
              </Typography>
            </Tile>
          ))}
        </Box>
      </Box>

      <Box as="section" aria-labelledby="workload-heading" mb={5}>
        <Typography variant="h2" id="workload-heading" mb={2}>
          Team workload
        </Typography>
        <FlatTable caption="Open tasks per team member">
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader>Team member</FlatTableHeader>
              <FlatTableHeader align="right">Open tasks</FlatTableHeader>
              <FlatTableHeader>Capacity used</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {members.map((member) => {
              const count = openTasks.filter(
                (t) => t.assigneeId === member.id,
              ).length;
              const usage = Math.round((count / member.capacity) * 100);

              return (
                <FlatTableRow key={member.id}>
                  <FlatTableRowHeader>{member.name}</FlatTableRowHeader>
                  <FlatTableCell align="right">
                    {count} of {member.capacity}
                  </FlatTableCell>
                  <FlatTableCell>
                    <ProgressTracker
                      progress={Math.min(usage, 100)}
                      error={usage > 100}
                      aria-label={`${member.name} capacity used`}
                      length="200px"
                    />
                  </FlatTableCell>
                </FlatTableRow>
              );
            })}
          </FlatTableBody>
        </FlatTable>
      </Box>

      <Box as="section" aria-labelledby="deadlines-heading">
        <Typography variant="h2" id="deadlines-heading" mb={2}>
          Upcoming deadlines
        </Typography>
        {upcomingTasks.length === 0 ? (
          <Typography>
            Nothing due in the next {DEADLINE_WINDOW_DAYS} days.
          </Typography>
        ) : (
          <FlatTable
            caption={`Tasks due in the next ${DEADLINE_WINDOW_DAYS} days`}
          >
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Task</FlatTableHeader>
                <FlatTableHeader>Project</FlatTableHeader>
                <FlatTableHeader>Due</FlatTableHeader>
                <FlatTableHeader>Status</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {upcomingTasks.map((task) => {
                const project = getProject(task.projectId);
                const overdue = task.dueDate < today;
                const dueToday = task.dueDate === today;

                return (
                  <FlatTableRow key={task.id}>
                    <FlatTableRowHeader>{task.title}</FlatTableRowHeader>
                    <FlatTableCell>
                      {project ? (
                        <Link href={`/projects/${project.id}`}>
                          {project.name}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </FlatTableCell>
                    <FlatTableCell>{formatDate(task.dueDate)}</FlatTableCell>
                    <FlatTableCell>
                      {overdue ? (
                        <Pill pillRole="status" colorVariant="negative">
                          Overdue
                        </Pill>
                      ) : dueToday ? (
                        <Pill pillRole="status" colorVariant="warning">
                          Due today
                        </Pill>
                      ) : (
                        <Pill pillRole="status" colorVariant="neutral">
                          {task.status}
                        </Pill>
                      )}
                    </FlatTableCell>
                  </FlatTableRow>
                );
              })}
            </FlatTableBody>
          </FlatTable>
        )}
      </Box>
    </>
  );
}

export default Dashboard;
