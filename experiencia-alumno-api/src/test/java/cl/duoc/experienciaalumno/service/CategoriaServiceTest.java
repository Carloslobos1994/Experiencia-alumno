package cl.duoc.experienciaalumno.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import cl.duoc.experienciaalumno.dto.FinanzasDto.CategoriaRequest;
import cl.duoc.experienciaalumno.dto.FinanzasDto.CategoriaResponse;
import cl.duoc.experienciaalumno.exception.ApiExceptions.ConflictoException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.RecursoNoEncontradoException;
import cl.duoc.experienciaalumno.exception.ApiExceptions.ReglaNegocioException;
import cl.duoc.experienciaalumno.model.Categoria;
import cl.duoc.experienciaalumno.repository.CategoriaRepository;
import cl.duoc.experienciaalumno.repository.CuotaRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

@ExtendWith(MockitoExtension.class)
class CategoriaServiceTest {

    @Mock
    private CategoriaRepository categoriaRepository;
    @Mock
    private CuotaRepository cuotaRepository;

    @InjectMocks
    private CategoriaService categoriaService;

    private Categoria mensualidad;

    @BeforeEach
    void preparar() {
        mensualidad = new Categoria("Mensualidad", "Arancel mensual");
        mensualidad.setId(1L);
    }

    @Test
    @DisplayName("Listar y obtener categorías; una categoría inexistente responde 404")
    void listarYObtener() {
        when(categoriaRepository.findAll(any(Sort.class))).thenReturn(List.of(mensualidad));
        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(mensualidad));
        when(categoriaRepository.findById(9L)).thenReturn(Optional.empty());

        assertThat(categoriaService.listar()).extracting(CategoriaResponse::nombre).containsExactly("Mensualidad");
        assertThat(categoriaService.obtener(1L).descripcion()).isEqualTo("Arancel mensual");
        assertThatThrownBy(() -> categoriaService.obtener(9L)).isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    @DisplayName("Crear: guarda el nombre sin espacios; un nombre repetido responde 409")
    void crear() {
        when(categoriaRepository.existsByNombreIgnoreCase("Matrícula")).thenReturn(false, true);
        when(categoriaRepository.save(any(Categoria.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThat(categoriaService.crear(new CategoriaRequest("  Matrícula ", "Pago anual")).nombre()).isEqualTo("Matrícula");
        assertThatThrownBy(() -> categoriaService.crear(new CategoriaRequest("Matrícula", null)))
                .isInstanceOf(ConflictoException.class);
    }

    @Test
    @DisplayName("Actualizar: renombra; si el nuevo nombre ya existe responde 409")
    void actualizar() {
        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(mensualidad));
        when(categoriaRepository.existsByNombreIgnoreCase("Arancel")).thenReturn(false);
        when(categoriaRepository.existsByNombreIgnoreCase("Matrícula")).thenReturn(true);

        CategoriaResponse editada = categoriaService.actualizar(1L, new CategoriaRequest(" Arancel ", "Nuevo"));
        assertThat(editada.nombre()).isEqualTo("Arancel");
        assertThat(editada.descripcion()).isEqualTo("Nuevo");

        assertThatThrownBy(() -> categoriaService.actualizar(1L, new CategoriaRequest("Matrícula", null)))
                .isInstanceOf(ConflictoException.class);
    }

    @Test
    @DisplayName("Actualizar con el mismo nombre (otra mayúscula) no consulta duplicados")
    void actualizarMismoNombre() {
        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(mensualidad));

        assertThat(categoriaService.actualizar(1L, new CategoriaRequest("MENSUALIDAD", "x")).nombre()).isEqualTo("MENSUALIDAD");
        verify(categoriaRepository, never()).existsByNombreIgnoreCase(any());
    }

    @Test
    @DisplayName("Eliminar: no se puede si tiene cuotas asociadas")
    void eliminar() {
        Categoria libre = new Categoria("Libre", null);
        libre.setId(2L);
        when(categoriaRepository.findById(1L)).thenReturn(Optional.of(mensualidad));
        when(categoriaRepository.findById(2L)).thenReturn(Optional.of(libre));
        when(cuotaRepository.existsByCategoriaId(1L)).thenReturn(true);
        when(cuotaRepository.existsByCategoriaId(2L)).thenReturn(false);

        assertThatThrownBy(() -> categoriaService.eliminar(1L)).isInstanceOf(ReglaNegocioException.class);
        categoriaService.eliminar(2L);
        verify(categoriaRepository).delete(libre);
        verify(categoriaRepository, never()).delete(mensualidad);
    }
}
