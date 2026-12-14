import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider } from "./hooks/useAuth";
import { Layout } from "./components/Layout";

// Import all pages
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { Dashboard } from "./pages/Dashboard";
import { NotesUpload } from "./pages/NotesUpload";
import { PdfChat } from "./pages/PdfChat";
import { PracticalGenerator } from "./pages/PracticalGenerator";
import { VivaGenerator } from "./pages/VivaGenerator";
import { McqGenerator } from "./pages/McqGenerator";
import { AssignmentGenerator } from "./pages/AssignmentGenerator";
import { CodeExplainer } from "./pages/CodeExplainer";
import { StudyPlanner } from "./pages/StudyPlanner";
import { FlashcardsPage } from "./pages/FlashcardsPage";
import { RevisionNotes } from "./pages/RevisionNotes";
import { ImageAI } from "./pages/ImageAI";
import { VoiceAI } from "./pages/VoiceAI";
import { QuestionPaper } from "./pages/QuestionPaper";
import { AttendanceCalculator } from "./pages/AttendanceCalculator";
import { CgpaCalculator } from "./pages/CgpaCalculator";
import { HistoryPage } from "./pages/HistoryPage";
import { AdminPanel } from "./pages/AdminPanel";
import { DatasetCenter } from "./pages/DatasetCenter";
import { Presentation } from "./pages/Presentation";

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/presentation" element={<Presentation />} />

            {/* Private Workspace Layout */}
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/uploads" element={<NotesUpload />} />
              <Route path="/chat" element={<PdfChat />} />
              <Route path="/practical" element={<PracticalGenerator />} />
              <Route path="/viva" element={<VivaGenerator />} />
              <Route path="/mcq" element={<McqGenerator />} />
              <Route path="/assignments" element={<AssignmentGenerator />} />
              <Route path="/code-explainer" element={<CodeExplainer />} />
              <Route path="/planner" element={<StudyPlanner />} />
              <Route path="/flashcards" element={<FlashcardsPage />} />
              <Route path="/revision" element={<RevisionNotes />} />
              <Route path="/image-ai" element={<ImageAI />} />
              <Route path="/voice-ai" element={<VoiceAI />} />
              <Route path="/question-paper" element={<QuestionPaper />} />
              <Route path="/attendance" element={<AttendanceCalculator />} />
              <Route path="/cgpa" element={<CgpaCalculator />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/datasets" element={<DatasetCenter />} />
            </Route>

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
