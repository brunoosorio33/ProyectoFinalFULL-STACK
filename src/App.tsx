import { ProductsPage } from "./pages/ProductsPage";
import { AuthPage } from "./pages/AuthPage";
import { useAuthStore } from "./store/useAuthStore";

export function App() {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated,
  );

  return isAuthenticated ? <ProductsPage /> : <AuthPage />;
}

export default App;