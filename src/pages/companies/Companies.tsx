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
      {/* A11Y-FAIL (1.3.1 Info and Relationships): table has no caption or accessible name. */}
      <FlatTable isZebra>
        <FlatTableHead>
          <FlatTableRow>
            <FlatTableHeader>Name</FlatTableHeader>
            <FlatTableHeader>Industry</FlatTableHeader>
            <FlatTableHeader>City</FlatTableHeader>
            {/* A11Y-FAIL (1.3.1 Info and Relationships): numeric column headers are empty; meaning is only implied visually. */}
            <FlatTableHeader align="right">#</FlatTableHeader>
            <FlatTableHeader align="right">£</FlatTableHeader>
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
              // A11Y-FAIL (2.1.1 Keyboard): rows navigate on mouse click only; the row has no link or keyboard handler.
              <FlatTableRow
                key={company.id}
                onClick={() =>
                  (window.location.href = `/companies/${company.id}`)
                }
              >
                <FlatTableRowHeader>{company.name}</FlatTableRowHeader>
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
