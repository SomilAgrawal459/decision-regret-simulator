const form = document.getElementById('regretForm');
const decisionInput = document.getElementById('decisionInput');
const hourFeeling = document.getElementById('hourFeeling');
const weekFeeling = document.getElementById('weekFeeling');
const worstOutcome = document.getElementById('worstOutcome');
const resultScore = document.getElementById('resultScore');
const resultMessage = document.getElementById('resultMessage');
const resultCard = document.getElementById('resultCard');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');
const STORAGE_KEY = 'decisionRegretHistory';

const verdicts = [
  { max: 34, label: 'Low regret', color: 'low', description: 'This decision feels manageable and likely to stay comfortable.' },
  { max: 70, label: 'Medium regret', color: 'medium', description: 'There is some risk of regret, so take a moment to review your next steps.' },
  { max: 100, label: 'High regret', color: 'high', description: 'This decision may cause strong regret if the worst case plays out.' },
];

function loadHistory() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    historyList.innerHTML = '<p class="empty-state">No decisions yet. Submit one to start tracking.</p>';
    return [];
  }

  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error('Invalid history');
    renderHistory(parsed);
    return parsed;
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
    historyList.innerHTML = '<p class="empty-state">No decisions yet. Submit one to start tracking.</p>';
    return [];
  }
}

function saveHistory(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  renderHistory(items);
}

function renderHistory(items) {
  if (items.length === 0) {
    historyList.innerHTML = '<p class="empty-state">No decisions yet. Submit one to start tracking.</p>';
    return;
  }

  historyList.innerHTML = items
    .slice()
    .reverse()
    .map(item => {
      return `
        <article class="card">
          <h3>${escapeHtml(item.decision)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <div class="meta">
            <span class="tag ${item.level}">${item.levelLabel}</span>
            <span class="tag">${item.score} / 100</span>
          </div>
          <p class="meta">${item.date}</p>
        </article>`;
    })
    .join('');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getVerdict(score) {
  return verdicts.find(v => score <= v.max) || verdicts[verdicts.length - 1];
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function calculateScore() {
  const hourValue = Number(hourFeeling.value);
  const weekValue = Number(weekFeeling.value);
  const worstValue = Number(worstOutcome.value);
  const total = hourValue + weekValue + worstValue;
  const score = Math.min(100, Math.max(0, Math.round(total)));
  return score;
}

function updateResult(score) {
  const verdict = getVerdict(score);
  resultScore.textContent = `${score}`;
  resultMessage.textContent = verdict.description;
  resultCard.className = 'result-card';
  resultCard.classList.add(`level-${verdict.color}`);
}

function buildSummary() {
  return `1h: ${hourFeeling.options[hourFeeling.selectedIndex].textContent}; 1w: ${weekFeeling.options[weekFeeling.selectedIndex].textContent}; Worst: ${worstOutcome.options[worstOutcome.selectedIndex].textContent}`;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const decision = decisionInput.value.trim();
  if (!decision) return;

  const score = calculateScore();
  const verdict = getVerdict(score);
  const summary = buildSummary();
  const date = formatDate(new Date());

  updateResult(score);

  const history = loadHistory();
  history.push({
    decision,
    summary,
    score,
    level: verdict.color,
    levelLabel: verdict.label,
    date,
  });

  saveHistory(history);
  form.reset();
});

clearHistory.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  historyList.innerHTML = '<p class="empty-state">No decisions yet. Submit one to start tracking.</p>';
  resultScore.textContent = 'No score yet';
  resultMessage.textContent = 'Fill out the form to see regret level.';
  resultCard.className = 'result-card';
});

window.addEventListener('DOMContentLoaded', () => {
  loadHistory();
});
