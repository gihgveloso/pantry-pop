import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Em desenvolvimento (npm run dev), /api/recipes roda aqui mesmo, no servidor do Vite,
// lendo GEMINI_API_KEY do .env.local. Variáveis SEM o prefixo VITE_ nunca vão para o navegador.
function devApi(env: Record<string, string>): Plugin {
  return {
    name: 'dev-api-recipes',
    configureServer(server) {
      server.middlewares.use('/api/recipes', async (req, res) => {
        const { handleRecipes } = await server.ssrLoadModule('/server/recipes.ts');
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const request = new Request(`http://${req.headers.host}/api/recipes`, {
          method: req.method,
          headers: req.headers as Record<string, string>,
          body: ['GET', 'HEAD'].includes(req.method ?? '') ? undefined : Buffer.concat(chunks),
        });
        const out: Response = await handleRecipes(request, env, req.socket.remoteAddress ?? 'local');
        res.statusCode = out.status;
        out.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await out.arrayBuffer()));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // Trava de segurança: se alguém tentar expor a chave com o prefixo VITE_, o build para.
  const leaked = Object.keys(env).filter(k => k.startsWith('VITE_') && /KEY|SECRET|TOKEN|GEMINI/i.test(k));
  if (leaked.length) {
    throw new Error(`Não exponha segredos ao navegador: renomeie ${leaked.join(', ')} sem o prefixo VITE_.`);
  }

  return {
    base: './',
    plugins: [react(), devApi(env)],
    build: { assetsInlineLimit: 0 },
  };
});
