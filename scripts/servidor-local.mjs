// Serve o jogo com os mesmos cabeçalhos de segurança do vercel.json.
// Uso: npm start   (PORT e HOST são opcionais)
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const config = JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8'));
const pasta = join(raiz, config.outputDirectory);
const cabecalhos = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function localizar(url) {
  try {
    const caminho = decodeURIComponent(new URL(url, 'http://local').pathname);
    if (caminho.includes('\0')) return null;
    const arquivo = normalize(join(pasta, caminho === '/' ? 'index.html' : caminho));
    if (!arquivo.startsWith(pasta + sep)) return null;
    return statSync(arquivo).isFile() ? arquivo : null;
  } catch {
    return null;
  }
}

export function criarServidor() {
  return createServer((req, res) => {
    for (const [chave, valor] of Object.entries(cabecalhos)) res.setHeader(chave, valor);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const arquivo = localizar(req.url);
    if (!arquivo) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Não encontrado');
      return;
    }
    res.writeHead(200, {
      'Content-Type': tipos[extname(arquivo)] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(arquivo).on('error', () => res.destroy()).pipe(res);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const porta = Number(process.env.PORT ?? 4173);
  const host = process.env.HOST ?? '127.0.0.1';
  criarServidor().listen(porta, host, () => console.log(`Jogo em http://localhost:${porta}`));
}
