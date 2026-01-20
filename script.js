
const HISTORY_KEY = 'calc_history_v1';
const HISTORY_LIMIT = 30; // maximum stored entries


let history = [];


function readNumbers() {
  const v1 = document.getElementById('input1').value;
  const v2 = document.getElementById('input2').value;

  const n1 = parseFloat(v1);
  const n2 = parseFloat(v2);

  return { raw1: v1, raw2: v2, n1, n2 };
}


function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }
function divide(a, b) { return a / b; }


function showResult(text, type = 'normal') {
  const display = document.getElementById('resultDisplay');
  display.innerHTML = text;

  if (type === 'error') {
    display.style.color = '#ffb4b4';
  } else if (type === 'success') {
    display.style.color = '#dffaf0';
  } else {
    display.style.color = ''; // default from CSS
  }
}


function validateInputs({ raw1, raw2, n1, n2 }) {
  if (raw1 === '' || raw2 === '') {
    showResult('Please enter both numbers.', 'error');
    return false;
  }
  if (Number.isNaN(n1) || Number.isNaN(n2)) {
    showResult('Invalid number input.', 'error');
    return false;
  }
  return true;
}


function handleAdd() {
  const vals = readNumbers();
  if (!validateInputs(vals)) return;
  const res = add(vals.n1, vals.n2);
  const shown = trimResult(res);
  showResult(shown, 'success');
  addHistory('+', vals.n1, vals.n2, shown);
}

function handleSubtract() {
  const vals = readNumbers();
  if (!validateInputs(vals)) return;
  const res = subtract(vals.n1, vals.n2);
  const shown = trimResult(res);
  showResult(shown, 'success');
  addHistory('−', vals.n1, vals.n2, shown);
}

function handleMultiply() {
  const vals = readNumbers();
  if (!validateInputs(vals)) return;
  const res = multiply(vals.n1, vals.n2);
  const shown = trimResult(res);
  showResult(shown, 'success');
  addHistory('×', vals.n1, vals.n2, shown);
}

function handleDivide() {
  const vals = readNumbers();
  if (!validateInputs(vals)) return;
  if (vals.n2 === 0) {
    showResult('Error: Division by zero is not allowed.', 'error');
    return;
  }
  const res = divide(vals.n1, vals.n2);
  const shown = trimResult(res);
  showResult(shown, 'success');
  addHistory('÷', vals.n1, vals.n2, shown);
}


function trimResult(x) {
  if (!Number.isFinite(x)) return String(x);
  // show up to 8 decimal places but strip trailing zeros
  if (Number.isInteger(x)) return x;
  return parseFloat(x.toFixed(8)).toString();
}



function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      history = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      history = parsed;
    } else {
      history = [];
    }
  } catch (e) {
    console.warn('Failed to load history', e);
    history = [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.warn('Failed to save history', e);
  }
}

function addHistory(op, a, b, resultStr) {
  const entry = {
    op,
    a,
    b,
    result: resultStr,
    ts: Date.now()
  };
  history.unshift(entry);
  if (history.length > HISTORY_LIMIT) history.length = HISTORY_LIMIT;
  saveHistory();
  renderHistory();
}

function clearHistory() {
  history = [];
  saveHistory();
  renderHistory();
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleString();
}

function renderHistory() {
  const container = document.getElementById('historyList');
  container.innerHTML = '';

  if (!history || history.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'history-empty';
    empty.textContent = 'No calculations yet — perform an operation to see history.';
    container.appendChild(empty);
    return;
  }

  history.forEach((entry, idx) => {
    const row = document.createElement('div');
    row.className = 'history-entry';
    row.setAttribute('role', 'listitem');
    row.dataset.index = idx;

    const left = document.createElement('div');
    left.className = 'history-left';

    const opLine = document.createElement('div');
    opLine.className = 'history-op';
    opLine.textContent = `${entry.a} ${entry.op} ${entry.b}`;

    const meta = document.createElement('div');
    meta.className = 'history-meta';
    meta.textContent = formatTime(entry.ts);

    left.appendChild(opLine);
    left.appendChild(meta);

    const right = document.createElement('div');
    right.className = 'history-result';
    right.textContent = entry.result;

    row.appendChild(left);
    row.appendChild(right);

    // click to restore
    row.addEventListener('click', () => {
      restoreFromHistory(idx);
    });

    container.appendChild(row);
  });
}

function restoreFromHistory(idx) {
  const entry = history[idx];
  if (!entry) return;
  document.getElementById('input1').value = entry.a;
  document.getElementById('input2').value = entry.b;
  showResult(entry.result, 'success');
}



window.addEventListener('DOMContentLoaded', () => {
  loadHistory();
  renderHistory();

  const clearBtn = document.getElementById('clearHistoryBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Clear all calculation history?')) {
        clearHistory();
      }
    });
  }

 
});