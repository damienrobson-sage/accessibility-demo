import Button from "carbon-react/lib/components/button/__next__";
import Form from "carbon-react/lib/components/form";
import { Select, Option } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useContacts, type Contact } from "../../_data/contacts";

function AddContact() {
  const { addContact } = useContacts();
  const navigate = useNavigate();
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof Contact, string>>
  >({});
  const [formValues, setFormValues] = useState<Partial<Contact>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors = addContact(formValues);
    if (errors) {
      setFormErrors(errors);
      return;
    }
    navigate(-1);
  };

  return (
    <>
      <Typography variant="h1">Add Contact</Typography>

      <Form
        leftSideButtons={
          <Button buttonType="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        }
        onSubmit={handleSubmit}
        saveButton={
          <Button buttonType="primary" type="submit">
            Save
          </Button>
        }
      >
        {/* A11Y-FAIL (3.3.1 Error Identification): Form errors are not associated with their respective input fields. Most required fields show only an error state, with no message.*/}

        <Textbox
          label="First Name"
          name="firstName"
          value={formValues.firstName || ""}
          onChange={handleChange}
          error={formErrors.firstName}
          required
        />
        <Textbox
          label="Last Name"
          name="lastName"
          value={formValues.lastName || ""}
          onChange={handleChange}
          error={!!formErrors.lastName}
          required
        />
        <Textbox
          label="Company"
          name="company"
          value={formValues.company || ""}
          onChange={handleChange}
          error={!!formErrors.company}
          required
        />
        <Textbox
          label="Title"
          name="title"
          value={formValues.title || ""}
          onChange={handleChange}
          error={!!formErrors.title}
          required
        />

        <Textbox
          label="Email"
          name="email"
          // A11Y-FAIL (1.3.5 Identify Input Purpose): autocomplete disabled on a personal-data field.
          autoComplete="off"
          value={formValues.email || ""}
          onChange={handleChange}
        />
        <Textbox
          // A11Y-FAIL (3.3.2 Labels or Instructions): no format guidance for the expected phone number format.
          label="Phone"
          name="phone"
          autoComplete="off"
          value={formValues.phone || ""}
          onChange={handleChange}
        />

        <Select
          label="Status"
          name="status"
          value={formValues.status || ""}
          onChange={handleChange}
          error={!!formErrors.status}
          required
        >
          <Option value="Prospect">Prospect</Option>
          <Option value="Lead">Lead</Option>
          <Option value="Active">Active</Option>
          <Option value="Churned">Churned</Option>
        </Select>
      </Form>
    </>
  );
}

export default AddContact;
