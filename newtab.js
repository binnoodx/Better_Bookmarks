/* =========================================================
   CREAMY NEW TAB — JS
   ========================================================= */

// ── STORAGE HELPERS ──────────────────────────────────────
const store = {
  get: (key, fallback = null) => {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set: (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }
};

// ── PROFILES ─────────────────────────────────────────────
let profiles = store.get('profiles', [
  { id: 'default', name: 'Personal', emoji: '🌿', bookmarks: [] }
]);
let activeProfileId = store.get('activeProfile', 'default');

function saveProfiles() {
  store.set('profiles', profiles);
  store.set('activeProfile', activeProfileId);
}

function getActiveProfile() {
  return profiles.find(p => p.id === activeProfileId) || profiles[0];
}

function renderProfiles() {
  const list = document.getElementById('profileList');
  list.innerHTML = '';
  profiles.forEach(p => {
    const chip = document.createElement('button');
    chip.className = 'profile-chip' + (p.id === activeProfileId ? ' active' : '');
    chip.innerHTML = `<span class="p-emoji">${p.emoji}</span>${p.name}`;
    chip.addEventListener('click', () => {
      activeProfileId = p.id;
      saveProfiles();
      renderProfiles();
      renderBookmarks();
    });
    // Right-click to delete (not the last profile)
    chip.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (profiles.length <= 1) return;
      if (confirm(`Delete profile "${p.name}"?`)) {
        profiles = profiles.filter(x => x.id !== p.id);
        if (activeProfileId === p.id) activeProfileId = profiles[0].id;
        saveProfiles();
        renderProfiles();
        renderBookmarks();
      }
    });
    list.appendChild(chip);
  });
}

// Add Profile Modal
document.getElementById('addProfileBtn').addEventListener('click', () => {
  document.getElementById('profileModal').classList.add('open');
  document.getElementById('profileName').focus();
});
document.getElementById('cancelProfile').addEventListener('click', closeProfileModal);
document.getElementById('saveProfile').addEventListener('click', () => {
  const name = document.getElementById('profileName').value.trim();
  const emoji = document.getElementById('profileEmoji').value.trim() || '👤';
  if (!name) return;
  const newProfile = { id: 'p_' + Date.now(), name, emoji, bookmarks: [] };
  profiles.push(newProfile);
  activeProfileId = newProfile.id;
  saveProfiles();
  renderProfiles();
  renderBookmarks();
  closeProfileModal();
});

function closeProfileModal() {
  document.getElementById('profileModal').classList.remove('open');
  document.getElementById('profileName').value = '';
  document.getElementById('profileEmoji').value = '';
}

// ── BOOKMARKS ────────────────────────────────────────────
let editBookmarkIdx = null;

function renderBookmarks() {
  const grid = document.getElementById('bookmarksGrid');
  grid.innerHTML = '';
  const profile = getActiveProfile();
  (profile.bookmarks || []).forEach((bk, i) => {
    const item = document.createElement('a');
    item.className = 'bookmark-item';
    item.href = bk.url;
    item.target = '_blank';
    item.rel = 'noopener';
    item.innerHTML = `
      <span class="bookmark-emoji">${bk.emoji || '🔗'}</span>
      <span class="bookmark-label">${bk.title}</span>
      <button class="bookmark-del" title="Remove">✕</button>
    `;
    item.querySelector('.bookmark-del').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      profile.bookmarks.splice(i, 1);
      saveProfiles();
      renderBookmarks();
    });
    grid.appendChild(item);
  });
}

document.getElementById('addBookmarkBtn').addEventListener('click', () => {
  editBookmarkIdx = null;
  document.getElementById('bkTitle').value = '';
  document.getElementById('bkUrl').value = '';
  document.getElementById('bkEmoji').value = '';
  document.getElementById('bookmarkModal').classList.add('open');
  document.getElementById('bkTitle').focus();
});

document.getElementById('cancelBookmark').addEventListener('click', () => {
  document.getElementById('bookmarkModal').classList.remove('open');
});

