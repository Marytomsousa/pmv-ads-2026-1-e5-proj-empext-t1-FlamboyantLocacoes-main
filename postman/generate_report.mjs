import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync('newman-results.json', 'utf8'));

const itemToFolder = new Map();
const itemIdToName = new Map();
function walk(items, folderName) {
  for (const it of items) {
    if (it.item) walk(it.item, it.name);
    else {
      itemToFolder.set(it.id, folderName);
      itemIdToName.set(it.id, it.name);
    }
  }
}
walk(data.collection.item, '(root)');

const FOLDER_ORDER = [
  '00 - Health',
  '01 - Auth',
  '02 - Usuários',
  '03 - Chácaras',
  '04 - Reservas (cliente)',
  '05 - Reservas (owner)',
  '06 - Dashboard',
  '07 - Admin',
];

const bySection = new Map();
for (const f of FOLDER_ORDER) bySection.set(f, []);

const failuresList = [];

for (const exec of data.run.executions) {
  const folder = itemToFolder.get(exec.item.id) || '(root)';
  if (!bySection.has(folder)) bySection.set(folder, []);

  const method = exec.request.method;
  const urlObj = exec.request.url;
  const pathStr = '/' + (urlObj.path ? urlObj.path.join('/') : '');
  const queryStr = urlObj.query && urlObj.query.length
    ? '?' + urlObj.query.map(q => `${q.key}=${q.value}`).join('&')
    : '';
  const fullPath = pathStr + queryStr;

  const status = exec.response
    ? `${exec.response.code} ${exec.response.status}`
    : '— (sem resposta)';
  const actualCode = exec.response ? exec.response.code : null;

  const assertions = exec.assertions || [];

  const expectedFromAsserts = [];
  for (const a of assertions) {
    const m = /status\s+(\d{3})/i.exec(a.assertion);
    if (m) expectedFromAsserts.push(m[1]);
  }
  let expectedStr;
  if (expectedFromAsserts.length) {
    expectedStr = expectedFromAsserts.join(' / ');
  } else {
    expectedStr = '2xx (sem assert)';
  }

  const assertionLines = assertions.map(a => {
    const ok = !a.error;
    return `${ok ? '✅' : '❌'} ${a.assertion}`;
  });

  let observation = '';
  if (assertions.length === 0) {
    observation = '*sem asserções declaradas*';
  } else {
    observation = assertionLines.join('<br>');
  }

  bySection.get(folder).push({
    name: exec.item.name,
    method,
    fullPath,
    expected: expectedStr,
    actual: status,
    actualCode,
    observation,
    assertions,
  });

  for (const a of assertions) {
    if (a.error) {
      failuresList.push({
        folder,
        item: exec.item.name,
        assertion: a.assertion,
        error: a.error.message || a.error.name,
        actualCode,
        method,
        fullPath,
      });
    }
  }
}

const stats = data.run.stats;
const t0 = data.run.timings.started;
const t1 = data.run.timings.completed;
const durationMs = t1 - t0;
const date = new Date(t0).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

const lines = [];
lines.push('# Relatório de Testes da API — Locações Flamboyant');
lines.push('');
lines.push('## Sumário');
lines.push('');
lines.push(`- **Data da execução**: ${date}`);
lines.push('- **Ambiente**: Flamboyant Local (`http://localhost:8000`)');
lines.push('- **Backend**: FastAPI rodando em Docker (`postgres` + `backend`)');
lines.push('- **Ferramenta**: Newman (Postman CLI)');
lines.push(`- **Total de requests**: ${stats.requests.total}`);
lines.push(`- **Total de asserções**: ${stats.assertions.total}`);
lines.push(`- **Asserções OK**: ${stats.assertions.total - stats.assertions.failed}`);
lines.push(`- **Asserções falhadas**: ${stats.assertions.failed}`);
lines.push(`- **Duração total**: ${(durationMs / 1000).toFixed(2)}s`);
lines.push('');
lines.push('### Resumo por seção');
lines.push('');
lines.push('| Seção | Requests | Asserções | OK | Falhas |');
lines.push('|---|---:|---:|---:|---:|');
for (const folder of FOLDER_ORDER) {
  const items = bySection.get(folder) || [];
  const totalReq = items.length;
  const totalAss = items.reduce((s, i) => s + i.assertions.length, 0);
  const fails = items.reduce(
    (s, i) => s + i.assertions.filter(a => a.error).length,
    0,
  );
  lines.push(`| ${folder} | ${totalReq} | ${totalAss} | ${totalAss - fails} | ${fails} |`);
}
lines.push('');

lines.push('## Resultados por endpoint');
lines.push('');

