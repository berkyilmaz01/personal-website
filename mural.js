// Interactive satellite and its sky.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('#mural');
  const ctx = canvas.getContext('2d');
  const launch = hero.querySelector('.satellite');
  const motion = hero.querySelector('.motion');
  const intro = hero.querySelector('.intro');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { ink } = studio;
  const { sin, cos, PI } = Math;
  const background = studio.signal();
  const satellite = studio.satellite();
  const title = document.querySelector('#name');
  const wordmark = studio.name();
  wordmark.setAttribute('aria-hidden','true');
  title.append(wordmark);
  title.classList.add('painted');

  // A repeatable paper grain across the background, illustrations and lettering.
  const grain = document.createElement('canvas');
  grain.width = grain.height = 196;
  const grainCtx = grain.getContext('2d');
  const pixels = grainCtx.createImageData(196,196);
  for(let i=0;i<pixels.data.length;i+=4) {
    const val = Math.random()*255;
    pixels.data.set([val,val,val,24],i);
  }
  grainCtx.putImageData(pixels,0,0);
  document.body.style.setProperty('--grain','url('+grain.toDataURL()+')');

  const mix = (a,b,t) => a+(b-a)*t;
  const pointer = {x:0,y:0};
  let width, height, tall, panel, dock, floor, stars;
  let playing = !reduced.matches, visible = true;
  let frame = 0, last = 0, time = 0, flight = null;
  let tilt = 0, drift = 0;
  const flightDuration = 3.2;

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const top = document.querySelector('.header').offsetHeight;
    const scale = Math.min(devicePixelRatio, 2, 3000/width);
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    tall = width <= 720 || matchMedia('(max-aspect-ratio: 1/1)').matches;
    const h = tall ? Math.min((height-top)*.565, width*1.08) : (height-top)*1.025;
    const w = tall ? Math.min(width*.78,h*.84) : Math.min(width*.437,h*1.04);
    panel = {x:width-w, y:height-h, w, h};
    dock = {x:width-w*173/470, y:height-h*343/710};
    floor = intro.offsetTop + intro.offsetHeight/2;
    // Keep the stars outside the name and links, even on short screens.
    stars = tall ? [
      [.11,.31,12], [.2,.19,3], [.23,.43,5], [.08,.51,2],
      [.17,.67,8], [.09,.72,2], [.26,.73,2]
    ] : [
      [.095,.08,16], [.116,.17,2], [.17,.36,4], [.21,.41,2],
      [.32,.59,8], [.36,.65,2], [.46,.47,3], [.517,.3,13],
      [.54,.22,2], [.572,.02,6], [.24,.72,1.5]
    ];
    schedule();
  }

  function drawSky() {
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.lineCap = 'round';
    stars.forEach(([x,y,size],i)=>{
      const pulse = sin(time*1.5+i*2);
      const r = size*(.9+.13*pulse);
      const depth = size+4;
      ctx.save();
      ctx.translate(x*width+depth*(.23*sin(time*.55+i)-tilt),
                    mix(floor,height,y)+depth*(.14*pulse-drift));
      ctx.globalAlpha = .82+.18*pulse;
      if(size<5){
        ctx.beginPath();
        ctx.arc(0,0,r*.62,0,2*PI);
        ctx.fill();
      } else {
        ctx.rotate(i*.2+.14+sin(time*.62+i)*.22-tilt*.65);
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.5,r*.14);
        for(let j=0;j<4;j++){
          const a = j*PI/4;
          const len = j%2 ? r*.72 : r;
          ctx.moveTo(-len*cos(a),-len*sin(a));
          ctx.lineTo(1,-1);
          ctx.lineTo(len*cos(a),len*sin(a));
        }
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawShip() {
    const sx = Math.min(panel.w/470,panel.h/540);
    const sy = Math.max(panel.h/710,sx*.9);
    let x = dock.x+panel.w*(.018*sin(time*.74)+.073*tilt);
    let y = dock.y+panel.h*(.018*cos(time*.97)+.088*drift);
    let rotation = .075*sin(time*.6)+tilt*.36;
    let zoom = 1;
    if(flight !== null){
      // Bank away from the viewer, then loop through the space below the links.
      const t = (time-flight)/flightDuration;
      const sweep = sin(PI*t)**2;
      const bank = sin(2*PI*t);
      const away = 1-(1-sweep)**5;
      const band = height-floor;
      // Leave room for the antenna and trailing sparks on short displays.
      const distant = Math.min(.61, .34*band/(265*Math.max(sx,sy)), 155/(470*sx));
      x = mix(x,width*(tall ? .23 : .2),sweep);
      y = mix(y,floor+band*((tall ? .46 : .52)+.085*bank),away);
      zoom = mix(1,distant,away);
      rotation += .49*bank+.18*sweep;
    }
    // A native button follows the satellite for touch, mouse and keyboard input.
    const diameter = Math.max(48,260*sx*zoom);
    launch.style.width = launch.style.height = diameter+'px';
    launch.style.transform = 'translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rotation);
    ctx.scale(sx*zoom,sy*zoom);
    ctx.drawImage(satellite,-317,-367,610,710);
    ctx.lineWidth = 3;
    for(let j=0;j<3;j++){
      const phase=(time*.62+j/3)%1;
      const r=28+phase*45;
      ctx.beginPath();
      for(let i=0;i<=17;i++){
        const a=3.18+i*.057;
        ctx.lineTo(-195+cos(a)*r+sin(i*2),-73+sin(a)*r+cos(i*4));
      }
      ctx.globalAlpha=1-phase;
      ctx.stroke();
    }
    ctx.restore();
  }

  function render(now) {
    frame = 0;
    if(!visible || document.hidden) return;
    if(playing){
      const dt = Math.min(.055,(now-last)/1000);
      time += dt;
      tilt = mix(tilt,pointer.x,1-Math.exp(-dt*6));
      drift = mix(drift,pointer.y,1-Math.exp(-dt*6));
      if(flight !== null && time-flight >= flightDuration) flight = null;
      schedule();
    }
    last = now;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(background,panel.x,panel.y,panel.w,panel.h);
    drawSky();
    drawShip();
  }

  function schedule() {
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(render);
  }

  function setPlaying(value) {
    playing = value;
    motion.title = playing ? 'Pause animation' : 'Play animation';
    motion.setAttribute('aria-label',motion.title);
    motion.classList.toggle('paused',!playing);
    launch.hidden = !playing;
    schedule();
  }

  hero.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch') return;
    const rect = hero.getBoundingClientRect();
    pointer.x = (e.clientX-rect.left)/width-.5;
    pointer.y = (e.clientY-rect.top)/height-.5;
  });
  hero.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0;});
  launch.addEventListener('click',()=>{
    if(playing && flight===null) flight=time;
  });
  motion.addEventListener('click',()=>setPlaying(!playing));
  reduced.addEventListener('change',()=>setPlaying(!reduced.matches));
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) schedule();
  },{rootMargin:'-76px 0px 0px'}).observe(hero);
  document.addEventListener('visibilitychange',schedule);
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(hero);
  observer.observe(intro);
  motion.hidden=false;
  setPlaying(playing);
})();
