import Navbar from './componentes/Navbar/Navbar';
import PieDePagina from './componentes/PieDePagina/PieDePagina'; // IMPORTAMOS AQUÍ

function App() {
  return (
    <div style={{ backgroundColor: '#040b09', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      <Navbar />
      
      {/* El div main-content empuja el pie de página hacia el fondo si no hay contenido suficiente */}
      <div style={{ flex: 1 }}>
        
      </div>

      <PieDePagina /> {/* LO AGREGAMOS AL FINAL */}
      
    </div>
  )
}

export default App;