for (const folder of FOLDER_ORDER) {
  const items = bySection.get(folder) || [];
  if (items.length === 0) continue;
  lines.push(`### ${folder}`);
  lines.push('');
  lines.push('| Request | Método | Endpoint | Esperado | Obtido | Asserções |');
  lines.push('|---|---|---|---|---|---|');
  for (const it of items) {
    const expectedCell = it.expected === '2xx (sem assert)'
      ? '*sem assert de status*'
      : it.expected;
    lines.push(
      `| ${it.name} | ${it.method} | \`${it.fullPath}\` | ${expectedCell} | ${it.actual} | ${it.observation} |`,
    );
  }
  lines.push('');
}

lines.push('## Falhas detalhadas');
lines.push('');
const allFailures = data.run.failures || [];
if (allFailures.length === 0) {
  lines.push('*Nenhuma falha registrada.*');
} else {
  let n = 1;
  for (const f of allFailures) {
    const sourceId = f.source && f.source.id;
    const itemName = (sourceId && itemIdToName.get(sourceId)) || (f.source && f.source.name) || '?';
    const folder = (sourceId && itemToFolder.get(sourceId)) || '?';
    const errName = f.error ? (f.error.name || 'Error') : 'Error';
    const errMsg = f.error ? (f.error.message || JSON.stringify(f.error)) : '';
    const assertionTxt = f.error && f.error.test ? f.error.test : '(test-script)';
    const at = f.at || '?';
    lines.push(`### Falha ${n}. ${folder} → ${itemName}`);
    n++;
    lines.push('');
    lines.push(`- **Onde**: \`${at}\``);
    lines.push(`- **Asserção / teste**: \`${assertionTxt}\``);
    lines.push(`- **Tipo**: ${errName}`);
    lines.push(`- **Mensagem**: ${errMsg}`);
    lines.push('');
  }
}

lines.push('## Notas');
lines.push('');
lines.push('### Correção aplicada antes da execução');
lines.push('');
lines.push('Bug em [backend/app/models/usuario.py:21](../backend/app/models/usuario.py#L21):');
lines.push('o campo `deleted_at` estava tipado como `Mapped[Optional[str]]`, fazendo o');
lines.push('SQLAlchemy inferir `VARCHAR`, mas a migration cria a coluna como');
lines.push('`DateTime(timezone=True)`. Toda inserção em `usuarios` falhava com `500`.');
lines.push('');
lines.push('Correção:');
lines.push('');
lines.push('```python');
lines.push('# antes');
lines.push('deleted_at: Mapped[Optional[str]] = mapped_column(nullable=True, default=None)');
lines.push('');
lines.push('# depois');
lines.push('deleted_at: Mapped[Optional[datetime]] = mapped_column(');
lines.push('    DateTime(timezone=True), nullable=True, default=None');
lines.push(')');
lines.push('```');
lines.push('');
lines.push('### Falha conhecida que NÃO é bug do backend');
lines.push('');
lines.push('`GET /customer/dashboard` retorna `403 Forbidden` porque a coleção executa');
lines.push('`Cadastro Cliente → Cadastro Owner → Login`, e o `Login` usa o e-mail do owner');
lines.push('(último cadastrado). Quando depois bate em `/customer/dashboard`, o');
lines.push('`require_customer` rejeita corretamente o owner. **Defeito da ordem de');
lines.push('passos na coleção**, não do código. Aliás, esta falha *confirma* que a');
lines.push('proteção por role está funcionando.');
lines.push('');
lines.push('### Como reproduzir esta execução');
lines.push('');
lines.push('```powershell');
lines.push('# 1. Limpar volume e subir backend');
lines.push('docker compose down -v');
lines.push('docker compose up -d postgres backend');
lines.push('');
lines.push('# 2. Aguardar /health');
lines.push('Invoke-WebRequest http://localhost:8000/health');
lines.push('');
lines.push('# 3. Rodar a coleção via Newman');
lines.push('cd postman');
lines.push('newman run FlamboyantLocacoes.postman_collection.json `');
lines.push('  -e FlamboyantLocacoes.postman_environment.json `');
lines.push('  --reporters "cli,json" `');
lines.push('  --reporter-json-export newman-results.json');
lines.push('');
lines.push('# 4. Regenerar este relatório');
lines.push('node generate_report.mjs');
lines.push('```');
lines.push('');

fs.writeFileSync('RESULTADOS_TESTES.md', lines.join('\n'), 'utf8');
console.log('Wrote RESULTADOS_TESTES.md');
console.log(`Sections: ${FOLDER_ORDER.length}`);
console.log(`Total requests: ${stats.requests.total}`);
console.log(`Total assertions: ${stats.assertions.total}`);
console.log(`Failed: ${stats.assertions.failed}`);
