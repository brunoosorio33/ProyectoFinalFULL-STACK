import { ProductCard } from './ProductCard';
import { LoadingSpinner } from './LoadingSpinner';

import type { Product } from '../types/product.types';

interface ProductListProps {
  products: Product[];
  selectedProductId: string | null;
  isLoading: boolean;
  isMutating: boolean;
  canManage: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export const ProductList = ({
  products,
  selectedProductId,
  isLoading,
  isMutating,
  canManage,
  onEdit,
  onDelete,
}: ProductListProps) => {
  // Muestra el estado de carga mientras se recupera el catálogo.
  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Informa cuando no hay productos registrados.
  if (products.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center border border-dashed border-[#D7CBC7] bg-white px-5 py-12 text-center">
        <span className="text-5xl" aria-hidden="true">
          ☕
        </span>

        <h3 className="mt-5 text-lg font-semibold text-[#3E2723]">
          No hay cafés disponibles
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-[#8B7C75]">
          No se han encontrado productos en esta colección. Prueba otra búsqueda
          o añade un nuevo café al inventario.
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3"
      aria-label="Listado de cafés"
    >
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          isSelected={selectedProductId === product._id}
          isMutating={isMutating}
          canManage={canManage}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
