import { Schema, model } from 'mongoose'; // Importamos las herramientas de Mongoose

// Definimos la estructura para guardar los registros de acceso (Logs) de tu rúbrica
const LogSchema = Schema({
    // Guardamos el correo del usuario que intentó entrar
    usuario: { type: String, required: true }, 
    
    // Guardamos la dirección IP desde donde se conectó para saber su ubicación en la red
    ip: { type: String, required: true }, 
    
    // Qué acción realizó (ejemplo: "Login exitoso" o "Fallo al iniciar sesión")
    evento: { type: String, required: true }, 
    
    // Qué navegador usó (Chrome, Brave, Firefox, etc.)
    browser: { type: String, required: true }, 
    
    // La fecha y hora exacta en la que ocurrió el evento
    fecha_hora: { type: String, required: true } 
});

// Exportamos el modelo llamándolo 'Log'
export default model('Log', LogSchema);