package cl.duoc.experienciaalumno.exception;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

/** Errores que no se producen en el flujo normal: se prueba directamente la traduccion a codigo HTTP. */
class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    @DisplayName("Un dato duplicado en la base de datos responde 409")
    void integridad() {
        ResponseEntity<ErrorResponse> r = handler.integridad(new DataIntegrityViolationException("unique"));
        assertThat(r.getStatusCode().value()).isEqualTo(409);
        assertThat(r.getBody().mensaje()).contains("restriccion de la base de datos");
    }

    @Test
    @DisplayName("La seguridad de Spring (@PreAuthorize) responde 403 con un mensaje en español")
    void accesoDenegadoSpring() {
        ResponseEntity<ErrorResponse> r = handler.accesoDenegadoSpring(new AccessDeniedException("denied"));
        assertThat(r.getStatusCode().value()).isEqualTo(403);
        assertThat(r.getBody().mensaje()).isEqualTo("No tiene permisos para realizar esta acción");
    }

    @Test
    @DisplayName("Un error inesperado responde 500 sin mostrar detalles internos")
    void errorGeneral() {
        ResponseEntity<ErrorResponse> r = handler.general(new IllegalStateException("detalle interno"));
        assertThat(r.getStatusCode().value()).isEqualTo(500);
        assertThat(r.getBody().mensaje()).isEqualTo("Error interno del servidor");
        assertThat(r.getBody().mensaje()).doesNotContain("detalle interno");
    }
}
