import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NosotrosView from './NosotrosView';
import { EQUIPO, TECNOLOGIAS } from '../../data/equipo';

describe('NosotrosView - página del proyecto y el equipo', () => {
  it('presenta la misión, el equipo con sus fotos y las tecnologías', () => {
    render(<NosotrosView />);
    expect(screen.getByRole('heading', { level: 1, name: 'Nosotros' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nuestra misión' })).toBeInTheDocument();
    const equipo = screen.getByRole('region', { name: 'El equipo' });
    expect(within(equipo).getAllByRole('article')).toHaveLength(EQUIPO.length);
    expect(within(equipo).getByRole('heading', { name: 'Carlos Lobos' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Tecnologías' })).getAllByRole('listitem')).toHaveLength(TECNOLOGIAS.length);
  });
});
