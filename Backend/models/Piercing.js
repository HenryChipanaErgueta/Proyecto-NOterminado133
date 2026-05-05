import mongoose from "mongoose";

// Definimos el "molde" de cómo será cada piercing en la base de datos
const PiercingSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        required: true
    },
    precio: {
        type: Number,
        required: true
    },
    // La clave de tu eliminación lógica
    estado: {
        type: Boolean,
        default: true
    }
});

// Exportamos el modelo
export const Piercing = mongoose.model('Piercing', PiercingSchema);