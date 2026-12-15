import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppDispatch } from './store/hooks';
import { setAuthUser } from './store/authSlice';
import { apiGetMe } from './api/authApi';

import { PublicLayout } from './components/public/PublicLayout';
import { ClientProfile } from './components/client/pages/ClientProfile';
import { LoginForm } from './components/public/auth/LoginForm';
import { RegisterForm } from './components/public/auth/RegisterForm';
import { ClientGarageScreen } from './components/client/pages/ClientOB';
import { ClientMain } from './components/client/components/ClientMain';
import { ClientProfilePage } from './components/client/pages/ClientProfilePage';
import { ClientCatalogPage } from './components/client/pages/ClientCatalogPage';
import { ClientBookingPage } from './components/client/pages/ClientBookingPage';
import { ClientHistoryPage } from './components/client/pages/ClientHistoryPage';
import { WorkerLayout } from './components/worker/pages/WorkerLayout';
import { WorkerCalendarPage } from './components/worker/pages/WorkerCalendarPage';
import { WorkerWarehousePage } from './components/worker/pages/WorkerWarehousePage';
import { WorkerRestockPage } from './components/worker/pages/WorkerRestockPage';

export default function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    apiGetMe()
      .then((res) => {
        dispatch(setAuthUser(res.user));
      })
      .catch(() => {
        // Не авторизован на сервере — оставляем текущее состояние без ошибки
      });
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicLayout />} />
        <Route path="/client" element={<ClientProfile />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />

        <Route path="/client-ob" element={<ClientGarageScreen />}>
          <Route index element={<ClientMain />} />
          <Route path="catalog" element={<ClientCatalogPage />} />
          <Route path="history" element={<ClientHistoryPage />} />
          <Route path="booking" element={<ClientBookingPage />} />
          <Route path="profile" element={<ClientProfilePage />} />
        </Route>

        <Route path="/worker-ob" element={<WorkerLayout />}>
          <Route index element={<WorkerCalendarPage />} />
          <Route path="warehouse" element={<WorkerWarehousePage />} />
          <Route path="restock" element={<WorkerRestockPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
