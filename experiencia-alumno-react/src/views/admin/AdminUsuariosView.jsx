// src/views/admin/AdminUsuariosView.jsx
// CRUD de usuarios (solo ADMIN): crear, editar y desactivar alumnos, profesores y personal.
import { useState } from 'react';
import { Button, Card, Container, Form, Modal, Table } from 'react-bootstrap';
import { useDatos } from '../../hooks/useDatos';
import { usuariosService } from '../../api/servicios';
import { mensajeError } from '../../utils/errores';
import { cuerpoDesdeRut, cuerpoRut, rutCompleto } from '../../utils/validaciones';
import { NOMBRE_ROL } from '../../utils/permisos';
import Cargando from '../../components/atoms/Cargando';
import AlertaMensaje from '../../components/atoms/AlertaMensaje';
import BadgeEstado from '../../components/atoms/BadgeEstado';
import BadgeRol from '../../components/atoms/BadgeRol';
import EncabezadoPagina from '../../components/molecules/EncabezadoPagina';
import Avatar from '../../components/atoms/Avatar';
import FormularioUsuario from '../../components/organisms/FormularioUsuario';

const USUARIO_VACIO = { nombre: '', rut: '', email: '', password: '', rol: 'ALUMNO', carrera: 'Analista Programador', sede: 'Plaza Oeste', activo: true, fotoUrl: '' };

function AdminUsuariosView() {
  const [filtroRol, setFiltroRol] = useState('');
  const { datos: usuarios, cargando, error, recargar } = useDatos(() => usuariosService.listar(filtroRol || undefined), [filtroRol]);
  const [formulario, setFormulario] = useState(null);
  const [errorForm, setErrorForm] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [errorAccion, setErrorAccion] = useState(null);

  const abrir = (usuario) => {
    setErrorForm(null);
    setFormulario(usuario
      ? { ...usuario, rut: cuerpoDesdeRut(usuario.rut), rutOriginal: usuario.rut, password: '', carrera: usuario.carrera ?? '', sede: usuario.sede ?? '', fotoUrl: usuario.fotoUrl ?? '' }
      : { ...USUARIO_VACIO });
  };

  // Recibe los valores ya validados por FormularioUsuario
  const guardar = async (valores) => {
    setErrorForm(null);
    // Solo los campos que espera UsuarioRequest en el backend (password vacio = no cambiar)
    const datos = {
      nombre: valores.nombre.trim(),
      // Si al editar no se cambio el RUT se mantiene el guardado; si no, se arma completo con su digito
      rut: valores.rutOriginal && cuerpoRut(valores.rut) === cuerpoDesdeRut(valores.rutOriginal)
        ? valores.rutOriginal
        : rutCompleto(valores.rut),
      email: valores.email.trim().toLowerCase(),
      password: valores.password || null,
      rol: valores.rol,
      carrera: valores.carrera || null,
      sede: valores.sede || null,
      activo: valores.activo,
      fotoUrl: valores.fotoUrl || null,
    };
    try {
      if (formulario.id) {
        await usuariosService.actualizar(formulario.id, datos);
        setAviso(`Usuario ${datos.nombre} actualizado`);
      } else {
        await usuariosService.crear(datos);
        setAviso(`Usuario ${datos.nombre} creado`);
      }
      setFormulario(null);
      recargar();
    } catch (e) {
      setErrorForm(mensajeError(e));
    }
  };

  const desactivar = async (usuario) => {
    if (!window.confirm(`¿Desactivar la cuenta de ${usuario.nombre}? Conservará su historial.`)) {
      return;
    }
    setErrorAccion(null);
    try {
      await usuariosService.desactivar(usuario.id);
      setAviso(`Cuenta de ${usuario.nombre} desactivada`);
      recargar();
    } catch (e) {
      setErrorAccion(mensajeError(e));
    }
  };

  return (
    <Container className="my-4">
      <EncabezadoPagina titulo="Gestión de Usuarios" subtitulo="Alumnos, profesores y personal de Administración">
        <Form.Select aria-label="Filtrar por rol" value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)} style={{ width: '200px' }}>
          <option value="">Todos los roles</option>
          {Object.entries(NOMBRE_ROL).map(([valor, texto]) => (
            <option key={valor} value={valor}>{texto}</option>
          ))}
        </Form.Select>
        <Button variant="primary" className="fw-bold" onClick={() => abrir(null)}>Nuevo usuario</Button>
      </EncabezadoPagina>
      <AlertaMensaje mensaje={error} />
      <AlertaMensaje mensaje={errorAccion} onCerrar={() => setErrorAccion(null)} />
      <AlertaMensaje mensaje={aviso} variante="success" onCerrar={() => setAviso(null)} />

      {cargando ? (
        <Cargando />
      ) : (
        <Card className="shadow-sm border-0 p-3 rounded-3">
          <Table responsive hover className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Nombre</th>
                <th>RUT</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios?.map((u) => (
                <tr key={u.id}>
                  <td className="fw-semibold">
                    <span className="d-inline-flex align-items-center gap-2">
                      <Avatar nombre={u.nombre} fotoUrl={u.fotoUrl} tamano={32} borde={false} />
                      {u.nombre}
                    </span>
                  </td>
                  <td>{u.rut}</td>
                  <td>{u.email}</td>
                  <td><BadgeRol rol={u.rol} /></td>
                  <td><BadgeEstado estado={u.activo ? 'ACTIVO' : 'INACTIVO'} /></td>
                  <td className="text-end text-nowrap">
                    <Button size="sm" variant="warning" className="me-1" onClick={() => abrir(u)}>Editar</Button>
                    {u.activo && <Button size="sm" variant="danger" onClick={() => desactivar(u)}>Desactivar</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Modal show={Boolean(formulario)} onHide={() => setFormulario(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5 fw-bold text-primary">{formulario?.id ? 'Editar usuario' : 'Nuevo usuario'}</Modal.Title>
        </Modal.Header>
        {formulario && (
          <FormularioUsuario key={formulario.id ?? 'nuevo'} inicial={formulario} error={errorForm}
            onCancelar={() => setFormulario(null)} onGuardar={guardar} />
        )}
      </Modal>
    </Container>
  );
}

export default AdminUsuariosView;
