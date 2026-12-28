// Hero clips use clean local camera footage. All files are already edited at 2×.
const scenes = [
  [20,'Shopping mall'],
  [16,'Crosswalk navigation'],
  [14,'Classroom to garden'],
  [15,'Metro navigation'],
  [19,'Finding a pool hall'],
  [5,'Map-based navigation'],
  [18,'Pedestrian overpass']
];
// Instructions match the English Task overlays.
const tasks = [
  [17,'Can it find the car from a photo?','Find the car shown in the reference photo in the underground garage.'],
  [5,'Can a robot read a map?','Use the site map and nearby landmarks to locate yourself and reach Building 12.'],
  [6,'Daylight clues. What happens after dark?','Enter at Photo 1, turn right at Photo 2 and follow the alley in Photo 3 to the building in Photo 4.'],
  [9,'Five floors. Five targets. How fast can it find them all?','Find the 5F water dispenser, 4F lounge, 3F trash bin and 2F elevator. Stop at the 1F digital display.'],
  [19,'Can it remember where it’s explored?','Go to the pool hall.'],
  [8,'No GPS or digital maps. Will it seek out site maps and signs?','Enter the campus and visit Buildings 25, 26 and 18 in order.'],
  [3,'Can a robot follow the signs?','Find the parking spot by the elevator lobby of Building 8.'],
  [16,'One lap. How does it know when to stop?','Follow the crosswalks around the intersection once and return to the start.'],
  [22,'Can a robot board a bus?','Find the bus and get on board.']
];
// All replay entry points share a headline for each recording.
const replayTitles = new Map([
  ...tasks.map(([id,title])=>[id,title]),
  [1,'Can it find and enter the elevator?'],
  [2,'Can it navigate underground?'],
  [14,'Can it navigate from indoors to outdoors?'],
  [15,'Can it navigate a metro station?'],
  [18,'Can it take the footbridge to the next intersection?'],
  [20,'Can it explore in a large mall?']
]);
const $ = selector => document.querySelector(selector);
const modal = $('dialog'), player = $('dialog video');
let current = 0;
const running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
// A paused video can keep fetching data and hold a decoder. Release it offscreen.
function releaseVideo(video){
  if(!video.hasAttribute('src')) return;
  clearFreeze(video);
  video.dataset.resume = video.ended ? 0 : video.currentTime;
  video.pause();
  video.removeAttribute('src');
  video.load();
}
function attachVideo(video,url){
  if(video.hasAttribute('src')) return;
  video.src=url;
  if(Number(video.dataset.resume)>0) video.currentTime=Number(video.dataset.resume);
}
const heroSource=i=>'media/hero/'+scenes[i][0]+'.webm?v=steady21';
let heroTimer, heroFailures=0;
function nextClip(){
  carousel.scrollTo((current+1)%slides.length);
}
function scheduleSkip(i,delay){
  clearTimeout(heroTimer);
  heroTimer=setTimeout(()=>{
    if(current!==i || document.hidden || modal.open || !running) return;
    // Back off if the entire playlist is unavailable.
    if(++heroFailures>=slides.length){
      heroFailures=0;
      heroTimer=setTimeout(nextClip,15000);
    }else nextClip();
  },delay);
}
function updatePlayback(){
  clearTimeout(heroTimer);
  const bounds = viewport.getBoundingClientRect();
  const inView = bounds.bottom >= bounds.height * .05 && bounds.top < innerHeight;
  const playing = running && !modal.open && !document.hidden && inView;
  slides.forEach((slide,i) => {
    const video = slide.querySelector('video');
    if(!playing || i!==current){
      if(playing && i===(current+1)%slides.length) return;
      // Keep the current clip buffered on scroll-away. Only discard other slides.
      if(i===current) video.pause();
      else releaseVideo(video);
      return;
    }
    attachVideo(video,heroSource(i));
    if(video.error) return scheduleSkip(i,250);
    if(video.readyState<3) scheduleSkip(i,10000);
    if(video.paused) video.play().catch(e=>{
      if(e.name!=='AbortError' && e.name!=='NotAllowedError' && current===i) scheduleSkip(i,250);
    });
  });
}
const track = $('.track');
const slides = [$('.slide')];
const sceneDots = $('#scene-dots');
const viewport = $('.viewport');
const siteHeader = $('header');
const hero = $('.hero');
let headerBoundary = 0;
function syncHeader(){
  siteHeader.classList.toggle('scrolled',window.scrollY >= headerBoundary);
}
function measureIntro(){
  headerBoundary = hero.offsetHeight - siteHeader.offsetHeight;
  document.documentElement.style.setProperty('--header-height',siteHeader.offsetHeight+'px');
  syncHeader();
}
const introObserver = new ResizeObserver(measureIntro);
[siteHeader, hero].forEach(el=>introObserver.observe(el));
measureIntro();
window.addEventListener('scroll',syncHeader,{passive:true});

