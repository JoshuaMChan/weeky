(function () {
  const DAY_COUNT = 7;
  const SWIPE_THRESHOLD = 50;
  const MOBILE_QUERY = '(max-width: 640px)';

  function selectDay(day) {
    const input = document.getElementById(`day-${day}`);
    if (!input) return;

    input.checked = true;
    document
      .querySelector(`.mobile-day-nav label[for="day-${day}"]`)
      ?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  function getSelectedDay() {
    for (let i = 0; i < DAY_COUNT; i++) {
      if (document.getElementById(`day-${i}`)?.checked) return i;
    }
    return 0;
  }

  selectDay(new Date().getDay());

  function getThisWeekSaturdayOrdinal(today = new Date()) {
    const saturday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + (6 - today.getDay())
    );
    return Math.ceil(saturday.getDate() / 7);
  }

  function updateNthSaturdayTrash() {
    const weekOrdinal = getThisWeekSaturdayOrdinal();

    document.querySelectorAll('[data-nth-weekdays]').forEach((el) => {
      const targetWeeks = el.dataset.nthWeekdays
        .split(',')
        .map((n) => Number.parseInt(n.trim(), 10))
        .filter((n) => !Number.isNaN(n));
      const isMatch = targetWeeks.includes(weekOrdinal);

      el.querySelectorAll('[data-week-num]').forEach((numEl) => {
        const num = Number.parseInt(numEl.dataset.weekNum, 10);
        numEl.classList.toggle('is-active', num === weekOrdinal);
      });

      const thisEl = el.querySelector('.trash-week-this');
      if (thisEl) {
        thisEl.hidden = isMatch;
        thisEl.textContent = isMatch ? '' : `This (${weekOrdinal})`;
      }

      const baseTitle = el.dataset.baseTitle || el.getAttribute('title') || '';
      if (baseTitle) {
        el.dataset.baseTitle = baseTitle;
        const suffix = isMatch
          ? ` — This Sat: #${weekOrdinal} (Active)`
          : ` — This Sat: #${weekOrdinal}`;
        el.setAttribute('title', `${baseTitle}${suffix}`);
      }
    });
  }

  updateNthSaturdayTrash();

  const scroll = document.querySelector('.calendar-scroll');
  if (!scroll) return;

  let startX = 0;
  let startY = 0;

  scroll.addEventListener(
    'touchstart',
    (event) => {
      startX = event.changedTouches[0].clientX;
      startY = event.changedTouches[0].clientY;
    },
    { passive: true }
  );

  scroll.addEventListener(
    'touchend',
    (event) => {
      if (!window.matchMedia(MOBILE_QUERY).matches) return;

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (Math.abs(deltaX) < SWIPE_THRESHOLD) return;
      if (Math.abs(deltaX) < Math.abs(deltaY)) return;

      const current = getSelectedDay();
      if (deltaX < 0 && current < DAY_COUNT - 1) selectDay(current + 1);
      else if (deltaX > 0 && current > 0) selectDay(current - 1);
    },
    { passive: true }
  );
})();
