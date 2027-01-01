import { useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';

import {
  INITIAL_PRODUCT_VALUES,
  ROAST_TYPES,
  productValidationSchema,
} from '../data/productFormConfig';

import { imageService } from '../services/image.service';

import type { Product, ProductFormValues } from '../types/product.types';

interface ProductFormProps {
  selectedProduct: Product | null;
  isMutating: boolean;
  onSubmitProduct: (values: ProductFormValues) => Promise<boolean>;
  onCancelEdit: () => void;
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

// Comprueba el formato permitido de las imágenes.
const isValidImage = (file: File): boolean => {
  const extension = file.name.split('.').pop()?.toLowerCase();
  const mimeType = file.type.toLowerCase();

  return (
    ALLOWED_IMAGE_TYPES.includes(mimeType) ||
    (!mimeType && ALLOWED_IMAGE_EXTENSIONS.includes(extension ?? ''))
  );
};

export const ProductForm = ({
  selectedProduct,
  isMutating,
  onSubmitProduct,
  onCancelEdit,
}: ProductFormProps) => {
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageError, setImageError] = useState('');

  const isEditing = Boolean(selectedProduct);

  const formik = useFormik<ProductFormValues>({
    initialValues: selectedProduct
      ? {
          nombre: selectedProduct.nombre,
          descripcion: selectedProduct.descripcion,
          precio: selectedProduct.precio,
          origen: selectedProduct.origen,
          tipo_tueste: selectedProduct.tipo_tueste,
          formato_gramos: selectedProduct.formato_gramos,
          notas_cata: selectedProduct.notas_cata ?? [],
          stock: selectedProduct.stock,
          disponible: selectedProduct.disponible,
          imagen: selectedProduct.imagen ?? '',
        }
      : INITIAL_PRODUCT_VALUES,

    enableReinitialize: true,
    validationSchema: productValidationSchema,

    onSubmit: async (values, helpers) => {
      setImageError('');

      try {
        const imageUrl = selectedImage
          ? await imageService.upload(selectedImage)
          : (values.imagen ?? '');

        const normalizedValues: ProductFormValues = {
          ...values,
          imagen: imageUrl,
          precio: Number(values.precio),
          formato_gramos: Number(values.formato_gramos),
          stock: Number(values.stock),
          disponible: Number(values.stock) > 0,
          notas_cata: values.notas_cata
            .map((nota) => nota.trim())
            .filter(Boolean),
        };

        const success = await onSubmitProduct(normalizedValues);

        if (success) {
          helpers.resetForm({
            values: INITIAL_PRODUCT_VALUES,
          });

          setSelectedImage(null);
          setImageError('');

          if (imageInputRef.current) {
            imageInputRef.current.value = '';
          }
        }
      } catch (error) {
        setImageError(
          error instanceof Error
            ? error.message
            : 'No se pudo subir la imagen.',
        );
      }
    },
  });

  // Devuelve el formulario a su estado inicial sin guardar cambios.
  const handleCancel = () => {
    if (isMutating || formik.isSubmitting) return;

    formik.resetForm({
      values: INITIAL_PRODUCT_VALUES,
    });

    setSelectedImage(null);
    setImageError('');

    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }

    onCancelEdit();
  };

  // Enfoca el nombre al editar un producto.
  useEffect(() => {
    if (selectedProduct) {
      nameInputRef.current?.focus();
    }
  }, [selectedProduct]);

  // Limpia la imagen temporal al cambiar de producto.
  useEffect(() => {
    setSelectedImage(null);
    setImageError('');

    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  }, [selectedProduct?._id]);

  // Crea y libera la URL de previsualización.
  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedImage]);

  // Clases reutilizables para los campos del formulario.
  const inputClass = (field: keyof ProductFormValues) => {
    const hasError = formik.touched[field] && Boolean(formik.errors[field]);

    return `w-full min-w-0 rounded-lg border px-3 py-2.5 text-sm outline-none transition ${
      hasError
        ? 'border-red-400 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-100'
        : 'border-[#d8c9b8] bg-white focus:border-[#76513b] focus:ring-2 focus:ring-[#eadfd3]'
    }`;
  };

  // Valida y procesa la imagen seleccionada.
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setImageError('');

    if (!isValidImage(file)) {
      setImageError('Formato no permitido. Utiliza JPG, PNG o WEBP.');
      setSelectedImage(null);
      event.target.value = '';
      return;
    }

    if (file.size === 0) {
      setImageError('El archivo de imagen está vacío.');
      setSelectedImage(null);
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('La imagen no puede superar los 5 MB.');
      setSelectedImage(null);
      event.target.value = '';
      return;
    }

    setSelectedImage(file);
  };

  const currentImage = previewUrl || formik.values.imagen;

  return (
    <form
      onSubmit={formik.handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-[#e5d9cc] bg-[#fffdf9] p-4 shadow-sm sm:p-6"
    >
      {/* Cabecera del formulario */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#98765d]">
            Archive Coffee
          </p>

          <h2 className="text-xl font-bold text-[#3d2b20]">
            {isEditing ? 'Editar café' : 'Añadir nuevo café'}
          </h2>

          <p className="mt-1 text-xs text-[#8b7767]">
            {isEditing
              ? 'Modifica los datos del café seleccionado.'
              : 'Completa los datos para añadirlo al inventario.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCancel}
          disabled={isMutating || formik.isSubmitting}
          className="cursor-pointer border border-[#d8c9b8] px-4 py-2 text-xs font-semibold text-[#76513b] transition hover:bg-[#f3ede6] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>

      {/* Imagen del producto */}
      <div>
        <label className="mb-2 block text-xs font-semibold text-[#594333]">
          Fotografía del café
        </label>

        <div className="overflow-hidden rounded-xl border border-dashed border-[#cbb8a6] bg-[#fdf8f6]">
          {currentImage ? (
            <img
              src={currentImage}
              alt="Vista previa del café"
              className="h-52 w-full object-cover"
            />
          ) : (
            <div className="flex h-52 flex-col items-center justify-center gap-3 text-[#98765d]">
              <span className="text-4xl">☕</span>
              <p className="text-sm">No hay ninguna imagen seleccionada</p>
            </div>
          )}

          <div className="p-4">
            <input
              ref={imageInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full max-w-full cursor-pointer text-sm text-[#594333] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#5b3d2b] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#402a1e]"
            />

            <p className="mt-2 text-xs text-[#927d6b]">
              JPG, PNG o WEBP. Tamaño máximo: 5 MB.
            </p>

            {selectedImage && (
              <p className="mt-2 break-all text-xs text-[#76513b]">
                Imagen seleccionada: {selectedImage.name}
              </p>
            )}
          </div>
        </div>

        {imageError && (
          <p className="mt-2 text-xs text-red-600">{imageError}</p>
        )}
      </div>

      {/* Nombre */}
      <div>
        <label
          htmlFor="nombre"
          className="mb-1.5 block text-xs font-semibold text-[#594333]"
        >
          Nombre del café
        </label>

        <input
          ref={nameInputRef}
          id="nombre"
          name="nombre"
          type="text"
          placeholder="Ej. Colombia Huila"
          value={formik.values.nombre}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={inputClass('nombre')}
        />

        {formik.touched.nombre && formik.errors.nombre && (
          <p className="mt-1 text-xs text-red-600">{formik.errors.nombre}</p>
        )}
      </div>

      {/* Origen */}
      <div>
        <label
          htmlFor="origen"
          className="mb-1.5 block text-xs font-semibold text-[#594333]"
        >
          Origen
        </label>

        <input
          id="origen"
          name="origen"
          type="text"
          placeholder="Ej. Huila, Colombia"
          value={formik.values.origen}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={inputClass('origen')}
        />

        {formik.touched.origen && formik.errors.origen && (
          <p className="mt-1 text-xs text-red-600">{formik.errors.origen}</p>
        )}
      </div>

      {/* Tueste y formato */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tipo_tueste"
            className="mb-1.5 block text-xs font-semibold text-[#594333]"
          >
            Tipo de tueste
          </label>

          <select
            id="tipo_tueste"
            name="tipo_tueste"
            value={formik.values.tipo_tueste}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('tipo_tueste')}
          >
            {ROAST_TYPES.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
              </option>
            ))}
          </select>

          {formik.touched.tipo_tueste && formik.errors.tipo_tueste && (
            <p className="mt-1 text-xs text-red-600">
              {formik.errors.tipo_tueste}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="formato_gramos"
            className="mb-1.5 block text-xs font-semibold text-[#594333]"
          >
            Formato (g)
          </label>

          <input
            id="formato_gramos"
            name="formato_gramos"
            type="number"
            min="1"
            value={formik.values.formato_gramos}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('formato_gramos')}
          />

          {formik.touched.formato_gramos && formik.errors.formato_gramos && (
            <p className="mt-1 text-xs text-red-600">
              {formik.errors.formato_gramos}
            </p>
          )}
        </div>
      </div>

      {/* Precio y stock */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="precio"
            className="mb-1.5 block text-xs font-semibold text-[#594333]"
          >
            Precio (€)
          </label>

          <input
            id="precio"
            name="precio"
            type="number"
            min="0"
            step="0.01"
            value={formik.values.precio}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('precio')}
          />

          {formik.touched.precio && formik.errors.precio && (
            <p className="mt-1 text-xs text-red-600">{formik.errors.precio}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="stock"
            className="mb-1.5 block text-xs font-semibold text-[#594333]"
          >
            Stock
          </label>

          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            value={formik.values.stock}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={inputClass('stock')}
          />

          {formik.touched.stock && formik.errors.stock && (
            <p className="mt-1 text-xs text-red-600">{formik.errors.stock}</p>
          )}
        </div>
      </div>

      {/* Descripción */}
      <div>
        <label
          htmlFor="descripcion"
          className="mb-1.5 block text-xs font-semibold text-[#594333]"
        >
          Descripción
        </label>

        <textarea
          id="descripcion"
          name="descripcion"
          rows={3}
          placeholder="Describe las características de este café..."
          value={formik.values.descripcion}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className={inputClass('descripcion')}
        />

        {formik.touched.descripcion && formik.errors.descripcion && (
          <p className="mt-1 text-xs text-red-600">
            {formik.errors.descripcion}
          </p>
        )}
      </div>

      {/* Notas de cata */}
      <div>
        <label
          htmlFor="notas_cata"
          className="mb-1.5 block text-xs font-semibold text-[#594333]"
        >
          Notas de cata
        </label>

        <input
          id="notas_cata"
          name="notas_cata"
          type="text"
          placeholder="Ej. Chocolate, frutos rojos, caramelo"
          value={formik.values.notas_cata.join(', ')}
          onChange={(event) => {
            void formik.setFieldValue(
              'notas_cata',
              event.target.value.split(','),
            );
          }}
          onBlur={formik.handleBlur}
          className={inputClass('notas_cata')}
        />

        <p className="mt-1 text-xs text-[#927d6b]">
          Separa las notas de cata con comas.
        </p>
      </div>

      {/* Disponibilidad automática según el stock */}
      <label className="flex items-center gap-2 text-sm text-[#594333]">
        <input
          type="checkbox"
          name="disponible"
          checked={Number(formik.values.stock) > 0}
          disabled
          className="h-4 w-4 accent-[#76513b]"
        />
        Producto disponible para la venta
      </label>

      {/* Botón para guardar */}
      <button
        type="submit"
        disabled={formik.isSubmitting || isMutating}
        className="w-full cursor-pointer rounded-xl bg-[#5b3d2b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#402a1e] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {formik.isSubmitting || isMutating
          ? 'Guardando...'
          : isEditing
            ? 'Guardar cambios'
            : 'Añadir café al inventario'}
      </button>
    </form>
  );
};
