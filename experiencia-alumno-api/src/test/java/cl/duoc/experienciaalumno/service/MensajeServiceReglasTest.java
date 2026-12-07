package cl.duoc.experienciaalumno.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import cl.duoc.experienciaalumno.TestSeguridad;
import cl.duoc.experienciaalumno.dto.MensajeDto.MensajeRequest;
import cl.duoc.experienciaalumno.dto.MensajeDto.MensajeResponse;
import cl.duoc.experienciaalumno.dto.UsuarioDto.UsuarioResumen;
import cl.duoc.experienciaalumno.exception.ApiExceptions.AccesoDenegadoException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.RecursoNoEncontradoException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.ReglaNegocioException;
import cl.duoc.experienciaalumno.model.Curso;
import cl.duoc.experienciaalumno.model.Inscripcion;
import cl.duoc.experienciaalumno.model.Mensaje;
import cl.duoc.experienciaalumno.model.Rol;
import cl.duoc.experienciaalumno.model.Usuario;
import cl.duoc.experienciaalumno.repository.CursoRepository;
import cl.duoc.experienciaalumno.repository.InscripcionRepository;
import cl.duoc.experienciaalumno.repository.MensajeRepository;
import cl.duoc.experienciaalumno.repository.UsuarioRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** Bandeja, lectura y reglas de la mensajeria para Administracion y profesores. */
@ExtendWith(MockitoExtension.class)
class MensajeServiceReglasTest {

    @Mock
    private MensajeRepository mensajeRepository;
    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private InscripcionRepository inscripcionRepository;
    @Mock
    private CursoRepository cursoRepository;

    @InjectMocks
    private MensajeService mensajeService;

    private Usuario carlos;
    private Usuario marcelo;
    private Usuario mario;
    private Usuario maria;
    private Curso fullstack;
    private Mensaje deCarlosAMario;

    @BeforeEach
    void preparar() {
        carlos = usuario(1L, "Carlos", Rol.ALUMNO);
        marcelo = usuario(2L, "Marcelo", Rol.ALUMNO);
        mario = usuario(10L, "Mario", Rol.PROFESOR);
        maria = usuario(20L, "María", Rol.ADMIN);
        fullstack = new Curso("DSY1104", "001V", "Desarrollo Fullstack II", mario);
        fullstack.setId(100L);
        deCarlosAMario = new Mensaje(carlos, mario, "Consulta", "¿Se entrega en grupo?");
        deCarlosAMario.setId(50L);
    }

    @AfterEach
    void limpiar() {
        TestSeguridad.limpiar();
    }

    @Test
    @DisplayName("Bandeja: recibidos, enviados y conteo de no leídos del usuario autenticado")
    void bandeja() {
        TestSeguridad.autenticarComo(10L, Rol.PROFESOR);
        when(mensajeRepository.findByDestinatarioIdOrderByFechaEnvioDesc(10L)).thenReturn(List.of(deCarlosAMario));
        when(mensajeRepository.findByRemitenteIdOrderByFechaEnvioDesc(10L)).thenReturn(List.of());
        when(mensajeRepository.countByDestinatarioIdAndLeidoFalse(10L)).thenReturn(1L);

        assertThat(mensajeService.recibidos()).extracting(MensajeResponse::asunto).containsExactly("Consulta");
        assertThat(mensajeService.enviados()).isEmpty();
        assertThat(mensajeService.noLeidos().noLeidos()).isEqualTo(1L);
    }

