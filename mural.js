// Flight sketchbook. Ink stays in normalized page coordinates until it is cleared.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('#mural');
  const ctx = canvas.getContext('2d');
  const tools = hero.querySelector('.flight-tools');
  const pencil = tools.querySelector('.pencil');
  const undo = tools.querySelector('.undo');
  const clear = tools.querySelector('.clear');
  const launch = tools.querySelector('.launch');
  const motion = tools.querySelector('.motion');
  const status = hero.querySelector('.flight-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { ink, paper } = studio;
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

  const marks = [];
  const pointer = {x:.5,y:.5,active:false};
  const clamp = v => Math.max(0,Math.min(1,v));
  const smooth = t => t*t*(3-2*t);
  const mix = (a,b,t) => a + (b-a)*t;
  let width, height, top, panel, dock, ship, sample;
  let playing = !reduced.matches;
  let visible = true, editing = false;
  let frame = 0, last = 0, time = 0;
  let gesture = null, trip = null;
  let tilt = 0, drift = 0;

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    top = document.querySelector('.header').offsetHeight;
    const scale = Math.min(devicePixelRatio, 2, 3000/width);
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    const tall = width <= 720 || matchMedia('(max-aspect-ratio: 1/1)').matches;
    const h = tall ? Math.min((height-top)*.565, width*1.08) : (height-top)*1.025;
    const w = tall ? Math.min(width*.78,h*.84) : Math.min(width*.437,h*1.04);
    panel = {x:width-w, y:height-h, w, h};
    dock = {x:width-w*173/470, y:height-h*343/710};
    ship = {...dock, zoom:1, rotation:0};
    sample = [];
    // A loose, looping dashed route. The paper plane button flies this route
    // until the visitor supplies one of their own.
    const knots = tall ? [
      [.074,.655],[.16,.78],[.35,.79],[.365,.64],
      [.38,.49],[.19,.55],[.295,.62],
      [.39,.69],[.52,.52],[.68,.67]
    ] : [
      [.075,.635],[.178,.832],[.484,.873],[.561,.733],
      [.625,.604],[.487,.554],[.516,.655],
      [.559,.79],[.67,.59],[.756,.545]
    ];
    for(let j=0;j<9;j+=3){
      const [a,b,c,d]=knots.slice(j,j+4);
      for(let i=0;i<51;i++){
        const t=i/51,u=1-t;
        sample.push(a.map((v,k)=>u*u*u*v+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]));
      }
    }
    if(trip) stopFlight();
    schedule();
  }
  function point(pair) { return [pair[0]*width,pair[1]*height]; }
  function drawLine(points,weight,opacity=1,dashed=false) {
    ctx.save();
    ctx.globalAlpha=opacity;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.lineWidth=weight;
    ctx.strokeStyle=ink;
    if (dashed) ctx.setLineDash([6,8,3,7,10,8]);
    ctx.beginPath();
    for(const entry of points) ctx.lineTo(...entry);
    ctx.stroke();
    ctx.restore();
  }
  function star(x,y,size) {
    for(let i=0;i<4;i++){
      const a=i*PI*.25+.16;
      const r=size*(i%2===0?1:.73);
      drawLine([[x-r*cos(a),y-r*sin(a)],[x+1,y-1],[x+r*cos(a),y+r*sin(a)]],Math.max(1,r*.16));
    }
  }
  function drawRoute(points,guide=false) {
    const path=points.map(point);
    const [x,y]=path[0];
    if(path.length===1){ star(x,y,18); return; }
    drawLine(path,guide?1.8:2.5,guide?.8:1,guide);
    if(guide) {
      star(x,y,15);
      const end=path.at(-1), before=path.at(-4);
      const angle=Math.atan2(end[1]-before[1],end[0]-before[0]);
      ctx.save();
      ctx.translate(...end);
      ctx.rotate(angle);
      drawLine([[-15,-8],[1,0],[-12,8]],2.4);
      ctx.restore();
    } else {
      star(...path.at(-1),10);
    }
  }
  function drawShip() {
    ctx.save();
    ctx.translate(ship.x,ship.y);
    ctx.rotate(ship.rotation);
    const shipWidth=Math.min(panel.w/470,panel.h/540);
    ctx.scale(shipWidth*ship.zoom,Math.max(panel.h/710,shipWidth*.9)*ship.zoom);
    ctx.drawImage(satellite,-317,-367,610,710);
    for(let j=0;j<3;j++){
      const phase=(time*.62+j/3)%1;
      const r=28+phase*45;
      const arc=[];
      for(let i=0;i<=17;i++){
        const a=3.18+i*.057;
        arc.push([-195+cos(a)*r+sin(i*2),-73+sin(a)*r+cos(i*4)]);
      }
      drawLine(arc,3,1-phase);
    }
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.globalAlpha=editing?.32:1;
    ctx.drawImage(background,panel.x,panel.y,panel.w,panel.h);
    ctx.restore();
    if(!marks.length && !editing && !gesture) drawRoute(sample,true);
    for(const path of marks) drawRoute(path);
    if(gesture?.moved) drawRoute(gesture.path);
    drawShip();
  }

  // Constant speed along hand-drawn paths, independent of pointer sample rate.
  function route(path) {
    const points=path.map(point);
    let length=0;
    const distances=[0];
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i], [u,v]=points[i-1];
      length+=Math.hypot(x-u,y-v);
      distances.push(length);
    }
    let step=1;
    return {
      duration: Math.min(5, Math.max(.45,length/Math.max(290,width*.47))),
      at(t) {
        if(t<=0 || length===0) return points[0];
        if(t>=1) return points.at(-1);
        const d = length*t;
        while(step<points.length-1 && distances[step]<d) step++;
        const start=distances[step-1];
        const k=(d-start)/(distances[step]-start || 1);
        return points[step].map((v,i)=>mix(points[step-1][i],v,k));
      }
    };
  }
  function stopFlight(){
    trip=null;
    hero.classList.remove('flying');
    ship={...dock,zoom:1,rotation:0};
  }
  function fly(path,fromShip=false) {
    const course=route(path);
    trip={course,fromShip,age:0};
    hero.classList.toggle('flying',path!==sample);
    setPlaying(true);
    status.textContent='Satellite in flight.';
  }
  function updateShip(dt) {
    if(gesture?.drag && gesture.moved) return;
    if(!trip) {
      const follow=1-Math.exp(-dt*6);
      tilt=mix(tilt,pointer.active?pointer.x-.5:0,follow);
      drift=mix(drift,pointer.active?pointer.y-.5:0,follow);
      ship.x=dock.x+panel.w*(.018*sin(time*.74)+.073*tilt);
      ship.y=dock.y+panel.h*(.018*cos(time*.97)+.088*drift);
      ship.rotation=.075*sin(time*.6)+tilt*.36;
      return;
    }
    const {course,fromShip}=trip;
    trip.age+=dt;
    const outbound=fromShip?0:.67;
    const t=trip.age-outbound;
    const returning=t-course.duration;
    const blend=fromShip?1-smooth(clamp(t/.78)):Math.min(smooth(clamp(trip.age/outbound)),1-smooth(clamp(returning/.78)));
    const [x,y]=course.at(fromShip?1:clamp(t/course.duration));
    ship.x=mix(dock.x,x,blend);
    ship.y=mix(dock.y,y,blend)-Math.min(height*.11,Math.max(0,Math.min(dock.y,y)-top-10))*sin(PI*blend);
    ship.zoom=mix(1,Math.min(.63,150/panel.w),blend);
    ship.rotation=sin(trip.age*3.3)*.24 + .34*sin(blend*PI);
    if((fromShip?t:returning)>=.78) {
      stopFlight();
      status.textContent='Flight complete.';
    }
  }
  function render(now){
    frame=0;
    const dt=Math.min(.055,(now-last)/1000);
    if(playing && dt<1/60 && !gesture){schedule();return;}
    last=now;
    if(playing) {time+=dt;updateShip(dt);}
    draw();
    if(playing) schedule();
  }
  function schedule(){
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(render);
  }
  function setPlaying(value){
    playing=value;
    motion.title=playing?'Pause animation':'Play animation';
    motion.setAttribute('aria-label',motion.title);
    motion.classList.toggle('paused',!playing);
    schedule();
  }
  function setEditing(value) {
    editing=value;
    hero.classList.toggle('drawing',editing);
    pencil.setAttribute('aria-pressed',String(editing));
    pencil.querySelector('span').textContent=editing?'Done':'Draw a flight path';
    if(editing) stopFlight();
    schedule();
  }
  function changed() {
    undo.hidden=clear.hidden=!marks.length;
    launch.title=marks.length?'Replay last flight':'Fly the satellite';
    launch.setAttribute('aria-label',launch.title);
    schedule();
  }
  function position(e) {
    const b=canvas.getBoundingClientRect();
    return [clamp((e.clientX-b.left)/b.width), Math.max((top+4)/height,clamp((e.clientY-b.top)/b.height))];
  }
  function nearShip(x,y) {
    return Math.hypot((x-ship.x)/panel.w,(y-ship.y)/panel.h)<.234*ship.zoom;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    const pt=position(e);
    const drag=nearShip(...point(pt)) && !editing;
    if(trip) stopFlight();
    gesture={id:e.pointerId,drag,path:[pt],moved:false};
    canvas.setPointerCapture(e.pointerId);
    schedule();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary) return;
    const pt=position(e), [x,y]=point(pt);
    pointer.x=pt[0];
    pointer.y=pt[1];
    pointer.active=true;
    canvas.style.cursor=gesture?.drag?'grabbing':(!editing && nearShip(x,y)?'grab':'crosshair');
    if(!gesture || gesture.id!==e.pointerId) return;
    const [u,v]=point(gesture.path.at(-1));
    if(Math.hypot(x-u,y-v)<(gesture.moved?2:6))return;
    gesture.moved=true;
    hero.classList.add('sketching');
    if(gesture.path.length<2400) gesture.path.push(pt);
    if(gesture.drag) {
      ship.x=x;ship.y=y;ship.zoom=.68;
      ship.rotation=clamp((x-u)/60+.5)-.5;
    }
    schedule();
  });
  function finish(e) {
    if(!gesture || gesture.id!==e.pointerId)return;
    const {drag,moved,path}=gesture;
    gesture=null;
    hero.classList.remove('sketching');
    canvas.style.cursor='crosshair';
    if(e.type!=='pointerup'){ stopFlight();schedule();return; }
    if(drag && !moved){fly(marks.at(-1)||sample);return;}
    if(marks.length>=40)marks.shift();
    marks.push(path);
    changed();
    if(playing && !reduced.matches)fly(path,drag);
    else {stopFlight(); status.textContent='Drawing saved. Press replay to fly.';}
  }
  canvas.addEventListener('pointerup',finish);
  canvas.addEventListener('pointercancel',finish);
  canvas.addEventListener('lostpointercapture',finish);
  canvas.addEventListener('pointerleave',()=>pointer.active=false);
  pencil.addEventListener('click',()=>setEditing(!editing));
  launch.addEventListener('click',()=>{setEditing(false);fly(marks.at(-1)||sample);});
  undo.addEventListener('click',()=>{stopFlight(); marks.pop(); changed();});
  clear.addEventListener('click',()=>{stopFlight(); marks.length=0; setEditing(false); changed();});
  motion.addEventListener('click',()=>setPlaying(!playing));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && (editing || trip)){
      stopFlight(); setEditing(false);
    }
  });
  document.addEventListener('click',e=>{if(!hero.contains(e.target))setEditing(false);});
  reduced.addEventListener('change',()=>setPlaying(!reduced.matches));
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) schedule();
  },{rootMargin:'-76px 0px 0px'}).observe(hero);
  document.addEventListener('visibilitychange',schedule);
  resize();
  new ResizeObserver(resize).observe(hero);
  tools.hidden=false;
  setPlaying(playing);
})();
