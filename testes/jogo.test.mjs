import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { request } from 'node:http';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { criarServidor } from '../scripts/servidor-local.mjs';

const pasta = fileURLToPath(new URL('../EJR GAME - Dist/', import.meta.url));
const ler = (arquivo) => readFileSync(join(pasta, arquivo), 'utf8');
const servidor = criarServidor();
let porta;

// http.request não normaliza "..", ao contrário do fetch.
const pedir = (path, method = 'GET') =>
  new Promise((ok, erro) => {
    request({ host: '127.0.0.1', port: porta, path, method }, (res) => {
      res.resume();
      res.on('end', () => ok(res));
    }).on('error', erro).end();
  });

before(async () => {
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  porta = servidor.address().port;
});
after(() => servidor.close());

test('index.html só aponta para arquivos que existem', () => {
  const refs = [...ler('index.html').matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 5);
  for (const ref of refs) assert.ok(existsSync(join(pasta, ref)), `faltando: ${ref}`);
});

test('ícones do manifest existem', () => {
  const { icons } = JSON.parse(ler('manifest.webmanifest'));
  assert.ok(icons.length > 0);
  for (const { src } of icons) assert.ok(existsSync(join(pasta, src)), `faltando: ${src}`);
});

test('service worker só guarda arquivos que existem', () => {
  const urls = [...ler('sw.js').matchAll(/url:\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(urls.length > 0);
  for (const url of urls) assert.ok(existsSync(join(pasta, url)), `faltando: ${url}`);
});

test('página inicial responde com os cabeçalhos de segurança', async () => {
  const res = await pedir('/');
  assert.equal(res.statusCode, 200);
  assert.match(res.headers['content-security-policy'], /script-src 'self';/);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(res.headers['x-frame-options'], 'DENY');
});

test('servidor não entrega arquivos de fora da pasta do jogo', async () => {
  for (const path of ['/../package.json', '/..%2fpackage.json', '/..%5cpackage.json', '/%00', '/nao-existe']) {
    assert.equal((await pedir(path)).statusCode, 404, path);
  }
  assert.equal((await pedir('/', 'POST')).statusCode, 405);
});
