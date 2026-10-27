import {
  FlexTileCell,
  FlexTileContainer,
  Tile,
} from "carbon-react/lib/components/tile";
import Typography from "carbon-react/lib/components/typography";
import Box from "carbon-react/lib/components/box";
import { Link } from "react-router-dom";

import { useContacts } from "../../_data/contacts";

function Contacts() {
  const { contacts } = useContacts();

  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <div>
          <Typography variant="h1">Contacts</Typography>
          <Typography color="subtle" mb={2}>
            {contacts.length} contacts
          </Typography>
        </div>
        <Box display="flex" alignItems="center" gap={2}>
          <div>
            <div
              tabIndex={-1}
              onClick={() => (window.location.href = "/contacts/add")}
            >
              {/* A11Y-FAIL (2.1.1 Keyboard / 4.1.2 Name, Role, Value): "Add Contact" is an SVG image inside a div with tabIndex={-1} and a click handler — not a button and not keyboard reachable. */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="116"
                height="40"
                viewBox="0 0 116 40"
                role="img"
                // A11Y-FAIL (1.1.1 Non-text Content): The SVG button's aria-label ("Carbon default button illustration") doesn't describe its purpose.
                aria-label="Carbon default button illustration"
              >
                <rect width="116" height="40" rx="20" fill="#00811f" />
                <text
                  x="58"
                  y="20"
                  dy="0.35em"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontFamily="'Sage UI', sans-serif"
                  fontSize="14"
                  fontWeight="500"
                >
                  Add Contact
                </text>
              </svg>
            </div>
          </div>
        </Box>
      </Box>
      <Box
        display="flex"
        flexDirection="column"
        role="list"
        aria-label="Contacts list"
        width="100%"
      >
        {contacts.map((contact) => (
          <FlexTileContainer columnGap={2} overflow="visible">
            <FlexTileCell
              key={contact.id}
              role="listitem"
              flexBasis="260px"
              flexShrink={1}
              mb={2}
            >
              <Tile orientation="horizontal" height="100%">
                <Box display="flex" flexDirection="column" flex="1">
                  {/* A11Y-FAIL (1.3.1 Info and Relationships): List items are nested inside extra containers, breaking the list/listitem structure; contact names jump from h1 to h3.*/}

                  <Typography variant="h3">
                    {contact.firstName} {contact.lastName}
                  </Typography>
                  <Typography color="subtle">
                    {contact.title} at {contact.company}
                  </Typography>
                </Box>
                {/* A11Y-FAIL (2.4.4 Link Purpose): Every contact has an identical "View details" link.*/}

                <Link to={`/contacts/${contact.id}`}>View details</Link>
              </Tile>
            </FlexTileCell>
          </FlexTileContainer>
        ))}
      </Box>
    </>
  );
}

export default Contacts;
