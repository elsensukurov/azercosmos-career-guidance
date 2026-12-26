import Profile from "./pages/Profile";
import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";

const GetStarted = lazy(() => import("./pages/GetStarted"));
const Potential = lazy(() => import("./pages/Potential"));
const PracticalPhases = lazy(() => import("./pages/PracticalPhases"));
const Training = lazy(() => import("./pages/Training"));
const Documents = lazy(() => import("./pages/Documents"));
const AnswerSummary = lazy(() => import("./pages/AnswerSummary"));
const Conclusion = lazy(() => import("./pages/Conclusion"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminProgress = lazy(() => import("./pages/AdminProgress"));
const Worksheet = lazy(() => import("./pages/Worksheet"));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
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
