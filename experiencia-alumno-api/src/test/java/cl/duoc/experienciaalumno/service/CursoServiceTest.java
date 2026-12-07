package cl.duoc.experienciaalumno.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import cl.duoc.experienciaalumno.TestSeguridad;
import cl.duoc.experienciaalumno.dto.AcademicoDto.CursoRequest;
import cl.duoc.experienciaalumno.dto.AcademicoDto.CursoResponse;
import cl.duoc.experienciaalumno.exception.ApiExceptions.ConflictoException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.RecursoNoEncontradoException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.ReglaNegocioException;
import cl.duoc.experienciaalumno.model.Curso;
import cl.duoc.experienciaalumno.model.Inscripcion;
import cl.duoc.experienciaalumno.model.Rol;
import cl.duoc.experienciaalumno.model.Usuario;
import cl.duoc.experienciaalumno.repository.CursoRepository;
import cl.duoc.experienciaalumno.repository.EncuestaRepository;
import cl.duoc.experienciaalumno.repository.EvaluacionRepository;
import cl.duoc.experienciaalumno.repository.InscripcionRepository;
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

@ExtendWith(MockitoExtension.class)
class CursoServiceTest {

    @Mock
    private CursoRepository cursoRepository;
    @Mock
    private InscripcionRepository inscripcionRepository;
    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private EvaluacionRepository evaluacionRepository;
    @Mock
    private EncuestaRepository encuestaRepository;
    @Mock
    private PermisosService permisosService;

    @InjectMocks
    private CursoService cursoService;

    private Usuario mario;
    private Usuario carlos;
    private Curso fullstack;
    private Curso moviles;

    @BeforeEach
    void preparar() {
        mario = new Usuario("Mario Huerta", "12.345.678-5", "mario@profesorduocuc.cl", "x", Rol.PROFESOR, null, "Plaza Oeste");
        mario.setId(2L);
        carlos = new Usuario("Carlos Lobos", "11.111.111-1", "carlos@duocuc.cl", "x", Rol.ALUMNO, "Analista", "Plaza Oeste");
        carlos.setId(4L);
        fullstack = new Curso("DSY1104", "001V", "Desarrollo Fullstack II", mario);
        fullstack.setId(1L);
        moviles = new Curso("DSY1105", "002V", "Aplicaciones Móviles", mario);
        moviles.setId(2L);
    }

    @AfterEach
    void limpiar() {
        TestSeguridad.limpiar();
    }

    @Test
    @DisplayName("Listar: ADMIN ve todos los cursos")
    void listarAdmin() {
        TestSeguridad.autenticarComo(20L, Rol.ADMIN);
        when(cursoRepository.findAllByOrderByNombreAsc()).thenReturn(List.of(fullstack, moviles));

        assertThat(cursoService.listar()).extracting(CursoResponse::codigo).containsExactly("DSY1104", "DSY1105");
    }

    @Test
    @DisplayName("Listar: PROFESOR ve solo los cursos que dicta")
    void listarProfesor() {
        TestSeguridad.autenticarComo(2L, Rol.PROFESOR);
        when(cursoRepository.findByProfesorIdOrderByNombreAsc(2L)).thenReturn(List.of(fullstack));

        assertThat(cursoService.listar()).hasSize(1);
        verify(cursoRepository, never()).findAllByOrderByNombreAsc();
    }

    @Test
    @DisplayName("Listar: ALUMNO ve sus cursos inscritos ordenados por nombre")
    void listarAlumno() {
        TestSeguridad.autenticarComo(4L, Rol.ALUMNO);
        when(inscripcionRepository.findByAlumnoId(4L))
                .thenReturn(List.of(new Inscripcion(carlos, fullstack), new Inscripcion(carlos, moviles)));
        when(inscripcionRepository.countByCursoId(any())).thenReturn(4L);

        List<CursoResponse> cursos = cursoService.listar();

        assertThat(cursos).extracting(CursoResponse::nombre).containsExactly("Aplicaciones Móviles", "Desarrollo Fullstack II");
        assertThat(cursos.get(0).totalAlumnos()).isEqualTo(4L);
    }

    @Test
    @DisplayName("Obtener: verifica el permiso de ver el curso; si no existe responde 404")
    void obtener() {
        TestSeguridad.autenticarComo(20L, Rol.ADMIN);
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(fullstack));
        when(cursoRepository.findById(9L)).thenReturn(Optional.empty());

        assertThat(cursoService.obtener(1L).nombre()).isEqualTo("Desarrollo Fullstack II");
        verify(permisosService).verificarVerCurso(any(), any());
        assertThatThrownBy(() -> cursoService.obtener(9L)).isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    @DisplayName("Crear: normaliza código y sección en mayúsculas")
    void crear() {
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(mario));
        when(cursoRepository.save(any(Curso.class))).thenAnswer(inv -> inv.getArgument(0));

        CursoResponse creado = cursoService.crear(new CursoRequest(" bdy1103 ", "003d", " Base de Datos ", 2L));

