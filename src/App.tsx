import { useAuthStore } from './store/useAuthStore';
import { ProductsPage } from './pages/ProductsPage';
import { AuthPage } from './pages/AuthPage';
import { LoadingSpinner } from './components/LoadingSpinner';

export function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // Espera a que Zustand termine de recuperar la sesión.
  if (!hasHydrated) {
    return <LoadingSpinner />;
  }

  // Muestra la página correspondiente al estado de autenticación.
  return isAuthenticated ? <ProductsPage /> : <AuthPage />;
}

export default App;
