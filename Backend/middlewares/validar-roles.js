// Este archivo sirve para guardar los middlewares que verifican el nivel de poder del usuario

export const esSuperAdmin = (req, res, next) => {
    // Rango máximo: Verificamos si el rol es estrictamente el del desarrollador
    if (req.rol !== 'SUPER_ADMIN_ROLE') {
        return res.status(403).json({
            ok: false,
            msg: 'Acceso denegado: Solo el Super Admin puede hacer esto'
        });
    }
    // Luz verde: Si es Super Admin, lo dejamos pasar a la siguiente funcion
    next();
};

export const esDueñoOSuper = (req, res, next) => {
    // Rango medio-alto: Dejamos pasar si es el Dueño de la tienda o el Desarrollador
    if (req.rol === 'ADMIN_ROLE' || req.rol === 'SUPER_ADMIN_ROLE') {
        // Luz verde para cualquiera de los dos
        next();
    } else {
        // Bloqueo: Si es un empleado o un usuario normal, le cortamos el paso
        return res.status(403).json({ 
            ok: false, 
            // Usamos concatenacion basica como pide la universidad
            msg: 'El usuario ' + req.nombre + ' no tiene privilegios de administrador' 
        });
    }
};