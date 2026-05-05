// Importamos el modelo desde tu carpeta de modelos
import Producto from '../models/Producto.js'; 

// Función para obtener los 3 piercings más recientes para la portada
export const obtenerPiercingsDestacados = async (req, res) => {
    try {
        const piercings = await Producto.find({ 
            tipo: 'Piercing', 
            estado: true 
        })
        .sort({ fechaCreacion: -1 }) // Del más nuevo al más antiguo
        .limit(3); // Solo 3 para las tarjetas de arriba

        res.json(piercings);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener piercings destacados' });
    }
};

// Función para obtener las 4 joyas más recientes para la sección de en medio
export const obtenerJoyeriaDestacada = async (req, res) => {
    try {
        const joyas = await Producto.find({ 
            tipo: 'Joyeria', 
            estado: true 
        })
        .sort({ fechaCreacion: -1 }) 
        .limit(4); // 4 tarjetas horizontales

        res.json(joyas);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener joyería destacada' });
    }
};