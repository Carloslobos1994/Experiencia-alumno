package cl.duoc.experienciaalumno.util;

/**
 * RUT chileno.
 * - El digito verificador se calcula con el modulo 11 (igual que el Registro Civil).
 * - Siempre se guarda con 8 numeros + digito: si el RUT es menor a 10 millones se agrega un 0 a la izquierda.
 *   Ej: "10.888.999-3", "01.088.899-9".
 * - Se acepta con digito ("10.888.999-3", se verifica) o solo el cuerpo ("10888999", se calcula el digito).
 */
public final class RutUtils {

    private RutUtils() {
    }

    /** Calcula el digito verificador (0-9 o K) de un cuerpo numerico. */
    public static String calcularDigito(String cuerpo) {
        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplicador;
            multiplicador = multiplicador == 7 ? 2 : multiplicador + 1;
        }
        int resto = 11 - (suma % 11);
        if (resto == 11) {
            return "0";
        }
        return resto == 10 ? "K" : String.valueOf(resto);
    }

    /**
     * Devuelve el RUT normalizado ("01.088.899-9") o null si no es valido
     * (cuerpo que no tiene 7 u 8 numeros, o digito verificador incorrecto).
     */
    public static String normalizar(String rut) {
        if (rut == null || rut.isBlank()) {
            return null;
        }
        String texto = rut.trim().toUpperCase().replace(".", "").replace(" ", "");
        String cuerpo;
        String digito = null;
        if (texto.contains("-")) {
            String[] partes = texto.split("-");
            if (partes.length != 2) {
                return null;
            }
            cuerpo = partes[0];
            digito = partes[1];
        } else {
            cuerpo = texto;
        }
        if (!cuerpo.matches("\\d+")) {
            return null;
        }
        cuerpo = cuerpo.replaceFirst("^0+", "");
        if (cuerpo.length() < 7 || cuerpo.length() > 8) {
            return null;
        }
        String calculado = calcularDigito(cuerpo);
        if (digito != null && !digito.equals(calculado)) {
            return null;
        }
        String ocho = String.format("%8s", cuerpo).replace(' ', '0');
        return ocho.substring(0, 2) + "." + ocho.substring(2, 5) + "." + ocho.substring(5) + "-" + calculado;
    }
}
