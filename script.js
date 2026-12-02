const eventDate = new Date('2026-12-10T09:00:00+07:00');
const guestName = new URLSearchParams(window.location.search).get('to');
const guestNameElement = document.getElementById('guestName');
const cover = document.getElementById('cover');
const invitation = document.getElementById('invitation');
const toast = document.getElementById('toast');
const weddingMusic = document.getElementById('weddingMusic');
const musicToggle = document.getElementById('musicToggle');

function displayGuestName(name) {
  const cleanedName = name ? name.replace(/[-_]+/g, ' ').trim() : '';
  guestNameElement.textContent = cleanedName || 'Tamu Undangan';
}

displayGuestName(guestName);

document.getElementById('openInvitation').addEventListener('click', () => {
  cover.classList.add('is-opening');
  document.body.classList.remove('is-locked');
  invitation.setAttribute('aria-hidden', 'false');
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
  playMusic();
  setTimeout(() => {
    cover.style.display = 'none';
  }, 550);
});

function updateCountdown() {
  const difference = eventDate.getTime() - Date.now();
  const countdown = document.getElementById('countdown');
  if (difference <= 0) {
    countdown.innerHTML = '<p class="lead-copy">Acara telah berlangsung</p>';
    return;
  }
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference / 3600000) % 24);
  const minutes = Math.floor((difference / 60000) % 60);
  const seconds = Math.floor((difference / 1000) % 60);
  document.getElementById('days').textContent = String(days).padStart(2, '0');
  document.getElementById('hours').textContent = String(hours).padStart(2, '0');
  document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
  document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (entry.isIntersecting) entry.target.classList.add('visible');
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
}

function updateMusicButton() {
  const isPlaying = !weddingMusic.paused;
  musicToggle.setAttribute('aria-pressed', String(isPlaying));
  musicToggle.textContent = isPlaying ? '♫ Jeda musik' : '♫ Putar musik';
}

async function playMusic() {
  try {
    await weddingMusic.play();
    updateMusicButton();
  } catch {
    updateMusicButton();
    showToast('Musik belum dapat diputar. Tekan tombol musik untuk mencoba lagi.');
  }
}

musicToggle.addEventListener('click', () => {
  if (weddingMusic.paused) {
    playMusic();
  } else {
    weddingMusic.pause();
    updateMusicButton();
  }
});

const accountNumber = '1420021370746';
document.getElementById('copyAccount').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(accountNumber);
    showToast('Nomor rekening berhasil disalin');
  } catch {
    showToast(`Nomor rekening: ${accountNumber}`);
  }
});

const wishesKey = 'yoda-echa-wishes';
const wishesList = document.getElementById('wishesList');
function renderWishes() {
  const wishes = JSON.parse(localStorage.getItem(wishesKey) || '[]');
  wishesList.innerHTML = wishes.map((wish, index) => `<article class="wish-card"><div><strong>${escapeHtml(wish.name)}</strong><p>${escapeHtml(wish.message)}</p></div><button class="wish-delete" data-index="${index}" type="button">Hapus</button></article>`).join('');
}
function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (character) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[character]));
}
document.getElementById('wishForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const wishes = JSON.parse(localStorage.getItem(wishesKey) || '[]');
  wishes.unshift({ name: formData.get('name').trim(), message: formData.get('message').trim() });
  localStorage.setItem(wishesKey, JSON.stringify(wishes));
  event.currentTarget.reset();
  renderWishes();
  showToast('Ucapan berhasil ditambahkan');
});

wishesList.addEventListener('click', (event) => {
  const deleteButton = event.target.closest('.wish-delete');
  if (!deleteButton || !window.confirm('Hapus ucapan ini?')) return;
  const wishes = JSON.parse(localStorage.getItem(wishesKey) || '[]');
  wishes.splice(Number(deleteButton.dataset.index), 1);
  localStorage.setItem(wishesKey, JSON.stringify(wishes));
  renderWishes();
  showToast('Ucapan berhasil dihapus');
});

renderWishes();

const flowerOrnaments = document.querySelectorAll('[data-flower-parallax]');
if (flowerOrnaments.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let flowerFramePending = false;
  const updateFlowerParallax = () => {
    flowerOrnaments.forEach((flower, index) => {
      const sectionBounds = flower.parentElement.getBoundingClientRect();
      const sectionCenter = sectionBounds.top + sectionBounds.height / 2;
      const direction = index % 2 === 0 ? 1 : -1;
      const offset = Math.max(-36, Math.min(36, (window.innerHeight / 2 - sectionCenter) * 0.08 * direction));
      flower.style.setProperty('--flower-parallax', `${offset.toFixed(1)}px`);
    });
    flowerFramePending = false;
  };
  const scheduleFlowerParallax = () => {
    if (flowerFramePending) return;
    flowerFramePending = true;
    window.requestAnimationFrame(updateFlowerParallax);
  };

  window.addEventListener('scroll', scheduleFlowerParallax, { passive: true });
  window.addEventListener('resize', scheduleFlowerParallax);
  updateFlowerParallax();
}
