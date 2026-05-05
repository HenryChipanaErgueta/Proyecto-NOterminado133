import jwt from 'jsonwebtoken';

export const generarJWT = (uid, nombre, rol) => { // Agregamos 'rol' como parámetro
    return new Promise((resolve, reject) => {
        
        // El payload ahora también llevará el nivel de acceso (rol)
        const payload = { uid, nombre, rol };

        jwt.sign(payload, 'MiClaveSecretaProyecto133', {
            expiresIn: '2h' 
        }, (err, token) => {
            if (err) {
                console.log(err);
                reject('No se pudo generar el token');
            } else {
                resolve(token); 
            }
        });
    });
}