
import { useEffect, useRef, useState } from "react";
import { useProductStore } from "../store/useProductStore";
import type {
  FeedbackMessage,
  Product,
  ProductFormValues,
} from "../types/product.types";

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
  const formContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (selectedProduct) {
      formContainerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedProduct]);

  useEffect(() => {
    if (!feedback) return;

    const timer = window.setTimeout(() => setFeedback(null), 4000);

    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleSaveProduct = async (
    values: ProductFormValues,
  ): Promise<boolean> => {
    setFeedback(null);

    if (selectedProduct) {
      console.log("Producto seleccionado para editar:", {
        nombre: selectedProduct.nombre,
        id: selectedProduct.id,
        _id: selectedProduct._id,
        productoCompleto: selectedProduct,
      });

      // Acepta identificadores de texto, UUID y ObjectId.
      const productId = selectedProduct._id?.trim();

      if (!productId) {
        setFeedback({
          type: "error",
          text: "Este producto no tiene un identificador válido. No se pueden guardar los cambios.",
        });

        return false;
      }

      const updated = await updateProduct(productId, values);

      if (updated) {
        setFeedback({
          type: "success",
          text: `Café "${values.nombre}" actualizado correctamente`,
        });

        setSelectedProduct(null);
      }

      return updated;
    }

    const created = await addProduct(values);

    if (created) {
      setFeedback({
        type: "success",
        text: `Café "${values.nombre}" añadido correctamente`,
      });
    }

    return created;
  };

  const handleEditProduct = (product: Product) => {
    console.log("Producto recibido desde ProductCard:", {
      nombre: product.nombre,
      id: product.id,
      _id: product._id,
      productoCompleto: product,
    });

    setFeedback(null);
    setSelectedProduct(product);
  };

  const handleCancelEdit = () => {
    setSelectedProduct(null);
  };

  const handleDeleteProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar el café "${product.nombre}"?`,
    );

    if (!confirmed) return;

    const productId = product._id?.trim();

    if (!productId) {
      setFeedback({
        type: "error",
        text: "Este producto no tiene un identificador válido y no se puede eliminar.",
      });

      return;
    }

    const deleted = await deleteProduct(productId);

    if (deleted) {
      setFeedback({
        type: "success",
        text: `Café "${product.nombre}" eliminado correctamente.`,
      });
    }
  };

  const handleRetry = () => {
    clearError();
    void fetchProducts();
  };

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
    formContainerRef,
    handleSaveProduct,
    handleEditProduct,
    handleCancelEdit,
    handleDeleteProduct,
    handleRetry,
    clearError,
    dismissFeedback,
  };
};
