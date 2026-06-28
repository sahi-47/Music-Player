// ─── DATA ───
const tracks = [
  { name: 'Long Shadow',    artist: 'Jiutatsuhe',   duration: '5:14',  colors: ['#1a1040','#6633cc','#aa55ff','#220044'], progress: 0 },
  { name: 'Make It Happen', artist: 'KEN Studios',  duration: '4:52',  colors: ['#0d1a0d','#1a5c1a','#33cc66','#0a3322'], progress: 0 },
  { name: 'Blissed Soul',   artist: 'Mark Twain',   duration: '6:30',  colors: ['#1a0a00','#cc6600','#ff9933','#441100'], progress: 0 },
  { name: "Sign Like 80's", artist: 'N-Band',       duration: '3:48',  colors: ['#0a0a1a','#0033cc','#3366ff','#001144'], progress: 0 },
  { name: 'Rainy Day',      artist: 'Folhed Days',  duration: '5:03',  colors: ['#0a1a1a','#006699','#00cccc','#003344'], progress: 0 },
  { name: 'Lost In Chaos',  artist: 'Martin Fuler', duration: '7:18',  colors: ['#1a0a0a','#cc1a1a','#ff4444','#440000'], progress: 0 },
  { name: 'Sunset Anthem',  artist: 'Mark Twain',   duration: '12:36', colors: ['#1a0800','#cc4400','#ff8833','#ff5500','#ffaa00'], progress: 55, isMain: true },
];

// ─── STATE ───
let currentTrack    = 6;
let isPlaying       = false;
let isLiked         = false;
let isShuffle       = false;
let isRepeat        = false;
let progressVal     = 55;
let progressInterval = null;

// ─── CANVAS ART GENERATOR ───
function drawArt(canvas, colors) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  colors.forEach((c, i) => sky.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun glow
  const sunX = w * 0.55, sunY = h * 0.38;
  const sun = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.22);
  sun.addColorStop(0,   'rgba(255,200,80,0.9)');
  sun.addColorStop(0.4, 'rgba(255,120,30,0.5)');
  sun.addColorStop(1,   'transparent');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, w * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Cloud wisps
  ctx.fillStyle = 'rgba(255,180,80,0.18)';
  for (let i = 0; i < 5; i++) {
    const cx = (w * 0.1) + i * (w * 0.2);
    const cy = h * (0.2 + (i % 2) * 0.08);
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.13, h * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Water reflection
  const waterY = h * 0.62;
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, h);
  waterGrad.addColorStop(0, colors[1] + 'cc');
  waterGrad.addColorStop(1, colors[0] + 'ff');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterY, w, h - waterY);

  // Water shimmer lines
  ctx.strokeStyle = 'rgba(255,180,60,0.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const wy = waterY + 10 + i * 10;
    ctx.beginPath();
    ctx.moveTo(w * 0.3, wy);
    ctx.lineTo(w * 0.7, wy);
    ctx.stroke();
  }

  // Silhouette trees
  ctx.fillStyle = colors[0];
  const treeH = h * 0.28;
  for (let i = 0; i < 10; i++) {
    const tx = (i / 9) * w;
    const th = treeH * (0.6 + Math.sin(i * 1.7) * 0.4);
    ctx.beginPath();
    ctx.moveTo(tx, waterY);
    ctx.lineTo(tx - 8, waterY - th * 0.4);
    ctx.lineTo(tx - 4, waterY - th * 0.4);
    ctx.lineTo(tx - 6, waterY - th * 0.7);
    ctx.lineTo(tx - 2, waterY - th * 0.7);
    ctx.lineTo(tx,     waterY - th);
    ctx.lineTo(tx + 2, waterY - th * 0.7);
    ctx.lineTo(tx + 6, waterY - th * 0.7);
    ctx.lineTo(tx + 4, waterY - th * 0.4);
    ctx.lineTo(tx + 8, waterY - th * 0.4);
    ctx.closePath();
    ctx.fill();
  }
}

// ─── VISUALIZER ───
function buildVisualizer() {
  const viz = document.getElementById('visualizer');
  viz.innerHTML = '';
  const heights = [8, 14, 20, 16, 24, 12, 20, 18, 10, 22, 16, 8, 18, 24, 12, 20, 16, 14, 22, 10];
  heights.forEach((h, i) => {
    const bar = document.createElement('div');
    bar.className = 'viz-bar';
    bar.style.setProperty('--h', h + 'px');
    bar.style.animationDelay    = (i * 0.06) + 's';
    bar.style.animationDuration = (0.6 + Math.random() * 0.6) + 's';
    bar.style.height = isPlaying ? h + 'px' : '4px';
    viz.appendChild(bar);
  });
}

