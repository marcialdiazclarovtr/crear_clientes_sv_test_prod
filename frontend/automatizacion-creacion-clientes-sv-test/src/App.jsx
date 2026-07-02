import './App.css';
import { useState } from 'react';

function App() {
  const [rut, setRut] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [encontrado, setEncontrado] = useState(null);   
  const [nombre, setNombre] = useState('');              
  const [apellido, setApellido] = useState('');          
  const [emailCliente, setEmailCliente] = useState('');  
  const [telefono, setTelefono] = useState('');          
  const [passwordCliente, setPasswordCliente] = useState(''); 

  const [ssoLoading, setSsoLoading] = useState(false);      
  const [ssoMensaje, setSsoMensaje] = useState('');          
  const [ssoError, setSsoError] = useState('');    

  const [tildeError, setTildeError] = useState('');  
  const [telefonoError, setTelefonoError] = useState('');

  const [dbEmail, setDbEmail] = useState('');
  const [dbPassword, setDbPassword] = useState('');
  const [dbRut, setDbRut] = useState('');

  const [ssoEmail, setSsoEmail] = useState('');
  const [ssoPasswordEncriptado, setSsoPasswordEncriptado] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [updatePassLoading, setUpdatePassLoading] = useState(false);
  const [updatePassMensaje, setUpdatePassMensaje] = useState('');
  const [updatePassError, setUpdatePassError] = useState('');

  const [passwordError, setPasswordError] = useState('');
  const [nuevaPasswordError, setNuevaPasswordError] = useState('');

  // Función de validación de ruts
  const handleRutInput = (e) => {
    let value = e.target.value.replace(/\./g, '').replace(/-/g, '');
    value = value.replace(/[^0-9kK]/g, '');
    
    if (value.length < 2) {
      setRut(value);
      return;
    }

    let body = value.slice(0, -1);
    let dv = value.slice(-1).toUpperCase();
    const formattedRut = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv;
    setRut(formattedRut);
  };

  const validateRut = () => {
    setError('');
    
    if (rut.trim() === '') {
      return true;
    }

    let cleanRut = rut.replace(/\./g, '').replace(/-/g, '');
    
    if (cleanRut.length < 2) {
      setError('RUT incompleto.');
      return false;
    }

    let body = cleanRut.slice(0, -1);
    let dv = cleanRut.slice(-1).toUpperCase();

    let suma = 0;
    let multiplo = 2;
    for (let i = body.length - 1; i >= 0; i--) {
      suma += parseInt(body.charAt(i)) * multiplo;
      multiplo = multiplo === 7 ? 2 : multiplo + 1;
    }

    let dvEsperado = 11 - (suma % 11);
    let dvCalculado = 
      dvEsperado === 11 ? '0' : 
      (dvEsperado === 10 ? 'K' : dvEsperado.toString());

    if (dvCalculado !== dv) {
      setError('RUT inválido.');
      return false;
    }

    return true;
  };

  const handleBlur = () => {
    validateRut();
  };

  const handleSubmit = async () => {
    if (!validateRut()) return;

    setLoading(true);
    setMensaje('');
    setLogs([]);
    setEncontrado(null); 

    try {
      const response = await fetch('/api/clientes/buscar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rut })
      });

      const data = await response.json();

      if (data.logs) {
        setLogs(data.logs);
      }

      if (data.success) {
        setMensaje(data.mensaje);
        setEncontrado(data.encontrado);
        setSsoEmail(data.sso_email || '');
        setSsoPasswordEncriptado(data.sso_password_encriptado || '');
        setDbRut(data.db_rut || '');
      } else {
        setError(data.error || 'Error en la búsqueda');
      }
    } catch (err) {
      setError('Error de conexión con el servidor');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkTildes = (value) => {
    const tieneTildeOEnye = /[áéíóúÁÉÍÓÚñÑ]/.test(value);
    setTildeError(tieneTildeOEnye ? 'No se pueden ingresar caracteres con tilde ni ñ' : '');
  };

  const checkTelefono = (value) => {
    if (value === '') {
      setTelefonoError('');
      return;
    }
    const esValido = /^56\d{9}$/.test(value);
    setTelefonoError(esValido ? '' : 'El teléfono debe tener 11 dígitos y comenzar con 56');
  };

  const checkPassword = (value, setErrorFn) => {
    if (value === '') {
      setErrorFn('');
      return;
    }
    const longitudValida = value.length >= 8 && value.length <= 16;

    if (!longitudValida) {
      setErrorFn('La contraseña debe tener entre 8 y 16 caracteres');
    } else {
      setErrorFn('');
    }
  };

  const handleAgregarSSO = async () => {
    setSsoLoading(true);
    setSsoMensaje('');
    setSsoError('');

    try {
      const response = await fetch('/api/clientes/agregar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rut,
          nombre,
          apellido,
          email: emailCliente,
          telefono,
          password: passwordCliente
        })
      });

      const data = await response.json();

      if (data.logs) {
        setLogs(prev => [...prev, ...data.logs]);
      }

      if (data.success) {
        setSsoMensaje(data.mensaje);
        setDbRut(data.db_rut || '');
        setDbEmail(data.db_email || '');
        setDbPassword(data.db_password || '');
      } else {
        setSsoError(data.error || 'Error al agregar el cliente al SSO');
      }
    } catch (err) {
      setSsoError('Error de conexión con el servidor');
      console.error(err);
    } finally {
      setSsoLoading(false);
    }
  };

  const handleActualizarPassword = async () => {
    setUpdatePassLoading(true);
    setUpdatePassError('');
    setUpdatePassMensaje('');

    try {
      const response = await fetch('/api/clientes/actualizar-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rut, email: ssoEmail, password: nuevaPassword })
      });

      const data = await response.json();

      if (data.logs) {
        setLogs(prev => [...prev, ...data.logs]);
      }

      if (data.success) {
        setUpdatePassMensaje(data.mensaje);
        setDbRut(data.db_rut || '');
        setDbEmail(data.db_email || '');
        setDbPassword(data.db_password || '');
      } else {
        setUpdatePassError(data.error || 'Error al actualizar la contraseña');
      }
    } catch (err) {
      setUpdatePassError('Error de conexión con el servidor');
      console.error(err);
    } finally {
      setUpdatePassLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="page-wrapper">
        <div className="container">
        
        <h1 className="title">
          Creación de clientes en SV Test
        </h1>

        <div className="form-row">
          <div className="input-group">
            <input
              type="text"
              placeholder="Ingrese rut del cliente aquí"
              className="input"
              value={rut}
              onChange={handleRutInput}
              onBlur={handleBlur}
              disabled={loading}
            />
            {error && <span className="error-message">{error}</span>}
            {mensaje && <span className="success-message">{mensaje}</span>}
          </div>

          <button 
            className="button"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Buscando...' : 'Buscar cliente en SSO México'}
          </button>
        </div>

        </div>

        {encontrado === false && (
          <div className="container">
            <h2 className="subtitle">Agregar cliente al SSO de México</h2>

            <div className="new-client-form">
              <input
                type="text"
                placeholder="Nombre del cliente"
                className="input full-width"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  checkTildes(e.target.value);
                }}
              />
              <input
                type="text"
                placeholder="Apellido"
                className="input full-width"
                value={apellido}
                onChange={(e) => {
                  setApellido(e.target.value);
                  checkTildes(e.target.value);
                }}
              />
              <input
                type="email"
                placeholder="Email"
                className="input full-width"
                value={emailCliente}
                onChange={(e) => setEmailCliente(e.target.value)}
              />
              <input
                type="tel"
                placeholder="Teléfono"
                className="input full-width"
                value={telefono}
                onChange={(e) => {
                  setTelefono(e.target.value);
                  checkTelefono(e.target.value);
                }}
              />
              {telefonoError && <span className="error-message">{telefonoError}</span>}
              <input
                type="password"
                placeholder="Contraseña"
                className="input full-width"
                value={passwordCliente}
                onChange={(e) => {
                  setPasswordCliente(e.target.value);
                  checkPassword(e.target.value, setPasswordError);
                }}
              />
              {passwordError && <span className="error-message">{passwordError}</span>}
            </div>

            {tildeError && <span className="error-message">{tildeError}</span>}

            <button
              className="button"
              onClick={handleAgregarSSO}
              disabled={ssoLoading || !!passwordError || passwordCliente === ''}
            >
              {ssoLoading ? 'Agregando...' : 'Agregar a SSO de México'}
            </button>

            {ssoMensaje && <span className="success-message">{ssoMensaje}</span>}
            {ssoError && <span className="error-message">{ssoError}</span>}
          </div>
        )}

        {encontrado === true && (
          <div className="container">
            <h2 className="subtitle">Actualizar contraseña en Sucursal Virtual</h2>
            <p><strong>Contraseña actual (encriptada):</strong> {ssoPasswordEncriptado}</p>

            <div className="new-client-form">
              <input
                type="password"
                placeholder="Ingrese nueva contraseña"
                className="input full-width"
                value={nuevaPassword}
                onChange={(e) => {
                  setNuevaPassword(e.target.value);
                  checkPassword(e.target.value, setNuevaPasswordError);
                }}
              />
              {nuevaPasswordError && <span className="error-message">{nuevaPasswordError}</span>}
            </div>

            <button
              className="button"
              onClick={handleActualizarPassword}
              disabled={updatePassLoading || !nuevaPassword || !!nuevaPasswordError}
            >
              {updatePassLoading ? 'Actualizando...' : 'Actualizar contraseña'}
            </button>

            {updatePassMensaje && <span className="success-message">{updatePassMensaje}</span>}
            {updatePassError && <span className="error-message">{updatePassError}</span>}
          </div>
        )}

        {dbEmail && dbPassword && (
          <div className="container">
            <h2 className="subtitle">Datos de acceso creados en Sucursal Virtual</h2>
            <p><strong>RUT:</strong> {dbRut}</p>
            <p><strong>Email:</strong> {dbEmail}</p>
            <p><strong>Contraseña:</strong> {dbPassword}</p>
          </div>
        )}

        {logs.length > 0 && (
          <div className="logs-box">
            <h3 className="logs-title">Logs de ejecución</h3>
            <div className="logs-content">
              {logs.map((line, idx) => (
                <div key={idx} className="log-line">{line}</div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;