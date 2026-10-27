import { nextId, todayIso, usePersistentState } from "./storage";

export const ROLES = [
  "Owner",
  "Admin",
  "Sales",
  "Project manager",
  "Viewer",
] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  { id: "contacts.edit", label: "Edit contacts and companies" },
  { id: "deals.manage", label: "Manage deals and pipeline" },
  { id: "projects.manage", label: "Manage projects and tasks" },
  { id: "dashboards.view", label: "View revenue dashboards" },
  { id: "team.manage", label: "Invite and manage team members" },
] as const;
export type PermissionId = (typeof PERMISSIONS)[number]["id"];

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: Role;
  /** Maximum number of open tasks before someone is considered at capacity. */
  capacity: number;
}

export interface Invitation {
  id: number;
  email: string;
  role: Role;
  invitedAt: string;
}

const INITIAL_MEMBERS: TeamMember[] = [
  {
    id: 1,
    name: "Sam Taylor",
    email: "sam.taylor@synergise.io",
    role: "Owner",
    capacity: 6,
  },
  {
    id: 2,
    name: "Priya Patel",
    email: "priya.patel@synergise.io",
    role: "Sales",
    capacity: 6,
  },
  {
    id: 3,
    name: "Marcus Chen",
    email: "marcus.chen@synergise.io",
    role: "Project manager",
    capacity: 8,
  },
  {
    id: 4,
    name: "Ellie Brooks",
    email: "ellie.brooks@synergise.io",
    role: "Admin",
    capacity: 5,
  },
];

const INITIAL_INVITATIONS: Invitation[] = [
  {
    id: 1,
    email: "jordan.lee@synergise.io",
    role: "Sales",
    invitedAt: "2026-10-21",
  },
];

const INITIAL_ROLE_PERMISSIONS: Record<Role, PermissionId[]> = {
  Owner: PERMISSIONS.map((p) => p.id),
  Admin: PERMISSIONS.map((p) => p.id),
  Sales: ["contacts.edit", "deals.manage", "dashboards.view"],
  "Project manager": ["contacts.edit", "projects.manage", "dashboards.view"],
  Viewer: ["dashboards.view"],
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useTeam() {
  const [members, setMembers] = usePersistentState("members", INITIAL_MEMBERS);
  const [invitations, setInvitations] = usePersistentState(
    "invitations",
    INITIAL_INVITATIONS,
  );
  const [rolePermissions, setRolePermissions] = usePersistentState(
    "rolePermissions",
    INITIAL_ROLE_PERMISSIONS,
  );

  const getMember = (id?: number) => members.find((m) => m.id === id);

  const updateMemberRole = (id: number, role: Role) =>
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));

  const inviteMember = (email: string, role: Role) => {
    const normalised = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalised)) return "Enter a valid email address";
    if (
      members.some((m) => m.email === normalised) ||
      invitations.some((i) => i.email === normalised)
    ) {
      return "This person is already a member or has a pending invitation";
    }
    setInvitations((prev) => [
      ...prev,
      { id: nextId(prev), email: normalised, role, invitedAt: todayIso() },
    ]);
    return null;
  };

  const resendInvitation = (id: number) =>
    setInvitations((prev) =>
      prev.map((i) => (i.id === id ? { ...i, invitedAt: todayIso() } : i)),
    );

  const revokeInvitation = (id: number) =>
    setInvitations((prev) => prev.filter((i) => i.id !== id));

  const togglePermission = (role: Role, permission: PermissionId) =>
    setRolePermissions((prev) => {
      const current = prev[role];
      return {
        ...prev,
        [role]: current.includes(permission)
          ? current.filter((p) => p !== permission)
          : [...current, permission],
      };
    });

  return {
    members,
    invitations,
    rolePermissions,
    getMember,
    updateMemberRole,
    inviteMember,
    resendInvitation,
    revokeInvitation,
    togglePermission,
  };
}
