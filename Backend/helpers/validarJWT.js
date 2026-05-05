import jwt from 'jsonwebtoken';

export const validarJWT = (req, res, next) => {
    // Atrapamos el token que viene en los encabezados (headers) de la petición
    const token = req.header('x-token');

    // Si no hay token, cortamos el paso con un error 401 (No autorizado)
    if (!token) {
        return res.status(401).json({
            ok: false,
            msg: 'No hay token en la petición'
        });
    }

    try {
        // Usamos la palabra secreta para abrir el token y extraer los datos del usuario
        const { uid, nombre, rol } = jwt.verify(token, 'MiClaveSecretaProyecto133');
        
        // Guardamos estos datos en la petición para que las siguientes funciones sepan quién está conectado y qué rol tiene
        req.uid = uid;
        req.nombre = nombre;
        req.rol = rol; 

        // Luz verde: le dice a Express que deje pasar la petición a la siguiente función
        next(); 
    } catch (error) {
        // Si el token es falso o expiró, detectamos el fallo y bloqueamos el acceso
        return res.status(401).json({
            ok: false,
            msg: 'Token no válido'
        });
    }
};