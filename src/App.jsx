import Profile from "./pages/Profile";
import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Guide from "./pages/Guide";

// Keep student navigation available even if a deployment replaces the
// previous build's chunks while a lesson is open.
import GetStarted from "./pages/GetStarted";
import Potential from "./pages/Potential";
import PracticalPhases from "./pages/PracticalPhases";
import Training from "./pages/Training";
import Documents from "./pages/Documents";
import Conclusion from "./pages/Conclusion";
import AnswerSummary from "./pages/AnswerSummary";
import Worksheet from "./pages/Worksheet";
import PrivacyPolicy from "./pages/PrivacyPolicy";

const Admin = lazy(() => import("./pages/Admin"));
const AdminProgress = lazy(() => import("./pages/AdminProgress"));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/get-started" element={<GetStarted />} />
        <Route path="/potential" element={<Potential />} />
        <Route path="/practical-phases" element={<PracticalPhases />} />
        <Route path="/training" element={<Training />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/summary" element={<AnswerSummary />} />
        <Route path="/conclusion" element={<Conclusion />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/progress" element={<AdminProgress />} />
        <Route path="/worksheets/:docId" element={<Worksheet />} />
      </Route>
    </Routes>
  );
}