const heroStill=new Image();
function prepareHeroStill(){
  heroStill.src=poster(scenes[current][0]);
}
function syncScene(carousel){
  const selected = carousel.selectedScrollSnap();
  if(selected !== current){
    const previous = slides[current].querySelector('video');
    releaseVideo(previous);
    delete previous.dataset.resume;
  }
  current = selected;
  prepareHeroStill();
  slides.forEach((slide,i) => {
    slide.setAttribute('aria-hidden',String(i !== current));
    sceneDots.children[i].setAttribute('aria-current',String(i===current));
  });
  updatePlayback();
}
// The exports already contain the 2× edit. Keep native controls at file speed.
document.addEventListener('ratechange',({target})=>{
  if(target instanceof HTMLVideoElement && target.playbackRate!==1) target.playbackRate=1;
},true);
const statusBox = $('.replay-status');
const retry = $('.replay-status button');
let attempt=0, stallTimer, retried=false, startAt=0;
const languageButtons=document.querySelectorAll('.video-language button');
let language='en';
try {
  if(localStorage.getItem('openxnav.videoLanguage')==='zh') language='zh';
} catch {} // Storage may be disabled.
const demoVersion = '?v=20261222';
const primaryBase = 'https://pub-c3299d11020040cf94927e1090c6eee5.r2.dev';
const backupBase = 'https://media.openxnav.dpdns.org';

