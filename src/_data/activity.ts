import { nextId, usePersistentState } from "./storage";

export type EntityType = "contact" | "company";

export interface EntityRef {
  entityType: EntityType;
  entityId: number;
}

export interface NoteEntry extends EntityRef {
  id: number;
  author: string;
  content: string;
  createdAt: string;
}

export type ActivityKind = "call" | "email" | "meeting" | "note" | "deal";

export interface ActivityEntry extends EntityRef {
  id: number;
  kind: ActivityKind;
  summary: string;
  occurredAt: string;
}

export const ACTIVITY_LABELS: Record<ActivityKind, string> = {
  call: "Call",
  email: "Email",
  meeting: "Meeting",
  note: "Note",
  deal: "Deal",
};

const INITIAL_NOTES: NoteEntry[] = [
  {
    id: 1,
    entityType: "contact",
    entityId: 1,
    author: "Sam Taylor",
    content: "Alice is keen to roll out to the wider product team in Q1.",
    createdAt: "2026-10-12T10:30:00Z",
  },
  {
    id: 2,
    entityType: "company",
    entityId: 1,
    author: "Priya Patel",
    content: "Procurement requires three quotes for anything over £20k.",
    createdAt: "2026-10-03T14:05:00Z",
  },
];

const INITIAL_ACTIVITIES: ActivityEntry[] = [
  {
    id: 1,
    entityType: "contact",
    entityId: 1,
    kind: "call",
    summary: "Discovery call with Alice",
    occurredAt: "2026-10-01T09:00:00Z",
  },
  {
    id: 2,
    entityType: "contact",
    entityId: 1,
    kind: "email",
    summary: "Sent product overview deck",
    occurredAt: "2026-10-02T16:20:00Z",
  },
  {
    id: 3,
    entityType: "contact",
    entityId: 1,
    kind: "note",
    summary: "Note added by Sam Taylor",
    occurredAt: "2026-10-12T10:30:00Z",
  },
  {
    id: 4,
    entityType: "company",
    entityId: 1,
    kind: "meeting",
    summary: "On-site demo at Acme Corp",
    occurredAt: "2026-09-24T13:00:00Z",
  },
  {
    id: 5,
    entityType: "company",
    entityId: 1,
    kind: "note",
    summary: "Note added by Priya Patel",
    occurredAt: "2026-10-03T14:05:00Z",
  },
  {
    id: 6,
    entityType: "company",
    entityId: 13,
    kind: "deal",
    summary: 'Deal "Paper supply CRM rollout" moved to Won',
    occurredAt: "2026-10-20T11:00:00Z",
  },
];

const CURRENT_USER = "Sam Taylor";

const matches = (ref: EntityRef) => (item: EntityRef) =>
  item.entityType === ref.entityType && item.entityId === ref.entityId;

const byNewest =
  <T>(getDate: (item: T) => string) =>
  (a: T, b: T) =>
    getDate(b).localeCompare(getDate(a));

export function useActivities(ref?: EntityRef) {
  const [activities, setActivities] = usePersistentState(
    "activities",
    INITIAL_ACTIVITIES,
  );

  const logActivity = (
    target: EntityRef,
    kind: ActivityKind,
    summary: string,
  ) => {
    setActivities((prev) => [
      ...prev,
      {
        ...target,
        id: nextId(prev),
        kind,
        summary,
        occurredAt: new Date().toISOString(),
      },
    ]);
  };

  return {
    activities: (ref ? activities.filter(matches(ref)) : [...activities]).sort(
      byNewest((a) => a.occurredAt),
    ),
    logActivity,
  };
}

export function useNotes(ref: EntityRef) {
  const [notes, setNotes] = usePersistentState("notes", INITIAL_NOTES);
  const { logActivity } = useActivities();

  const addNote = (content: string) => {
    setNotes((prev) => [
      ...prev,
      {
        ...ref,
        id: nextId(prev),
        author: CURRENT_USER,
        content,
        createdAt: new Date().toISOString(),
      },
    ]);
    logActivity(ref, "note", `Note added by ${CURRENT_USER}`);
  };

  return {
    notes: notes.filter(matches(ref)).sort(byNewest((n) => n.createdAt)),
    addNote,
  };
}
