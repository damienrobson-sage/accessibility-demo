import Box from "carbon-react/lib/components/box";
import { Dd, Dl, Dt } from "carbon-react/lib/components/definition-list";
import Heading from "carbon-react/lib/components/heading";
import Link from "carbon-react/lib/components/link";
import Pill from "carbon-react/lib/components/pill";
import Profile from "carbon-react/lib/components/profile";
import { Tab, Tabs } from "carbon-react/lib/components/tabs";
import Typography from "carbon-react/lib/components/typography";
import { useParams } from "react-router-dom";

import { useCompanies } from "../../_data/companies";
import { useContacts, type Contact } from "../../_data/contacts";
import ActivityTimeline from "../../components/activity/ActivityTimeline";
import NotesPanel from "../../components/notes/NotesPanel";
import { formatDate } from "../../utils/format";

const STATUS_VARIANTS: Record<
  Contact["status"],
  "positive" | "information" | "warning" | "negative"
> = {
  Active: "positive",
  Prospect: "information",
  Lead: "warning",
  Churned: "negative",
};

function ViewContact() {
  const { id } = useParams();
  const { contacts } = useContacts();
  const { getCompanyByName } = useCompanies();
  const contact = contacts.find((c) => c.id?.toString() === id);

  if (!contact?.id) {
    return (
      <Heading
        title="Contact not found"
        backLink="/contacts"
        subheader="This contact may have been removed."
      />
    );
  }

  const fullName = `${contact.firstName} ${contact.lastName}`;
  const company = getCompanyByName(contact.company);

  return (
    <>
      <Heading
        title={fullName}
        subheader={`${contact.title} at ${contact.company}`}
        backLink="/contacts"
        pills={
          <Pill pillRole="status" colorVariant={STATUS_VARIANTS[contact.status]}>
            {contact.status}
          </Pill>
        }
      />

      <Tabs selectedTabId="profile">
        <Tab tabId="profile" title="Profile">
          <Box py={3}>
            <Profile
              name={fullName}
              email={contact.email}
              text={contact.title}
              size="L"
              mb={3}
            />
            <Dl w={20}>
              <Dt>Company</Dt>
              <Dd>
                {company ? (
                  <Link href={`/companies/${company.id}`}>{company.name}</Link>
                ) : (
                  contact.company
                )}
              </Dd>
              <Dt>Job title</Dt>
              <Dd>{contact.title}</Dd>
              <Dt>Email</Dt>
              <Dd>
                {contact.email ? (
                  <Link href={`mailto:${contact.email}`}>{contact.email}</Link>
                ) : (
                  "Not provided"
                )}
              </Dd>
              <Dt>Phone</Dt>
              <Dd>{contact.phone || "Not provided"}</Dd>
              <Dt>Contact since</Dt>
              <Dd>{formatDate(contact.createdAt)}</Dd>
            </Dl>
          </Box>
        </Tab>
        <Tab tabId="notes" title="Notes">
          <Box py={3}>
            <NotesPanel entityType="contact" entityId={contact.id} />
          </Box>
        </Tab>
        <Tab tabId="activity" title="Activity">
          <Box py={3}>
            <Typography variant="h2" mb={2}>
              Activity history
            </Typography>
            <ActivityTimeline
              entityType="contact"
              entityId={contact.id}
              caption={`Activity history for ${fullName}`}
            />
          </Box>
        </Tab>
      </Tabs>
    </>
  );
}

export default ViewContact;
