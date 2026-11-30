import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './hooks/useAuth';
import Alunos from './pages/Alunos';
import Cadastro from './pages/Cadastro';
import Home from './pages/Home';
import Instrutores from './pages/Instrutores';
import Login from './pages/Login';
import Matriculas from './pages/Matriculas';
import Modalidades from './pages/Modalidades';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
        <Route path="instrutores" element={<Instrutores />} />
        <Route path="modalidades" element={<Modalidades />} />
        <Route path="alunos" element={<Alunos />} />
        <Route path="matriculas" element={<Matriculas />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
