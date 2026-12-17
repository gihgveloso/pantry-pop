// Função serverless da Vercel (runtime Node). Lê a chave das variáveis de ambiente do projeto.
import { clientIp, handleRecipes } from '../server/recipes.js';

const handler = (req: Request) => handleRecipes(req, process.env, clientIp(req));
export const POST = handler;
export const OPTIONS = handler;
export const GET = handler;
