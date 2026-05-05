import mongoose from "mongoose";
import dns from "dns"; // 1. Importamos el módulo de red nativo de Node

// Obligamos a la conexión a usar los servidores DNS de Google
dns.setServers(['8.8.8.8', '8.8.4.4']);

export const dbConnection = async () => {
    try {
        // Tu enlace moderno y limpio
        const url = 'mongodb+srv://chipanahenry696_db_user:75Se69Le75Vash@cluster0.qvefhns.mongodb.net/piercing_db';
        
        await mongoose.connect(url);
        
        console.log('✅ Base de datos en la NUBE online -');

    } catch (error) {
        console.log(error);
        throw new Error('❌ Error al conectar con MongoDB Atlas');
    }
};