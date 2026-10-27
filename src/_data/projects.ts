import type { Deal } from "./deals";
import { addDays, nextId, todayIso, usePersistentState } from "./storage";

export interface Project {
  id: number;
  name: string;
  companyId: number;
  dealId?: number;
  ownerId: number;
  startDate: string;
  dueDate: string;
}

export const TASK_STATUSES = ["To do", "In progress", "Done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Task {
  id: number;
  projectId: number;
  title: string;
  assigneeId?: number;
  dueDate: string;
  status: TaskStatus;
}

/** Tasks created automatically when a deal is won, offset in days from the start date. */
const KICKOFF_TASKS = [
  { title: "Internal handover from sales", offset: 2 },
  { title: "Kick-off meeting with customer", offset: 7 },
  { title: "Agree project plan", offset: 14 },
  { title: "Deliver solution", offset: 45 },
  { title: "Customer sign-off", offset: 60 },
];

const INITIAL_PROJECTS: Project[] = [
  {
    id: 1,
    name: "Dunder Mifflin – Paper supply CRM rollout",
    companyId: 13,
    dealId: 6,
    ownerId: 3,
    startDate: "2026-10-20",
    dueDate: "2026-12-19",
  },
  {
    id: 2,
    name: "Stark Industries – Partner portal",
    companyId: 18,
    ownerId: 3,
    startDate: "2026-09-01",
    dueDate: "2026-11-14",
  },
];

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    projectId: 1,
    title: "Internal handover from sales",
    assigneeId: 3,
    dueDate: "2026-10-22",
    status: "Done",
  },
  {
    id: 2,
    projectId: 1,
    title: "Kick-off meeting with customer",
    assigneeId: 3,
    dueDate: "2026-10-27",
    status: "In progress",
  },
  {
    id: 3,
    projectId: 1,
    title: "Agree project plan",
    assigneeId: 2,
    dueDate: "2026-11-03",
    status: "To do",
  },
  {
    id: 4,
    projectId: 1,
    title: "Deliver solution",
    assigneeId: 3,
    dueDate: "2026-12-04",
    status: "To do",
  },
  {
    id: 5,
    projectId: 2,
    title: "Design review",
    assigneeId: 4,
    dueDate: "2026-10-15",
    status: "Done",
  },
  {
    id: 6,
    projectId: 2,
    title: "Build partner sign-up flow",
    assigneeId: 3,
    dueDate: "2026-10-30",
    status: "In progress",
  },
  {
    id: 7,
    projectId: 2,
    title: "User acceptance testing",
    assigneeId: 4,
    dueDate: "2026-11-07",
    status: "To do",
  },
  {
    id: 8,
    projectId: 2,
    title: "Go-live",
    assigneeId: 1,
    dueDate: "2026-11-14",
    status: "To do",
  },
];

export const getProjectProgress = (projectTasks: Task[]) =>
  projectTasks.length
    ? Math.round(
        (projectTasks.filter((t) => t.status === "Done").length /
          projectTasks.length) *
          100,
      )
    : 0;

export function useProjects() {
  const [projects, setProjects] = usePersistentState(
    "projects",
    INITIAL_PROJECTS,
  );
  const [tasks, setTasks] = usePersistentState("tasks", INITIAL_TASKS);

  const getProject = (id: number) => projects.find((p) => p.id === id);
  const getTasksForProject = (projectId: number) =>
    tasks.filter((t) => t.projectId === projectId);

  /** Idempotent: a deal only ever produces one project. */
  const createProjectFromDeal = (deal: Deal, companyName: string) => {
    if (projects.some((p) => p.dealId === deal.id)) return;

    const startDate = todayIso();
    const projectId = nextId(projects);
    setProjects((prev) => [
      ...prev,
      {
        id: projectId,
        name: `${companyName} – ${deal.title}`,
        companyId: deal.companyId,
        dealId: deal.id,
        ownerId: deal.ownerId,
        startDate,
        dueDate: addDays(startDate, 60),
      },
    ]);
    setTasks((prev) => {
      const firstId = nextId(prev);
      return [
        ...prev,
        ...KICKOFF_TASKS.map((task, index) => ({
          id: firstId + index,
          projectId,
          title: task.title,
          assigneeId: deal.ownerId,
          dueDate: addDays(startDate, task.offset),
          status: "To do" as const,
        })),
      ];
    });
  };

  const addTask = (task: Omit<Task, "id" | "status">) => {
    const errors: Partial<Record<keyof Task, string>> = {};
    if (!task.title.trim()) errors.title = "Task name is required";
    if (!task.dueDate) errors.dueDate = "Due date is required";
    if (Object.keys(errors).length) return errors;

    setTasks((prev) => [
      ...prev,
      { ...task, id: nextId(prev), status: "To do" },
    ]);
    return null;
  };

  const updateTask = (id: number, changes: Partial<Omit<Task, "id">>) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...changes } : t)),
    );

  return {
    projects,
    tasks,
    getProject,
    getTasksForProject,
    createProjectFromDeal,
    addTask,
    updateTask,
  };
}
