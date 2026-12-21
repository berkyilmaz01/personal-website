// The browser animates the artwork as separate layers. Only pointer tilt needs JS frames.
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
  let flight = null;
  let width, height, route;
  let targetX = 0, targetY = 0, x = 0, y = 0;
  let frame = 0, last = 0;

  function layout() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const top = document.querySelector('.header').offsetHeight;
    const floor = intro.offsetTop + intro.offsetHeight / 2;
    const tall = stacked.matches;
    const h = tall ? Math.min((height-top)*.565, width*1.08) : (height-top)*1.025;
    const w = tall ? Math.min(width*.78, h*.84) : Math.min(width*.437, h*1.04);
    const dockX = width - w*173/470;
    const dockY = height - h*343/710;
    const sx = Math.min(w/470, h/540);
    const sy = Math.max(h/710, sx*.9);
    const band = height - floor;
    route = {
      dx: width*(tall ? .23 : .2) - dockX,
      dy: floor + band*(tall ? .46 : .52) - dockY,
      bend: band*.085,
      scale: Math.min(.61, .34*band/(265*Math.max(sx,sy)), 155/(470*sx))
    };

    backdrop.style.width = w+'px';
    backdrop.style.height = h+'px';
    orbit.style.left = dockX+'px';
    orbit.style.top = dockY+'px';
    orbit.style.setProperty('--sway', w*.018+'px');
    orbit.style.setProperty('--bob', h*.018+'px');
    ship.style.setProperty('--sx', sx);
    ship.style.setProperty('--sy', sy);
    if (flight) flight.effect.setKeyframes(flightPath());
  }

  // Keep the arc in the space below the links, including after a resize.
  function flightPath() {
    const { dx, dy, bend, scale } = route;
    return Array.from({length: 81}, (_, i) => {
      const angle = Math.PI*i/80;
      const sweep = Math.sin(angle)**2;
      const bank = Math.sin(2*angle);
      const away = 1 - (1-sweep)**5;
      const tx = dx*sweep;
      const ty = (dy + bend*bank)*away;
      const turn = .49*bank + .18*sweep;
      const zoom = 1 + (scale-1)*away;
      return {transform: `translate(${tx}px,${ty}px) rotate(${turn}rad) scale(${zoom})`};
    });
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
      flight?.play();
      aim(targetX,targetY);
    } else {
      flight?.pause();
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function setPlaying(value) {
    playing = value;
    motion.title = playing ? 'Pause animation' : 'Play animation';
    motion.setAttribute('aria-label', motion.title);
    motion.classList.toggle('paused', !playing);
    ship.disabled = !playing;
    syncMotion();
  }

  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && playing) {
      aim(event.clientX/width-.5, event.pageY/height-.5);
    }
  });
  hero.addEventListener('pointerleave', () => aim(0,0));
  ship.addEventListener('click', () => {
    if (flight) return;
    flight = orbit.animate(flightPath(), 3200);
    flight.onfinish = () => { flight = null; };
  });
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
