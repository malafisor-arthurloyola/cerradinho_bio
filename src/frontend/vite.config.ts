import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { fileURLToPath, URL } from 'node:url';
import type { Plugin } from 'vite';
// No modo celular, o terminal já mostra os endereços com `simulador.html` no fim: é só copiar e abrir no celular.
const enderecosDoSimulador = (): Plugin => ({
  name: 'enderecos-do-simulador',
  configureServer(server) {
    server.printUrls = () => {
      const urls = server.resolvedUrls;
      if (!urls) return;
      const linha = (rotulo: string, url: string) => server.config.logger.info(`  ➜  ${rotulo}: ${url}simulador.html`);
      urls.local.forEach((u) => linha('Local  ', u));
      urls.network.forEach((u) => linha('Network', u));
    };
  },
});
// `npm run celular` serve em HTTPS (certificado próprio): o navegador do celular só libera o GPS em página segura.
export default defineConfig(({ mode }) => ({ plugins: [react(), tailwindcss(), ...(mode === 'celular' ? [basicSsl(), enderecosDoSimulador()] : [])], resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } } }));
