import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './components/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Categories from './pages/admin/Categories';
import MenuItems from './pages/admin/MenuItems';
import Orders from './pages/admin/Orders';
import Analytics from './pages/admin/Analytics';
import QRCodePage from './pages/admin/QRCode';
import Settings from './pages/admin/Settings';
import Kitchen from './pages/admin/Kitchen';
import MenuPage from './pages/customer/MenuPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer */}
        <Route path="/" element={<MenuPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/menu/:restaurantId" element={<MenuPage />} />

        {/* Kitchen — poori screen, sidebar ke bagair */}
        <Route path="/kitchen" element={<Kitchen />} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="menu" element={<MenuItems />} />
          <Route path="categories" element={<Categories />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="qr" element={<QRCodePage />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Koi galat URL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;