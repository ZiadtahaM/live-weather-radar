/* Skyline — live weather from Open-Meteo (no API key, no backend). */

const WMO = {
  0: ['Clear sky', 'sun'],
  1: ['Mainly clear', 'sun'],
  2: ['Partly cloudy', 'partly'],
  3: ['Overcast', 'cloud'],
  45: ['Fog', 'fog'],
  48: ['Rime fog', 'fog'],
  51: ['Light drizzle', 'drizzle'],
  53: ['Drizzle', 'drizzle'],
  55: ['Heavy drizzle', 'drizzle'],
  56: ['Freezing drizzle', 'drizzle'],
  57: ['Freezing drizzle', 'drizzle'],
  61: ['Light rain', 'rain'],
  63: ['Rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Freezing rain', 'rain'],
  67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'],
  73: ['Snow', 'snow'],
  75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Rain showers', 'rain'],
  81: ['Rain showers', 'rain'],
  82: ['Violent showers', 'rain'],
  85: ['Snow showers', 'snow'],
  86: ['Snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'],
  96: ['Thunderstorm, hail', 'storm'],
  99: ['Thunderstorm, hail', 'storm'],
};

const ICONS = {
  sun: `<circle cx="32" cy="32" r="12" fill="#ffc46b"/><g stroke="#ffc46b" stroke-width="3" stroke-linecap="round"><path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M49 15l-4 4M19 45l-4 4"/></g>`,
  partly: `<circle cx="26" cy="24" r="10" fill="#ffc46b"/><g stroke="#ffc46b" stroke-width="2.6" stroke-linecap="round"><path d="M26 6v4M26 38v4M8 24h4M40 24h4"/></g><path d="M20 48a9 9 0 0 1 1-18 12 12 0 0 1 22 4 8 8 0 0 1-2 14z" fill="#cfd9e8"/>`,
  cloud: `<path d="M18 48a10 10 0 0 1 1-20 13 13 0 0 1 24 4 9 9 0 0 1-2 16z" fill="#c6d2e4"/>`,
  fog: `<path d="M18 42a10 10 0 0 1 1-20 13 13 0 0 1 24 4 9 9 0 0 1-2 16z" fill="#b9c6d8"/><g stroke="#9fb0c6" stroke-width="3" stroke-linecap="round"><path d="M16 48h32M20 54h24"/></g>`,
  drizzle: `<path d="M18 42a10 10 0 0 1 1-20 13 13 0 0 1 24 4 9 9 0 0 1-2 16z" fill="#c6d2e4"/><g stroke="#7fb2ff" stroke-width="3" stroke-linecap="round"><path d="M22 48v4M32 48v6M42 48v4"/></g>`,
  rain: `<path d="M18 40a10 10 0 0 1 1-20 13 13 0 0 1 24 4 9 9 0 0 1-2 16z" fill="#c6d2e4"/><g stroke="#7fb2ff" stroke-width="3" stroke-linecap="round"><path d="M20 46l-3 8M30 46l-3 8M40 46l-3 8M48 46l-3 8"/></g>`,
  snow: `<path d="M18 40a10 10 0 0 1 1-20 13 13 0 0 1 24 4 9 9 0 0 1-2 16z" fill="#dbe6f3"/><g stroke="#a9d8ff" stroke-width="2.6" stroke-linecap="round"><path d="M22 47v6M19 50h6M32 49v6M29 52h6M42 47v6M39 50h6"/></g>`,
  storm: `<path d="M18 40a10 10 0 0 1 1-20 13 13 0 0 1 24 4 9 9 0 0 1-2 16z" fill="#b9c6d8"/><path d="M32 44l-7 10h6l-3 9 10-12h-6l4-7z" fill="#ffc46b"/>`,
};

const $ = (s) => document.querySelector(s);
const state = { place: null, unit: 'c', data: null };

const DEG = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const compass = (deg) => DEG[Math.round(deg / 22.5) % 16];

function icon(kind, cls = 'icon') {
  return `<svg class="${cls}" viewBox="0 0 64 64" role="img" aria-hidden="true">${ICONS[kind] || ICONS.cloud}</svg>`;
}

const toF = (c) => (c * 9) / 5 + 32;
const temp = (c) => Math.round(state.unit === 'c' ? c : toF(c));
const unitLabel = () => (state.unit === 'c' ? '°C' : '°F');

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 3200);
}

