import { Router } from 'express';
import { Piercing } from '../models/Piercing.js'; 
// AUMENTO: Importamos los controladores que creamos para la página de inicio
import { 
    obtenerPiercingsDestacados, 
    obtenerJoyeriaDestacada 
} from '../controladores/productos.js';

const router = Router();

// ==========================================
// 1. OBTENER todos (GET)
// ==========================================
router.get('/', async (req, res) => {
    try {
        const piercings = await Piercing.find({ estado: true });
        res.json({ ok: true, total: piercings.length, piercings: piercings });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al obtener' });
    }
});

// ==========================================
// 2. CREAR nuevo (POST)
// ==========================================
router.post('/', async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body;
        const nuevoPiercing = new Piercing({ nombre, descripcion, precio });
        await nuevoPiercing.save();
        res.status(201).json({ ok: true, mensaje: '¡Creado!', piercing: nuevoPiercing });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al guardar' });
    }
});

// ==========================================
// 3. ACTUALIZAR (PUT)
// ==========================================
router.put('/:id', async (req, res) => {
    try {
        const piercingId = req.params.id; 
        const datosNuevos = req.body;     
        const piercingActualizado = await Piercing.findByIdAndUpdate(piercingId, datosNuevos, { new: true });
        res.json({ ok: true, mensaje: '¡Actualizado!', piercing: piercingActualizado });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al actualizar' });
    }
});

// ==========================================
// 4. ELIMINAR (Eliminación Lógica) (DELETE)
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        const piercingId = req.params.id;
        const piercingEliminado = await Piercing.findByIdAndUpdate(piercingId, { estado: false }, { new: true });
        res.json({ ok: true, mensaje: '¡Eliminado lógicamente!', piercing: piercingEliminado });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar' });
    }
});

// ==========================================
// AUMENTO: RUTAS PARA LA PORTADA (DINÁMICAS)
// ==========================================
router.get('/destacados/piercings', obtenerPiercingsDestacados);
router.get('/destacados/joyeria', obtenerJoyeriaDestacada);

export default router;