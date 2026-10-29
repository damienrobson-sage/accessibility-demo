import Layout from "./components/layout/Layout";
import { ToastProvider } from "./context/ToastContext";

const App = () => {
  return (
    <ToastProvider>
      <Layout />
    </ToastProvider>
  );
};

export default App;
