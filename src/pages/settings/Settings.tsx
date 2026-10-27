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
import Message from "carbon-react/lib/components/message";
import Profile from "carbon-react/lib/components/profile";
import { Option, Select } from "carbon-react/lib/components/select";
import { Tab, Tabs } from "carbon-react/lib/components/tabs";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { useState } from "react";

import {
  PERMISSIONS,
  ROLES,
  useTeam,
  type Role,
} from "../../_data/team";
import { formatDate } from "../../utils/format";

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
                aria-label={`Role for ${member.name}`}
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
  const [confirmation, setConfirmation] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = inviteMember(email, role);
    if (result) {
      setError(result);
      return;
    }
    setConfirmation(`Invitation sent to ${email.trim()}.`);
    setEmail("");
    setError(undefined);
  };

  return (
    <>
      <Box maxWidth="600px" mb={4}>
        <Typography variant="h2" mb={2}>
          Invite a team member
        </Typography>
        <Message
          variant="success"
          open={!!confirmation}
          onDismiss={() => setConfirmation("")}
          mb={2}
        >
          {confirmation}
        </Message>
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
            type="email"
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
                <FlatTableCell>{formatDate(invitation.invitedAt)}</FlatTableCell>
                <FlatTableCell>
                  <Box display="flex" gap={1}>
                    <Button
                      variantType="tertiary"
                      size="small"
                      aria-label={`Resend invitation to ${invitation.email}`}
                      onClick={() => resendInvitation(invitation.id)}
                    >
                      Resend
                    </Button>
                    <Button
                      variantType="tertiary"
                      variant="destructive"
                      size="small"
                      aria-label={`Revoke invitation to ${invitation.email}`}
                      onClick={() => revokeInvitation(invitation.id)}
                    >
                      Revoke
                    </Button>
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
                  <Checkbox
                    aria-labelledby={`role-${role.replace(/\s/g, "-")} permission-${permission.id}`}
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

function Settings() {
  return (
    <>
      <Heading title="Team settings" divider={false} />
      <Tabs selectedTabId="members">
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
      </Tabs>
    </>
  );
}

export default Settings;
