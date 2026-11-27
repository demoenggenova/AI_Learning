import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './hooks/useToast';
import { LoginPage } from './pages/login/LoginPage';
import { AdminPortal } from './pages/admin/AdminPortal';
import { ProfessorPortal } from './pages/professor/ProfessorPortal';
import { StudentPortal } from './pages/student/StudentPortal';

const RoleRouter: React.FC = () => {
  const { state } = useApp();
  const user = state.currentUser;

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (user.role === 'admin') {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminPortal />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  if (user.role === 'professor') {
    return (
      <Routes>
        <Route path="/professor/*" element={<ProfessorPortal />} />
        <Route path="*" element={<Navigate to="/professor" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/student/*" element={<StudentPortal />} />
      <Route path="*" element={<Navigate to="/student" replace />} />
    </Routes>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppProvider>
          <RoleRouter />
        </AppProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
