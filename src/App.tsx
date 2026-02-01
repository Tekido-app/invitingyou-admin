import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import { AdminRoute } from "./components/auth/AdminRoute";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Templates } from "./pages/Templates";
import { TemplateCreator } from "./pages/TemplateCreator";
import { Categories } from "./pages/Categories";
import { Users } from "./pages/Users";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AdminAuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <AdminRoute>
                  <Dashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/templates"
              element={
                <AdminRoute>
                  <Templates />
                </AdminRoute>
              }
            />
            <Route
              path="/templates/create"
              element={
                <AdminRoute>
                  <TemplateCreator />
                </AdminRoute>
              }
            />
            <Route
              path="/templates/edit/:templateId"
              element={
                <AdminRoute>
                  <TemplateCreator />
                </AdminRoute>
              }
            />
            <Route
              path="/categories"
              element={
                <AdminRoute>
                  <Categories />
                </AdminRoute>
              }
            />
            <Route
              path="/users"
              element={
                <AdminRoute>
                  <Users />
                </AdminRoute>
              }
            />

            {/* Placeholder routes for future pages */}
            <Route
              path="/premium"
              element={
                <AdminRoute>
                  <div className="p-8">Premium page coming soon...</div>
                </AdminRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <AdminRoute>
                  <div className="p-8">Analytics page coming soon...</div>
                </AdminRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <AdminRoute>
                  <div className="p-8">Settings page coming soon...</div>
                </AdminRoute>
              }
            />

            {/* Redirects */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AdminAuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
