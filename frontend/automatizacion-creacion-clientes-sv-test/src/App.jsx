import './App.css';
import { useState, useEffect } from 'react';
import { URL_AUTOMATIZACIONES_QA } from "./config";

function createEmptyRow() {
  return {
    id: Date.now() + Math.random(),
    rut: '',
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    password: '',
    checked: false,
    existeEnSSO: null,
    loading: false,
    status: '',
    statusType: '',
  };
}

/* --- Iconos y Marcas --- */
function IconClaro({ color = '#fff' }) {
  return (
    <span className="claro-logo" style={{ color }}>
      Claro<span className="claro-mark" />
    </span>
  );
}

function IconHelp() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9.2 9.3a2.8 2.8 0 1 1 3.9 2.6c-.9.4-1.4 1-1.4 1.9v.3" strokeLinecap="round" />
      <circle cx="12" cy="16.7" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconUserCircle() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="10" r="3" />
      <path d="M6.2 18.2C7.3 16 9.4 14.5 12 14.5s4.7 1.5 5.8 3.7" strokeLinecap="round" />
    </svg>
  );
}

function IconChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e2001a" strokeWidth="2">
      <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUserPlus() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#e2001a" strokeWidth="1.6">
      <circle cx="10" cy="8" r="3.5" />
      <path d="M3.5 20c1.3-3.8 3.7-5.8 6.5-5.8s5.2 2 6.5 5.8" strokeLinecap="round" />
      <path d="M19 8v4M17 10h4" strokeLinecap="round" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

function IconMinus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2.2">
      <path d="M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

function IconRefresh() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e2001a" strokeWidth="1.8">
      <path d="M4 9a8 8 0 0 1 14-4.9M20 4v5h-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 15a8 8 0 0 1-14 4.9M4 20v-5h5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e2001a" strokeWidth="1.8">
      <path d="M12 20.5s-7.5-4.6-9.7-9A5.3 5.3 0 0 1 12 6.5a5.3 5.3 0 0 1 9.7 5c-2.2 4.4-9.7 9-9.7 9z" strokeLinejoin="round" />
    </svg>
  );
}

function IconStar() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e2001a" strokeWidth="1.8">
      <path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.6-4.1 6.1-.6L12 3z" strokeLinejoin="round" />
    </svg>
  );
}