document.getElementById('saveBookmark').addEventListener('click', () => {
  const title = document.getElementById('bkTitle').value.trim();
  let url = document.getElementById('bkUrl').value.trim();
  const emoji = document.getElementById('bkEmoji').value.trim() || '🔗';
  if (!title || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  const profile = getActiveProfile();
  if (!profile.bookmarks) profile.bookmarks = [];
  if (editBookmarkIdx !== null) {
    profile.bookmarks[editBookmarkIdx] = { title, url, emoji };
  } else {
    profile.bookmarks.push({ title, url, emoji });
  }
  saveProfiles();
  renderBookmarks();
  document.getElementById('bookmarkModal').classList.remove('open');
});

// ── CLOCK & DATE ─────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('clock').textContent = `${h}:${m}`;
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('date').textContent = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
}
updateClock();
setInterval(updateClock, 10000);

// ── WEATHER ──────────────────────────────────────────────
const weatherIcons = {
  0: '☀️', 1: '🌤', 2: '⛅', 3: '☁️',
  45: '🌫', 48: '🌫',
  51: '🌦', 53: '🌦', 55: '🌧',
  61: '🌧', 63: '🌧', 65: '🌧',
  71: '🌨', 73: '🌨', 75: '🌨',
  80: '🌦', 81: '🌧', 82: '⛈',
  95: '⛈', 96: '⛈', 99: '⛈'
};
const weatherDescs = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Foggy', 48: 'Icy fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Moderate snow', 75: 'Heavy snow',
  80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
  95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Severe thunderstorm'
};

