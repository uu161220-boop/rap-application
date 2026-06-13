import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Dashboard from "./components/Dashboard";
import BudgetDetail from "./components/BudgetDetail";
import CustomerManager from "./components/CustomerManager";
import ProjectManager from "./components/ProjectManager";
import BudgetInputTable from "./components/BudgetInputTable";
import DataPage from "./components/DataPage";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./api"; // Memastikan interceptor aktif

const App = () => {
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    let savedUser = localStorage.getItem("user");
    if (!savedUser || savedUser === "undefined") {
      savedUser = sessionStorage.getItem("user");
    }
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Error parsing saved user:", e);
        localStorage.removeItem("user");
        sessionStorage.removeItem("user");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <div className="min-h-screen bg-adminlte-background text-slate-900">
        <Routes>
          <Route
            path="/login"
            element={
              !user ? <Login onLogin={setUser} /> : <Navigate to="/dashboard" />
            }
          />
          <Route
            path="/*"
            element={
              user ? (
                <div className="flex min-h-screen">
                  {isSidebarOpen && (
                    <div className="w-64 flex-shrink-0 transition-all duration-300">
                      <Sidebar user={user} onLogout={handleLogout} />
                    </div>
                  )}
                  <main className="flex-1 p-4 md:p-6 lg:p-8 transition-all duration-300">
                    <div className="mx-auto w-full max-w-screen-xl">
                      <div className="mb-4 flex items-center">
                        <button
                          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                          className="p-2 rounded-xl bg-white shadow-adminlte text-slate-600 hover:text-adminlte-primary hover:bg-slate-50 transition-all active:scale-95 focus:outline-none border border-slate-200"
                          title={
                            isSidebarOpen
                              ? "Sembunyikan Sidebar"
                              : "Tampilkan Sidebar"
                          }
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M4 6h16M4 12h16M4 18h16"
                            />
                          </svg>
                        </button>
                        {!isSidebarOpen && (
                          <span className="ml-4 font-bold text-slate-800 tracking-tight">
                            RAP Application
                          </span>
                        )}
                      </div>
                      <div className="rounded-3xl bg-adminlte-card p-4 shadow-adminlte">
                        <Routes>
                          <Route
                            path="/dashboard"
                            element={<Dashboard user={user} />}
                          />
                          <Route
                            path="/projects"
                            element={<ProjectManager user={user} />}
                          />
                          <Route
                            path="/customers"
                            element={<CustomerManager user={user} />}
                          />
                          <Route
                            path="/data"
                            element={<DataPage user={user} />}
                          />
                          <Route
                            path="/dashboard/:id"
                            element={<BudgetDetail user={user} />}
                          />
                          <Route
                            path="/"
                            element={<Navigate to="/dashboard" replace />}
                          />
                          <Route
                            path="*"
                            element={<Navigate to="/dashboard" replace />}
                          />
                          <Route
                            path="/budget-input/:projectId"
                            element={<BudgetInputTable user={user} />}
                          />
                        </Routes>
                      </div>
                    </div>
                  </main>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
};

export default App;
