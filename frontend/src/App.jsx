
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

import Login from "./pages/Login";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Materials from "./pages/Materials";
import StockManagement from "./pages/StockManagement";
import StockHistory from "./pages/StockHistory";
import UserManagement from "./pages/UserManagement";
import Products from "./pages/Products";
import BOMs from "./pages/BOMs";
import ProductionOrders from "./pages/ProductionOrders";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/materials" element={<Materials />} />
            <Route path="/stock" element={<StockManagement />} />
            <Route path="/stock-history" element={<StockHistory />} />

            <Route element={<AdminRoute />}>
              <Route
                path="/users"
                element={<UserManagement />}
              />

              <Route
                path="/products"
                element={<Products />}
              />

              <Route
                path="/boms"
                element={<BOMs />}
              />

              <Route
                path="/production-orders"
                element={<ProductionOrders />}
              />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