const startupDelay=3000, stallDelay=10000;
const allowPreload=()=>!document.hidden && !modal.open && !navigator.connection?.saveData;
function backupUrl(url){
  if(!url.startsWith(primaryBase+'/')) return url;
  return backupBase+url.slice(primaryBase.length);
}
// Keep the language, timestamp and playback state if an inline video loses its origin.
function enableFallback(video){
  let timer,playing=false,started=false;
  const cancel=()=>{clearTimeout(timer);timer=null;};
  const recover=()=>{
    cancel();
    if(!video.src.startsWith(primaryBase+'/')) return;
    const time=video.currentTime;
    video.src=backupUrl(video.src);
    if(time>0) video.currentTime=time;
    if(playing) video.play().catch(()=>{});
  };
  const watch=()=>{
    if(!timer && !video.paused && video.src.startsWith(primaryBase+'/')){
      timer=setTimeout(recover,started ? stallDelay : startupDelay);
    }
  };
  video.addEventListener('play',()=>{playing=true;if(video.readyState<3) watch();});
  video.addEventListener('pause',()=>{if(!video.error) playing=false;cancel();});
  video.addEventListener('waiting',watch);
  video.addEventListener('playing',()=>{started=true;cancel();});
  video.addEventListener('emptied',()=>{started=false;cancel();});
  video.addEventListener('loadstart',()=>{started=false;watch();});
  video.addEventListener('error',()=>{if(video.error) recover();});
}
function replay(id){
  if(id===21) return primaryBase+'/delivery/OpenXNav-21-'+language.toUpperCase()+'-AV1-Silent.mp4';
  return primaryBase+'/demos/'+language+'/'+id+'.mp4';
}
function poster(id){
  const path = id===21 ? 'media/delivery/'+language.toUpperCase() : 'media/demos/'+language+'/'+id;
  return path+'.jpg?v=first-frame2';
}
function taskCover(id){
  return 'media/task-covers/'+language+'/'+id+'.jpg';
}
function translate(english){
  return language==='zh' ? chinese[english] ?? english : english;
}
// Bind once after building the cards. Keep original text nodes, icons and event handlers.
function bindTranslations(){
  const bindings=[];
  const walker=document.createTreeWalker(document,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode;
    const original=node.data;
    const key=original.trim();
    if(!Object.hasOwn(chinese,key) || node.parentElement.closest('[lang="en"]:not(html), #copy-cite, .trip-label')) continue;
    bindings.push(()=>{ node.data=language==='zh' ? chinese[key] : original; });
  }
  for(const attr of ['aria-label','aria-roledescription','title','alt']){
    for(const element of document.querySelectorAll('['+attr+']')){
      const value=element.getAttribute(attr);
      if(Object.hasOwn(chinese,value)) bindings.push(()=>element.setAttribute(attr,translate(value)));
    }
  }
  return ()=>bindings.forEach(render=>render());
}
function updatePlaceText(){
  cards.forEach(({panel},i)=>{
    panel.setAttribute('aria-label',translate(i===position ? 'Play ' : 'Show ')+translate(places[i][1]));
  });
  $('#world-title').textContent=translate(places[position][1]);
}
function updateLanguage(){
  document.documentElement.lang=language==='zh' ? 'zh-Hans' : 'en';
  renderTranslations();
  updatePlaceText();
  $('#copy-cite span').textContent=translate('Copy BibTeX');
  const mapLabel=$('.trip-label');
  mapLabel.textContent=translate(mapLabel.dataset.error || 'God’s-eye view');
  document.dispatchEvent(new Event('openxnav-language'));
  for(const button of languageButtons){
    button.setAttribute('aria-pressed',String(button.dataset.lang===language));
  }
  route.poster=poster(21);
  frames.forEach((btn,i)=>{
    const [time,label]=moments[i];
    btn.querySelector('img').src='media/delivery/frames/'+language.toUpperCase()+'-'+time+'.jpg'+demoVersion;
    btn.setAttribute('aria-label',language==='zh'
      ? '第'+(i+1)+'站，'+translate(label)+'，'+formatTime(time)
      : 'Stop '+(i+1)+', '+label+' at '+formatTime(time));
  });
  cards.forEach(({cover,panel,video},i)=>{
    if(!freezes.has(video)) panel.classList.remove('has-frame');
    cover.src=poster(places[i][0]);
  });
  document.querySelectorAll('#gallery img').forEach((img,i)=>img.src=taskCover(tasks[i][0]));
}
// Keep the last decoded picture over the player while it seeks in the new file.
const freezes=new WeakMap();
function clearFreeze(video){
  const state=freezes.get(video);
  if(!state) return;
  state.controller.abort();
  state.canvas.remove();
  freezes.delete(video);
}
function switchLanguage(video,id){
  if(!video.hasAttribute('src')) return;
  const old=freezes.get(video);
  const time=video.readyState ? video.currentTime : old?.time ?? video.currentTime;
  const resume=!video.paused;
  const canCapture=video.readyState>=2 && video.videoWidth && !video.seeking;
  const canvas=old?.canvas || document.createElement('canvas');
  if(canCapture){
    canvas.width=video.videoWidth;
    canvas.height=video.videoHeight;
    canvas.getContext('2d').drawImage(video,0,0);
  }
  old?.controller.abort();
  if(old || canCapture){
    canvas.className='language-freeze';
    canvas.setAttribute('aria-hidden','true');
    video.parentElement.append(canvas);
    const controller=new AbortController();
    const {signal}=controller;
    freezes.set(video,{canvas,controller,time});
    const reveal=()=>{
      if(signal.aborted || video.seeking || video.readyState<2) return;
      canvas.classList.add('fade');
      setTimeout(()=>{if(!signal.aborted) clearFreeze(video);},170);
    };
    const ready=()=>{
      if(video.seeking || video.readyState<2) return;
      if(video.paused) requestAnimationFrame(()=>requestAnimationFrame(reveal));
      else afterVideoFrame(video,reveal);
    };
    for(const event of ['loadeddata','seeked','playing','pause']){
      video.addEventListener(event,ready,{signal});
    }
    video.addEventListener('error',()=>{if(video.error) clearFreeze(video);},{signal});
  }
  video.src=replay(id);
  video.currentTime=time;
  if(resume) video.play().catch(()=>{});
}
for(const button of languageButtons){
  button.onclick=()=>{
    if(button.dataset.lang===language) return;
    language=button.dataset.lang;
    prepareHeroStill();
    try { localStorage.setItem('openxnav.videoLanguage',language); } catch {}
    switchLanguage(cards[position].video,places[position][0]);
    switchLanguage(route,21);
    updateLanguage();
  };
}
function afterVideoFrame(video,reveal){
  if(video.requestVideoFrameCallback) video.requestVideoFrameCallback(reveal);
  else requestAnimationFrame(()=>requestAnimationFrame(reveal));
}
function showStatus(message,canRetry=false){
  statusBox.hidden=!message;
  statusBox.querySelector('span').textContent=translate(message);
  retry.hidden=!canRetry;
}
function retryReplay(){
  const time=player.currentTime || startAt;
  playReplay(backupUrl(player.src),time);
}
function recoverReplay(){
  if(!modal.open) return;
  cancelReplayTimer();
  if(!retried){
    retried=true;
    retryReplay();
  }else{
    const unsupported = player.src.includes('/delivery/') && player.error?.code===4 && !player.canPlayType('video/mp4; codecs="av01.0.08M.10"');
    showStatus(unsupported ? 'This video needs AV1 playback. Try a current Chrome or Firefox browser.' : 'Video couldn’t load.',!unsupported);
  }
}
let replayStarted=false;
function cancelReplayTimer(){
  clearTimeout(stallTimer);
  stallTimer=null;
}
function waitForReplay(){
  if(!modal.open) return;
  showStatus('');
  if(stallTimer) return;
  const starting=!replayStarted && player.src.startsWith(primaryBase+'/');
  stallTimer=setTimeout(recoverReplay,starting ? startupDelay : stallDelay);
}
function playReplay(url,time,reuse=false){
  cancelReplayTimer();
  replayStarted=false;
  const token=++attempt;
  startAt=time;
  player.muted=true;
  const cover=$('.replay-cover');
  cover.classList.remove('has-frame');
  if(!reuse || player.src!==url || player.error) player.src=url;
  if(time>0) player.currentTime=time;
  waitForReplay();
  player.play().catch(error=>{
    if(token!==attempt || !modal.open || error.name==='AbortError' || player.error) return;
    cancelReplayTimer();
    showStatus('Playback didn’t start.',true);
  });
}
player.onwaiting=waitForReplay;
player.onplaying=()=>{
  replayStarted=true;
  const token=attempt;
  afterVideoFrame(player,()=>{
    if(token===attempt && modal.open && player.readyState>=2) $('.replay-cover').classList.add('has-frame');
  });
  cancelReplayTimer();
  retried=false;
  showStatus('');
};
player.onpause=()=>{
  if(player.paused && !player.error){
    cancelReplayTimer();
    showStatus('');
  }
};
player.onerror=()=>{ if(player.error) recoverReplay(); };
retry.onclick=()=>{ retried=false; retryReplay(); };
function watch(id,title=replayTitles.get(id),source=null){
  expandedPreview=source?.hasAttribute('src') ? source : null;
  $('#title').textContent=translate(title);
  modal.showModal();
  syncPreview();
  releaseVideo(route);
  updatePlayback();
  const cover=new Image();
  cover.alt='';
  cover.className='replay-cover';
  cover.hidden=!!expandedPreview || id===21;
  player.poster=poster(id);
  if(!cover.hidden) cover.src=player.poster;
  $('.replay-cover').replaceWith(cover);
  retried=false;
  playReplay(replay(id),expandedPreview?.currentTime || 0,true);
}
scenes.forEach(([name,label],i) => {
  if(i){
    const slide = slides[0].cloneNode(true);
    const video = slide.querySelector('video');
    video.removeAttribute('id');
    video.poster = 'media/hero/'+name+'.jpg?v=steady21';
    track.append(slide);
    slides.push(slide);
  }
  const clip = slides[i].querySelector('video');
  clip.muted = true;
  clip.onplaying=()=>{
    if(i!==current || clip.paused || document.hidden || modal.open) return;
    clearTimeout(heroTimer);
    heroFailures=0;
    const next=(i+1)%slides.length;
    const upcoming=slides[next].querySelector('video');
    upcoming.preload='auto';
    attachVideo(upcoming,heroSource(next));
  };
  clip.onwaiting=()=>{
    if(i===current && !clip.paused) scheduleSkip(i,10000);
  };
  clip.onerror=()=>{
    if(i===current && clip.hasAttribute('src')) scheduleSkip(i,250);
  };
  clip.onended=()=>{
    if(i===current && running) nextClip();
  };
  const dot = document.createElement('button');
  dot.title = label;
  dot.setAttribute('aria-label',label);
  dot.onclick = () => carousel.scrollTo(i);
  sceneDots.append(dot);
});
document.querySelectorAll('.abstract-scenes button').forEach(button=>{
  button.onclick = () => watch(Number(button.dataset.demo));
});
$('.scene-watch').onclick = () => watch(scenes[current][0]);
tasks.forEach(([name,title,task])=>{
  const card = document.createElement('button');
  card.innerHTML = '<div><img loading="lazy" src="'+taskCover(name)+'" alt=""><svg><use href="#play"/></svg></div><strong>'+title+'</strong><span>'+task+'</span>';
  card.dataset.demo=name;
  card.onclick = () => watch(name);
  $('#gallery').append(card);
});
// Stage one likely selection in the same player that will open the replay.
let warmTimer;
document.querySelectorAll('.abstract-scenes button,#gallery button,.scene-watch,.watch').forEach(button=>{
  const warm=()=>{
    clearTimeout(warmTimer);
    if(!allowPreload()) return;
    const id=button.classList.contains('scene-watch') ? scenes[current][0] : Number(button.dataset.demo || 21);
    new Image().src=poster(id);
    warmTimer=setTimeout(()=>{
      if(!allowPreload() || player.src===replay(id)) return;
      player.preload='metadata';
      player.src=replay(id);
    },180);
  };
  button.addEventListener('pointerenter',warm);
  button.addEventListener('focus',warm);
  for(const event of ['pointerleave','blur']) button.addEventListener(event,()=>clearTimeout(warmTimer));
});
document.querySelectorAll('.watch').forEach(b => b.onclick = () => watch(21,$('#overview h2').textContent));
$('dialog button').onclick = () => modal.close();
modal.onclose = () => {
  // The close event is queued and may arrive after another card has opened.
  if(modal.open) return;
  ++attempt;
  cancelReplayTimer();
  showStatus('');
  if(expandedPreview && player.readyState){
    expandedPreview.currentTime=player.ended ? 0 : player.currentTime;
  }
  expandedPreview=null;
  syncPreview();
  player.pause();
  player.removeAttribute('src');
  player.load();
  updatePlayback();
  resumeRoute();
};
const carousel = EmblaCarousel(viewport, {
  align:'center', loop:true, duration:25, watchDrag:false,
  breakpoints:{'(prefers-reduced-motion: reduce)':{duration:0}}
});
carousel.on('select',syncScene).on('reInit',syncScene);
syncScene(carousel);
$('#prev').onclick = () => carousel.scrollPrev();
$('#next').onclick = () => carousel.scrollNext();
$('.brand').onclick = () => carousel.scrollTo(0);
document.addEventListener('visibilitychange',updatePlayback);
window.addEventListener('pageshow',event=>{ if(event.persisted) updatePlayback(); });
new IntersectionObserver(updatePlayback,{threshold:.05}).observe(viewport);

