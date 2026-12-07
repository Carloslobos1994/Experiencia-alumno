package cl.duoc.experienciaalumno.util;

import static org.assertj.core.api.Assertions.assertThat;

import cl.duoc.experienciaalumno.model.Rol;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class RutUtilsTest {

    @Test
    @DisplayName("Calcula el dígito verificador con el módulo 11 (incluye 0 y K)")
    void calcularDigito() {
        assertThat(RutUtils.calcularDigito("10888999")).isEqualTo("3");
        assertThat(RutUtils.calcularDigito("12345678")).isEqualTo("5");
        assertThat(RutUtils.calcularDigito("19999999")).isEqualTo("0");
        assertThat(RutUtils.calcularDigito("6")).isEqualTo("K");
    }

    @Test
    @DisplayName("Normaliza a 8 números + dígito, con puntos y 0 a la izquierda")
    void normalizar() {
        assertThat(RutUtils.normalizar("10888999")).isEqualTo("10.888.999-3");
        assertThat(RutUtils.normalizar("10.888.999-3")).isEqualTo("10.888.999-3");
        assertThat(RutUtils.normalizar("1088899")).isEqualTo("01.088.899-9");
        assertThat(RutUtils.normalizar("01.088.899-9")).isEqualTo("01.088.899-9");
        assertThat(RutUtils.normalizar(" 12.345.678-k ")).isNull();
    }

    @Test
    @DisplayName("Rechaza dígitos incorrectos, letras y largos inválidos")
    void invalidos() {
        assertThat(RutUtils.normalizar("10.888.999-9")).isNull();
        assertThat(RutUtils.normalizar("12345")).isNull();
        assertThat(RutUtils.normalizar("123456789012")).isNull();
        assertThat(RutUtils.normalizar("abc")).isNull();
        assertThat(RutUtils.normalizar("1-2-3")).isNull();
        assertThat(RutUtils.normalizar("")).isNull();
        assertThat(RutUtils.normalizar(null)).isNull();
    }

    @Test
    @DisplayName("Cada rol tiene su dominio de correo")
    void dominiosPorRol() {
        assertThat(CorreoInstitucional.correspondeARol("carlos@duocuc.cl", Rol.ALUMNO)).isTrue();
        assertThat(CorreoInstitucional.correspondeARol("mario@profesorduocuc.cl", Rol.PROFESOR)).isTrue();
        assertThat(CorreoInstitucional.correspondeARol("maria@adminduocuc.cl", Rol.ADMIN)).isTrue();
        assertThat(CorreoInstitucional.correspondeARol("mario@duocuc.cl", Rol.PROFESOR)).isFalse();
        assertThat(CorreoInstitucional.correspondeARol(null, Rol.ALUMNO)).isFalse();
        assertThat(CorreoInstitucional.correspondeARol("x@duocuc.cl", null)).isFalse();
    }
}
