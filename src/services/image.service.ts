
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
];

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const isValidImage = (file: File): boolean => {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const mimeType = file.type.toLowerCase();

  const validExtension = ALLOWED_IMAGE_EXTENSIONS.includes(
    extension ?? "",
  );

  const validMimeType = ALLOWED_IMAGE_TYPES.includes(mimeType);

  // Aceptar si el MIME es válido o si está vacío y la extensión es válida.
  return validMimeType || (!mimeType && validExtension);
};

export const imageService = {
  async upload(file: File): Promise<string> {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      throw new Error(
        "Falta configurar Cloudinary en el archivo .env",
      );
    }

    console.log("Validación de imagen en imageService:", {
      nombre: file.name,
      tipo: file.type,
      extensión: file.name.split(".").pop()?.toLowerCase(),
      tamaño: file.size,
    });

    if (!isValidImage(file)) {
      throw new Error(
        `Formato no permitido. Nombre: ${file.name}. Tipo detectado: ${file.type || "desconocido"}. Usa JPG, PNG o WEBP.`,
      );
    }

    if (file.size === 0) {
      throw new Error("El archivo de imagen está vacío.");
    }

    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error(
        "La imagen no puede superar los 5 MB.",
      );
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "archive-coffee/products");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error?.message ?? "No se pudo subir la imagen.",
      );
    }

    if (!result.secure_url) {
      throw new Error(
        "Cloudinary no ha devuelto la URL de la imagen.",
      );
    }

    return result.secure_url as string;
  },
};
