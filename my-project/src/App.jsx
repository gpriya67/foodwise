import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import BookMeal from "./pages/BookMeals";
import Home from "./pages/Home";
import TodaysMeals from "./pages/TodaysMeals";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import MyBookings from "./pages/MyBookings";
import Complaints from "./components/Complaints";
import AdminComplaints from "./pages/AdminComplaints";
import ProtectedRoute from "./components/ProtectedRoute";
import AiAssistant from "./components/AiAssistant";
import { Toaster } from "react-hot-toast";

import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

const HIDE_NAVBAR_ON = ["/admin-dashboard"];

function AppContent() {
  const { pathname } = useLocation();
  const hideNavbar = HIDE_NAVBAR_ON.includes(pathname);

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />
        <Route path="/meals" element={<TodaysMeals />} />
        <Route path="/book" element={<BookMeal />} />

        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/complaints"
          element={
            <ProtectedRoute>
              <Complaints />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-complaints"
          element={
            <ProtectedRoute adminOnly>
              <AdminComplaints />
            </ProtectedRoute>
          }
        />
      </Routes>

      {!hideNavbar && (
        <>
          <Footer />
          <AiAssistant />
        </>
      )}

      <Toaster position="top-right" />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
