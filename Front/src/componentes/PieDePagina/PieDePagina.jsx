import './PieDePagina.css';

const PieDePagina = () => {
    return (
        <footer className="pie-pagina">
            <div className="pie-contenedor">
                
                {/* ESPACIO PARA EL LOGO (Izquierda) */}
                <div className="pie-logo-espacio">
                    {/* Aquí podrás poner tu <img src={logo} /> después */}
                </div>

                {/* INFORMACIÓN CENTRAL (Medio) */}
                <div className="pie-info-central">
                    <h3 className="pie-titulo">¡Visítanos!</h3>
                    <p>Av. Principal, El Alto, La Paz, Bolivia</p>
                    <p>+591 77712345</p>
                    <p>Horarios: 10:00 h a 17:00 h</p>
                    <p>Fines de semana: 10:00 h a 14:00 h</p>
                </div>

                {/* REDES Y ENLACES (Derecha) */}
                <div className="pie-derecha">
                    <div className="pie-redes">
                        <a href="#" aria-label="Instagram">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                            </svg>
                        </a>
                        <a href="#" aria-label="Facebook">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                            </svg>
                        </a>
                        <a href="#" aria-label="TikTok">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"></path>
                            </svg>
                        </a>
                    </div>

                    <div className="pie-enlaces">
                        
                        <a href="#">Privacidad</a>
                        
                        <a href="#">Contacto</a>
                    </div>
                </div>

            </div>

            <div className="pie-creditos">
                <p>© 2026 INK SPIRED. Todos los derechos reservados.</p>
            </div>
        </footer>
    );
};

export default PieDePagina;