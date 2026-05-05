import { Schema, model } from 'mongoose';

const ProductoSchema = Schema({
    nombre: { type: String, required: true },
    descripcion: { type: String, required: true },
    precio: { type: Number, required: true },
    categoria: { type: String, required: true },
    tipo: { type: String, required: true, enum: ['Piercing', 'Joyeria'] },
    imagenUrl: { type: String, required: true },
    agotado: { type: Boolean, default: false },
    estado: { type: Boolean, default: true },
    fechaCreacion: { type: Date, default: Date.now } // Línea agregada para el orden dinámico
});

export default model('Producto', ProductoSchema);