import Button from "carbon-react/lib/components/button/__next__";
import Form from "carbon-react/lib/components/form";
import { Select, Option } from "carbon-react/lib/components/select";
import Sidebar from "carbon-react/lib/components/sidebar";
import Textbox from "carbon-react/lib/components/textbox";
import { useState } from "react";

import { useContacts, type Contact } from "../../_data/contacts";
import Box from "carbon-react/lib/components/box";

function AddContactForm({ closeModal }: { closeModal: () => void }) {
  const { addContact } = useContacts();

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
    closeModal();
  };

  return (
    <Form
      leftSideButtons={
        <Button buttonType="secondary" onClick={() => closeModal()}>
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
  );
}

function AddContact() {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return (
    <>
      <Box display="flex" alignItems="center" gap={2}>
        <div>
          <div tabIndex={-1} onClick={() => openModal()}>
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

      {/* A11Y-FAIL (2.1.1 Keyboard): The sidebar is opened but cannot be closed via keyboard or other means */}
      <Sidebar
        aria-label="sidebar"
        open={isOpen}
        disableEscKey
        restoreFocusOnClose={false}
        enableBackgroundUI
        header="Add Contact"
      >
        <AddContactForm closeModal={closeModal} />
      </Sidebar>
    </>
  );
}

export default AddContact;