async function loadWeather() {
  try {
    const pos = await new Promise((res, rej) =>
      navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000 })
    );
    const { latitude: lat, longitude: lon } = pos.coords;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`;
    const r = await fetch(url);
    const data = await r.json();
    const w = data.current_weather;
    const code = w.weathercode;
    document.getElementById('weatherIcon').textContent = weatherIcons[code] || '🌡';
    document.getElementById('weatherTemp').textContent = `${Math.round(w.temperature)}°C`;
    document.getElementById('weatherDesc').textContent = weatherDescs[code] || 'Unknown';

    // Reverse geocode with nominatim
    const geo = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
    const gd = await geo.json();
    const city = gd.address.city || gd.address.town || gd.address.village || 'Your location';
    const country = gd.address.country_code?.toUpperCase() || '';
    document.getElementById('weatherLocation').textContent = `${city}, ${country}`;
  } catch (e) {
    document.getElementById('weatherDesc').textContent = 'Location unavailable';
    document.getElementById('weatherLocation').textContent = 'Enable location for weather';
  }
}
loadWeather();

// ── QUOTES ───────────────────────────────────────────────
const quotes = [
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "The details are not the details. They make the design.", author: "Charles Eames" },
  { text: "Have nothing in your house that you do not know to be useful, or believe to be beautiful.", author: "William Morris" },
  { text: "Less is more.", author: "Ludwig Mies van der Rohe" },
  { text: "Design is intelligence made visible.", author: "Alina Wheeler" },
  { text: "Good design is as little design as possible.", author: "Dieter Rams" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "An idea not coupled with action will never get any bigger than the brain cell it occupied.", author: "Arnold Glasow" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott" },
  { text: "The key is not to prioritize what's on your schedule, but to schedule your priorities.", author: "Stephen Covey" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
];

function loadQuote() {
  const today = new Date().toDateString();
  let cached = store.get('dailyQuote');
  if (!cached || cached.date !== today) {
    const q = quotes[Math.floor(Math.random() * quotes.length)];
    cached = { date: today, ...q };
    store.set('dailyQuote', cached);
  }
  document.getElementById('quoteText').textContent = cached.text;
  document.getElementById('quoteAuthor').textContent = '— ' + cached.author;
}
loadQuote();

// ── SEARCH ───────────────────────────────────────────────
function doSearch() {
  const q = document.getElementById('searchInput').value.trim();
  const engine = document.getElementById('engineSelect').value;
  if (q) window.location.href = engine + encodeURIComponent(q);
}
document.getElementById('searchBtn').addEventListener('click', doSearch);
document.getElementById('searchInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') doSearch();
});

// ── RECENT TABS ──────────────────────────────────────────
function loadRecentTabs() {
  const list = document.getElementById('recentList');
  list.innerHTML = '';

  // Browser extension API
  const isExtension = typeof chrome !== 'undefined' && chrome.tabs;
  if (isExtension) {
    chrome.sessions.getRecentlyClosed({ maxResults: 6 }, sessions => {
      const tabs = sessions
        .filter(s => s.tab)
        .map(s => s.tab)
        .slice(0, 6);
      renderRecentItems(tabs.map(t => ({ title: t.title, url: t.url, favIconUrl: t.favIconUrl })));
    });
  } else {
    // Demo fallback
    renderRecentItems([
      { title: 'GitHub — Build software better', url: 'https://github.com', favIconUrl: '' },
      { title: 'Hacker News', url: 'https://news.ycombinator.com', favIconUrl: '' },
      { title: 'Claude — Anthropic', url: 'https://claude.ai', favIconUrl: '' },
    ]);
  }
}

function renderRecentItems(items) {
  const list = document.getElementById('recentList');
  if (!items.length) {
    list.innerHTML = '<p style="color:var(--ink-muted);font-size:12px;padding:8px 4px;">No recent tabs yet.</p>';
    return;
  }
  items.forEach(t => {
    const a = document.createElement('a');
    a.className = 'recent-item';
    a.href = t.url || '#';
    a.target = '_blank';
    a.rel = 'noopener';
    const favicon = t.favIconUrl
      ? `<img class="recent-favicon" src="${t.favIconUrl}" alt="" onerror="this.style.display='none'">`
      : `<span class="recent-favicon-placeholder">🌐</span>`;
    const host = (() => { try { return new URL(t.url).hostname.replace('www.',''); } catch { return ''; }})();
    a.innerHTML = `
      ${favicon}
      <span class="recent-title">${t.title || host}</span>
      <span class="recent-url">${host}</span>
    `;
    list.appendChild(a);
  });
}
loadRecentTabs();

// ── CALENDAR ─────────────────────────────────────────────
let calDate = new Date();

function renderCalendar() {
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('calMonth').textContent = `${months[calDate.getMonth()]} ${calDate.getFullYear()}`;
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';

  // Day names
  ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d => {
    const el = document.createElement('div');
    el.className = 'cal-day-name';
    el.textContent = d;
    grid.appendChild(el);
  });

  const first = new Date(calDate.getFullYear(), calDate.getMonth(), 1);
  const last = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0);
  const today = new Date();

  // Empty cells before first
  for (let i = 0; i < first.getDay(); i++) {
    const el = document.createElement('div');
    el.className = 'cal-day empty';
    el.textContent = '-';
    grid.appendChild(el);
  }

  for (let d = 1; d <= last.getDate(); d++) {
    const el = document.createElement('div');
    el.className = 'cal-day';
    const isToday = d === today.getDate() &&
      calDate.getMonth() === today.getMonth() &&
      calDate.getFullYear() === today.getFullYear();
    if (isToday) el.classList.add('today');
    el.textContent = d;
    grid.appendChild(el);
  }
}

document.getElementById('calPrev').addEventListener('click', () => {
  calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
  renderCalendar();
});
document.getElementById('calNext').addEventListener('click', () => {
  calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1);
  renderCalendar();
});
renderCalendar();

// ── TO-DO ─────────────────────────────────────────────────
let todos = store.get('todos', []);

function saveTodos() { store.set('todos', todos); }

function renderTodos() {
  const list = document.getElementById('todoList');
  list.innerHTML = '';
  const pending = todos.filter(t => !t.done).length;
  document.getElementById('todoCount').textContent = pending;

  todos.forEach((todo, i) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.done ? ' done' : '');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'todo-check';
    cb.checked = todo.done;
    cb.addEventListener('change', () => {
      todos[i].done = cb.checked;
      saveTodos();
      renderTodos();
    });

    const label = document.createElement('span');
    label.className = 'todo-label';
    label.textContent = todo.text;

    const del = document.createElement('button');
    del.className = 'todo-del';
    del.textContent = '✕';
    del.title = 'Delete';
    del.addEventListener('click', () => {
      todos.splice(i, 1);
      saveTodos();
      renderTodos();
    });

    li.appendChild(cb);
    li.appendChild(label);
    li.appendChild(del);
    list.appendChild(li);
  });
}

document.getElementById('addTodoBtn').addEventListener('click', addTodo);
document.getElementById('todoInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

function addTodo() {
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ text, done: false, id: Date.now() });
  saveTodos();
  renderTodos();
  input.value = '';
}
renderTodos();

// ── MODAL CLOSE ON BACKDROP CLICK ────────────────────────
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ── INIT ─────────────────────────────────────────────────
renderProfiles();
renderBookmarks();
