import { messages } from './messages.js';

const select = selector => document.querySelector(selector);
const run = select('#run');
const language = select('#language');
let copy;
let report;
let status = 'idle';

function showStatus(key) {
  status = key;
  select('#status').textContent = copy[key];
}

function setLanguage() {
  copy = messages[language.value];
  document.documentElement.lang = language.value;
  document.title = 'CIXP · ' + copy.title;
  language.setAttribute('aria-label', copy.language);
  for (const item of document.querySelectorAll('[data-copy]')) {
    item.textContent = copy[item.dataset.copy];
  }
  showStatus(status);
  if (report) render(report);
}

language.onchange = setLanguage;
setLanguage();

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
  for (const key of ['reads', 'writes', 'invalidated']) {
    const row = document.createElement('div');
    row.className = 'grid';
    const label = document.createElement('span');
    label.textContent = copy[key];
    const { evidence } = history.find(({ unit }) => unit.body.scenario === key).unit.body;
    values[key] = evidence.staleReads;
    row.append(label, meter(evidence.originReads, false), meter(evidence.staleReads, true));
    select('#cases').append(row);
  }
  select('#finding').textContent = copy.finding.replace('{a}', values.writes).replace('{b}', values.invalidated);
  run.textContent = copy.repeat;
  select('pre').textContent = JSON.stringify(history, null, 2);
  select('summary').textContent = copy.records.replace('{n}', history.length);
  select('#results').hidden = false;
}

run.onclick = async () => {
  run.disabled = true;
  select('details').open = false;
  select('#results').hidden = true;
  report = null;
  setLanguage();
  showStatus('busy');
  try {
    const response = await fetch('run', { method: 'POST', headers: { 'X-CIXP': 'demo' } });
    if (!response.ok) throw Error();
    report = await response.json();
    render(report);
    showStatus('success');
  } catch {
    showStatus('error');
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
