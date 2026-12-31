
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // Comprobar que existe la variable de entorno
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error(
        "La variable MONGODB_URI no está configurada."
      );
    }

    // Reutilizar conexión existente
    if (mongoose.connection.readyState === 1) {
      console.log("MongoDB ya está conectado.");
      return;
    }

    console.log("Iniciando conexión con MongoDB Atlas...");

    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(
      `MongoDB conectado correctamente: ${conn.connection.host}`
    );

  } catch (error) {
    console.error("ERROR MONGODB:", error);
    throw error;
  }
};

export default connectDB;
