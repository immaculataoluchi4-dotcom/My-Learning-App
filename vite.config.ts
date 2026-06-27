import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'url';

// Mark that we are running inside the Vite development server
process.env.VITE_DEV = 'true';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'express-api-plugin',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            // Only route requests starting with /api
            if (req.url && req.url.startsWith('/api')) {
              try {
                // Dynamically load the server module using Vite's native module loader
                const { app } = await server.ssrLoadModule('./server.ts');
                app(req, res, next);
              } catch (err) {
                console.error('Error in Express API middleware loader:', err);
                next(err);
              }
            } else {
              next();
            }
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
