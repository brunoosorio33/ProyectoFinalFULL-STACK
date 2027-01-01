import { useMemo, useState } from 'react';

import { ProductForm } from '../components/ProductForm';
import { ProductList } from '../components/ProductList';
import { StatusAlert } from '../components/StatusAlert';

import { useProductsManager } from '../hooks/useProductsManager';
import { useAuthStore } from '../store/useAuthStore';

export const ProductsPage = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const canManage = user?.role === 'admin';

  const [searchTerm, setSearchTerm] = useState('');

  const {
    products,
    selectedProduct,
    isLoading,
    isMutating,
    error,
    feedback,
    handleSaveProduct,
    handleEditProduct,
    handleRetry,
    handleCancelEdit,
    handleDeleteProduct,
    clearError,
    dismissFeedback,
  } = useProductsManager();

  // Calcula las estadísticas del inventario.
  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0,
  );

  const availableProducts = products.filter(
    (product) => product.disponible,
  ).length;

  // Filtra el catálogo según el término de búsqueda.
  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return products;

    return products.filter((product) =>
      [
        product.nombre,
        product.descripcion,
        product.origen,
        product.tipo_tueste,
      ].some((value) => value?.toLowerCase().includes(search)),
    );
  }, [products, searchTerm]);

  return (
    <div className="min-h-screen bg-[#FDF8F6] text-[#3E2723]">
      {/* Cabecera principal */}
      <header className="bg-[#3E2723] text-white">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-5 py-5 sm:py-6">
            {/* Logo y nombre de marca */}
            <div className="flex items-center gap-3 sm:gap-4">
              <svg
                viewBox="0 0 64 64"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                role="img"
                aria-label="Logo Archive Coffee"
                className="h-11 w-11 shrink-0 text-[#D7CBC7] sm:h-14 sm:w-14"
              >
                <path
                  d="M32 54V24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                <path
                  d="M32 36C20 36 13 29 13 19C24 19 32 25 32 36Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                <path
                  d="M32 29C32 18 39 11 50 11C50 22 43 29 32 29Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                <path
                  d="M32 48C42 48 49 42 49 33C39 33 32 39 32 48Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                <path
                  d="M13 19L27 33M50 11L35 28M49 33L32 48"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                />

                <path
                  d="M24 55H40"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>

              <div>
                <h1 className="text-2xl font-semibold tracking-[0.12em] sm:text-3xl">
                  ARCHIVE COFFEE
                </h1>

                <p className="mt-1 text-[9px] tracking-[0.28em] text-[#D7CBC7]">
                  SPECIALTY COFFEE · COLLECTION
                </p>
              </div>
            </div>

            {/* Información del usuario */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="min-w-0 text-right">
                <p className="break-all text-xs text-white">{user?.email}</p>

                <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-[#D7CBC7]">
                  {canManage ? 'Administrador' : 'Cliente'}
                </p>
              </div>

              <button
                type="button"
                onClick={logout}
                className="border border-[#D7CBC7] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 hover:bg-[#5D4037] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDF8F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3E2723] sm:px-4"
              >
                Cerrar sesión
              </button>
            </div>
          </div>

          {/* Navegación */}
          <nav
            aria-label="Navegación principal"
            className="flex gap-8 overflow-x-auto border-t border-[#5D4037] pt-4 text-[10px] font-medium tracking-[0.18em]"
          >
            <span
              aria-current="page"
              className="shrink-0 border-b-2 border-white pb-4 text-white"
            >
              CATÁLOGO DE CAFÉS
            </span>

            <span className="shrink-0 pb-4 text-[#D7CBC7]">ORÍGENES</span>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-8 sm:py-8 lg:py-10">
        {/* Presentación del catálogo */}
        <section className="mb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B7C75]">
            {canManage ? 'Panel de administración' : 'Nuestra colección'}
          </p>

          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-[#3E2723] sm:text-4xl">
                {canManage ? 'Inventario' : 'Nuestros cafés'}
              </h2>

              <p className="mt-2 text-sm text-[#8B7C75]">
                Descubre y consulta nuestra colección de cafés especiales.
              </p>
            </div>

            <span className="border border-[#D7CBC7] bg-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5D4037]">
              {products.length} productos
            </span>
          </div>
        </section>

        {/* Mensajes de estado */}
        <div className="mb-6 space-y-3">
          {error && (
            <StatusAlert
              type="error"
              message={error}
              onRetry={handleRetry}
              onClose={clearError}
            />
          )}

          {feedback && (
            <StatusAlert
              type={feedback.type}
              message={feedback.text}
              onClose={dismissFeedback}
            />
          )}
        </div>

        {/* Estadísticas del inventario */}
        {canManage && (
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <article className="border border-[#D7CBC7] bg-white p-5 transition hover:shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B7C75]">
                Cafés registrados
              </p>

              <p className="mt-3 text-3xl font-semibold text-[#3E2723]">
                {products.length.toString().padStart(2, '0')}
              </p>

              <p className="mt-1 text-xs text-[#8B7C75]">
                Productos en la colección
              </p>
            </article>

            <article className="border border-[#D7CBC7] bg-white p-5 transition hover:shadow-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B7C75]">
                Unidades en stock
              </p>

              <p className="mt-3 text-3xl font-semibold text-[#3E2723]">
                {totalStock}
              </p>

              <p className="mt-1 text-xs text-[#8B7C75]">
                Unidades registradas
              </p>
            </article>

            <article className="border border-[#D7CBC7] bg-white p-5 transition hover:shadow-sm sm:col-span-2 xl:col-span-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B7C75]">
                Cafés disponibles
              </p>

              <p className="mt-3 text-3xl font-semibold text-[#3E2723]">
                {availableProducts.toString().padStart(2, '0')}
              </p>

              <p className="mt-1 text-xs text-[#8B7C75]">
                Productos disponibles para la venta
              </p>
            </article>
          </section>
        )}

        {/* Distribución principal */}
        <div
          className={`grid min-w-0 grid-cols-1 items-start gap-8 ${
            canManage ? 'xl:grid-cols-12' : 'xl:grid-cols-1'
          }`}
        >
          {/* Formulario de administración */}
          {canManage && (
            <section className="min-w-0 xl:col-span-4 xl:pr-2">
              <div className="mb-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B7C75]">
                  {selectedProduct ? 'Modificar producto' : 'Nuevo producto'}
                </p>

                <h3 className="mt-2 text-xl font-semibold text-[#3E2723]">
                  {selectedProduct ? 'Editar café' : 'Añadir un café'}
                </h3>

                <p className="mt-1 text-xs leading-5 text-[#8B7C75]">
                  {selectedProduct
                    ? 'Actualiza los datos del café seleccionado.'
                    : 'Completa la información para incorporar un café a la colección.'}
                </p>
              </div>

              <ProductForm
                selectedProduct={selectedProduct}
                isMutating={isMutating}
                onSubmitProduct={handleSaveProduct}
                onCancelEdit={handleCancelEdit}
              />
            </section>
          )}

          {/* Catálogo de productos */}
          <section
            className={`min-w-0 ${
              canManage ? 'xl:col-span-8 xl:pr-3' : 'xl:col-span-1'
            }`}
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-[#D7CBC7] pb-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B7C75]">
                  Archive Collection
                </p>

                <h3 className="mt-2 text-2xl font-semibold text-[#3E2723]">
                  Tu colección
                </h3>

                <p className="mt-1 text-sm text-[#8B7C75]">
                  Descubre nuestros cafés especiales.
                </p>
              </div>

              <span className="bg-[#3E2723] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                {filteredProducts.length} cafés
              </span>
            </div>

            {/* Buscador de productos */}
            <div className="mb-6">
              <label
                htmlFor="product-search"
                className="mb-2 block text-xs font-semibold text-[#594333]"
              >
                Buscar en la colección
              </label>

              <div className="flex flex-wrap gap-2">
                <div className="relative min-w-0 flex-1">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#98765d]">
                    ⌕
                  </span>

                  <input
                    id="product-search"
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Buscar por nombre, origen o tueste..."
                    className="w-full border border-[#D7CBC7] bg-white py-3 pl-10 pr-4 text-sm text-[#3E2723] outline-none transition placeholder:text-[#AA9A91] focus:border-[#76513b] focus:ring-2 focus:ring-[#eadfd3]"
                  />
                </div>

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="border border-[#D7CBC7] bg-white px-4 py-3 text-xs font-semibold text-[#5D4037] transition hover:bg-[#F3EDE6]"
                  >
                    Limpiar
                  </button>
                )}
              </div>

              {searchTerm.trim() && (
                <p className="mt-2 text-xs text-[#8B7C75]">
                  {filteredProducts.length === 0
                    ? 'No se encontraron cafés con esa búsqueda.'
                    : `${filteredProducts.length} resultado(s) encontrado(s).`}
                </p>
              )}
            </div>

            {/* Listado de productos */}
            <ProductList
              products={filteredProducts}
              selectedProductId={selectedProduct?._id ?? null}
              isLoading={isLoading}
              isMutating={isMutating}
              canManage={canManage}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
            />
          </section>
        </div>
      </main>

      {/* Pie de página */}
      <footer className="mt-12 border-t border-[#D7CBC7] bg-[#FDF8F6] px-5 py-6">
        <p className="text-center text-[9px] font-semibold tracking-[0.25em] text-[#5D4037]">
          ARCHIVE COFFEE
        </p>

        <p className="mt-2 text-center text-[9px] tracking-wider text-[#8B7C75]">
          SPECIALTY COFFEE
        </p>
      </footer>
    </div>
  );
};
