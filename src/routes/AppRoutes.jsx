import { Routes, Route } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import Home from "../pages/Home";
import Watch from "../pages/Watch";
import Login from "../pages/Login";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Login page - No header/footer */}
      <Route path="/login" element={<Login />} />

      {/* Watch page - Full screen without header/footer */}
      <Route path="/watch/:id" element={<Watch />} />

      {/* Main app with layout */}
      <Route
        path="/*"
        element={
          <AppLayout fullWidth>
            <Routes>
              <Route path="/" element={<Home />} />
            </Routes>
          </AppLayout>
        }
      />
    </Routes>
  );
}
