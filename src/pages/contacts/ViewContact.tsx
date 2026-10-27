import Typography from "carbon-react/lib/components/typography";
import { useParams } from "react-router-dom";

import { useContacts } from "../../_data/contacts";

function ViewContact() {
  const { id } = useParams();

  const { contacts } = useContacts();
  const contact = contacts.find((c) => c.id?.toString() === id);

  return (
    <div>
      <Typography variant="h1">View Contact</Typography>
      <Typography>Contact ID: {id}</Typography>
      {contact && (
        <>
          <Typography variant="h2">
            {contact.firstName} {contact.lastName}
          </Typography>
          <Typography color="subtle">
            {contact.title} at {contact.company}
          </Typography>
        </>
      )}
    </div>
  );
}

export default ViewContact;
