const select = selector => document.querySelector(selector);
const run = select('#run');
const names = { reads: 'Somente leitura', writes: 'Escrita sem invalidação', invalidated: 'Escrita com invalidação' };
let report;

function meter(count, stale) {
  const field = document.createElement('span');
  const number = document.createElement('strong');
  number.className = 'count';
  number.textContent = count;
  field.append(number);
  for (let index = 0; index < 8; index++) {
    const block = document.createElement('em');
    if (index < count) block.className = stale ? 'bad' : 'filled';
    field.append(block);
  }
  return field;
}

function render({ authors, history }) {
  document.querySelectorAll('article span').forEach((item, index) => {
    item.textContent = authors[index].slice(0, 12) + '…';
    item.title = authors[index];
  });
  const values = {};
  select('#cases').replaceChildren();
  for (const [key, name] of Object.entries(names)) {
    const row = document.createElement('div');
    row.className = 'grid';
    const label = document.createElement('span');
    label.textContent = name;
    const { evidence } = history.find(({ unit }) => unit.body.scenario === key).unit.body;
    values[key] = evidence.staleReads;
    row.append(label, meter(evidence.originReads, false), meter(evidence.staleReads, true));
    select('#cases').append(row);
  }
  select('#finding').textContent = 'Invalidar o cache após a escrita reduziu as leituras desatualizadas de ' +
    values.writes + ' para ' + values.invalidated + ' neste teste.';
  select('pre').textContent = JSON.stringify(history, null, 2);
  select('summary').textContent = 'Inspecionar os ' + history.length + ' registros assinados';
  select('#results').hidden = false;
}

run.onclick = async () => {
  run.disabled = true;
  select('details').open = false;
  select('#results').hidden = true;
  select('#status').textContent = 'Executando três nós…';
  try {
    const response = await fetch('run', { method: 'POST', headers: { 'X-CIXP': 'demo' } });
    if (!response.ok) throw Error();
    report = await response.json();
    render(report);
    select('#status').textContent = 'Réplica e retratação verificadas';
    run.textContent = 'Executar novamente';
  } catch {
    select('#status').textContent = 'Falha na execução. Confira o terminal e tente novamente.';
  } finally {
    run.disabled = false;
  }
};

select('#export').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  link.download = 'cixp-evidence.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
