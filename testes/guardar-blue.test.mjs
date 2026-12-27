import assert from 'node:assert/strict';
import { test } from 'node:test';
import { escolherBlue } from '../scripts/guardar-blue.mjs';

const resposta = JSON.stringify({ url: 'jogo-abc123.vercel.app' });

test('guarda o endereço da Blue', () => {
  assert.equal(escolherBlue(resposta, false), 'jogo-abc123.vercel.app');
  assert.equal(escolherBlue('{"url":"https://jogo-abc123.vercel.app"}', false), 'jogo-abc123.vercel.app');
});

test('consulta com erro impede a publicação', () => {
  assert.throws(() => escolherBlue(null, false), /Nada foi publicado/);
});

test('resposta sem endereço válido impede a publicação', () => {
  for (const ruim of ['', 'null', '{}', '{"url":""}', '{"url":5}', 'não é JSON', '{"url":"a.app\\nurl=b.app"}']) {
    assert.throws(() => escolherBlue(ruim, false), /sem um endereço válido/, ruim);
  }
});

test('primeira publicação só passa quando não há versão no ar', () => {
  assert.equal(escolherBlue(null, true), '');
  assert.throws(() => escolherBlue(resposta, true), /Já existe uma versão no ar/);
});