/* ------------------------------------------------------------------ fetch */
async function loadWeather(place) {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${place.lat}&longitude=${place.lon}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl' +
    '&hourly=temperature_2m,precipitation_probability' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max' +
    '&timezone=auto&forecast_days=7&wind_speed_unit=kmh';

  const res = await fetch(url);
  if (!res.ok) throw new Error('forecast ' + res.status);
  const data = await res.json();
  state.data = data;
  state.place = place;
  localStorage.setItem('skyline.place', JSON.stringify(place));
  render();
}

/* ----------------------------------------------------------------- render */
function render() {
  const d = state.data;
  if (!d) return;
  const cur = d.current;
  const [label, kind] = WMO[cur.weather_code] || ['—', 'cloud'];
  const isNight = cur.is_day === 0;
  const hi = d.daily.temperature_2m_max[0];
  const lo = d.daily.temperature_2m_min[0];
  const sun = d.daily.sunrise[0].slice(11, 16);
  const sunset = d.daily.sunset[0].slice(11, 16);

  $('#sky').className = 'sky' + (isNight ? ' night' : '') + (kind === 'rain' || kind === 'storm' ? ' rain' : '');

  $('#current').innerHTML = `
    <div class="place">
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.6" fill="currentColor"/></svg>
      <strong>${state.place.name}</strong>
      <span>${[state.place.admin1, state.place.country].filter(Boolean).join(', ')}</span>
    </div>

    <div class="now">
      ${icon(kind)}
      <div>
        <div class="temp">${temp(cur.temperature_2m)}<sup>${unitLabel()}</sup></div>
        <div class="cond">${label}</div>
        <div class="feels">Feels like ${temp(cur.apparent_temperature)}° · High ${temp(hi)}° · Low ${temp(lo)}°</div>
      </div>
    </div>

    <div class="range">
      <span>${temp(lo)}°</span>
      <div class="range-bar"><i style="left:${Math.min(100, Math.max(0, ((cur.temperature_2m - lo) / Math.max(hi - lo, 1)) * 100))}%"></i></div>
      <span>${temp(hi)}°</span>
    </div>

    <div class="spark">
      <span>Sunrise <b>${sun}</b></span>
      <span class="dot"></span>
      <span>Sunset <b>${sunset}</b></span>
      <span class="dot"></span>
      <span>${isNight ? 'Night' : 'Daylight'} · ${state.place.timezone || 'local time'}</span>
    </div>`;

  $('#metrics').innerHTML = [
    ['Humidity', `${cur.relative_humidity_2m}%`, ''],
    ['Wind', `${Math.round(cur.wind_speed_10m)} km/h`, compass(cur.wind_direction_10m)],
    ['Pressure', `${Math.round(cur.pressure_msl)} hPa`, ''],
    ['Rain now', `${cur.precipitation.toFixed(1)} mm`, `${d.daily.precipitation_probability_max[0] ?? 0}% today`],
  ]
    .map(
      ([k, v, sub]) =>
        `<div class="metric"><span>${k}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`
    )
    .join('');

  renderChart();
  renderWeek();

  $('#updated').textContent = `Read ${cur.time.replace('T', ' ')} local time`;
}

function renderChart() {
  const d = state.data;
  const now = d.current.time;
  const key = now.slice(0, 13);
  let start = d.hourly.time.findIndex((t) => t.slice(0, 13) === key);
  if (start < 0) start = 0;
  const temps = d.hourly.temperature_2m.slice(start, start + 24);
  const pops = d.hourly.precipitation_probability.slice(start, start + 24);
  const times = d.hourly.time.slice(start, start + 24);
  if (!temps.length) { $('#chart').innerHTML = '<p class="muted">No hourly data.</p>'; return; }

  const W = 600, H = 150, pad = 18;
  const min = Math.min(...temps), max = Math.max(...temps);
  const span = Math.max(max - min, 1);
  const x = (i) => pad + (i * (W - pad * 2)) / (temps.length - 1);
  const y = (t) => pad + (1 - (t - min) / span) * (H - pad * 2 - 26);

  const points = temps.map((t, i) => `${x(i).toFixed(1)},${y(t).toFixed(1)}`);
  const line = points.join(' ');
  const area = `M${x(0)},${H - 26} L${points.join(' L')} L${x(temps.length - 1)},${H - 26} Z`;

  const bars = pops
    .map((p, i) => {
      const h = Math.max(0, (p / 100) * 22);
      return `<rect x="${x(i) - 3}" y="${H - 6 - h}" width="6" height="${h}" rx="2" fill="rgba(127,178,255,${0.15 + p / 220})"/>`;
    })
    .join('');

  const ticks = temps
    .map((t, i) =>
      i % 6 === 0
        ? `<text x="${x(i)}" y="${H + 4}" text-anchor="middle" fill="rgba(147,160,180,.85)" font-size="9" font-family="Inter, sans-serif">${times[i].slice(11, 16)}</text>
           <text x="${x(i)}" y="${y(t) - 8}" text-anchor="middle" fill="rgba(238,242,248,.9)" font-size="10.5" font-family="Inter, sans-serif">${temp(t)}°</text>`
        : ''
    )
    .join('');

  $('#chart').innerHTML = `
    <svg viewBox="0 0 ${W} ${H + 10}" preserveAspectRatio="none" role="img" aria-label="Temperature and chance of rain over the next 24 hours">
      <defs>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(127,178,255,.35)"/>
          <stop offset="100%" stop-color="rgba(127,178,255,0)"/>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#fade)"/>
      <polyline points="${line}" fill="none" stroke="#7fb2ff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      ${bars}
      ${ticks}
    </svg>`;
}

