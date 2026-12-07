import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    clearMocks: true,
    setupFiles: './src/test/setup.js',
    // Las pruebas que simulan escritura (userEvent) pueden tardar mas de 5 s
    // si el equipo esta cargado (por ejemplo, grabando pantalla).
    testTimeout: 15000,
    // Dos proyectos de pruebas que corren juntos con "npm test":
    //  - unit:     pruebas unitarias rapidas en jsdom (DOM simulado en Node).
    //  - chromium: pruebas en un navegador Chromium REAL (Playwright, sin ventana),
    //              para lo que jsdom no puede medir: CSS de Bootstrap, viewport
    //              responsive, foco real del teclado y localStorage del navegador.
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{js,jsx}'],
          exclude: ['src/**/*.browser.test.{js,jsx}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'chromium',
          include: ['src/**/*.browser.test.{js,jsx}'],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
    // Cobertura de codigo (npm run coverage): sentencias, ramas, funciones y lineas.
    // Reporte HTML en coverage/index.html
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/test/**', 'src/**/*.test.{js,jsx}', 'src/data/**'],
      // Umbral global del proyecto + umbrales mas altos para la logica critica
      thresholds: {
        statements: 95,
        lines: 95,
        functions: 90,
        branches: 80,
        'src/utils/**': { statements: 90, branches: 75, functions: 90, lines: 90 },
        'src/routes/**': { statements: 90, branches: 75, functions: 90, lines: 90 },
      },
    },
  },
})