function IconCheckCircle() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e2001a" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M8 12.3l2.6 2.6L16.2 9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function App() {
  const [rows, setRows] = useState([createEmptyRow()]);
  const [logs, setLogs] = useState([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const vengoDelPortal = new URLSearchParams(window.location.search).get('auth') === '1';
    const selloVivo = sessionStorage.getItem('sv_sesion') === '1';

    if (vengoDelPortal) {
      sessionStorage.setItem('sv_sesion', '1');
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }
    if (selloVivo) {
      return;
    }
    window.location.href = 'http://10.41.3.55:8087/';
  }, []);

  const updateRow = (id, updates) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const addRow = () => {
    setRows(prev => [...prev, createEmptyRow()]);
  };

  const removeRow = (id) => {
    setRows(prev => prev.length > 1 ? prev.filter(r => r.id !== id) : prev);
  };

  const handleRutChange = (id, rawValue) => {
    let value = rawValue.replace(/\./g, '').replace(/-/g, '');
    value = value.replace(/[^0-9kK]/g, '');

    if (value.length < 2) {
      updateRow(id, { rut: value, existeEnSSO: null, status: '' });
      return;
    }

    let body = value.slice(0, -1);
    let dv = value.slice(-1).toUpperCase();
    const formatted = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv;
    updateRow(id, { rut: formatted, existeEnSSO: null, status: '' });
  };

  const isRutValid = (rut) => {
    if (!rut || rut.trim() === '') return { valid: false, error: '' };
    let clean = rut.replace(/\./g, '').replace(/-/g, '');
    if (clean.length < 2) return { valid: false, error: 'RUT incompleto' };

    let body = clean.slice(0, -1);
    let dv = clean.slice(-1).toUpperCase();
    let suma = 0, multiplo = 2;
    for (let i = body.length - 1; i >= 0; i--) {
      suma += parseInt(body.charAt(i)) * multiplo;
      multiplo = multiplo === 7 ? 2 : multiplo + 1;
    }
    let expected = 11 - (suma % 11);
    let calc = expected === 11 ? '0' : (expected === 10 ? 'K' : expected.toString());
    if (calc !== dv) return { valid: false, error: 'RUT inválido' };
    return { valid: true, error: '' };
  };

  const handleRutBlur = async (id) => {
    const row = rows.find(r => r.id === id);
    if (!row || !row.rut.trim()) return;

    const { valid, error } = isRutValid(row.rut);
    if (!valid) {
      updateRow(id, { status: error, statusType: 'error' });
      return;
    }

    updateRow(id, { loading: true, status: 'Buscando en SSO...', statusType: 'info' });

    try {
      const response = await fetch('/api/clientes/buscar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rut: row.rut })
      });
      const data = await response.json();

      if (data.logs) setLogs(prev => [...prev, ...data.logs]);

      if (data.success && data.encontrado) {
        updateRow(id, {
          nombre: data.sso_nombre || '',
          apellido: data.sso_apellido || '',
          email: data.sso_email || '',
          telefono: data.sso_telefono || '',
          password: '',
          existeEnSSO: true,
          loading: false,
          status: 'Cliente encontrado en SSO. Ingrese nueva contraseña.',
          statusType: 'success',
        });
      } else if (data.success && !data.encontrado) {
        updateRow(id, {
          nombre: '', apellido: '', email: '', telefono: '', password: '',
          existeEnSSO: false,
          loading: false,
          status: 'Cliente no existe en SSO. Complete los datos.',
          statusType: 'info',
        });
      } else {
        updateRow(id, {
          loading: false,
          status: data.error || 'Error al buscar',
          statusType: 'error',
        });
      }
    } catch (err) {
      updateRow(id, { loading: false, status: 'Error de conexión', statusType: 'error' });
    }
  };

  const hasTildes = (value) => /[áéíóúÁÉÍÓÚñÑ]/.test(value);
  const isTelefonoValid = (value) => value === '' || /^56\d{9}$/.test(value);
  const isPasswordValid = (value) => value === '' || (value.length >= 8 && value.length <= 16);

  const isRowReady = (row) => {
    if (row.existeEnSSO === null) return false;
    if (!row.rut || !row.nombre || !row.apellido || !row.email || !row.telefono || !row.password) return false;
    if (hasTildes(row.nombre) || hasTildes(row.apellido)) return false;
    if (!isTelefonoValid(row.telefono)) return false;
    if (!isPasswordValid(row.password) || row.password === '') return false;
    return true;
  };

  const checkedAndReady = rows.filter(r => r.checked && isRowReady(r));
  const allChecked = rows.length > 0 && rows.every(r => r.checked);

  const toggleAllRows = (checked) => {
    setRows(prev => prev.map(row => ({ ...row, checked })));
  };

  const handleProcessSelected = async () => {
    const selected = rows.filter(r => r.checked && r.existeEnSSO !== null);
    if (selected.length === 0) return;

    setProcessing(true);

    for (const row of selected) {
      updateRow(row.id, { status: 'Procesando...', statusType: 'info' });

      try {
        let response, data;

        if (row.existeEnSSO === false) {
          response = await fetch('/api/clientes/agregar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              rut: row.rut,
              nombre: row.nombre,
              apellido: row.apellido,
              email: row.email,
              telefono: row.telefono,
              password: row.password
            })
          });
        } else {
          response = await fetch('/api/clientes/actualizar-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              rut: row.rut,
              email: row.email,
              password: row.password
            })
          });
        }

        data = await response.json();
        if (data.logs) setLogs(prev => [...prev, ...data.logs]);

        if (data.success) {
          const msg = row.existeEnSSO === false
            ? `Creado en SSO y Sucursal Virtual (Email: ${data.db_email}, Pass: ${data.db_password})`
            : `Actualizado en Sucursal Virtual (Email: ${data.db_email}, Pass: ${data.db_password})`;
          updateRow(row.id, { status: msg, statusType: 'success' });
        } else {
          updateRow(row.id, { status: data.error || 'Error al procesar', statusType: 'error' });
        }
      } catch (err) {
        updateRow(row.id, { status: 'Error de conexión', statusType: 'error' });
      }
    }

    setProcessing(false);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <IconClaro />
          <span className="topbar-sep" />
          <div className="topbar-titles">
            <h2>Portal de Automatización QA</h2>
            <p>Gestión de Validaciones y Procesos Automatizados</p>
          </div>
        </div>
      </header>

      <div className="content-wrap">
        <button
          className="btn-volver"
          onClick={() => window.location.href = URL_AUTOMATIZACIONES_QA}
        >
          <IconArrowLeft /> Volver
        </button>

        <section className="panel main-panel">
          <div className="panel-heading">
            <div className="icon-circle"><IconUserPlus /></div>
            <h1>Creación de clientes en SV Test</h1>
            <p className="subtitle">Ingrese los datos para crear uno o más clientes en Sucursal Virtual Test.</p>
          </div>

          <div className="table-wrapper">
            <table className="client-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={(e) => toggleAllRows(e.target.checked)}
                      title={allChecked ? "Deseleccionar todos" : "Seleccionar todos"}
                    />
                  </th>
                  <th className="col-rut">RUT</th>
                  <th className="col-nombre">Nombre</th>
                  <th className="col-apellido">Apellido</th>
                  <th className="col-email">Email</th>
                  <th className="col-telefono">Teléfono</th>
                  <th className="col-password">Contraseña</th>
                  <th className="col-actions">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className={row.loading ? 'row-loading' : ''}>
                    <td className="col-check">
                      <input
                        type="checkbox"
                        checked={row.checked}
                        onChange={(e) => updateRow(row.id, { checked: e.target.checked })}
                      />
                    </td>
                    <td className="col-rut">
                      <input
                        type="text"
                        placeholder="12.345.678-9"
                        className="table-input"
                        value={row.rut}
                        onChange={(e) => handleRutChange(row.id, e.target.value)}
                        onBlur={() => handleRutBlur(row.id)}
                        disabled={row.loading || processing}
                      />
                    </td>
                    <td className="col-nombre">
                      <input
                        type="text"
                        placeholder="Nombre"
                        className={`table-input ${hasTildes(row.nombre) ? 'input-error' : ''}`}
                        value={row.nombre}
                        onChange={(e) => updateRow(row.id, { nombre: e.target.value })}
                        disabled={row.loading || processing}
                      />
                    </td>
                    <td className="col-apellido">
                      <input
                        type="text"
                        placeholder="Apellido"
                        className={`table-input ${hasTildes(row.apellido) ? 'input-error' : ''}`}
                        value={row.apellido}
                        onChange={(e) => updateRow(row.id, { apellido: e.target.value })}
                        disabled={row.loading || processing}
                      />
                    </td>
                    <td className="col-email">
                      <input
                        type="email"
                        placeholder="email@ejemplo.cl"
                        className="table-input"
                        value={row.email}
                        onChange={(e) => updateRow(row.id, { email: e.target.value })}
                        disabled={row.loading || processing}
                      />
                    </td>
                    <td className="col-telefono">
                      <input
                        type="tel"
                        placeholder="56912345678"
                        className={`table-input ${row.telefono && !isTelefonoValid(row.telefono) ? 'input-error' : ''}`}
                        value={row.telefono}
                        onChange={(e) => updateRow(row.id, { telefono: e.target.value })}
                        disabled={row.loading || processing}
                      />
                    </td>
                    <td className="col-password">
                      <input
                        type="text"
                        placeholder="8-16 caracteres"
                        className={`table-input ${row.password && !isPasswordValid(row.password) ? 'input-error' : ''}`}
                        value={row.password}
                        onChange={(e) => updateRow(row.id, { password: e.target.value })}
                        disabled={row.loading || processing}
                      />
                    </td>
                    <td className="col-actions">
                      <button className="btn-add" onClick={addRow} disabled={processing} title="Añadir fila"><IconPlus /></button>
                      <button
                        className="btn-remove"
                        onClick={() => removeRow(row.id)}
                        disabled={rows.length <= 1 || processing}
                        title="Eliminar fila"
                      ><IconMinus /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rows.some(r => r.status) && (
            <div className="status-list">
              {rows.filter(r => r.status).map(row => (
                <div key={row.id} className={`status-item status-${row.statusType}`}>
                  <strong>{row.rut || 'Sin RUT'}:</strong> {row.status}
                </div>
              ))}
            </div>
          )}

          {rows.some(r => hasTildes(r.nombre) || hasTildes(r.apellido)) && (
            <span className="error-message">No se pueden ingresar caracteres con tilde ni ñ</span>
          )}
          {rows.some(r => r.telefono && !isTelefonoValid(r.telefono)) && (
            <span className="error-message">El teléfono debe tener 11 dígitos y comenzar con 56</span>
          )}
          {rows.some(r => r.password && !isPasswordValid(r.password)) && (
            <span className="error-message">La contraseña debe tener entre 8 y 16 caracteres</span>
          )}

          <button
            className="btn-process"
            onClick={handleProcessSelected}
            disabled={processing || checkedAndReady.length === 0}
          >
            <IconPlus />
            {processing
              ? 'Procesando...'
              : `Crear/Actualizar ${checkedAndReady.length} cliente(s) en Sucursal Virtual`}
          </button>
        </section>

        {logs.length > 0 && (
          <section className="panel logs-panel">
            <h3 className="panel-title">Logs de ejecución</h3>
            <div className="logs-content">
              {logs.map((line, idx) => (
                <div key={idx} className="log-line">{line}</div>
              ))}
            </div>
          </section>
        )}

        <section className="panel trust-panel">
          <div className="trust-item">
            <div className="trust-icon-circle"><IconRefresh /></div>
            <div>
              <h4>Agilidad</h4>
              <p>Procesos más rápidos y eficientes.</p>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon-circle"><IconHeart /></div>
            <div>
              <h4>Pasión</h4>
              <p>Comprometidos con nuestros clientes.</p>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon-circle"><IconStar /></div>
            <div>
              <h4>Excelencia</h4>
              <p>Calidad en cada acción que realizamos.</p>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon-circle"><IconCheckCircle /></div>
            <div>
              <h4>Eficiencia</h4>
              <p>Optimizamos recursos para mejores resultados.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;