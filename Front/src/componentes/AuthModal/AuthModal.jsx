import { useState } from 'react';
import './AuthModal.css';

const AuthModal = ({ onClose }) => {
    const [contrasena, setContrasena] = useState('');
    const [confirmarContrasena, setConfirmarContrasena] = useState('');
    const [terminosAceptados, setTerminosAceptados] = useState(false);
    const [mensajeError, setMensajeError] = useState('');

    const manejarClicModal = (e) => {
        e.stopPropagation();
    };

    const manejarRegistro = (e) => {
        e.preventDefault();
        
        if (contrasena !== confirmarContrasena) {
            setMensajeError('Las contraseñas no coinciden. Inténtalo de nuevo.');
            return;
        }

        if (!terminosAceptados) {
            setMensajeError('Debes aceptar los Términos y Política de Privacidad.');
            return;
        }

        setMensajeError('');
        alert('¡Registro exitoso!');
    };

    return (
        <div className="auth-overlay" onClick={onClose}>
            <div className="auth-modal-container" onClick={manejarClicModal}>
                
                <button className="auth-close-btn" onClick={onClose}>×</button>
                
                <div className="auth-content">
                    <div className="auth-column login-column">
                        <h2 className="auth-title">INICIAR SESIÓN</h2>
                        <form className="auth-form">
                            <div className="input-group">
                                <label>Correo Electrónico o Usuario</label>
                                <input type="text" placeholder=" " />
                            </div>
                            <div className="input-group">
                                <label>Contraseña</label>
                                <input type="password" placeholder="******** " />
                            </div>
                            <a href="#" className="auth-link-simple">¿Olvidaste tu contraseña?</a>
                            
                            <div className="checkbox-group mt-3">
                                <input type="checkbox" id="recordar" />
                                <label htmlFor="recordar">Recordarme</label>
                            </div>

                            <button type="submit" className="auth-submit-btn btn-entrar">ENTRAR</button>
                        </form>
                    </div>

                    <div className="auth-divider"></div>

                    <div className="auth-column register-column">
                        <h2 className="auth-title">REGISTRARSE</h2>
                        
                        <form className="auth-form" onSubmit={manejarRegistro}>
                            <div className="input-group">
                                <label>Nombre Completo</label>
                                <input type="text" placeholder=" " required />
                            </div>
                            <div className="input-group">
                                <label>Email</label>
                                <input type="email" placeholder=" " required />
                            </div>
                            
                            <div className="input-group">
                                <label>Contraseña</label>
                                <input 
                                    type="password" 
                                    placeholder="Crea una contraseña" 
                                    value={contrasena}
                                    onChange={(e) => setContrasena(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label>Confirmar Contraseña</label>
                                <input 
                                    type="password" 
                                    placeholder="Repite tu contraseña" 
                                    value={confirmarContrasena}
                                    onChange={(e) => setConfirmarContrasena(e.target.value)}
                                    required
                                />
                            </div>
                            
                            {mensajeError && <p className="mensaje-error-contrasena">{mensajeError}</p>}

                            <div className="checkbox-group mt-3">
                                <input 
                                    type="checkbox" 
                                    id="terminos" 
                                    checked={terminosAceptados}
                                    onChange={(e) => setTerminosAceptados(e.target.checked)}
                                />
                                <label htmlFor="terminos">Acepto los Términos y Política de Privacidad</label>
                            </div>

                            <button type="submit" className="auth-submit-btn btn-crear">CREAR CUENTA</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;