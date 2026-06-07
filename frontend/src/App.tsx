import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from './hooks/useStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MemoryList from './pages/MemoryList';
import MemoryEditor from './pages/MemoryEditor';
import MemoryDetail from './pages/MemoryDetail';
import Search from './pages/Search';
import Categories from './pages/Categories';
import Settings from './pages/Settings';
import Layout from './components/layout/Layout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAppSelector(state => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAppSelector(state => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="memories" element={<MemoryList />} />
        <Route path="memories/new" element={<MemoryEditor />} />
        <Route path="memories/:id" element={<MemoryDetail />} />
        <Route path="memories/:id/edit" element={<MemoryEditor />} />
        <Route path="search" element={<Search />} />
        <Route path="categories" element={<Categories />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
