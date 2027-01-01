import "./App.css";
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./Landing/Home";
import Signup from "./Guards/Signup";
import Login from "./Guards/Login";
import Squad from "./Landing/Squad";
import Dashboard from "./Components/Dashboard";
import Gallery from "./Landing/Gallery";
import Event from "./Landing/Event";
import AdminDashboard from "./Admin/AdminDashboard";
import { PlayerProvider } from "./context/PlayerContext";
import ForgotPassword from "./Guards/ForgotPassword";
import Rules from "./Landing/Rules";
import LiveTeamBoard from "./Landing/LiveTeamBoard";
import API_URL from "./config";

// Protect the admin dashboard
function AdminRoute({ children }) {
  const [status, setStatus] = useState("checking");

  const token = localStorage.getItem("token");

  useEffect(() => {
    let cancelled = false;

    const verifyAdmin = async () => {
      if (!token) {
        setStatus("unauthenticated");
        return;
      }

      setStatus("checking");

      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("token");

          if (!cancelled) {
            setStatus("unauthenticated");
          }

          return;
        }

        if (!res.ok) {
          throw new Error("Unable to verify account");
        }

        const user = await res.json();

        if (!cancelled) {
          if (user.role === "admin") {
            setStatus("authorized");
          } else {
            setStatus("player");
          }
        }
      } catch (error) {
        console.error("Admin verification failed:", error);

        if (!cancelled) {
          setStatus("error");
        }
      }
    };

    verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Never render the admin dashboard before verification
  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "player") {
    return <Navigate to="/dashboard" replace />;
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-600 font-semibold">
          Unable to verify administrator access.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/squad" element={<Squad />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/today-teams" element={<LiveTeamBoard />} />

        <Route
          path="/dashboard"
          element={
            <PlayerProvider>
              <Dashboard />
            </PlayerProvider>
          }
        />

        <Route path="/Event" element={<Event />} />

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <PlayerProvider>
                <AdminDashboard />
              </PlayerProvider>
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
