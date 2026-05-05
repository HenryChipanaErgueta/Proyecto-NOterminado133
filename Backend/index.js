import express from "express"; 
import { check, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import { dbConnection } from "./database/config.js";
import piercingsRouter from "./routes/piercings.js";
import Usuario from "./models/Usuario.js";
import Log from "./models/Log.js";
import { generarJWT } from "./helpers/generarJWT.js";
import fileUpload from 'express-fileupload';
import { v2 as cloudinary } from 'cloudinary';
import Producto from './models/Producto.js';
import { validarJWT } from "./helpers/validarJWT.js";
// Importamos a los nuevos guardias de roles
import { esSuperAdmin, esDueñoOSuper } from "./middlewares/validar-roles.js";
import cors from 'cors';

const app = express();

// Habilitamos CORS para permitir solicitudes desde el frontend
app.use(cors()); 

// Permite que el servidor entienda datos en formato JSON
app.use(express.json());

// Configuración para recibir archivos y guardarlos temporalmente
app.use(fileUpload({
    useTempFiles : true,
    tempFileDir : '/tmp/'
}));

// Credenciales de Cloudinary para la gestión de imágenes en la nube
cloudinary.config({ 
    cloud_name: 'dlvzi9zyq', 
    api_key: '546169484882996', 
    api_secret: 'Bx673PNpY4DEtyWkDnpKnrPv0q8' 
});

// ==========================================
// SECCIÓN DE USUARIOS
// ==========================================

// Ruta pública para registrar clientes normales
app.post(
    '/registro', 
    [
        check('nombre', 'El nombre es obligatorio').notEmpty(),
        check('correo', 'Correo no válido').isEmail(),
        
        // Validación para saber si es Débil, Intermedio o Fuerte
        check('password').custom((value, { req }) => {
            let fortaleza = 'DEBIL';
            
            const tieneLetras = /[a-zA-Z]/.test(value);
            const tieneNumeros = /[0-9]/.test(value);
            const tieneEspeciales = /[!@#$%^&*(),.?":{}|<>]/.test(value);

            // Evaluamos la contraseña
            if (value.length >= 8 && tieneLetras && tieneNumeros && tieneEspeciales) {
                fortaleza = 'FUERTE';
            } else if (value.length >= 6 && tieneLetras && tieneNumeros) {
                fortaleza = 'INTERMEDIO';
            }

            // Guardamos el resultado temporalmente para usarlo en el mensaje de éxito
            req.nivelPassword = fortaleza;

            // Si es débil, rebotamos la petición y NO se crea la cuenta
            if (fortaleza === 'DEBIL') {
                throw new Error('Contraseña DÉBIL. No se creó la cuenta. Usa al menos letras y números.');
            }
            
            return true; 
        })
    ], 
    async (req, res) => {
        let resultado = validationResult(req);
        if (!resultado.isEmpty()) { 
            return res.json({ ok: false, errores: resultado.array() }); 
        }

        const { nombre, correo, password } = req.body;

        try {
            const salt = await bcrypt.genSalt(10); 
            const passwordEncriptada = await bcrypt.hash(password, salt);

            const usuarioNuevo = new Usuario({
                nombre,
                correo,
                password: passwordEncriptada,
                rol: 'USER_ROLE' 
            });

            await usuarioNuevo.save();
            
            // Mandamos el mensaje de éxito incluyendo el nivel de la contraseña
            res.json({ 
                ok: true, 
                msg: 'Usuario creado con éxito. Tu contraseña es nivel: ' + req.nivelPassword 
            });
        } catch (error) {
            res.status(500).json({ ok: false, msg: 'Error al registrar' });
        }
    }
);

// Ruta protegida para que el Dueño cree a sus Empleados
app.post(
    '/usuarios/empleado', 
    [
        validarJWT, 
        esDueñoOSuper, // Solo el Dueño o SuperAdmin pasan de aquí
        check('nombre', 'El nombre es obligatorio').notEmpty(),
        check('correo', 'Correo no válido').isEmail(),
        check('password', 'Mínimo 6 caracteres').isLength({ min: 6 })
    ], 
    async (req, res) => {
        let resultado = validationResult(req);
        if (!resultado.isEmpty()) { 
            return res.json({ ok: false, errores: resultado.array() }); 
        }

        const { nombre, correo, password } = req.body;

        try {
            const salt = await bcrypt.genSalt(10); 
            const passwordEncriptada = await bcrypt.hash(password, salt);

            // Creamos la cuenta asignando el rol de empleado directamente
            const empleadoNuevo = new Usuario({
                nombre,
                correo,
                password: passwordEncriptada,
                rol: 'EMPLEADO_ROLE' 
            });

            await empleadoNuevo.save();
            res.json({ ok: true, msg: 'Empleado creado con éxito por ' + req.nombre });
        } catch (error) {
            res.status(500).json({ ok: false, msg: 'Error al registrar empleado' });
        }
    }
);

// Ruta de emergencia: Solo el Super Admin puede resetear contraseñas
app.put('/usuarios/reset/:id', [validarJWT, esSuperAdmin], async (req, res) => {
    try {
        const { id } = req.params;
        const { nuevaPassword } = req.body;

        // Encriptamos la nueva contraseña enviada por el Super Admin
        const salt = await bcrypt.genSalt(10); 
        const passwordEncriptada = await bcrypt.hash(nuevaPassword, salt);

        // Actualizamos únicamente la contraseña en la base de datos
        await Usuario.findByIdAndUpdate(id, { password: passwordEncriptada });

        res.json({ ok: true, msg: 'Contraseña reseteada con éxito por el Super Admin' });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al resetear contraseña' });
    }
});

// Ruta para iniciar sesión y obtener la llave (Token)
app.post('/login', async (req, res) => {
    const { correo, password } = req.body; 

    try {
        // Verificamos si el correo existe en nuestra BD
        const usuarioDB = await Usuario.findOne({ correo });
        if (!usuarioDB) {
            return res.status(400).json({ ok: false, msg: 'Correo no registrado' });
        }

        // Comparamos la clave escrita con la encriptada
        const passwordValida = await bcrypt.compare(password, usuarioDB.password);
        if (!passwordValida) {
            return res.status(400).json({ ok: false, msg: 'Contraseña incorrecta' });
        }

        // Creamos el Token incluyendo el ROL para saber qué permisos tiene
        const token = await generarJWT(usuarioDB.id, usuarioDB.nombre, usuarioDB.rol);

        // Guardamos quién entró al sistema para seguridad
        const nuevoLog = new Log({
            usuario: correo,
            evento: 'Login exitoso', 
            ip: req.ip,
            browser: req.headers['user-agent']||"Thunder Client", // Guardamos el navegador para más detalle
            fecha_hora: new Date().toLocaleString("es-BO")
        });
        await nuevoLog.save();
        
        res.json({
            ok: true,
            msg: 'Bienvenido ' + usuarioDB.nombre,
            token,
            rol: usuarioDB.rol
        });
    } catch (error) {
            // ¡Esta línea es la clave para ver qué está fallando!
            console.log("=== ERROR EN EL LOGIN ===");
            console.log(error); 
            
            res.status(500).json({ 
                ok: false, 
                msg: 'Error en el servidor' 
            });
        }
});
// ==========================================
// RUTA DE LOGOUT (Registrar salida del sistema)
// ==========================================
app.post('/logout', validarJWT, async (req, res) => {
    try {
        // Pedimos el correo en la petición para saber quién está saliendo
        const { correo } = req.body;

        if (!correo) {
            return res.status(400).json({ 
                ok: false, 
                msg: 'Debes enviar tu correo para registrar la salida' 
            });
        }

        // Creamos el historial de salida
        const logLogout = new Log({
            usuario: correo,
            evento: 'Salida del sistema', 
            ip: req.ip,
            browser: req.headers['user-agent'] || 'Thunder Client',
            fecha_hora: new Date().toLocaleString("es-BO")
        });
        
        await logLogout.save();

        res.json({
            ok: true,
            msg: 'Salida registrada correctamente en la base de datos'
        });

    } catch (error) {
        console.log("=== ERROR EN LOGOUT ===");
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Error al registrar la salida' });
    }
});
// ==========================================
// SECCIÓN DE PRODUCTOS (PIERCINGS)
// ==========================================

// Ver productos: Cualquiera puede entrar aquí sin token
app.get('/productos', async (req, res) => {
    try {
        // Sacamos 'limite' y 'desde' de la URL, o damos valores por defecto
        const limite = Number(req.query.limite) || 10;
        const desde = Number(req.query.desde) || 0;
        
        // Si el cliente manda una categoria en la URL, la guardamos
        const categoria = req.query.categoria || '';

        // Preparamos las reglas de busqueda forzando que el estado sea true (No eliminados)
        let filtro = { estado: true };
        
        // Agregamos la categoria al filtro si es que enviaron una
        if (categoria !== '') {
            filtro.categoria = categoria;
        }

        // Buscamos los productos y el total al mismo tiempo para que sea más rápido
        const [total, productos] = await Promise.all([
            Producto.countDocuments(filtro),
            Producto.find(filtro)
                .skip(desde)
                .limit(limite)
        ]);

        res.json({ 
            ok: true, 
            total: total, // Le decimos al frontend cuántos hay en total
            productos: productos 
        });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al obtener productos' });
    }
});
// ==========================================
// FILTRAR PRODUCTOS POR CATEGORÍA (GET)
// ==========================================
app.get('/productos/categoria/:nombreCategoria', async (req, res) => {
    try {
        const { nombreCategoria } = req.params;

        // Buscamos productos que coincidan con la categoría.
        // Usamos $regex y 'i' para que no importe si escriben "Nariz", "nariz" o "NARIZ".
        const productos = await Producto.find({ 
            categoria: { $regex: new RegExp(`^${nombreCategoria}$`, 'i') },
            estado: true // (Opcional) Solo trae los que no están eliminados lógicamente
        });

        res.json({
            ok: true,
            total: productos.length,
            productos
        });

    } catch (error) {
        console.log("=== ERROR AL FILTRAR POR CATEGORÍA ===");
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Hable con el administrador' });
    }
});
// ==========================================
// OBTENER LISTA DE CATEGORÍAS ÚNICAS (GET)
// ==========================================
app.get('/categorias', async (req, res) => {
    try {
        // .distinct() busca en todos los productos y saca una lista sin repetir
        // Ej: devolverá ["nariz", "oreja", "septum"]
        const categoriasUnicas = await Producto.distinct('categoria');

        res.json({
            ok: true,
            total: categoriasUnicas.length,
            categorias: categoriasUnicas
        });

    } catch (error) {
        console.log("=== ERROR AL OBTENER CATEGORÍAS ===");
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Error al cargar las categorías' });
    }
});
// ==========================================
// OBTENER UN SOLO PRODUCTO POR SU ID (GET)
// ==========================================
app.get('/productos/:id', async (req, res) => {
    try {
        // Extraemos el ID que viene en la URL
        const { id } = req.params;

        // Buscamos el producto en la base de datos
        const producto = await Producto.findById(id);

        // Si alguien pone un ID inventado que no existe
        if (!producto) {
            return res.status(404).json({
                ok: false,
                msg: 'Producto no encontrado'
            });
        }

        // Si lo encuentra, lo devuelve
        res.json({
            ok: true,
            producto
        });

    } catch (error) {
        console.log("=== ERROR AL BUSCAR POR ID ===");
        console.log(error);
        res.status(500).json({
            ok: false,
            msg: 'Hable con el administrador'
        });
    }
});
// ==========================================
// AUDITORÍA: Ver todos los Logs (Solo Super Admin)
// ==========================================
app.get('/logs', [validarJWT, esSuperAdmin], async (req, res) => {
    try {
        // Buscamos todos los registros y los ordenamos del más nuevo al más viejo (-1)
        const historial = await Log.find().sort({ _id: -1 });

        res.json({
            ok: true,
            total_movimientos: historial.length,
            historial
        });

    } catch (error) {
        console.log("=== ERROR AL OBTENER LOGS ===");
        console.log(error);
        res.status(500).json({ ok: false, msg: 'Error al obtener el historial' });
    }
});
// Crear producto: Empleados y Administradores (Requiere Token)
app.post('/productos', [validarJWT], async (req, res) => {
    try {
        // Añadimos la variable agotado
        const { nombre, descripcion, precio, categoria, agotado } = req.body;
        
        // Validamos que venga una foto
        if (!req.files || !req.files.foto) {
            return res.status(400).json({ ok: false, msg: 'Debes subir una foto' });
        }

        // Subimos a Cloudinary y forzamos tamaño 500x500 para web rápida
        const archivoFoto = req.files.foto;
        const subida = await cloudinary.uploader.upload(archivoFoto.tempFilePath, {
            folder: 'negocio_piercings',
            width: 500, height: 500, crop: 'limit'
        });

        // Guardamos el nuevo piercing incluyendo si está agotado. El estado por defecto es true.
        const nuevoProducto = new Producto({
            nombre, descripcion, precio, categoria, agotado,
            imagenUrl: subida.secure_url 
        });

        await nuevoProducto.save();

        // Registramos qué usuario hizo esta subida usando concatenación básica
        const logCreacion = new Log({
            usuario: req.nombre,
            evento: 'SUBIDA: Producto ' + nombre + ' (Rol: ' + req.rol + ')',
            ip: req.ip,
            browser: req.headers['user-agent'] || 'Insomnia',
            fecha_hora: new Date().toLocaleString("es-BO")
        });
        await logCreacion.save();

        res.json({ ok: true, producto: nuevoProducto });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al guardar' });
    }
});

// Editar producto: Usamos el guardia esDueñoOSuper para proteger esta ruta
app.put('/productos/:id', [validarJWT, esDueñoOSuper], async (req, res) => {
    try {
        const { id } = req.params;
        // Agregamos agotado a los datos que se pueden actualizar
        const { nombre, descripcion, precio, categoria, agotado } = req.body;
        
        // Buscamos por ID y actualizamos con los nuevos datos
        const productoActualizado = await Producto.findByIdAndUpdate(
            id, { nombre, descripcion, precio, categoria, agotado }, { new: true }
        );

        res.json({ ok: true, msg: 'Editado correctamente', producto: productoActualizado });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al editar' });
    }
});

// Eliminar producto: Eliminación Lógica
app.delete('/productos/:id', [validarJWT, esDueñoOSuper], async (req, res) => {
    try {
        const { id } = req.params;
        const producto = await Producto.findById(id);

        if (!producto) return res.status(404).json({ ok: false, msg: 'No existe el producto' });

        // Eliminación Lógica: Cambiamos el estado a false en lugar de borrarlo
        await Producto.findByIdAndUpdate(id, { estado: false });

        // Ya no borramos la imagen de Cloudinary para no perder el historial

        // Registro de auditoría con concatenación básica
        const logEliminar = new Log({
            usuario: req.nombre,
            evento: 'ELIMINACION LOGICA: ' + producto.nombre,
            ip: req.ip,
            browser: req.headers['user-agent'] || 'Insomnia',
            fecha_hora: new Date().toLocaleString("es-BO")
        });
        await logEliminar.save();

        res.json({ ok: true, msg: 'Producto eliminado logicamente del catalogo' });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al eliminar' });
    }
});

// Conexión a la base de datos de MongoDB Atlas
dbConnection();

// Puerto donde corre el servidor
const puerto = 3001;
app.listen(puerto, () => {
    // Usamos concatenación simple
    console.log('Servidor corriendo en el puerto ' + puerto); 
});