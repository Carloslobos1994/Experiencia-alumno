package cl.duoc.experienciaalumno.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import cl.duoc.experienciaalumno.exception.ApiExceptions.AccesoDenegadoException;
import cl.duoc.experienciaalumno.model.Curso;
import cl.duoc.experienciaalumno.model.Rol;
import cl.duoc.experienciaalumno.model.Usuario;
import cl.duoc.experienciaalumno.repository.InscripcionRepository;
import cl.duoc.experienciaalumno.security.UsuarioAutenticado;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PermisosServiceTest {

    @Mock
    private InscripcionRepository inscripcionRepository;

    @InjectMocks
    private PermisosService permisosService;

    private Curso fullstack;
    private final UsuarioAutenticado admin = new UsuarioAutenticado(20L, "maria@adminduocuc.cl", Rol.ADMIN);
    private final UsuarioAutenticado mario = new UsuarioAutenticado(2L, "mario@profesorduocuc.cl", Rol.PROFESOR);
    private final UsuarioAutenticado dusty = new UsuarioAutenticado(3L, "dusty@profesorduocuc.cl", Rol.PROFESOR);
    private final UsuarioAutenticado carlos = new UsuarioAutenticado(4L, "carlos@duocuc.cl", Rol.ALUMNO);

    @BeforeEach
    void preparar() {
        Usuario profesor = new Usuario("Mario", "12.345.678-5", "mario@profesorduocuc.cl", "x", Rol.PROFESOR, null, null);
        profesor.setId(2L);
        fullstack = new Curso("DSY1104", "001V", "Desarrollo Fullstack II", profesor);
        fullstack.setId(1L);
    }

    @Test
    @DisplayName("Gestionar un curso: ADMIN y el profesor a cargo sí; otro profesor o un alumno no (403)")
    void gestionarCurso() {
        assertThat(permisosService.esProfesorDelCurso(fullstack, mario)).isTrue();
        assertThat(permisosService.esProfesorDelCurso(fullstack, dusty)).isFalse();
        assertThatCode(() -> permisosService.verificarGestionCurso(fullstack, admin)).doesNotThrowAnyException();
        assertThatCode(() -> permisosService.verificarGestionCurso(fullstack, mario)).doesNotThrowAnyException();
        assertThatThrownBy(() -> permisosService.verificarGestionCurso(fullstack, dusty))
                .isInstanceOf(AccesoDenegadoException.class);
        assertThatThrownBy(() -> permisosService.verificarGestionCurso(fullstack, carlos))
                .isInstanceOf(AccesoDenegadoException.class);
    }

    @Test
    @DisplayName("Ver un curso: ADMIN, el profesor a cargo o un alumno inscrito; el resto recibe 403")
    void verCurso() {
        when(inscripcionRepository.existsByAlumnoIdAndCursoId(4L, 1L)).thenReturn(true, false);

        assertThatCode(() -> permisosService.verificarVerCurso(fullstack, admin)).doesNotThrowAnyException();
        assertThatCode(() -> permisosService.verificarVerCurso(fullstack, mario)).doesNotThrowAnyException();
        assertThatCode(() -> permisosService.verificarVerCurso(fullstack, carlos)).doesNotThrowAnyException();
        assertThatThrownBy(() -> permisosService.verificarVerCurso(fullstack, carlos))
                .isInstanceOf(AccesoDenegadoException.class);
        assertThatThrownBy(() -> permisosService.verificarVerCurso(fullstack, dusty))
                .isInstanceOf(AccesoDenegadoException.class);
    }
}
