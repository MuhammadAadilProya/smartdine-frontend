import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import API from '../../api/axios';

export default function AdminLayout() {
  const [pendingCount, setPendingCount] = useState(0);
  const [restaurantName, setRestaurantName] = useState('SmartDine');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const fetchName = async () => {
      try {
        const { data } = await API.get('/restaurant');
        if (!cancelled && data.name) setRestaurantName(data.name);
      } catch {
        /* naam na mile to default chalta rahega */
      }
    };

    const fetchPending = async () => {
      try {
        const { data } = await API.get('/orders');
        if (!cancelled) {
          setPendingCount(data.filter((o) => o.status !== 'completed').length);
        }
      } catch {
        /* badge optional hai */
      }
    };

    fetchName();
    fetchPending();
    const interval = setInterval(fetchPending, 20000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token]);

  if (!token) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-ground md:flex">
      <Sidebar pendingCount={pendingCount} restaurantName={restaurantName} />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}
