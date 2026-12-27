// Junta os resultados de relatorios/ em relatorios/relatorio.md.
// Uso: node scripts/relatorio.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SEM_RESULTADO = 'SEM RESULTADO';
const celula = (texto) => String(texto).replace(/\s+/g, ' ').replaceAll('|', '\\|');
const situacao = (reprovas) => (reprovas > 0 ? 'REPROVADO' : 'APROVADO');

function testes(xml) {
  const total = [...xml.matchAll(/<testcase\b/g)].length;
  const falhas = [...xml.matchAll(/<failure\b/g)].length;
  if (total === 0) return { situacao: SEM_RESULTADO, resumo: 'nenhum teste encontrado', achados: [] };
  return { situacao: situacao(falhas), resumo: `${total} teste(s), ${falhas} falha(s)`, achados: [] };
}

function sast(json) {
  const { results, errors, paths } = JSON.parse(json);
  const graves = results.filter((r) => r.extra.severity === 'ERROR').length;
  return {
    situacao: situacao(graves),
    resumo: `${results.length} achado(s), ${graves} ERROR; ${paths.scanned.length} arquivos; ${errors.length} análise(s) incompleta(s)`,
    achados: results.map((r) => [r.extra.severity, r.check_id.split('.').at(-1), `${r.path}:${r.start.line}`]),
  };
}

function sca(json) {
  const achados = (JSON.parse(json).Results ?? []).flatMap((r) => [
    ...(r.Vulnerabilities ?? []).map((v) => [v.Severity, v.VulnerabilityID, `${r.Target}: ${v.PkgName}`]),
    ...(r.Misconfigurations ?? []).map((m) => [m.Severity, m.ID, `${r.Target}: ${m.Title}`]),
    // O valor do segredo não entra no relatório.
    ...(r.Secrets ?? []).map((s) => [s.Severity, s.RuleID, `${r.Target}:${s.StartLine}`]),
  ]);
  return { situacao: situacao(achados.length), resumo: `${achados.length} achado(s) HIGH ou CRITICAL`, achados };
}

function dast(json, regras) {
  const reprovam = new Set(regras.split('\n').filter((l) => /\tFAIL\t/.test(l)).map((l) => l.split('\t')[0]));
  const alertas = JSON.parse(json).site.flatMap((s) => s.alerts);
  const graves = alertas.filter((a) => reprovam.has(a.pluginid)).length;
  return {
    situacao: situacao(graves),
    resumo: `${alertas.length} alerta(s), ${graves} de regra que reprova`,
    achados: alertas.map((a) => [a.riskdesc, a.pluginid, `${a.name} (${a.count}x)`]),
  };
}

export function gerarRelatorio(pasta, contexto = {}) {
  const analisar = (arquivo, funcao, ...extras) => {
    const caminho = join(pasta, arquivo);
    if (!existsSync(caminho)) return { situacao: SEM_RESULTADO, resumo: `${arquivo} não foi gerado`, achados: [] };
    return funcao(readFileSync(caminho, 'utf8'), ...extras);
  };
  const regras = join(pasta, 'regras.tsv');
  const linhas = [
    ['Testes', 'node --test', analisar('testes.xml', testes)],
    ['SAST', 'Semgrep', analisar('sast.json', sast)],
    ['SCA', 'Trivy', analisar('sca.json', sca)],
    ['DAST', 'ZAP', analisar('dast-basico.json', dast, existsSync(regras) ? readFileSync(regras, 'utf8') : '')],
  ];

  const texto = ['# Relatório da pipeline', ''];
  for (const [nome, valor] of Object.entries(contexto)) if (valor) texto.push(`- ${nome}: ${valor}`);
  texto.push('', '| Verificação | Ferramenta | Situação | Resultado |', '|---|---|---|---|');
  for (const [nome, ferramenta, r] of linhas) texto.push(`| ${nome} | ${ferramenta} | ${r.situacao} | ${celula(r.resumo)} |`);
  for (const [nome, , r] of linhas) {
    if (r.achados.length === 0) continue;
    texto.push('', `## Achados: ${nome}`, '', '| Gravidade | Regra | Onde ou o quê |', '|---|---|---|');
    for (const achado of r.achados) texto.push(`| ${achado.map(celula).join(' | ')} |`);
  }
  return `${texto.join('\n')}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pasta = fileURLToPath(new URL('../relatorios', import.meta.url));
  const relatorio = gerarRelatorio(pasta, {
    Execução: process.env.BUILD_TAG,
    Branch: process.env.BRANCH_NAME,
    Commit: process.env.GIT_COMMIT,
    Data: new Date().toISOString(),
  });
  writeFileSync(join(pasta, 'relatorio.md'), relatorio);
  console.log(relatorio);
}
