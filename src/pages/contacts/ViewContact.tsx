import Box from "carbon-react/lib/components/box";
import { Dd, Dl, Dt } from "carbon-react/lib/components/definition-list";
import Heading from "carbon-react/lib/components/heading";
import Link from "carbon-react/lib/components/link";
import Profile from "carbon-react/lib/components/profile";
import { Tab, Tabs } from "carbon-react/lib/components/tabs";
import Typography from "carbon-react/lib/components/typography";
import { useParams } from "react-router-dom";

import { useCompanies } from "../../_data/companies";
import { useContacts, type Contact } from "../../_data/contacts";
import ActivityTimeline from "../../components/activity/ActivityTimeline";
import NotesPanel from "../../components/notes/NotesPanel";
import { formatDate } from "../../utils/format";

const STATUS_COLOURS: Record<Contact["status"], string> = {
  Active: "#00b000",
  Prospect: "#0073c2",
  Lead: "#ffb500",
  Churned: "#cd384b",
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
          // A11Y-FAIL (WCAG 1.4.1 Use of Color): status conveyed only by an unlabelled coloured dot.
          <Box
            width="12px"
            height="12px"
            borderRadius="borderRadiusCircle"
            backgroundColor={STATUS_COLOURS[contact.status]}
          />
        }
      />

      <Tabs selectedTabId="profile">
        <Tab tabId="profile" title="Profile">
          <Box py={3}>
            <Profile
              name={fullName}
              email={contact.email}
              text={contact.title}
              // A11Y-FAIL (WCAG 1.1.1 Non-text Content): avatar image has meaningless alt text.
              src="/synergise-logo.svg"
              alt="img_0042"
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
                  // A11Y-FAIL (WCAG 2.4.4 Link Purpose): ambiguous link text that doesn't say where it goes.
                  <Link href={`mailto:${contact.email}`}>Click here</Link>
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
            {/* A11Y-FAIL (WCAG 1.3.1 Info and Relationships): heading level skips from h1 to h4. */}
            <Typography variant="h4" mb={2}>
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
