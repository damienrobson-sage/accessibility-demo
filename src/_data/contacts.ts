import { useEffect, useState } from "react";

export interface Contact {
  id?: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company: string;
  title: string;
  status: "Lead" | "Active" | "Churned" | "Prospect";
  createdAt: string;
}

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 1,
    firstName: "Alice",
    lastName: "Johnson",
    email: "alice.johnson@acme.com",
    phone: "+1-555-0101",
    company: "Acme Corp",
    title: "Product Manager",
    status: "Active",
    createdAt: "2025-01-15",
  },
  {
    id: 2,
    firstName: "Bob",
    lastName: "Smith",
    email: "bsmith@globex.org",
    phone: "+1-555-0102",
    company: "Globex Corporation",
    title: "CTO",
    status: "Prospect",
    createdAt: "2025-02-10",
  },
  {
    id: 3,
    firstName: "Charlie",
    lastName: "Brown",
    email: "charlie@starkind.io",
    phone: "+1-555-0103",
    company: "StarKind",
    title: "Software Engineer",
    status: "Lead",
    createdAt: "2025-03-01",
  },
  {
    id: 4,
    firstName: "Diana",
    lastName: "Prince",
    email: "d.prince@themyscira.tech",
    phone: "+1-555-0104",
    company: "Themyscira Tech",
    title: "Security Director",
    status: "Active",
    createdAt: "2024-11-20",
  },
  {
    id: 5,
    firstName: "Ethan",
    lastName: "Hunt",
    email: "ehunt@imf.gov",
    phone: "+1-555-0105",
    company: "IMF Logistics",
    title: "Operations Lead",
    status: "Churned",
    createdAt: "2024-08-14",
  },
  {
    id: 6,
    firstName: "Fiona",
    lastName: "Gallagher",
    email: "fiona@southside.net",
    phone: "+1-555-0106",
    company: "Southside LLC",
    title: "Account Executive",
    status: "Active",
    createdAt: "2025-01-22",
  },
  {
    id: 7,
    firstName: "George",
    lastName: "Costanza",
    email: "gcostanza@vandelay.com",
    phone: "+1-555-0107",
    company: "Vandelay Industries",
    title: "Importer/Exporter",
    status: "Prospect",
    createdAt: "2025-03-05",
  },
  {
    id: 8,
    firstName: "Hannah",
    lastName: "Abbott",
    email: "habbott@hufflepuff.edu",
    phone: "+1-555-0108",
    company: "Herbology Supplies",
    title: "Botanist",
    status: "Lead",
    createdAt: "2025-03-12",
  },
  {
    id: 9,
    firstName: "Ian",
    lastName: "Malcolm",
    email: "imalcolm@ingen.com",
    phone: "+1-555-0109",
    company: "InGen",
    title: "Risk Consultant",
    status: "Active",
    createdAt: "2024-10-05",
  },
  {
    id: 10,
    firstName: "Julia",
    lastName: "Child",
    email: "julia@bonappetit.com",
    phone: "+1-555-0110",
    company: "Culinary Arts Inc",
    title: "Head Chef",
    status: "Prospect",
    createdAt: "2025-02-18",
  },
  {
    id: 11,
    firstName: "Kevin",
    lastName: "McCallister",
    email: "kevin@wetbandits.com",
    phone: "+1-555-0111",
    company: "Home Defense Co",
    title: "Security Architect",
    status: "Lead",
    createdAt: "2025-03-20",
  },
  {
    id: 12,
    firstName: "Laura",
    lastName: "Croft",
    email: "laura@tombraider.net",
    phone: "+1-555-0112",
    company: "Relic Recovery Ltd",
    title: "Lead Explorer",
    status: "Active",
    createdAt: "2024-09-11",
  },
  {
    id: 13,
    firstName: "Michael",
    lastName: "Scott",
    email: "mscott@dundermifflin.com",
    phone: "+1-555-0113",
    company: "Dunder Mifflin",
    title: "Regional Manager",
    status: "Active",
    createdAt: "2024-05-30",
  },
  {
    id: 14,
    firstName: "Nina",
    lastName: "Zenik",
    email: "nina@ravka.gov",
    phone: "+1-555-0114",
    company: "Ravka Embassy",
    title: "Diplomatic Liaison",
    status: "Churned",
    createdAt: "2024-07-19",
  },
  {
    id: 15,
    firstName: "Oscar",
    lastName: "Martinez",
    email: "oscar@dundermifflin.com",
    phone: "+1-555-0115",
    company: "Dunder Mifflin",
    title: "Senior Accountant",
    status: "Active",
    createdAt: "2024-06-01",
  },
  {
    id: 16,
    firstName: "Peter",
    lastName: "Parker",
    email: "peter@dailybugle.com",
    phone: "+1-555-0116",
    company: "Daily Bugle",
    title: "Photographer",
    status: "Prospect",
    createdAt: "2025-02-28",
  },
  {
    id: 17,
    firstName: "Quinn",
    lastName: "Fabray",
    email: "quinn@mckinely.edu",
    phone: "+1-555-0117",
    company: "Glee Club Global",
    title: "Communications Director",
    status: "Lead",
    createdAt: "2025-03-15",
  },
  {
    id: 18,
    firstName: "Rachel",
    lastName: "Green",
    email: "rachel@ralphlauren.com",
    phone: "+1-555-0118",
    company: "Ralph Lauren",
    title: "Fashion Executive",
    status: "Active",
    createdAt: "2025-01-05",
  },
  {
    id: 19,
    firstName: "Steve",
    lastName: "Rogers",
    email: "steve@avengers.org",
    phone: "+1-555-0119",
    company: "Stark Industries",
    title: "Brand Ambassador",
    status: "Active",
    createdAt: "2024-04-12",
  },
  {
    id: 20,
    firstName: "Taylor",
    lastName: "Swift",
    email: "taylor@tasmanagement.com",
    phone: "+1-555-0120",
    company: "TAS Management",
    title: "Chief Executive Officer",
    status: "Prospect",
    createdAt: "2025-03-22",
  },
];

export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem("contacts");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse contacts from localStorage", e);
      }
    }
    return INITIAL_CONTACTS;
  });

  useEffect(() => {
    localStorage.setItem("contacts", JSON.stringify(contacts));
  }, [contacts]);

  const validateContact = (contact: Partial<Contact>) => {
    const errors: { [K in keyof Contact]?: string } = {};
    if (!contact.firstName) errors.firstName = "First name is required";
    if (!contact.lastName) errors.lastName = "Last name is required";
    if (!contact.company) errors.company = "Company is required";
    if (!contact.title) errors.title = "Title is required";
    if (!contact.status) errors.status = "Status is required";
    return Object.keys(errors).length ? errors : null;
  };

  const addContact = (contact: Partial<Contact>) => {
    const errors = validateContact(contact);
    if (errors) return errors;

    setContacts((prevContacts) => {
      const newId = prevContacts.length
        ? Math.max(...prevContacts.map((c) => c.id || 0)) + 1
        : 1;
      const newContact: Contact = {
        ...(contact as Contact),
        id: newId,
        createdAt: contact.createdAt || new Date().toISOString().split("T")[0],
      };

      return [...prevContacts, newContact];
    });

    return null;
  };

  return { contacts, addContact };
}