function renderWeek() {
  const d = state.data;
  const days = d.daily.time.map((iso, i) => ({
    iso,
    code: d.daily.weather_code[i],
    hi: d.daily.temperature_2m_max[i],
    lo: d.daily.temperature_2m_min[i],
    pop: d.daily.precipitation_probability_max[i],
  }));
  const lo = Math.min(...days.map((x) => x.lo));
  const hi = Math.max(...days.map((x) => x.hi));
  const span = Math.max(hi - lo, 1);
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  $('#week').innerHTML = days
    .map((day, i) => {
      const dt = new Date(day.iso + 'T12:00:00');
      const left = ((day.lo - lo) / span) * 100;
      const width = Math.max(((day.hi - day.lo) / span) * 100, 6);
      const [label, kind] = WMO[day.code] || ['—', 'cloud'];
      return `<div class="week-row">
        <div class="day">${i === 0 ? 'Today' : names[dt.getDay()]}<small>${day.iso.slice(5).replace('-', '/')}</small></div>
        ${icon(kind, 'icon')}
        <div class="bar" title="${label} · ${day.pop ?? 0}% rain"><i style="left:${left}%;width:${width}%"></i></div>
        <div class="temps"><b>${temp(day.hi)}°</b><span>${temp(day.lo)}°</span></div>
      </div>`;
    })
    .join('');
}

/* ----------------------------------------------------------------- search */
let searchTimer = null;

async function search(term) {
  if (term.trim().length < 2) return;
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=6&language=en&format=json`
    );
    if (!res.ok) throw new Error('geocode ' + res.status);
    const data = await res.json();
    const list = data.results || [];
    const box = $('#results');
    if (!list.length) {
      box.innerHTML = '<button type="button" disabled>No place found</button>';
      box.hidden = false;
      return;
    }
    box.innerHTML = list
      .map(
        (r, i) =>
          `<button type="button" data-i="${i}">${r.name} <small>${[r.admin1, r.country].filter(Boolean).join(', ')}</small></button>`
      )
      .join('');
    box.hidden = false;
    box.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => {
        const r = list[Number(b.dataset.i)];
        box.hidden = true;
        $('#q').value = '';
        loadWeather({ name: r.name, admin1: r.admin1, country: r.country, lat: r.latitude, lon: r.longitude }).catch(() =>
          toast('Could not load that place.')
        );
      });
    });
  } catch (err) {
    toast('Place search is not responding.');
  }
}

/* ------------------------------------------------------------------ wiring */
function wire() {
  const q = $('#q');
  q.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const term = q.value;
    if (term.trim().length < 2) { $('#results').hidden = true; return; }
    searchTimer = setTimeout(() => search(term), 260);
  });
  q.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#results').hidden = true; });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search')) $('#results').hidden = true;
  });

  document.querySelectorAll('.units button').forEach((b) => {
    b.addEventListener('click', () => {
      state.unit = b.dataset.unit;
      document.querySelectorAll('.units button').forEach((x) => x.classList.toggle('on', x === b));
      render();
    });
  });

  $('#locate').addEventListener('click', () => {
    if (!navigator.geolocation) { toast('This browser has no location support.'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        loadWeather({
          name: 'My location',
          admin1: '',
          country: '',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        }).catch(() => toast('Could not load the forecast here.'));
      },
      () => toast('Location permission was declined.'),
      { timeout: 8000 }
    );
  });
}

/* ------------------------------------------------------------------- boot */
function boot() {
  wire();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('skyline.place') || 'null'); } catch (_) {}
  const place = saved || { name: 'Cairo', admin1: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357 };
  loadWeather(place).catch(() => {
    $('#current').innerHTML =
      '<p class="muted">The forecast could not be loaded. Check the connection and reload.</p>';
    toast('Open-Meteo did not answer.');
  });
}

boot();
