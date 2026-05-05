import { useState } from 'react';
import './Navbar.css';
// IMPORTAMOS EL NUEVO COMPONENTE AQUÍ
import AuthModal from '../AuthModal/AuthModal';
const Navbar = () => {
    const [menuActivo, setMenuActivo] = useState('INICIO');
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    return (
        <nav className="navbar">
            <div className="nav-espacio"></div>
            
            <ul className="nav-links">
                <li><a href="#" className={menuActivo === 'INICIO' ? 'activo' : ''} onClick={() => setMenuActivo('INICIO')}>INICIO</a></li>
                
                <li className="menu-desplegable">
                    <a href="#" className={menuActivo === 'PIERCINGS' ? 'activo' : ''} onClick={() => setMenuActivo('PIERCINGS')}>PIERCINGS <span className="flechita">v</span></a>
                    <ul className="submenu">
                        <li><a href="#">Oreja</a></li><li><a href="#">Nariz</a></li><li><a href="#">Labio</a></li><li><a href="#">Ceja</a></li><li><a href="#">Ombligo</a></li><li><a href="#">Lengua</a></li>
                    </ul>
                </li>

                <li className="menu-desplegable">
                    <a href="#" className={menuActivo === 'JOYERIA' ? 'activo' : ''} onClick={() => setMenuActivo('JOYERIA')}>JOYERÍA <span className="flechita">v</span></a>
                    <ul className="submenu">
                        <li><a href="#">Titanio Grado Implante</a></li><li><a href="#">Acero Quirúrgico</a></li><li><a href="#">Oro 14k</a></li><li><a href="#">Argollas</a></li><li><a href="#">Topes (Labrets)</a></li>
                    </ul>
                </li>

                <li><a href="#" className={menuActivo === 'CITA' ? 'activo' : ''} onClick={() => setMenuActivo('CITA')}>CITA ONLINE</a></li>
                <li><a href="#" className={menuActivo === 'PREGUNTAS' ? 'activo' : ''} onClick={() => setMenuActivo('PREGUNTAS')}>PREGUNTAS</a></li>
                <li><a href="#" className={menuActivo === 'CONTACTO' ? 'activo' : ''} onClick={() => setMenuActivo('CONTACTO')}>CONTACTO</a></li>
            </ul>

            <div className="nav-iconos">
                <button 
                    className="auth-nav-btn" 
                    onClick={() => setIsAuthModalOpen(true)} // Abre el modal
                >
                    Iniciar Sesión / Crear Cuenta
                </button>
            </div>

            {/* MOSTRAR EL MODAL SOLO SI ESTÁ ABIERTO */}
            {isAuthModalOpen && (
                <AuthModal onClose={() => setIsAuthModalOpen(false)} />
            )}
        </nav>
    );
};

export default Navbar;