        assertThat(creado.codigo()).isEqualTo("BDY1103");
        assertThat(creado.seccion()).isEqualTo("003D");
        assertThat(creado.nombre()).isEqualTo("Base de Datos");
        assertThat(creado.profesorNombre()).isEqualTo("Mario Huerta");
    }

    @Test
    @DisplayName("Crear: código + sección repetidos responde 409")
    void crearDuplicado() {
        when(cursoRepository.existsByCodigoIgnoreCaseAndSeccionIgnoreCase("DSY1104", "001V")).thenReturn(true);

        assertThatThrownBy(() -> cursoService.crear(new CursoRequest("DSY1104", "001V", "Otro", 2L)))
                .isInstanceOf(ConflictoException.class);
        verify(cursoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Crear: el profesor debe existir y tener rol PROFESOR")
    void crearConProfesorInvalido() {
        when(usuarioRepository.findById(4L)).thenReturn(Optional.of(carlos));
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cursoService.crear(new CursoRequest("BDY1103", "001", "Base de Datos", 4L)))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("rol PROFESOR");
        assertThatThrownBy(() -> cursoService.crear(new CursoRequest("BDY1103", "001", "Base de Datos", 99L)))
                .isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    @DisplayName("Actualizar: cambia los datos; si cambia a una clave existente responde 409")
    void actualizar() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(fullstack));
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(mario));

        CursoResponse editado = cursoService.actualizar(1L, new CursoRequest("dsy1104", "001v", "Fullstack II", 2L));
        assertThat(editado.nombre()).isEqualTo("Fullstack II");

        when(cursoRepository.existsByCodigoIgnoreCaseAndSeccionIgnoreCase("DSY1105", "002V")).thenReturn(true);
        assertThatThrownBy(() -> cursoService.actualizar(1L, new CursoRequest("DSY1105", "002V", "X", 2L)))
                .isInstanceOf(ConflictoException.class);
    }

    @Test
    @DisplayName("Eliminar: no se puede si tiene evaluaciones o encuestas; si no, borra inscripciones y curso")
    void eliminar() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(fullstack));
        when(cursoRepository.findById(2L)).thenReturn(Optional.of(moviles));
        when(evaluacionRepository.existsByCursoId(1L)).thenReturn(true);
        when(evaluacionRepository.existsByCursoId(2L)).thenReturn(false);
        when(encuestaRepository.existsByCursoId(2L)).thenReturn(false);
        when(inscripcionRepository.findByCursoIdOrderByAlumnoNombreAsc(2L)).thenReturn(List.of());

        assertThatThrownBy(() -> cursoService.eliminar(1L)).isInstanceOf(ReglaNegocioException.class);
        cursoService.eliminar(2L);
        verify(cursoRepository).delete(moviles);
        verify(cursoRepository, never()).delete(fullstack);
    }

    @Test
    @DisplayName("Alumnos del curso: verifica que quien consulta gestione el curso")
    void alumnos() {
        TestSeguridad.autenticarComo(2L, Rol.PROFESOR);
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(fullstack));
        when(inscripcionRepository.findByCursoIdOrderByAlumnoNombreAsc(1L)).thenReturn(List.of(new Inscripcion(carlos, fullstack)));

        assertThat(cursoService.alumnos(1L)).extracting(u -> u.email()).containsExactly("carlos@duocuc.cl");
        verify(permisosService).verificarGestionCurso(any(), any());
    }

    @Test
    @DisplayName("Inscribir: solo alumnos, sin duplicados y el alumno debe existir")
    void inscribir() {
        when(cursoRepository.findById(1L)).thenReturn(Optional.of(fullstack));
        when(usuarioRepository.findById(4L)).thenReturn(Optional.of(carlos));
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(mario));
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());
        when(inscripcionRepository.existsByAlumnoIdAndCursoId(4L, 1L)).thenReturn(false, true);

        cursoService.inscribir(1L, 4L);
        verify(inscripcionRepository).save(any(Inscripcion.class));

        assertThatThrownBy(() -> cursoService.inscribir(1L, 4L))
                .isInstanceOf(ConflictoException.class)
                .hasMessageContaining("ya está inscrito");
        assertThatThrownBy(() -> cursoService.inscribir(1L, 2L))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("rol ALUMNO");
        assertThatThrownBy(() -> cursoService.inscribir(1L, 99L))
                .isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    @DisplayName("Desinscribir: borra la inscripción; si no existe responde 404")
    void desinscribir() {
        Inscripcion inscripcion = new Inscripcion(carlos, fullstack);
        when(inscripcionRepository.findByAlumnoIdAndCursoId(4L, 1L)).thenReturn(Optional.of(inscripcion));
        when(inscripcionRepository.findByAlumnoIdAndCursoId(5L, 1L)).thenReturn(Optional.empty());

        cursoService.desinscribir(1L, 4L);
        verify(inscripcionRepository).delete(inscripcion);
        assertThatThrownBy(() -> cursoService.desinscribir(1L, 5L)).isInstanceOf(RecursoNoEncontradoException.class);
    }
}
