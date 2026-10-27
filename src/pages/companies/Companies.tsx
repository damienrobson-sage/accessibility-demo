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

import { useCompanies } from "../../_data/companies";
import { useContacts } from "../../_data/contacts";
import { isOpenStage, useDeals } from "../../_data/deals";
import { formatCurrency } from "../../utils/format";

function Companies() {
  const { companies } = useCompanies();
  const { contacts } = useContacts();
  const { deals } = useDeals();

  return (
    <>
      <Heading
        title="Companies"
        subheader={`${companies.length} companies`}
        divider={false}
      />
      <FlatTable caption="Companies" isZebra>
        <FlatTableHead>
          <FlatTableRow>
            <FlatTableHeader>Name</FlatTableHeader>
            <FlatTableHeader>Industry</FlatTableHeader>
            <FlatTableHeader>City</FlatTableHeader>
            <FlatTableHeader align="right">Contacts</FlatTableHeader>
            <FlatTableHeader align="right">Open pipeline</FlatTableHeader>
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {companies.map((company) => {
            const contactCount = contacts.filter(
              (c) => c.company === company.name,
            ).length;
            const openValue = deals
              .filter((d) => d.companyId === company.id && isOpenStage(d.stage))
              .reduce((sum, d) => sum + d.value, 0);

            return (
              <FlatTableRow key={company.id}>
                <FlatTableRowHeader>
                  <Link href={`/companies/${company.id}`}>{company.name}</Link>
                </FlatTableRowHeader>
                <FlatTableCell>{company.industry}</FlatTableCell>
                <FlatTableCell>{company.city ?? "—"}</FlatTableCell>
                <FlatTableCell align="right">{contactCount}</FlatTableCell>
                <FlatTableCell align="right">
                  {formatCurrency(openValue)}
                </FlatTableCell>
              </FlatTableRow>
            );
          })}
        </FlatTableBody>
      </FlatTable>
    </>
  );
}

export default Companies;