    @Test
    @DisplayName("Obtener: solo el remitente o el destinatario pueden leer el mensaje")
    void obtener() {
        when(mensajeRepository.findById(50L)).thenReturn(Optional.of(deCarlosAMario));
        when(mensajeRepository.findById(99L)).thenReturn(Optional.empty());

        TestSeguridad.autenticarComo(1L, Rol.ALUMNO);
        assertThat(mensajeService.obtener(50L).cuerpo()).isEqualTo("¿Se entrega en grupo?");
        TestSeguridad.autenticarComo(10L, Rol.PROFESOR);
        assertThat(mensajeService.obtener(50L).remitenteNombre()).isEqualTo("Carlos");
        TestSeguridad.autenticarComo(2L, Rol.ALUMNO);
        assertThatThrownBy(() -> mensajeService.obtener(50L)).isInstanceOf(AccesoDenegadoException.class);
        assertThatThrownBy(() -> mensajeService.obtener(99L)).isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    @DisplayName("Marcar como leído: solo el destinatario")
    void marcarLeido() {
        when(mensajeRepository.findById(50L)).thenReturn(Optional.of(deCarlosAMario));

        TestSeguridad.autenticarComo(1L, Rol.ALUMNO);
        assertThatThrownBy(() -> mensajeService.marcarLeido(50L)).isInstanceOf(AccesoDenegadoException.class);
        TestSeguridad.autenticarComo(10L, Rol.PROFESOR);
        assertThat(mensajeService.marcarLeido(50L).leido()).isTrue();
    }

    @Test
    @DisplayName("Nadie puede enviarse un mensaje a sí mismo")
    void enviarseASiMismo() {
        TestSeguridad.autenticarComo(1L, Rol.ALUMNO);

        assertThatThrownBy(() -> mensajeService.enviar(new MensajeRequest(1L, "Hola", "Yo", null)))
                .isInstanceOf(ReglaNegocioException.class);
        verify(mensajeRepository, never()).save(any());
    }

    @Test
    @DisplayName("Administración tiene como contactos a todos los usuarios activos menos a sí misma")
    void contactosAdmin() {
        TestSeguridad.autenticarComo(20L, Rol.ADMIN);
        Usuario inactivo = usuario(3L, "Inactivo", Rol.ALUMNO);
        inactivo.setActivo(false);
        when(usuarioRepository.findAllByOrderByRolAscNombreAsc()).thenReturn(List.of(maria, mario, carlos, inactivo));

        assertThat(mensajeService.contactos()).extracting(UsuarioResumen::nombre).containsExactly("Mario", "Carlos");
    }

    @Test
    @DisplayName("El profesor escribe a Administración y a los alumnos de sus cursos, y puede responder un mensaje")
    void profesorResponde() {
        TestSeguridad.autenticarComo(10L, Rol.PROFESOR);
        when(usuarioRepository.findByRolAndActivoTrueOrderByNombreAsc(Rol.ADMIN)).thenReturn(List.of(maria));
        when(cursoRepository.findByProfesorIdOrderByNombreAsc(10L)).thenReturn(List.of(fullstack));
        when(inscripcionRepository.findByCursoIdOrderByAlumnoNombreAsc(100L))
                .thenReturn(List.of(new Inscripcion(carlos, fullstack), new Inscripcion(marcelo, fullstack)));
        when(usuarioRepository.findById(10L)).thenReturn(Optional.of(mario));
        when(usuarioRepository.findById(1L)).thenReturn(Optional.of(carlos));
        when(mensajeRepository.findById(50L)).thenReturn(Optional.of(deCarlosAMario));
        when(mensajeRepository.save(any(Mensaje.class))).thenAnswer(inv -> inv.getArgument(0));

        MensajeResponse respuesta = mensajeService.enviar(new MensajeRequest(1L, " RE: Consulta ", " Sí, en grupo ", 50L));

        assertThat(respuesta.asunto()).isEqualTo("RE: Consulta");
        assertThat(respuesta.cuerpo()).isEqualTo("Sí, en grupo");
        assertThat(respuesta.respuestaAId()).isEqualTo(50L);
    }

    @Test
    @DisplayName("Enviar a un destinatario inexistente responde 404")
    void destinatarioInexistente() {
        TestSeguridad.autenticarComo(10L, Rol.PROFESOR);
        when(usuarioRepository.findById(10L)).thenReturn(Optional.of(mario));
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> mensajeService.enviar(new MensajeRequest(99L, "Hola", "x", null)))
                .isInstanceOf(RecursoNoEncontradoException.class);
    }

    private static Usuario usuario(Long id, String nombre, Rol rol) {
        Usuario u = new Usuario(nombre, id + "-0", nombre.toLowerCase() + "@duocuc.cl", "x", rol, null, null);
        u.setId(id);
        return u;
    }
}
