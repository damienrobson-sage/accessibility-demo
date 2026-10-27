import { BrowserRouter, Route, Routes } from "react-router-dom";
import AddContact from "../../../pages/contacts/AddContact";

import Dashboard from "../../../pages/dashboard/Dashboard";
import Contacts from "../../../pages/contacts/Contacts";
import ViewContact from "../../../pages/contacts/ViewContact";
import Companies from "../../../pages/companies/Companies";
import ViewCompany from "../../../pages/companies/ViewCompany";
import Pipeline from "../../../pages/pipeline/Pipeline";
import Projects from "../../../pages/projects/Projects";
import ViewProject from "../../../pages/projects/ViewProject";
import Settings from "../../../pages/settings/Settings";

function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/contacts/add" element={<AddContact />} />
        <Route path="/contacts/:id" element={<ViewContact />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/companies/:id" element={<ViewCompany />} />
        <Route path="/pipeline" element={<Pipeline />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ViewProject />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Router;
