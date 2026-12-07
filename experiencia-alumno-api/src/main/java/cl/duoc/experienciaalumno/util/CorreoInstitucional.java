package cl.duoc.experienciaalumno.util;

import cl.duoc.experienciaalumno.model.Rol;
import java.util.Map;

/**
 * Cada rol tiene su dominio de correo: primernombre@dominio.
 * ALUMNO -> duocuc.cl | PROFESOR -> profesorduocuc.cl | ADMIN -> adminduocuc.cl
 */
public final class CorreoInstitucional {

    private static final Map<Rol, String> DOMINIOS = Map.of(
            Rol.ALUMNO, "duocuc.cl",
            Rol.PROFESOR, "profesorduocuc.cl",
            Rol.ADMIN, "adminduocuc.cl");

    private CorreoInstitucional() {
    }

    public static String dominio(Rol rol) {
        return DOMINIOS.get(rol);
    }

    /** true si el correo termina en @ + dominio del rol. */
    public static boolean correspondeARol(String correo, Rol rol) {
        if (correo == null || rol == null) {
            return false;
        }
        return correo.trim().toLowerCase().endsWith("@" + dominio(rol));
    }
}
