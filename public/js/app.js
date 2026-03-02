// ─── Countdown Timers ──────────────────────────────────────────────────────
function updateCountdowns() {
  document.querySelectorAll('.countdown[data-expires]').forEach(el => {
    const ms = parseInt(el.dataset.expires) - Date.now();
    if (ms <= 0) { el.textContent = 'Expired'; el.classList.add('text-danger'); return; }
    const s = Math.floor(ms / 1000) % 60;
    const m = Math.floor(ms / 60000) % 60;
    const h = Math.floor(ms / 3600000) % 24;
    const d = Math.floor(ms / 86400000);
    if (d > 0)      el.textContent = `${d}d ${h}h ${m}m`;
    else if (h > 0) el.textContent = `${h}h ${m}m ${s}s`;
    else            el.textContent = `${m}m ${s}s`;
  });
}
updateCountdowns();
setInterval(updateCountdowns, 1000);

// ─── Revoke buttons on Dashboard ──────────────────────────────────────────
document.querySelectorAll('.revoke-btn').forEach(btn => {
  btn.addEventListener('click', async function() {
    if (!confirm('Revoke this token? All future access will be permanently blocked immediately.')) return;
    const res  = await fetch(`/api/tokens/${this.dataset.id}/revoke`, { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      location.reload();
    } else {
      alert('Revocation failed: ' + data.error);
    }
  });
});

// ─── Auto-dismiss alerts ───────────────────────────────────────────────────
document.querySelectorAll('.alert:not(.alert-permanent)').forEach(el => {
  setTimeout(() => el.classList.add('fade'), 4000);
  setTimeout(() => el.remove(), 4500);
});
