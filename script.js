const BOSS_DATA_URL = 'boss_data.json';
const DEATHS_KEY = 'hk_deaths';
const BEATEN_KEY = 'hk_beaten';

let deaths = parseInt(localStorage.getItem(DEATHS_KEY)) || 0;
const deathEl = document.getElementById('death-count');
const bossListEl = document.getElementById('boss-list');

function updateDeathDisplay() {
  deathEl.textContent = deaths;
  localStorage.setItem(DEATHS_KEY, deaths);
}

document.getElementById('death-up').addEventListener('click', () => {
  deaths++;
  updateDeathDisplay();
}); // <-- THE TYPO WAS HERE

document.getElementById('death-down').addEventListener('click', () => {
  if (deaths > 0) {
    deaths--;
    updateDeathDisplay();
  }
});

document.getElementById('death-reset').addEventListener('click', () => {
  deaths = 0;
  updateDeathDisplay();
});

function getBeaten() {
  const raw = localStorage.getItem(BEATEN_KEY);
  return raw ? JSON.parse(raw) : [];
}

function setBeaten(ids) {
  localStorage.setItem(BEATEN_KEY, JSON.stringify(ids));
}

function markBeaten(id) {
  const beaten = getBeaten();
  if (!beaten.includes(id)) {
    beaten.push(id);
    setBeaten(beaten);
    renderBosses();
  }
}

async function renderBosses() {
  try {
    const res = await fetch(BOSS_DATA_URL);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const bosses = await res.json();
    const beaten = getBeaten();
    const upcoming = bosses.filter(b => !beaten.includes(b.id));

    bossListEl.innerHTML = '';

    if (upcoming.length === 0) {
      bossListEl.innerHTML = '<div class="no-bosses">All bosses defeated!</div>';
      return;
    }

    upcoming.forEach(boss => {
      const card = document.createElement('div');
      card.className = 'boss-card';
      card.innerHTML = `
        <img src="${boss.file}" alt="${boss.name}" class="boss-img"
             onerror="this.src='https://via.placeholder.com/150?text=Missing+Image'">
        <div class="boss-name">${boss.name}</div>
        <button class="btn-beaten" data-id="${boss.id}">Mark Beaten</button>
      `;
      bossListEl.appendChild(card);
    });

    document.querySelectorAll('.btn-beaten').forEach(btn => {
      btn.addEventListener('click', (e) => {
        markBeaten(btn.dataset.id);
      });
    });
  } catch (err) {
    console.error(err);
    bossListEl.innerHTML = `<div class="no-bosses" style="color: #ff5555;">Error loading bosses: ${err.message}<br>Check your boss_data.json file!</div>`;
  }
}

renderBosses();
setInterval(renderBosses, 30000);
