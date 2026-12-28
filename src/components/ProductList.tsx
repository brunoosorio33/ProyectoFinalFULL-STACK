
import { LoadingSpinner } from "./LoadingSpinner";
import { ProductCard } from "./ProductCard";
import type { Product } from "../types/product.types";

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
  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoadingSpinner message="Consultando inventario de cafés..." />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8c9b8] bg-[#fffdf9] px-6 py-12 text-center">
        <span className="text-5xl">☕</span>

        <h3 className="mt-4 text-lg font-bold text-[#3d2b20]">
          No hay cafés registrados
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#8b7767]">
          No hay productos disponibles en este momento.
          Cuando se añadan nuevos cafés, aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Catálogo de cafés">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-[#806d5d]">
          Mostrando{" "}
          <span className="font-bold text-[#3d2b20]">
            {products.length}
          </span>{" "}
          {products.length === 1 ? "café" : "cafés"}
        </p>

        {canManage && (
          <span className="text-xs font-medium text-[#98765d]">
            Gestión de inventario
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            isSelected={product._id === selectedProductId}
            isMutating={isMutating}
            canManage={canManage}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
};
