import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { gerarRelatorio } from '../scripts/relatorio.mjs';

function comArquivos(arquivos) {
  const pasta = mkdtempSync(join(tmpdir(), 'relatorio-'));
  try {
    for (const [nome, conteudo] of Object.entries(arquivos)) writeFileSync(join(pasta, nome), conteudo);
    return gerarRelatorio(pasta);
  } finally {
    rmSync(pasta, { recursive: true });
  }
}

test('verificação que não gerou arquivo não aparece como aprovada', () => {
  const texto = comArquivos({});
  assert.equal(texto.match(/SEM RESULTADO/g).length, 4);
  assert.doesNotMatch(texto, /APROVADO/);
});

test('relatório separa o que reprova do que só avisa', () => {
  const alerta = (pluginid) => ({ pluginid, name: 'Alerta', riskdesc: 'Low (High)', count: '1' });
  const texto = comArquivos({
    'testes.xml': '<testsuites><testcase name="a"/><testcase name="b"><failure/></testcase></testsuites>',
    'sast.json': JSON.stringify({
      results: [{ extra: { severity: 'WARNING' }, check_id: 'x.regra', path: 'a.js', start: { line: 3 } }],
      errors: [],
      paths: { scanned: ['a.js'] },
    }),
    'sca.json': JSON.stringify({ Results: [{ Target: '.env', Secrets: [{ Severity: 'HIGH', RuleID: 'chave', StartLine: 1, Match: 'valor-secreto' }] }] }),
    'dast-basico.json': JSON.stringify({ site: [{ alerts: [alerta('10038'), alerta('10049')] }] }),
    'regras.tsv': '10038\tFAIL\t(CSP)\n',
  });
  assert.match(texto, /\| Testes .* REPROVADO \| 2 teste\(s\), 1 falha/);
  assert.match(texto, /\| SAST .* APROVADO \| 1 achado/);
  assert.match(texto, /\| SCA .* REPROVADO \| 1 achado/);
  assert.match(texto, /\| DAST .* REPROVADO \| 2 alerta\(s\), 1 de regra/);
  assert.doesNotMatch(texto, /valor-secreto/);
});
