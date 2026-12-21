// The artwork drifts in place. Only pointer tilt needs JavaScript frames.
(() => {
  const hero = document.querySelector('.hero');
  const intro = hero.querySelector('.intro');
  const backdrop = hero.querySelector('.backdrop');
  const orbit = hero.querySelector('.orbit');
  const ship = hero.querySelector('.satellite');
  const motion = hero.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = matchMedia('(max-width: 720px), (max-aspect-ratio: 1/1)');
  let playing = !reduced.matches;
  let visible = false;
  let width, height;
  let targetX = 0, targetY = 0, x = 0, y = 0;
  let frame = 0, last = 0;

  function layout() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const top = document.querySelector('.header').offsetHeight;
    const floor = intro.offsetTop + intro.offsetHeight;
    const tall = stacked.matches;
    const h = tall ? Math.min(height-floor-10, (height-top)*.56, width*1.08) : (height-top)*1.025;
    const w = tall ? Math.min(width*.78, h*.84) : Math.min(width*.437, h*1.04);
    const dockX = width - w*173/470;
    const dockY = height - h*343/710;
    const sx = Math.min(w/470, h/540);
    const sy = Math.max(h/710, sx*.9);

    backdrop.style.width = w+'px';
    backdrop.style.height = h+'px';
    orbit.style.left = dockX+'px';
    orbit.style.top = dockY+'px';
    orbit.style.setProperty('--sway', w*.018+'px');
    orbit.style.setProperty('--bob', h*.018+'px');
    ship.style.setProperty('--sx', sx);
    ship.style.setProperty('--sy', sy);
  }

  function easeTilt(now) {
    const blend = 1 - Math.exp(-Math.max(0, Math.min(50, now-last))*.006);
    last = now;
    x += (targetX-x)*blend;
    y += (targetY-y)*blend;
    const settled = Math.abs(targetX-x) + Math.abs(targetY-y) < .001;
    if (settled) { x = targetX; y = targetY; }
    ship.style.transform = `translate(${34*x}px,${62*y}px) rotate(${x*.36}rad)`;
    frame = settled ? 0 : requestAnimationFrame(easeTilt);
  }

  function aim(a,b) {
    targetX = a;
    targetY = b;
    if (!frame && (x !== a || y !== b) && playing && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(easeTilt);
    }
  }

  function syncMotion() {
    const running = playing && visible && !document.hidden;
    orbit.classList.toggle('running', running);
    if (running) {
      aim(targetX,targetY);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function setPlaying(value) {
    playing = value;
    motion.title = playing ? 'Pause animation' : 'Play animation';
    motion.setAttribute('aria-label', motion.title);
    motion.classList.toggle('paused', !playing);
    syncMotion();
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && playing) {
      if (event.target.closest('.highlights')) return aim(0,0);
      aim(event.clientX/width-.5, event.pageY/height-.5);
    }
  });
  hero.addEventListener('pointerleave', () => aim(0,0));
  motion.addEventListener('click', () => setPlaying(!playing));
  reduced.addEventListener('change', () => setPlaying(!reduced.matches));
  document.addEventListener('visibilitychange', syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }, { rootMargin: '-56px 0px 0px' }).observe(hero);
  const observer = new ResizeObserver(layout);
  observer.observe(hero);
  observer.observe(intro);
  stacked.addEventListener('change', layout);
  layout();
  setPlaying(playing);
  motion.hidden = false;
})();