// ─── TRACK LIST ───
function renderTracks(filter = '') {
  const list = document.getElementById('tracksList');
  list.innerHTML = '';

  tracks.forEach((t, i) => {
    if (filter && !t.name.toLowerCase().includes(filter) && !t.artist.toLowerCase().includes(filter)) return;

    const row = document.createElement('div');
    row.className = 'track-row' + (i === currentTrack ? ' active' : '');
    row.onclick = () => selectTrack(i);

    // Thumbnail
    const canvas = document.createElement('canvas');
    canvas.width = 104; canvas.height = 104;

    const thumb = document.createElement('div');
    thumb.className = 'track-thumb';

    const overlay = document.createElement('div');
    overlay.className = 'play-overlay';
    overlay.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
    thumb.appendChild(canvas);
    thumb.appendChild(overlay);

    // Meta
    const meta = document.createElement('div');
    meta.className = 'track-meta';
    meta.innerHTML = `
      <div class="track-meta-name">${t.name}</div>
      <div class="track-meta-artist">${t.artist}</div>
    `;

    // Duration
    const dur = document.createElement('div');
    dur.className = 'track-duration';
    dur.textContent = t.duration;

    row.appendChild(thumb);
    row.appendChild(meta);
    row.appendChild(dur);
    list.appendChild(row);

    requestAnimationFrame(() => drawArt(canvas, t.colors));
  });
}

function filterTracks(val) {
  renderTracks(val.toLowerCase());
}

// ─── TRACK SELECTION ───
function selectTrack(idx) {
  currentTrack = idx;
  const t = tracks[idx];

  document.getElementById('trackName').textContent   = t.name;
  document.getElementById('trackArtist').textContent = t.artist;
  document.getElementById('miniName').textContent    = t.name;
  document.getElementById('miniArtist').textContent  = t.artist;
  document.getElementById('totalTime').textContent   = t.duration;

  progressVal = t.progress || 0;
  updateProgress();
  renderTracks();

  requestAnimationFrame(() => {
    drawArt(document.getElementById('mainArt'), t.colors);
    drawArt(document.getElementById('miniArt'), t.colors);
  });

  if (!isPlaying) { isPlaying = true; startPlayback(); }
}

// ─── PLAYBACK ───
function togglePlay() {
  isPlaying = !isPlaying;
  updatePlayIcons();
  if (isPlaying) startPlayback(); else stopPlayback();
}

function updatePlayIcons() {
  const pauseSVG = `<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>`;
  const playSVG  = `<polygon points="5 3 19 12 5 21 5 3"/>`;
  const icon = isPlaying ? pauseSVG : playSVG;

  document.getElementById('playIcon').innerHTML = icon;
  document.getElementById('miniIcon').innerHTML = icon;

  document.querySelectorAll('.viz-bar').forEach(b => {
    b.style.animationPlayState = isPlaying ? 'running' : 'paused';
  });
}

function startPlayback() {
  updatePlayIcons();
  if (progressInterval) clearInterval(progressInterval);
  progressInterval = setInterval(() => {
    progressVal = Math.min(100, progressVal + 0.05);
    updateProgress();
    if (progressVal >= 100) nextTrack();
  }, 100);
}

function stopPlayback() {
  clearInterval(progressInterval);
  progressInterval = null;
}

function updateProgress() {
  document.getElementById('progressFill').style.width = progressVal + '%';

  const t = tracks[currentTrack];
  const [mm, ss] = t.duration.split(':').map(Number);
  const total = mm * 60 + ss;
  const cur = Math.floor(total * progressVal / 100);

  document.getElementById('currentTime').textContent =
    String(Math.floor(cur / 60)).padStart(2, '0') + ':' + String(cur % 60).padStart(2, '0');
}

function seekTo(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  progressVal = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  updateProgress();
}

// ─── CONTROLS ───
function nextTrack() {
  progressVal = 0;
  currentTrack = isShuffle
    ? Math.floor(Math.random() * tracks.length)
    : (currentTrack + 1) % tracks.length;
  selectTrack(currentTrack);
}

function prevTrack() {
  progressVal = 0;
  currentTrack = (currentTrack - 1 + tracks.length) % tracks.length;
  selectTrack(currentTrack);
}

function toggleLike() {
  isLiked = !isLiked;
  document.getElementById('likeBtn').classList.toggle('active', isLiked);
}

function toggleShuffle() {
  isShuffle = !isShuffle;
  document.getElementById('shuffleBtn').style.color = isShuffle ? 'var(--purple-light)' : '';
}

function toggleRepeat() {
  isRepeat = !isRepeat;
  document.getElementById('repeatBtn').style.color = isRepeat ? 'var(--purple-light)' : '';
}

// ─── INIT ───
window.addEventListener('DOMContentLoaded', () => {
  buildVisualizer();
  renderTracks();

  const t = tracks[currentTrack];
  requestAnimationFrame(() => {
    drawArt(document.getElementById('mainArt'), t.colors);
    drawArt(document.getElementById('miniArt'), t.colors);
  });

  document.getElementById('trackName').textContent   = t.name;
  document.getElementById('trackArtist').textContent = t.artist;
  document.getElementById('miniName').textContent    = t.name;
  document.getElementById('miniArtist').textContent  = t.artist;
  document.getElementById('totalTime').textContent   = t.duration;
  updateProgress();
});
