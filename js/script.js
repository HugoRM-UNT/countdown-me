    // ── TARGETS (UTC-5 = UTC+5h offset → add 5*3600*1000 ms to local UTC) ──
    // We define targets as UTC timestamps directly.
    // "9:00 pm UTC-5" = 21:00 -5 = 02:00 UTC next day
    const MIC_TARGET  = new Date(Date.UTC(2026, 10, 24,  2,  0,  0)); // Nov 24 2026 02:00 UTC
    // "1:00 pm UTC-5" = 13:00 -5 = 18:00 UTC
    let   cakeYear    = 2026;
    const CAKE_MONTH  = 7 - 1; // July (0-indexed)
    const CAKE_DAY    = 6;
    const CAKE_UTCHOUR = 18; // 1pm UTC-5
    const CAKE_TZ_OFFSET_HOURS = -5;

    function getCakeTarget(year) {
      return new Date(Date.UTC(year, CAKE_MONTH, CAKE_DAY, CAKE_UTCHOUR, 0, 0));
    }

    function getNextMidnightUtcMinus5(timestampMs) {
      const shiftedNow = new Date(timestampMs + CAKE_TZ_OFFSET_HOURS * 3600 * 1000);
      const nextMidnightShifted = Date.UTC(
        shiftedNow.getUTCFullYear(),
        shiftedNow.getUTCMonth(),
        shiftedNow.getUTCDate() + 1,
        0,
        0,
        0
      );
      return nextMidnightShifted - CAKE_TZ_OFFSET_HOURS * 3600 * 1000;
    }

    let micDone = false;
    let cakeWaitingForReset = false;
    let cakeResetAt = 0;

    // ── UTILS ──
    function pad(n) { return String(n).padStart(2, '0'); }

    function setDigits(prefix, diff) {
      const totalSec  = Math.max(0, Math.floor(diff / 1000));
      const s         = totalSec % 60;
      const m         = Math.floor(totalSec / 60) % 60;
      const h         = Math.floor(totalSec / 3600) % 24;
      const totalDays = Math.floor(totalSec / 86400);
      const w         = Math.floor(totalDays / 7);
      const d         = totalDays % 7;
      document.getElementById(prefix + '-w').textContent = pad(w);
      document.getElementById(prefix + '-d').textContent = pad(d);
      document.getElementById(prefix + '-h').textContent = pad(h);
      document.getElementById(prefix + '-m').textContent = pad(m);
      document.getElementById(prefix + '-s').textContent = pad(s);
    }

    function updateCakeLabel() {
      document.getElementById('cake-target-label').textContent =
        `06 de julio, ${cakeYear} · 1:00 p.m. UTC−5`;
    }

    // ── TICK ──
    function tick() {
      const now = Date.now();

      // ── MIC ──
      if (!micDone) {
        const diff = MIC_TARGET - now;
        if (diff <= 0) {
          micDone = true;
          setDigits('mic', 0);
          document.getElementById('cd-mic').style.display  = 'none';
          document.getElementById('done-mic').style.display = 'block';
          // Remove tab from DOM
          setTimeout(() => {
            const btn = document.querySelector('[data-tab="mic"]');
            if (btn) {
              // If mic tab is active, switch to cake first
              if (btn.classList.contains('active')) switchTab('cake');
              btn.remove();
            }
            document.getElementById('panel-mic').remove();
          }, 2000);
        } else {
          setDigits('mic', diff);
        }
      }

      // ── CAKE ──
      if (cakeWaitingForReset) {
        if (now >= cakeResetAt) {
          cakeYear++;
          updateCakeLabel();
          cakeWaitingForReset = false;
          cakeResetAt = 0;
          document.getElementById('cd-cake').style.display = 'flex';
          document.getElementById('done-cake').style.display = 'none';
        } else {
          setDigits('cake', 0);
          document.getElementById('cd-cake').style.display = 'none';
          document.getElementById('done-cake').style.display = 'block';
        }
      }

      if (!cakeWaitingForReset) {
        let target = getCakeTarget(cakeYear);
        let diff = target - now;

        // If the page opens long after an old birthday, jump years until next valid target.
        while (diff <= 0) {
          const resetAt = getNextMidnightUtcMinus5(target.getTime());
          if (now < resetAt) {
            cakeWaitingForReset = true;
            cakeResetAt = resetAt;
            setDigits('cake', 0);
            document.getElementById('cd-cake').style.display = 'none';
            document.getElementById('done-cake').style.display = 'block';
            break;
          }

          cakeYear++;
          updateCakeLabel();
          target = getCakeTarget(cakeYear);
          diff = target - now;
        }

        if (!cakeWaitingForReset) {
          setDigits('cake', diff);
          document.getElementById('cd-cake').style.display = 'flex';
          document.getElementById('done-cake').style.display = 'none';
        }
      }
    }

    // ── TAB SWITCH ──
    function switchTab(tab) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      const btn = document.querySelector(`[data-tab="${tab}"]`);
      if (btn) btn.classList.add('active');
      const panel = document.getElementById(`panel-${tab}`);
      if (panel) panel.classList.add('active');

      document.body.className = tab === 'mic' ? 'theme-mic' : 'theme-cake';
    }

    // ── INIT ──
    updateCakeLabel();

    tick();
    setInterval(tick, 1000);