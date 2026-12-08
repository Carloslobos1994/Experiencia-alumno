package cl.duoc.experienciaalumno.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import cl.duoc.experienciaalumno.TestSeguridad;
import cl.duoc.experienciaalumno.dto.AuthDto.LoginRequest;
import cl.duoc.experienciaalumno.dto.AuthDto.RefreshRequest;
import cl.duoc.experienciaalumno.dto.AuthDto.TokenResponse;
import cl.duoc.experienciaalumno.exception.ApiExceptions.CredencialesInvalidasException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.RecursoNoEncontradoException;
import cl.duoc.experienciaalumno.model.Rol;
import cl.duoc.experienciaalumno.model.Usuario;
import cl.duoc.experienciaalumno.repository.UsuarioRepository;
import cl.duoc.experienciaalumno.security.JwtService;
import cl.duoc.experienciaalumno.security.UsuarioAutenticado;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private Usuario carlos;

    @BeforeEach
    void preparar() {
        carlos = new Usuario("Carlos Lobos", "11.111.111-1", "carlos@duocuc.cl", "hash", Rol.ALUMNO, "Analista", "Plaza Oeste");
        carlos.setId(4L);
    }

    @AfterEach
    void limpiar() {
        TestSeguridad.limpiar();
    }

    @Test
    @DisplayName("Login correcto: entrega accessToken, refreshToken y los datos del usuario")
    void loginCorrecto() {
        when(usuarioRepository.findByEmailIgnoreCase("carlos@duocuc.cl")).thenReturn(Optional.of(carlos));
        when(passwordEncoder.matches("Duoc2026!", "hash")).thenReturn(true);
        when(jwtService.generarAccessToken(carlos)).thenReturn("access");
        when(jwtService.generarRefreshToken(carlos)).thenReturn("refresh");
        when(jwtService.getAccessExpiracionSegundos()).thenReturn(900L);

        TokenResponse tokens = authService.login(new LoginRequest(" carlos@duocuc.cl ", "Duoc2026!"));

        assertThat(tokens.accessToken()).isEqualTo("access");
        assertThat(tokens.refreshToken()).isEqualTo("refresh");
        assertThat(tokens.tipo()).isEqualTo("Bearer");
        assertThat(tokens.expiraEnSegundos()).isEqualTo(900L);
        assertThat(tokens.usuario().email()).isEqualTo("carlos@duocuc.cl");
    }

    @Test
    @DisplayName("Login: correo inexistente y contraseña incorrecta dan el mismo mensaje (401)")
    void loginIncorrecto() {
        when(usuarioRepository.findByEmailIgnoreCase("nadie@duocuc.cl")).thenReturn(Optional.empty());
        when(usuarioRepository.findByEmailIgnoreCase("carlos@duocuc.cl")).thenReturn(Optional.of(carlos));
        when(passwordEncoder.matches("mala", "hash")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("nadie@duocuc.cl", "x")))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessage("Correo o contraseña incorrectos");
        assertThatThrownBy(() -> authService.login(new LoginRequest("carlos@duocuc.cl", "mala")))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessage("Correo o contraseña incorrectos");
    }

    @Test
    @DisplayName("Login: una cuenta desactivada no puede entrar")
    void loginCuentaDesactivada() {
        carlos.setActivo(false);
        when(usuarioRepository.findByEmailIgnoreCase("carlos@duocuc.cl")).thenReturn(Optional.of(carlos));
        when(passwordEncoder.matches("Duoc2026!", "hash")).thenReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginRequest("carlos@duocuc.cl", "Duoc2026!")))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessageContaining("desactivada");
    }

    @Test
    @DisplayName("Refresh: con un refreshToken válido entrega tokens nuevos")
    void refreshValido() {
        UsuarioAutenticado datos = new UsuarioAutenticado(4L, "carlos@duocuc.cl", Rol.ALUMNO);
        when(jwtService.validar("refresh-ok", JwtService.TIPO_REFRESH)).thenReturn(Optional.of(datos));
        when(usuarioRepository.findById(4L)).thenReturn(Optional.of(carlos));
        when(jwtService.generarAccessToken(carlos)).thenReturn("access-2");
        when(jwtService.generarRefreshToken(carlos)).thenReturn("refresh-2");

        assertThat(authService.refresh(new RefreshRequest("refresh-ok")).accessToken()).isEqualTo("access-2");
    }

    @Test
    @DisplayName("Refresh: token vencido o usuario desactivado responden 401")
    void refreshInvalido() {
        UsuarioAutenticado datos = new UsuarioAutenticado(4L, "carlos@duocuc.cl", Rol.ALUMNO);
        when(jwtService.validar("vencido", JwtService.TIPO_REFRESH)).thenReturn(Optional.empty());
        when(jwtService.validar("refresh-ok", JwtService.TIPO_REFRESH)).thenReturn(Optional.of(datos));
        carlos.setActivo(false);
        when(usuarioRepository.findById(4L)).thenReturn(Optional.of(carlos));

        assertThatThrownBy(() -> authService.refresh(new RefreshRequest("vencido")))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessageContaining("expiró");
        assertThatThrownBy(() -> authService.refresh(new RefreshRequest("refresh-ok")))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessageContaining("ya no está disponible");
    }

    @Test
    @DisplayName("Me: devuelve el usuario del token; si ya no existe responde 404")
    void me() {
        TestSeguridad.autenticarComo(4L, Rol.ALUMNO);
        when(usuarioRepository.findById(4L)).thenReturn(Optional.of(carlos));
        assertThat(authService.me().nombre()).isEqualTo("Carlos Lobos");

        TestSeguridad.autenticarComo(99L, Rol.ALUMNO);
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> authService.me()).isInstanceOf(RecursoNoEncontradoException.class);
    }
}
