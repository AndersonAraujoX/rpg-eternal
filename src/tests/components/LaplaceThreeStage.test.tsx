import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LaplaceThreeStage } from '../../components/backrooms/LaplaceThreeStage';

// Navegador com WebGL: o jsdom não tem, então só o renderizador é falso
vi.mock('three', async importOriginal => ({
    ...await importOriginal<typeof import('three')>(),
    WebGLRenderer: class {
        domElement = document.createElement('canvas');
        setSize() {}
        setPixelRatio() {}
        render() {}
        dispose() {}
    }
}));

describe('LaplaceThreeStage com WebGL', () => {
    it('troca o aviso pelo canvas e desmonta sem derrubar a tela', () => {
        const { unmount } = render(<LaplaceThreeStage phase="echoes" mood="serious" />);
        const stage = screen.getByTestId('laplace-three-stage');
        expect(stage).toHaveAttribute('data-webgl-ready', 'true');
        expect(stage.querySelectorAll('canvas')).toHaveLength(1);
        expect(screen.queryByTestId('laplace-party-scouts')).toBeNull();
        expect(() => unmount()).not.toThrow();
    });
});
