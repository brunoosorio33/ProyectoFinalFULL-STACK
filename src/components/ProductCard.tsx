import { useEffect, useState } from 'react';
import type { Product } from '../types/product.types';

interface ProductCardProps {
  product: Product;
  isSelected: boolean;
  isMutating: boolean;
  canManage: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export const ProductCard = ({
  product,
  isSelected,
  isMutating,
  canManage,
  onEdit,
  onDelete,
}: ProductCardProps) => {
  const [imageError, setImageError] = useState(false);

  // Restablece el estado de la imagen cuando cambia el producto.
  useEffect(() => {
    setImageError(false);
  }, [product.imagen]);

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-[#fffdf9] shadow-sm transition ${
        isSelected
          ? 'border-[#76513b] ring-2 ring-[#eadfd3]'
          : 'border-[#e5d9cc] hover:shadow-md'
      }`}
    >
      {/* Imagen del café */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#f3ede6]">
        {product.imagen && !imageError ? (
          <img
            src={product.imagen}
            alt={`Café ${product.nombre}`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#98765d]">
            <span className="text-5xl" aria-hidden="true">
              ☕
            </span>
            <span className="text-xs font-medium">Imagen no disponible</span>
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-[#fffdf9]/95 px-3 py-1 text-xs font-semibold capitalize text-[#76513b] shadow-sm">
          Tueste {product.tipo_tueste}
        </span>
      </div>

      {/* Información del producto */}
      <div className="flex flex-1 flex-col justify-between gap-5 p-4 sm:p-5">
        <div className="space-y-4">
          <div>
            <h3 className="break-words text-lg font-bold leading-snug text-[#3d2b20]">
              {product.nombre}
            </h3>

            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#806d5d]">
              {product.descripcion}
            </p>
          </div>

          {/* Origen y formato */}
          <div className="grid grid-cols-2 gap-3 border-t border-[#eee4da] pt-3">
            <div className="min-w-0">
              <p className="text-xs text-[#9b8877]">Origen</p>
              <p className="break-words text-sm font-semibold text-[#594333]">
                {product.origen}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#9b8877]">Formato</p>
              <p className="text-sm font-semibold text-[#594333]">
                {product.formato_gramos} g
              </p>
            </div>
          </div>

          {/* Notas de cata */}
          {product.notas_cata?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.notas_cata.map((nota, index) => (
                <span
                  key={`${nota}-${index}`}
                  className="rounded-full bg-[#f3ede6] px-2.5 py-1 text-xs text-[#76513b]"
                >
                  {nota}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Precio, disponibilidad y acciones */}
        <div className="flex flex-col gap-4 border-t border-[#eee4da] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xl font-extrabold text-[#3d2b20]">
                {Number(product.precio).toFixed(2)} €
              </p>

              <p className="mt-1 text-xs text-[#8b7767]">
                Stock: {product.stock ?? 0} uds.
              </p>
            </div>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                product.disponible
                  ? 'bg-[#e6eee3] text-[#47613f]'
                  : 'bg-[#f5e5e1] text-[#985747]'
              }`}
            >
              {product.disponible ? 'Disponible' : 'No disponible'}
            </span>
          </div>

          {/* Botones de administración */}
          {canManage && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isMutating}
                onClick={() => onEdit(product)}
                className="cursor-pointer rounded-lg border border-[#d8c9b8] px-3 py-2 text-sm font-semibold text-[#594333] transition hover:bg-[#f3ede6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Editar
              </button>

              <button
                type="button"
                disabled={isMutating}
                onClick={() => onDelete(product)}
                className="cursor-pointer rounded-lg bg-[#f5e5e1] px-3 py-2 text-sm font-semibold text-[#985747] transition hover:bg-[#eed6cf] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Eliminar
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
