import { useState } from "react";
import type { ReactNode } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Shop from "./components/shop.tsx";
import Admin from "./components/admin.tsx";
import Navbar from "./components/navbar/index.tsx";
import ProductDetail from "./components/ProductDetail.tsx";
import LoginPage from "./components/auth/loginPage.tsx";
import RegisterPage from "./components/auth/registerPage.tsx";
import { getUser, logout } from "../lib/api.ts";
import type { User } from "../lib/api.ts";
import "./App.css";
import AboutUs from "./components/aboutUs/index.tsx";
import CartPage from "./components/cartPage.tsx";
import FavouritesPage from "./components/favouritePage.tsx";
import HomePage from "./components/homePage.tsx";

// Թույլ է տալիս մտնել միայն ադմինին (սա միայն UI-ի պաշտպանություն է,
// իրական պաշտպանությունը սերվերի requireAdmin-ն է)
function RequireAdmin({ user, children }: { user: User | null; children: ReactNode }) {
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "ADMIN") return <Navigate to="/" replace />;
  return <>{children}</>;
}

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(getUser());

  function handleAuthSuccess() {
    setUser(getUser());
    navigate("/");
  }

  function handleLogout() {
    logout();
    setUser(null);
    navigate("/");
  }

  return (
    <div>
      <header>
        <Navbar user={user} onLogout={handleLogout} />
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<Shop />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin user={user}>
              <Admin />
            </RequireAdmin>
          }
        />
        <Route path="/aboutUs" element={<AboutUs />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/login" element={<LoginPage onSuccess={handleAuthSuccess} />} />
        <Route path="/register" element={<RegisterPage onSuccess={handleAuthSuccess} />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/favourites" element={<FavouritesPage />} />
      </Routes>
    </div>
  );
}

export default App;
