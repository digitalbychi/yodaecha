const guestsKey = 'yoda-echa-guests';
const guestInput = document.getElementById('guestInput');
const guestTableBody = document.getElementById('guestTableBody');
const guestCount = document.getElementById('guestCount');
const emptyState = document.getElementById('emptyState');
const introText = document.getElementById('introText');
const toast = document.getElementById('toast');
const defaultIntroText = `Kepada Yth.
Bapak/Ibu/Saudara/i
*[nama]*

Tanpa mengurangi rasa hormat,
kami mengundang Anda untuk hadir
dalam acara pernikahan Yoda & Echa.`;

introText.value = defaultIntroText;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
}
function getGuests() { return JSON.parse(localStorage.getItem(guestsKey) || '[]'); }
function createInvitationUrl(guestName) {
  const invitationUrl = new URL('https://digitalbychi.github.io/yodaecha/');
  invitationUrl.searchParams.set('to', guestName);
  return invitationUrl.toString();
}
function personalizeMessage(template, guestName) {
  return template.replace(/\[nama\]/gi, guestName);
}
function warnIfPlaceholderMissing() {
  if (!/\[nama\]/i.test(introText.value)) {
    showToast('Harap tetap gunakan [nama] agar nama tamu dapat ditampilkan otomatis.');
  }
}
function renderGuests() {
  const guests = getGuests();
  guestCount.textContent = guests.length;
  emptyState.hidden = guests.length > 0;
  guestTableBody.innerHTML = guests.map((name, index) => {
    const personalInvitationUrl = createInvitationUrl(name);
    return `<tr><td>${index + 1}</td><td class="guest-name-cell">${escapeHtml(name)}</td><td><a class="personal-link" href="${personalInvitationUrl}" target="_blank" rel="noopener">${personalInvitationUrl}</a></td><td><button class="action-button" data-action="copy" data-name="${escapeHtml(name)}" data-personal-url="${personalInvitationUrl}" type="button">Copy Link</button><button class="action-button share" data-action="share" data-name="${escapeHtml(name)}" data-personal-url="${personalInvitationUrl}" type="button">Share WA</button></td></tr>`;
  }).join('');
}
function escapeHtml(value) { return value.replace(/[&<>'"]/g, (character) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[character])); }

document.getElementById('generateGuests').addEventListener('click', () => {
  const names = guestInput.value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
  if (!names.length) { showToast('Masukkan setidaknya satu nama tamu'); return; }
  localStorage.setItem(guestsKey, JSON.stringify([...new Set(names)]));
  renderGuests();
  if ( /\[nama\]/i.test(introText.value)) {
    showToast('Daftar nama tamu berhasil dibuat');
  } else {
    showToast('Harap tetap gunakan [nama] agar nama tamu dapat ditampilkan otomatis.');
  }
});

document.getElementById('deleteGuests').addEventListener('click', () => {
  if (!getGuests().length) return;
  if (window.confirm('Hapus semua data tamu?')) { localStorage.removeItem(guestsKey); guestInput.value = ''; renderGuests(); showToast('Semua tamu telah dihapus'); }
});

guestTableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const personalInvitationUrl = button.dataset.personalUrl;
  if (button.dataset.action === 'copy') {
    try { await navigator.clipboard.writeText(personalInvitationUrl); showToast('Link undangan berhasil disalin'); } catch { showToast('Salin link ini: ' + personalInvitationUrl); }
  } else {
    warnIfPlaceholderMissing();
    const invitationText = personalizeMessage(introText.value, button.dataset.name).trim();
    const message = `${invitationText}\n\nBerikut link undangan Anda:\n${personalInvitationUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }
});

const savedGuests = getGuests();
guestInput.value = savedGuests.join('\n');
renderGuests();
