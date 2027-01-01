import { useEffect, useState } from 'react';

import { useProductStore } from '../store/useProductStore';

import type {
  FeedbackMessage,
  Product,
  ProductFormValues,
} from '../types/product.types';

export const useProductsManager = () => {
  const {
    products,
    selectedProduct,
    isLoading,
    isMutating,
    fetchProducts,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    setSelectedProduct,
    clearError,
  } = useProductStore();

  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  // Carga los productos cuando se inicializa el administrador.
  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  // Elimina automáticamente las notificaciones después de unos segundos.
  useEffect(() => {
    if (!feedback) return;

    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Guarda un producto nuevo o actualiza uno existente.
  const handleSaveProduct = async (
    values: ProductFormValues,
  ): Promise<boolean> => {
    setFeedback(null);
    clearError();

    if (selectedProduct) {
      // Comprueba que el producto tenga un identificador válido.
      const productId = selectedProduct._id?.trim();

      if (!productId) {
        setFeedback({
          type: 'error',
          text: 'Este producto no tiene un identificador válido. No se pueden guardar los cambios.',
        });

        return false;
      }

      const updated = await updateProduct(productId, values);

      if (updated) {
        setFeedback({
          type: 'success',
          text: `Café "${values.nombre}" actualizado correctamente.`,
        });

        setSelectedProduct(null);
      }

      return updated;
    }

    // Crea un producto nuevo.
    const created = await addProduct(values);

    if (created) {
      setFeedback({
        type: 'success',
        text: `Café "${values.nombre}" añadido correctamente.`,
      });
    }

    return created;
  };

  // Selecciona un producto para cargarlo en el formulario.
  const handleEditProduct = (product: Product) => {
    setFeedback(null);
    clearError();
    setSelectedProduct(product);
  };

  // Cancela cualquier operación y vuelve al formulario de creación.
  const handleCancelEdit = () => {
    setSelectedProduct(null);
    setFeedback(null);
    clearError();
  };

  // Elimina un producto después de confirmar la operación.
  const handleDeleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar el café "${product.nombre}"?`,
    );

    if (!confirmed) return;

    const productId = product._id?.trim();

    if (!productId) {
      setFeedback({
        type: 'error',
        text: 'Este producto no tiene un identificador válido y no se puede eliminar.',
      });

      return;
    }

    setFeedback(null);
    clearError();

    const deleted = await deleteProduct(productId);

    if (deleted) {
      // Si se elimina el producto que estaba editándose, cancela la edición.
      if (selectedProduct?._id === productId) {
        setSelectedProduct(null);
      }

      setFeedback({
        type: 'success',
        text: `Café "${product.nombre}" eliminado correctamente.`,
      });
    }
  };

  // Reintenta la carga del catálogo cuando ocurre un error.
  const handleRetry = () => {
    clearError();
    void fetchProducts();
  };

  // Cierra manualmente una notificación.
  const dismissFeedback = () => {
    setFeedback(null);
  };

  return {
    products,
    selectedProduct,
    isLoading,
    isMutating,
    error,
    feedback,
    handleSaveProduct,
    handleEditProduct,
    handleCancelEdit,
    handleDeleteProduct,
    handleRetry,
    clearError,
    dismissFeedback,
  };
};
