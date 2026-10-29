import { useActivities } from "./activity";
import { useCompanies } from "./companies";
import { useProjects } from "./projects";
import { nextId, todayIso, usePersistentState } from "./storage";

export const DEAL_STAGES = [
  {
    id: "lead",
    label: "Lead",
    probability: 0.1,
    description: "Initial contact with the lead",
  },
  {
    id: "qualified",
    label: "Qualified",
    probability: 0.3,
    description: "Lead has been qualified",
  },
  {
    id: "proposal",
    label: "Proposal",
    probability: 0.5,
    description: "Proposal has been sent",
  },
  {
    id: "negotiation",
    label: "Negotiation",
    probability: 0.8,
    description: "Negotiation in progress",
  },
  {
    id: "won",
    label: "Won",
    probability: 1,
    description: "Deal successfully closed",
  },
  { id: "lost", label: "Lost", probability: 0, description: "Deal lost" },
] as const;
export type DealStage = (typeof DEAL_STAGES)[number]["id"];

export const getStage = (id: DealStage) =>
  DEAL_STAGES.find((s) => s.id === id)!;

export const isOpenStage = (stage: DealStage) =>
  stage !== "won" && stage !== "lost";

export interface Deal {
  id: number;
  title: string;
  companyId: number;
  contactId?: number;
  ownerId: number;
  value: number;
  stage: DealStage;
  expectedCloseDate: string;
  closedAt?: string;
}

const INITIAL_DEALS: Deal[] = [
  {
    id: 1,
    title: "Product team licences",
    companyId: 1,
    contactId: 1,
    ownerId: 2,
    value: 24000,
    stage: "proposal",
    expectedCloseDate: "2026-11-20",
  },
  {
    id: 2,
    title: "Platform migration",
    companyId: 2,
    contactId: 2,
    ownerId: 2,
    value: 85000,
    stage: "qualified",
    expectedCloseDate: "2027-01-15",
  },
  {
    id: 3,
    title: "Starter plan",
    companyId: 3,
    contactId: 3,
    ownerId: 1,
    value: 6000,
    stage: "lead",
    expectedCloseDate: "2026-12-01",
  },
  {
    id: 4,
    title: "Security audit add-on",
    companyId: 4,
    contactId: 4,
    ownerId: 2,
    value: 18000,
    stage: "negotiation",
    expectedCloseDate: "2026-11-05",
  },
  {
    id: 5,
    title: "Fleet tracking",
    companyId: 5,
    contactId: 5,
    ownerId: 1,
    value: 32000,
    stage: "lost",
    expectedCloseDate: "2026-09-30",
    closedAt: "2026-09-28",
  },
  {
    id: 6,
    title: "Paper supply CRM rollout",
    companyId: 13,
    contactId: 13,
    ownerId: 3,
    value: 41000,
    stage: "won",
    expectedCloseDate: "2026-10-20",
    closedAt: "2026-10-20",
  },
  {
    id: 7,
    title: "Partner portal",
    companyId: 18,
    contactId: 19,
    ownerId: 3,
    value: 120000,
    stage: "won",
    expectedCloseDate: "2026-08-25",
    closedAt: "2026-08-28",
  },
  {
    id: 8,
    title: "Archive digitisation",
    companyId: 12,
    contactId: 12,
    ownerId: 2,
    value: 15000,
    stage: "lead",
    expectedCloseDate: "2026-12-12",
  },
  {
    id: 9,
    title: "Tour CRM",
    companyId: 19,
    contactId: 20,
    ownerId: 1,
    value: 54000,
    stage: "proposal",
    expectedCloseDate: "2026-11-28",
  },
];

export function useDeals() {
  const [deals, setDeals] = usePersistentState("deals", INITIAL_DEALS);
  const { getCompany } = useCompanies();
  const { createProjectFromDeal } = useProjects();
  const { logActivity } = useActivities();

  const addDeal = (deal: Partial<Deal>) => {
    const errors: Partial<Record<keyof Deal, string>> = {};
    if (!deal.title?.trim()) errors.title = "Deal name is required";
    if (!deal.companyId) errors.companyId = "Company is required";
    if (!deal.ownerId) errors.ownerId = "Owner is required";
    if (!deal.value || deal.value <= 0)
      errors.value = "Enter a value greater than zero";
    if (!deal.expectedCloseDate)
      errors.expectedCloseDate = "Expected close date is required";
    if (Object.keys(errors).length) return errors;

    setDeals((prev) => [
      ...prev,
      { ...(deal as Deal), stage: deal.stage ?? "lead", id: nextId(prev) },
    ]);
    return null;
  };

  const moveDeal = (id: number, stage: DealStage) => {
    const deal = deals.find((d) => d.id === id);
    if (!deal || deal.stage === stage) return deal;

    const updated: Deal = {
      ...deal,
      stage,
      closedAt: isOpenStage(stage) ? undefined : todayIso(),
    };
    setDeals((prev) => prev.map((d) => (d.id === id ? updated : d)));

    const companyName = getCompany(deal.companyId)?.name ?? "Unknown company";
    logActivity(
      { entityType: "company", entityId: deal.companyId },
      "deal",
      `Deal "${deal.title}" moved to ${getStage(stage).label}`,
    );
    if (stage === "won") createProjectFromDeal(updated, companyName);

    return updated;
  };

  return { deals, addDeal, moveDeal };
}