// A swipe advances one scene on release, even on a long drag.
let gesture;
viewport.onpointerdown = e => {
  if(!e.isPrimary || e.button !== 0 || e.target.closest('button,a')) return;
  gesture = {id:e.pointerId,x:e.clientX,y:e.clientY};
  viewport.setPointerCapture(e.pointerId);
};
viewport.onlostpointercapture = () => { gesture = null; };
viewport.onpointerup = e => {
  if(gesture?.id !== e.pointerId) return;
  const dx=e.clientX-gesture.x, dy=e.clientY-gesture.y;
  gesture=null;
  if(Math.abs(dx)>40 && Math.abs(dx)>1.5*Math.abs(dy)){
    dx<0 ? carousel.scrollNext() : carousel.scrollPrev();
  }else if(Math.hypot(dx,dy)<12){
    const slide = document.elementFromPoint(e.clientX,e.clientY)?.closest('.slide');
    if(slides.includes(slide)) carousel.scrollTo(slides.indexOf(slide));
  }
};
$('.hero').onkeydown = e => {
  if(e.key === 'ArrowRight') carousel.scrollNext();
  if(e.key === 'ArrowLeft') carousel.scrollPrev();
};

// Group inertial trackpad events so a single flick only advances once.
let wheelEnd, distance=0, advanced=false;
viewport.addEventListener('wheel',e=>{
  if(e.ctrlKey || Math.abs(e.deltaX)<=Math.abs(e.deltaY)) return;
  e.preventDefault();
  clearTimeout(wheelEnd);
  wheelEnd=setTimeout(()=>{ distance=0; advanced=false; },180);
  distance+=e.deltaX;
  if(!advanced && Math.abs(distance)>45){
    advanced=true;
    distance>0 ? carousel.scrollNext() : carousel.scrollPrev();
  }
},{passive:false});

