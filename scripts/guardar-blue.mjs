// Guarda o endereço da Blue antes de publicar. Sem ele, o rollback automático não tem para onde voltar.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// resposta: texto devolvido pela Vercel, ou null se a consulta falhou.
export function escolherBlue(resposta, primeiraPublicacao) {
  if (resposta === null) {
    if (primeiraPublicacao) return '';
    throw new Error('Não foi possível consultar a Blue. Nada foi publicado. Tente de novo; marque "Primeira publicação" só se o site nunca foi ao ar.');
  }
  if (primeiraPublicacao) {
    throw new Error('Já existe uma versão no ar. Nada foi publicado. Execute de novo sem marcar "Primeira publicação".');
  }
  let url;
  try {
    url = JSON.parse(resposta).url;
  } catch {
    // Tratado abaixo, junto com o endereço ausente.
  }
  const endereco = typeof url === 'string' ? url.replace(/^https:\/\//, '') : '';
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(endereco)) {
    throw new Error('A Vercel respondeu sem um endereço válido da Blue. Nada foi publicado.');
  }
  return endereco;
}

function consultar({ VERCEL, DOMINIO, VERCEL_TOKEN }) {
  try {
    return execFileSync('npx', ['--yes', VERCEL, 'inspect', DOMINIO, '--json', '--token', VERCEL_TOKEN], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
      timeout: 120_000,
    });
  } catch {
    // O erro do Node traz o comando inteiro, com o token; a Vercel já mostrou o motivo.
    return null;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    for (const nome of ['VERCEL', 'DOMINIO', 'VERCEL_TOKEN', 'GITHUB_OUTPUT', 'GITHUB_STEP_SUMMARY']) {
      if (!process.env[nome]) throw new Error(`Configuração ausente: ${nome}. Nada foi publicado.`);
    }
    const url = escolherBlue(consultar(process.env), process.env.PRIMEIRA_PUBLICACAO === 'true');
    appendFileSync(process.env.GITHUB_OUTPUT, `url=${url}\n`);
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Blue: ${url || 'nenhuma (primeira publicação)'}\n\n`);
  } catch (erro) {
    console.log(`::error::${erro.message}`);
    process.exitCode = 1;
  }
}
