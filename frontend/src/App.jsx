import { useContext } from "react";
import { AnimatePresence } from "framer-motion";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthContext } from "./context/AuthContext";
import PageTransition from "./components/ui/PageTransition";
import AppLayout from "./components/layout/AppLayout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import UploadMaterial from "./pages/UploadMaterial";
import NotesPage from "./pages/NotesPage";
import FlashcardsPage from "./pages/FlashcardsPage";
import QuizMode from "./pages/QuizMode";
import AnalyticsPage from "./pages/AnalyticsPage";
import AtsResumePage from "./pages/AtsResumePage";

function Protected({ children }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  return user ? children : <Navigate replace to="/login" />;
}

export default function App() {
  const { user, logout } = useContext(AuthContext);

  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/register" element={<PageTransition><Register /></PageTransition>} />

        <Route
          path="/app"
          element={
            <Protected>
              <AppLayout user={user} onLogout={logout} />
            </Protected>
          }
        >
          <Route path="dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
          <Route path="upload" element={<PageTransition><UploadMaterial /></PageTransition>} />
          <Route path="notes" element={<PageTransition><NotesPage /></PageTransition>} />
          <Route path="flashcards" element={<PageTransition><FlashcardsPage /></PageTransition>} />
          <Route path="quiz" element={<PageTransition><QuizMode /></PageTransition>} />
          <Route path="ats" element={<PageTransition><AtsResumePage /></PageTransition>} />
          <Route path="analytics" element={<PageTransition><AnalyticsPage /></PageTransition>} />
          <Route index element={<Navigate replace to="/app/dashboard" />} />
        </Route>

        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </AnimatePresence>
  );
}
