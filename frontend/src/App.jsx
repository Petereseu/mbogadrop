import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import MbogaNavbar from "./components/MbogaNavbar";
import ProtectedRoute from "./components/ProtectedRoute";
import MbogaHome from "./pages/MbogaHome";
import MbogaLogin from "./pages/MbogaLogin";
import MbogaRegister from "./pages/MbogaRegister";
import MamaMbogas from "./pages/MamaMbogas";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import VendorDashboard from "./pages/VendorDashboard";
import IncomingOrders from "./pages/IncomingOrders";
import ProduceDashboard from "./pages/ProduceDashboard";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  return (
    <>
      <MbogaNavbar />
      <Routes>
        <Route path="/" element={<MbogaHome />} />
        <Route path="/login" element={<MbogaLogin />} />
        <Route path="/register" element={<MbogaRegister />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<ProtectedRoute allowedRoles={["customer"]}><Checkout /></ProtectedRoute>} />
        <Route path="/my-orders" element={<ProtectedRoute allowedRoles={["customer"]}><MyOrders /></ProtectedRoute>} />
        <Route path="/mama-mbogas" element={<ProtectedRoute allowedRoles={["customer"]}><MamaMbogas /></ProtectedRoute>} />
        <Route path="/shop/:id" element={<ProtectedRoute allowedRoles={["customer"]}><Shop /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["mama_mboga"]}><VendorDashboard /></ProtectedRoute>} />
        <Route path="/incoming-orders" element={<ProtectedRoute allowedRoles={["mama_mboga"]}><IncomingOrders /></ProtectedRoute>} />
        <Route path="/produce-dashboard" element={<ProtectedRoute allowedRoles={["produce_vendor"]}><ProduceDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3500} theme="colored" />
    </>
  );
}
