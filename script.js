// Movement and the downtime calculator. The pages still work without this file.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sections rise into place, and big numbers count up, when you scroll to them.
  if (!calm && 'IntersectionObserver' in window) {
    const countUp = el => {
      const end = el.textContent, match = end.match(/[\d,.]+/);
      if (!match) return;
      const target = parseFloat(match[0].replace(/,/g, ''));
      const decimals = (match[0].split('.')[1] || '').length;
      const start = performance.now();
      const tick = now => {
        const t = Math.min((now - start) / 1100, 1);
        const value = target * (1 - Math.pow(1 - t, 3));
        el.textContent = t < 1 ? end.replace(match[0], value.toLocaleString('en-US',
          { minimumFractionDigits: decimals, maximumFractionDigits: decimals })) : end;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const watcher = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        watcher.unobserve(target);
        target.classList.add('shown');
        target.querySelectorAll('[data-count]').forEach(countUp);
      }
    }, { threshold: 0.15 });
    for (const el of document.querySelectorAll('[data-move]')) {
      // Anything already on screen stays put, so nothing flashes.
      if (el.getBoundingClientRect().top < innerHeight) continue;
      el.classList.add('waiting');
      watcher.observe(el);
    }
  }

  // Downtime calculator: trucks x days parked x revenue per day.
  const calc = document.querySelector('.calc');
  if (calc) {
    const money = n => '$' + n.toLocaleString('en-US');
    const update = () => {
      const { trucks, days, revenue } = calc.elements;
      trucks.nextElementSibling.value = trucks.value;
      days.nextElementSibling.value = days.value;
      revenue.nextElementSibling.value = money(+revenue.value);
      calc.querySelector('.total').value = money(trucks.value * days.value * revenue.value);
      calc.querySelector('.oneday').textContent = money(trucks.value * revenue.value);
    };
    calc.addEventListener('input', update);
    update();
  }
})();
