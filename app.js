/**
 * TAKE FIVE — first draft interactions
 * - record selection updates the displayed time
 * - simple start/pause/reset timer (placeholder behavior)
 * This file is intentionally small; the real room/timer logic can grow from here.
 */
(() => {
  const records = Array.from(document.querySelectorAll('.record[data-minutes]'));
  const selectedNameEl = document.getElementById('selected-name');
  const selectedMinutesEl = document.getElementById('selected-minutes');
  const displayEl = document.getElementById('timer-display');
  const startBtn = document.getElementById('start-btn');
  const resetBtn = document.getElementById('reset-btn');

  if (!records.length || !displayEl || !startBtn || !resetBtn) return;

  let selectedMinutes = 25;
  let remainingSeconds = selectedMinutes * 60;
  let running = false;
  let intervalId = null;

  function formatTime(totalSeconds) {
    const s = Math.max(0, totalSeconds);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  }

  function render() {
    displayEl.textContent = formatTime(remainingSeconds);
    selectedMinutesEl.textContent = String(selectedMinutes);
    startBtn.textContent = running ? 'PAUSE' : 'START';
  }

  function pause() {
    running = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    render();
  }

  function finish() {
    pause();
    remainingSeconds = 0;
    render();
  }

  function start() {
    if (running) {
      pause();
      return;
    }
    if (remainingSeconds <= 0) {
      remainingSeconds = selectedMinutes * 60;
    }
    running = true;
    render();
    intervalId = window.setInterval(() => {
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        finish();
        return;
      }
      render();
    }, 1000);
  }

  function selectRecord(record) {
    const minutes = Number(record.dataset.minutes);
    const name = (record.querySelector('.record-name')?.textContent || '').trim();
    if (!Number.isFinite(minutes)) return;

    selectedMinutes = minutes;
    remainingSeconds = minutes * 60;
    selectedNameEl.textContent = name || (minutes + ' MIN');

    records.forEach((r) => {
      const isSelected = r === record;
      r.classList.toggle('is-selected', isSelected);
      r.setAttribute('aria-checked', String(isSelected));
    });

    pause(); // reset to the newly selected duration
  }

  records.forEach((record) => {
    record.addEventListener('click', () => selectRecord(record));
  });

  startBtn.addEventListener('click', start);
  resetBtn.addEventListener('click', () => {
    pause();
    remainingSeconds = selectedMinutes * 60;
    render();
  });

  // Initial state based on the marked record in HTML.
  const initial = document.querySelector('.record.is-selected[data-minutes]') || records[0];
  // Set without pausing twice visually; just sync state.
  const minutes = Number(initial.dataset.minutes);
  const name = (initial.querySelector('.record-name')?.textContent || '').trim();
  if (Number.isFinite(minutes)) {
    selectedMinutes = minutes;
    remainingSeconds = minutes * 60;
    selectedNameEl.textContent = name || (minutes + ' MIN');
  }
  render();
})();
