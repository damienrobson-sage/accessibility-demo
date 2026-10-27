import { usePersistentState } from "./storage";

export interface Company {
  id: number;
  name: string;
  industry: string;
  website?: string;
  phone?: string;
  city?: string;
  employees?: number;
}

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 1,
    name: "Acme Corp",
    industry: "Manufacturing",
    website: "https://acme.com",
    phone: "+1-555-1001",
    city: "Phoenix",
    employees: 1200,
  },
  {
    id: 2,
    name: "Globex Corporation",
    industry: "Technology",
    website: "https://globex.org",
    phone: "+1-555-1002",
    city: "Springfield",
    employees: 5400,
  },
  {
    id: 3,
    name: "StarKind",
    industry: "Software",
    website: "https://starkind.io",
    city: "Austin",
    employees: 85,
  },
  {
    id: 4,
    name: "Themyscira Tech",
    industry: "Cyber security",
    website: "https://themyscira.tech",
    city: "Seattle",
    employees: 230,
  },
  {
    id: 5,
    name: "IMF Logistics",
    industry: "Logistics",
    city: "Washington",
    employees: 640,
  },
  {
    id: 6,
    name: "Southside LLC",
    industry: "Professional services",
    city: "Chicago",
    employees: 40,
  },
  {
    id: 7,
    name: "Vandelay Industries",
    industry: "Import / export",
    city: "New York",
    employees: 12,
  },
  {
    id: 8,
    name: "Herbology Supplies",
    industry: "Agriculture",
    city: "Edinburgh",
    employees: 25,
  },
  {
    id: 9,
    name: "InGen",
    industry: "Biotech",
    website: "https://ingen.com",
    city: "Palo Alto",
    employees: 900,
  },
  {
    id: 10,
    name: "Culinary Arts Inc",
    industry: "Hospitality",
    city: "Boston",
    employees: 150,
  },
  {
    id: 11,
    name: "Home Defense Co",
    industry: "Security",
    city: "Chicago",
    employees: 30,
  },
  {
    id: 12,
    name: "Relic Recovery Ltd",
    industry: "Heritage",
    city: "London",
    employees: 60,
  },
  {
    id: 13,
    name: "Dunder Mifflin",
    industry: "Paper",
    website: "https://dundermifflin.com",
    phone: "+1-555-1013",
    city: "Scranton",
    employees: 300,
  },
  {
    id: 14,
    name: "Ravka Embassy",
    industry: "Government",
    city: "Os Alta",
    employees: 75,
  },
  {
    id: 15,
    name: "Daily Bugle",
    industry: "Media",
    city: "New York",
    employees: 210,
  },
  {
    id: 16,
    name: "Glee Club Global",
    industry: "Entertainment",
    city: "Lima",
    employees: 18,
  },
  {
    id: 17,
    name: "Ralph Lauren",
    industry: "Retail",
    city: "New York",
    employees: 13000,
  },
  {
    id: 18,
    name: "Stark Industries",
    industry: "Technology",
    website: "https://starkindustries.com",
    city: "Los Angeles",
    employees: 25000,
  },
  {
    id: 19,
    name: "TAS Management",
    industry: "Entertainment",
    city: "Nashville",
    employees: 45,
  },
];

export function useCompanies() {
  const [companies] = usePersistentState("companies", INITIAL_COMPANIES);

  const getCompany = (id: number) => companies.find((c) => c.id === id);
  const getCompanyByName = (name: string) =>
    companies.find((c) => c.name === name);

  return { companies, getCompany, getCompanyByName };
}