// Timestamps in the edited bilingual delivery videos, in seconds.
const route = $('#route');
function keepDeliverySilent(){
  if(!route.muted) route.muted=true;
  if(route.volume!==0) route.volume=0;
}
keepDeliverySilent();
route.addEventListener('volumechange',keepDeliverySilent);
route.addEventListener('loadstart',keepDeliverySilent);
// Timestamps also determine geographic positions along the route.
const moments = [
  [25, 'Step outside'],
  [71, 'Exit & turn right'],
  [130, 'Wait for green'],
  [268, 'Turn back to cross'],
  [316, 'Escalator up'],
  [333, 'Food pickup'],
  [355, 'Map Search'],
  [470, 'Back at the lights'],
  [563, 'Find the elevator'],
  [589, 'Wait & enter']
];
const leadIn=2;
let pendingMoment=null;
function deliveryFrame(time){
  // A selected event stays highlighted during its two-second lead-in.
  if(pendingMoment!==null && time>=pendingMoment-leadIn && time<pendingMoment){
    return moments.findIndex(([stamp])=>stamp===pendingMoment);
  }
  for(let i=moments.length-1;i>=0;i--){
    if(moments[i][0]<=time) return i;
  }
  return -1;
}
function seekMoment(stamp){
  if(stamp===333) return seekDelivery(stamp); // Food pickup starts without a lead-in.
  seekDelivery(Math.max(0,stamp-leadIn),stamp);
}
const formatTime = time=>Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
const strip=$('#frames');
function seekDelivery(time, target=null){
  pendingMoment=target;
  if(!route.hasAttribute('src') || route.error){
    delete route.dataset.resume;
    route.src=replay(21);
  }
  route.currentTime=time;
  syncDelivery();
  playRoute(true);
}
const frames=moments.map(([time,label],index)=>{
  const stop=index+1;
  const button=document.createElement('button');
  button.innerHTML='<img alt=""><b>'+stop+'</b><span>'+label+'</span><time>'+formatTime(time)+'</time>';
  button.onclick=()=>seekMoment(time);
  strip.append(button);
  return button;
});
let activeFrame=-1, drag=null, recenterTimer;
function frameCenter(frame){
  const center=frame.offsetLeft+(frame.offsetWidth-strip.clientWidth)/2;
  return Math.max(0,Math.min(center,strip.scrollWidth-strip.clientWidth));
}
function centerFrame(i,instant=false){
  clearTimeout(recenterTimer);
  strip.scrollTo({left:frameCenter(frames[i]),behavior:instant||reduceMotion.matches?'instant':'smooth'});
}
function stepFrame(direction){
  const midpoint=strip.scrollLeft+strip.clientWidth/2;
  const gap=f=>Math.abs(f.offsetLeft+f.offsetWidth/2-midpoint);
  const nearest=frames.reduce((best,f,i)=>gap(f)<gap(frames[best])?i:best,0);
  centerFrame(Math.max(0,Math.min(frames.length-1,nearest+direction)));
}
$('#frame-prev').onclick=()=>stepFrame(-1);
$('#frame-next').onclick=()=>stepFrame(1);
function updateFrameArrows(){
  $('#frame-prev').disabled=strip.scrollLeft<2;
  $('#frame-next').disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2;
}
strip.onscroll=()=>{
  updateFrameArrows();
  clearTimeout(recenterTimer);
  if(!route.paused && !drag && activeFrame>=0 && Math.abs(frameCenter(frames[activeFrame])-strip.scrollLeft)>2){
    recenterTimer=setTimeout(()=>{if(!route.paused && !drag) centerFrame(activeFrame);},3200);
  }
};
strip.ondragstart=e=>e.preventDefault();
strip.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  drag={x:e.clientX,left:strip.scrollLeft};
};
strip.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x;
  if(!strip.hasPointerCapture(e.pointerId)){
    if(Math.abs(dx)<5)return;
    strip.setPointerCapture(e.pointerId);
    strip.classList.add('dragging');
  }
  strip.scrollLeft=drag.left-dx;
};
function finishDrag(){
  drag=null;
  if(strip.classList.contains('dragging')){
    strip.classList.remove('dragging');
    stepFrame(0);
  }
}
strip.onpointerup=strip.onpointercancel=strip.onlostpointercapture=finishDrag;
strip.onpointerleave=e=>{if(!strip.hasPointerCapture(e.pointerId))finishDrag();};
new ResizeObserver(()=>{
  if(activeFrame>=0)centerFrame(activeFrame,true);
  updateFrameArrows();
}).observe(strip);
function syncDelivery(event){
  const time=route.hasAttribute('src') ? route.currentTime : Number(route.dataset.resume)||0;
  if(pendingMoment!==null && (time>=pendingMoment || time<pendingMoment-leadIn))pendingMoment=null;
  const active=deliveryFrame(time);
  if(active!==activeFrame || event?.type==='seeking' || event?.type==='play'){
    activeFrame=active;
    frames.forEach((btn,i)=>btn.setAttribute('aria-current',String(i===active)));
    if(!drag)centerFrame(Math.max(0,active));
  }
}
for(const event of ['loadedmetadata','timeupdate','seeking','seeked','play','pause','ended']) route.addEventListener(event,syncDelivery);
const places=[
  [20,'Four floors of a shopping mall','Four-floor Mall'],
  [1,'Underground garage to elevator','Garage → Elevator'],
  [14,'Classroom building to garden','Classroom → Garden'],
  [15,'Underground station to street level','Metro → Street'],
  [18,'Sidewalk to footbridge','Sidewalk → Footbridge'],
  [2,'Parking garage to the Student Service Center plaza','Garage → Plaza']
];
const stack=$('#stack');
let position=0;
const cards=places.map(([name,title,label],i)=>{
  const panel=document.createElement('button');
  panel.className='place';
  const video=document.createElement('video');
  video.muted=true;
  video.playsInline=true;
  video.disablePictureInPicture=true;
  video.preload='none';
  video.loop=true;
  const cover=document.createElement('img');
  cover.alt='';
  cover.draggable=false;
  panel.append(video,cover);
  // Keep the still over the decoder surface until a frame reaches the compositor.
  video.addEventListener('playing',()=>{
    const reveal=()=>{
      if(!video.paused && video.readyState>=2 && position===i) panel.classList.add('has-frame');
    };
    afterVideoFrame(video,reveal);
  });
  const dot=document.createElement('button');
  dot.setAttribute('aria-label',title);
  dot.onclick=()=>showPlace(i);
  panel.onclick=()=>position===i ? watch(name,undefined,video) : showPlace(i);
  const choice=document.createElement('button');
  choice.textContent=label;
  choice.setAttribute('aria-controls','stack');
  choice.onclick=()=>showPlace(i);
  $('#environments').append(choice);
  $('#dots').append(dot);
  stack.append(panel);
  return {panel,video,cover,dot,choice};
});
enableFallback(route);
cards.forEach(({video})=>enableFallback(video));
let routeVisible=false, routePaused=false;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function playRoute(explicit=false){
  if(modal.open || document.hidden) return;
  attachVideo(route,replay(21));
  if(explicit) routePaused=false;
  if(explicit || (!reduceMotion.matches && !routePaused)) route.play().catch(()=>{});
}
function resumeRoute(){
  if(routeVisible && !route.ended) playRoute();
}
// Request metadata near the viewport. Existing visibility observers control playback.
const approaching=new IntersectionObserver(entries=>{
  if(!allowPreload()) return;
  for(const entry of entries){
    if(!entry.isIntersecting) continue;
    if(entry.target===route){
      if(!reduceMotion.matches) attachVideo(route,replay(21));
    }else{
      const video=cards[position].video;
      video.preload='metadata';
      attachVideo(video,replay(places[position][0]));
    }
  }
},{rootMargin:'600px 0px'});
approaching.observe(route);
approaching.observe(stack);
let stackVisible=false, expandedPreview=null;
function syncPreview(){
  const video=cards[position].video;
  if(!stackVisible || document.hidden || modal.open){
    video.pause();
    return;
  }
  if(!video.hasAttribute('src')) video.src=replay(places[position][0]);
  video.play().catch(()=>{});
}
new IntersectionObserver(entries=>{
  stackVisible=entries[entries.length-1].isIntersecting;
  syncPreview();
}).observe(stack);
document.addEventListener('visibilitychange',syncPreview);
function showPlace(index){
  const previous=cards[position].video;
  if(previous.hasAttribute('src')){
    if(index===position) return syncPreview();
    cards[position].panel.classList.remove('has-frame');
    clearFreeze(previous);
    previous.pause();
    previous.removeAttribute('src');
    previous.load();
  }
  position=(index+cards.length)%cards.length;
  cards.forEach(({panel,dot,choice},i)=>{
    const side=(i-position+cards.length+1)%cards.length-1;
    panel.dataset.side=side;
    panel.style.setProperty('--dir',side);
    panel.setAttribute('aria-hidden',String(Math.abs(side)>1));
    panel.tabIndex=side===0 ? 0 : -1;
    dot.setAttribute('aria-current',String(side===0));
    choice.setAttribute('aria-pressed',String(side===0));
  });
  updatePlaceText();
  syncPreview();
}
const renderTranslations=bindTranslations();
updateLanguage();
syncDelivery();
showPlace(0);
let touchStart;
stack.addEventListener('touchstart',e=>{touchStart=e.touches[0].clientX;},{passive:true});
stack.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-touchStart;
  if(Math.abs(dx)>55) showPlace(position-Math.sign(dx));
});
route.addEventListener('play',()=>routePaused=false);
route.addEventListener('pause',()=>{
  if(routeVisible && !modal.open && !document.hidden && !route.ended) routePaused=true;
});
new IntersectionObserver(entries=>{
  routeVisible=entries[entries.length-1].intersectionRatio>=.32;
  if(routeVisible) resumeRoute();
  else route.pause();
},{threshold:[0,.32]}).observe(route);
document.addEventListener('visibilitychange',()=>document.hidden ? route.pause() : resumeRoute());

const copyLabel = $('#copy-cite span');
let copyTimer;
$('#copy-cite').onclick = async () => {
  const entry = $('#bibtex');
  let copied = false;
  try {
    await navigator.clipboard.writeText(entry.textContent);
    copied = true;
  } catch {
    // The LAN preview runs on HTTP, where the Clipboard API is unavailable.
    const selection = window.getSelection();
    selection.selectAllChildren(entry);
    try { copied = document.execCommand('copy'); } catch {}
    if (copied) selection.removeAllRanges();
  }
  copyLabel.textContent = translate(copied ? 'Copied' : 'Select and copy');
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { copyLabel.textContent = translate('Copy BibTeX'); }, 2200);
};
