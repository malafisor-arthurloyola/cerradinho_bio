import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { fileURLToPath, URL } from 'node:url';
// `npm run celular` serve em HTTPS (certificado próprio): o navegador do celular só libera o GPS em página segura.
export default defineConfig(({ mode }) => ({ plugins: [react(), tailwindcss(), ...(mode === 'celular' ? [basicSsl()] : [])], resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } } }));
