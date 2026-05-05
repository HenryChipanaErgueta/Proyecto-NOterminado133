import { Schema, model } from 'mongoose'; // Importamos las herramientas de Mongoose para crear la tabla

// Definimos la estructura (esquema) que tendrá cada Usuario en la base de datos
const UsuarioSchema = Schema({
    // El nombre debe ser texto (String) y es obligatorio (required: true)
    nombre: { type: String, required: true }, 
    
    // El correo es obligatorio y 'unique: true' asegura que nadie se registre dos veces con el mismo correo
    correo: { type: String, required: true, unique: true }, 
    
    // Aquí se guardará la contraseña ya encriptada (como texto largo)
    password: { type: String, required: true } ,
    rol: { 
        type: String, 
        required: true, 
        enum: ["SUPER_ADMIN_ROLE", 'ADMIN_ROLE','EMPLEADO_ROLE',"USER_ROLE"], // Solo permite estos dos valores
        default: 'EMPLEADO_ROLE' 
    }
});

// Exportamos el modelo llamándolo 'Usuario' para poder usarlo en tu index.js
export default model('Usuario', UsuarioSchema);