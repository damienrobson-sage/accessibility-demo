import { BrowserRouter, Route, Routes } from "react-router-dom";
import AddContact from "../../../pages/contacts/AddContact";

import Dashboard from "../../../pages/dashboard/Dashboard";
import Contacts from "../../../pages/contacts/Contacts";
import ViewContact from "../../../pages/contacts/ViewContact";
import Settings from "../../../pages/settings/Settings";

function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/contacts/add" element={<AddContact />} />
        <Route path="/contacts/:id" element={<ViewContact />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Router;
