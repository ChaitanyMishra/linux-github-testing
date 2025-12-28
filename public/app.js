const form = document.getElementById('form');
const urlInput = document.getElementById('url');
const output = document.getElementById('output');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');
const toast = document.getElementById('toast');

let history = [];

function showToast(msg, timeout = 3000) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), timeout);
}

function saveHistory() {
  try { localStorage.setItem('shortener_history', JSON.stringify(history)); } catch (e) { /* ignore */ }
}

function loadHistory() {
  try { history = JSON.parse(localStorage.getItem('shortener_history')) || []; } catch (e) { history = []; }
}

function renderHistory() {
  historyList.innerHTML = '';
  if (!history.length) { historyList.innerHTML = '<li class="help">No recent links yet</li>'; return; }

  history.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'history-item';

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.title = item.original;
    meta.textContent = item.short;

    const actions = document.createElement('div');
    actions.className = 'actions';

    const open = document.createElement('a');
    open.href = item.short;
    open.target = '_blank';
    open.textContent = 'Open';
    open.className = 'btn';

    const copy = document.createElement('button');
    copy.className = 'btn';
    copy.textContent = 'Copy';
    copy.addEventListener('click', () => {
      navigator.clipboard?.writeText(item.short).then(() => showToast('Copied to clipboard'))
        .catch(() => { showToast('Copy failed'); });
    });

    actions.appendChild(open);
    actions.appendChild(copy);

    li.appendChild(meta);
    li.appendChild(actions);

    historyList.appendChild(li);
  });
}

function showOutputLoading() {
  output.innerHTML = '<div class="spinner" aria-hidden="true"></div><div>Working...</div>';
}

function showOutputShort(url) {
  output.innerHTML = `<div>Short URL: <a href="${url}" target="_blank">${url}</a></div> <div><button class="btn" id="copyBtn">Copy</button></div>`;
  const btn = document.getElementById('copyBtn');
  btn.addEventListener('click', () => {
    navigator.clipboard?.writeText(url).then(() => showToast('Copied to clipboard')).catch(() => showToast('Copy failed'));
  });
}

async function shorten(url) {
  showOutputLoading();
  try {
    const res = await fetch('/api/shorten', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unknown error');
    const shortUrl = data.shortUrl || data.short || data.url || '';
    showOutputShort(shortUrl);

    // add to history
    history.unshift({ original: url, short: shortUrl });
    if (history.length > 20) history.pop();
    saveHistory();
    renderHistory();

  } catch (err) {
    output.textContent = 'Error: ' + err.message;
    showToast(err.message);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  let url = urlInput.value.trim();
  if (!url) return;
  // Basic normalization: ensure scheme exists
  try {
    try { new URL(url); } catch (e) { url = 'https://' + url; new URL(url); }
  } catch (err) {
    showToast('Please enter a valid URL');
    return;
  }
  await shorten(url);
  urlInput.value = '';
});

clearHistoryBtn.addEventListener('click', () => {
  history = []; saveHistory(); renderHistory(); showToast('History cleared');
});

// init
loadHistory(); renderHistory();
