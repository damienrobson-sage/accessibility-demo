import Box from "carbon-react/lib/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
  FlatTableRowHeader,
} from "carbon-react/lib/components/flat-table";
import Form from "carbon-react/lib/components/form";
import Heading from "carbon-react/lib/components/heading";
import Icon from "carbon-react/lib/components/icon";
import IconButton from "carbon-react/lib/components/icon-button";
import Profile from "carbon-react/lib/components/profile";
import { Option, Select } from "carbon-react/lib/components/select";
import { Tab, Tabs } from "carbon-react/lib/components/tabs";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { useEffect, useState } from "react";
import useSound from "use-sound";

import { PERMISSIONS, ROLES, useTeam, type Role } from "../../_data/team";
import { formatDate } from "../../utils/format";
import SecurityCard from "../../components/ui/security-card/SecurityCard";

function MembersTab() {
  const { members, updateMemberRole } = useTeam();

  return (
    <FlatTable caption="Team members">
      <FlatTableHead>
        <FlatTableRow>
          <FlatTableHeader>Member</FlatTableHeader>
          <FlatTableHeader>Role</FlatTableHeader>
        </FlatTableRow>
      </FlatTableHead>
      <FlatTableBody>
        {members.map((member) => (
          <FlatTableRow key={member.id}>
            <FlatTableRowHeader>
              <Profile name={member.name} email={member.email} size="S" />
            </FlatTableRowHeader>
            <FlatTableCell>
              <Select
                // A11Y-FAIL (4.1.2 Name, Role, Value): role select has no accessible name.
                value={member.role}
                onChange={(e) =>
                  updateMemberRole(member.id, e.target.value as Role)
                }
                disabled={member.role === "Owner"}
                size="small"
              >
                {ROLES.map((role) => (
                  <Option key={role} value={role} text={role} />
                ))}
              </Select>
            </FlatTableCell>
          </FlatTableRow>
        ))}
      </FlatTableBody>
    </FlatTable>
  );
}

function InvitationsTab() {
  const { invitations, inviteMember, resendInvitation, revokeInvitation } =
    useTeam();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Viewer");
  const [error, setError] = useState<string>();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = inviteMember(email, role);
    if (result) {
      setError(result);
      return;
    }
    setEmail("");
    setError(undefined);
  };

  return (
    <>
      <Box maxWidth="600px" mb={4}>
        <Typography variant="h2" mb={2}>
          Invite a team member
        </Typography>
        {/* A11Y-FAIL (4.1.3 Status Messages): success confirmation removed; nothing is announced after sending. */}
        <Form
          onSubmit={handleSubmit}
          saveButton={
            <Button variantType="primary" type="submit">
              Send invitation
            </Button>
          }
        >
          <Textbox
            label="Email address"
            name="email"
            // A11Y-FAIL (1.3.5 Identify Input Purpose): email field is type=text with autocomplete disabled.
            type="text"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            required
          />
          <Select
            label="Role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {ROLES.filter((r) => r !== "Owner").map((r) => (
              <Option key={r} value={r} text={r} />
            ))}
          </Select>
        </Form>
      </Box>

      <Typography variant="h2" mb={2}>
        Pending invitations
      </Typography>
      {invitations.length === 0 ? (
        <Typography>No pending invitations.</Typography>
      ) : (
        <FlatTable caption="Pending invitations">
          <FlatTableHead>
            <FlatTableRow>
              <FlatTableHeader>Email</FlatTableHeader>
              <FlatTableHeader>Role</FlatTableHeader>
              <FlatTableHeader>Sent</FlatTableHeader>
              <FlatTableHeader>Actions</FlatTableHeader>
            </FlatTableRow>
          </FlatTableHead>
          <FlatTableBody>
            {invitations.map((invitation) => (
              <FlatTableRow key={invitation.id}>
                <FlatTableRowHeader>{invitation.email}</FlatTableRowHeader>
                <FlatTableCell>{invitation.role}</FlatTableCell>
                <FlatTableCell>
                  {formatDate(invitation.invitedAt)}
                </FlatTableCell>
                <FlatTableCell>
                  <Box display="flex" gap={1}>
                    <Button
                      variantType="tertiary"
                      size="small"
                      // A11Y-FAIL (2.5.3 Label in Name): accessible name doesn't contain the visible label "Resend".
                      aria-label="Send reminder email"
                      onClick={() => resendInvitation(invitation.id)}
                    >
                      Resend
                    </Button>
                    {/* A11Y-FAIL (4.1.2 Name, Role, Value / 1.1.1 Non-text Content): icon-only button with no accessible name. */}
                    {/* A11Y-FAIL (3.3.4 Error Prevention): destructive action runs immediately with no confirmation or undo. */}
                    <IconButton onClick={() => revokeInvitation(invitation.id)}>
                      <Icon type="bin" />
                    </IconButton>
                  </Box>
                </FlatTableCell>
              </FlatTableRow>
            ))}
          </FlatTableBody>
        </FlatTable>
      )}
    </>
  );
}

function PermissionsTab() {
  const { rolePermissions, togglePermission } = useTeam();

  return (
    <>
      <Typography mb={2}>
        Choose what each role can do. Owner permissions can't be changed.
      </Typography>
      <FlatTable caption="Role permissions">
        <FlatTableHead>
          <FlatTableRow>
            <FlatTableHeader>Permission</FlatTableHeader>
            {ROLES.map((role) => (
              <FlatTableHeader key={role} align="center">
                <span id={`role-${role.replace(/\s/g, "-")}`}>{role}</span>
              </FlatTableHeader>
            ))}
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {PERMISSIONS.map((permission) => (
            <FlatTableRow key={permission.id}>
              <FlatTableRowHeader>
                <span id={`permission-${permission.id}`}>
                  {permission.label}
                </span>
              </FlatTableRowHeader>
              {ROLES.map((role) => (
                <FlatTableCell key={role} align="center">
                  {/* A11Y-FAIL (1.3.1 Info and Relationships / 4.1.2 Name, Role, Value): checkbox has no label linking it to its role and permission. */}
                  <Checkbox
                    checked={rolePermissions[role].includes(permission.id)}
                    onChange={() => togglePermission(role, permission.id)}
                    disabled={role === "Owner"}
                  />
                </FlatTableCell>
              ))}
            </FlatTableRow>
          ))}
        </FlatTableBody>
      </FlatTable>
    </>
  );
}

function ShortcutListener() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "d") window.location.href = "/";
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  return null;
}

function GeneralTab() {
  return (
    <>
      <Typography mb={2}>General settings for your team.</Typography>

      <Typography variant="h2">Bank Connections</Typography>

      <SecurityCard />
    </>
  );
}

function Settings() {
  const [chime] = useSound("/sounds/chime.mp3", {
    volume: 0.25,
  });
  return (
    <>
      <Heading title="Team settings" divider={false} />
      {/* A11Y-FAIL (2.1.4 Character Key Shortcuts): single-key shortcut can't be turned off or remapped. */}
      <ShortcutListener />
      <Tabs selectedTabId="general" onTabChange={() => chime()}>
        <Tab tabId="members" title="Members">
          <Box py={3}>
            <MembersTab />
          </Box>
        </Tab>
        <Tab tabId="invitations" title="Invitations">
          <Box py={3}>
            <InvitationsTab />
          </Box>
        </Tab>
        <Tab tabId="permissions" title="Permissions">
          <Box py={3}>
            <PermissionsTab />
          </Box>
        </Tab>
        <Tab tabId="general" title="General">
          <Box py={3}>
            <GeneralTab />
          </Box>
        </Tab>
      </Tabs>
    </>
  );
}

export default Settings;
