import Box from "carbon-react/lib/components/box";
import { Dd, Dl, Dt } from "carbon-react/lib/components/definition-list";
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
import { Tab, Tabs } from "carbon-react/lib/components/tabs";
import Typography from "carbon-react/lib/components/typography";
import { useParams } from "react-router-dom";

import { useCompanies } from "../../_data/companies";
import { useContacts } from "../../_data/contacts";
import { getStage, useDeals } from "../../_data/deals";
import ActivityTimeline from "../../components/activity/ActivityTimeline";
import NotesPanel from "../../components/notes/NotesPanel";
import { formatCurrency, formatDate } from "../../utils/format";

function ViewCompany() {
  const { id } = useParams();
  const { getCompany } = useCompanies();
  const { contacts } = useContacts();
  const { deals } = useDeals();
  const company = getCompany(Number(id));

  if (!company) {
    return (
      <Heading
        title="Company not found"
        backLink="/companies"
        subheader="This company may have been removed."
      />
    );
  }

  const companyContacts = contacts.filter((c) => c.company === company.name);
  const companyDeals = deals.filter((d) => d.companyId === company.id);

  return (
    <>
      <Heading
        title={company.name}
        subheader={company.industry}
        backLink="/companies"
      />

      <Tabs selectedTabId="profile">
        <Tab tabId="profile" title="Profile">
          <Box py={3}>
            <Dl w={20} mb={4}>
              <Dt>Industry</Dt>
              <Dd>{company.industry}</Dd>
              <Dt>Website</Dt>
              <Dd>
                {company.website ? (
                  // A11Y-FAIL (3.2.5 Change on Request / G201): opens a new window with no warning.
                  <Link
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Website
                  </Link>
                ) : (
                  "Not provided"
                )}
              </Dd>
              <Dt>Phone</Dt>
              <Dd>{company.phone ?? "Not provided"}</Dd>
              <Dt>City</Dt>
              <Dd>{company.city ?? "Not provided"}</Dd>
              <Dt>Employees</Dt>
              <Dd>{company.employees?.toLocaleString("en-GB") ?? "Unknown"}</Dd>
            </Dl>

            {/* A11Y-FAIL (1.3.1 Info and Relationships): visual heading not marked up as a heading. */}
            <Typography variant="strong" fontSize="24px" display="block" mb={2}>
              Contacts
            </Typography>
            {companyContacts.length === 0 ? (
              <Typography>No contacts at this company yet.</Typography>
            ) : (
              <FlatTable caption={`Contacts at ${company.name}`} mb={4}>
                <FlatTableHead>
                  <FlatTableRow>
                    <FlatTableHeader>Name</FlatTableHeader>
                    <FlatTableHeader>Job title</FlatTableHeader>
                    <FlatTableHeader>Email</FlatTableHeader>
                  </FlatTableRow>
                </FlatTableHead>
                <FlatTableBody>
                  {companyContacts.map((contact) => (
                    <FlatTableRow key={contact.id}>
                      <FlatTableRowHeader>
                        {/* A11Y-FAIL (2.4.4 Link Purpose): every row has an identical "More" link. */}
                        {contact.firstName} {contact.lastName}{" "}
                        <Link href={`/contacts/${contact.id}`}>More</Link>
                      </FlatTableRowHeader>
                      <FlatTableCell>{contact.title}</FlatTableCell>
                      <FlatTableCell>{contact.email ?? "—"}</FlatTableCell>
                    </FlatTableRow>
                  ))}
                </FlatTableBody>
              </FlatTable>
            )}

            <Typography variant="h2" mt={4} mb={2}>
              Deals
            </Typography>
            {companyDeals.length === 0 ? (
              <Typography>No deals with this company yet.</Typography>
            ) : (
              <FlatTable caption={`Deals with ${company.name}`}>
                <FlatTableHead>
                  <FlatTableRow>
                    <FlatTableHeader>Deal</FlatTableHeader>
                    <FlatTableHeader>Stage</FlatTableHeader>
                    <FlatTableHeader>Expected close</FlatTableHeader>
                    <FlatTableHeader align="right">Value</FlatTableHeader>
                  </FlatTableRow>
                </FlatTableHead>
                <FlatTableBody>
                  {companyDeals.map((deal) => (
                    <FlatTableRow key={deal.id}>
                      <FlatTableRowHeader>{deal.title}</FlatTableRowHeader>
                      <FlatTableCell>
                        {/* A11Y-FAIL (1.4.3 Contrast (Minimum)): stage text is pale grey on white. */}
                        <Typography color="#c8c8c8" m={0}>
                          {getStage(deal.stage).label}
                        </Typography>
                      </FlatTableCell>
                      <FlatTableCell>
                        {formatDate(deal.expectedCloseDate)}
                      </FlatTableCell>
                      <FlatTableCell align="right">
                        {formatCurrency(deal.value)}
                      </FlatTableCell>
                    </FlatTableRow>
                  ))}
                </FlatTableBody>
              </FlatTable>
            )}
          </Box>
        </Tab>
        <Tab tabId="notes" title="Notes">
          <Box py={3}>
            <NotesPanel entityType="company" entityId={company.id} />
          </Box>
        </Tab>
        <Tab tabId="activity" title="Activity">
          <Box py={3}>
            <Typography variant="h2" mb={2}>
              Activity history
            </Typography>
            <ActivityTimeline
              entityType="company"
              entityId={company.id}
              caption={`Activity history for ${company.name}`}
            />
          </Box>
        </Tab>
      </Tabs>
    </>
  );
}

export default ViewCompany;
