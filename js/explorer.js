// Each landmark has separate outbound and return timestamps in the edited film.
(async () => {
  const root = document.querySelector('#journey');
  const find = selector => root.querySelector(selector);
  const video=find('#route');
  const response = await fetch('media/route/delivery.json');
  if (!response.ok) throw Error('Route file unavailable');
  const anchors=await response.json();
  const points=anchors.map(({lng,lat})=>[lng,lat]);
  // Local tangent plane over the short Minhang route, in meters.
  const delta = (a,b) => [(b[0]-a[0])*95280,(b[1]-a[1])*111195];
  const distance = [0];
  for(let i=1;i<points.length;i++) distance.push(distance[i-1]+Math.hypot(...delta(points[i-1],points[i])));
  const contextBounds=[[121.3879395,30.9964459],[121.4648438,31.0623454]];
  const bounds=[[121.4167786,31.0246941],[121.4277649,31.0341083]];
  let at=0, returning=false;
  const turn=340;
  const times=anchors.flatMap(({out},i)=>[[out,distance[i]]]);
  // Wait at lights and during the detour outside the library.
  times.push([20,0],[143,distance[8]],[160,distance[10]],[262,distance[24]+32],[278,distance[24]],[287,distance[24]]);
  anchors.forEach(({back},i)=>times.push([back,distance[i]]));
  times.sort((a,b)=>a[0]-b[0]);
  function distanceAt(t){
    const i=times.findIndex(([time])=>time>t);
    if(i<=0) return 0;
    const [a,x]=times[i-1], [b,y]=times[i];
    return x+(y-x)*(t-a)/(b-a);
  }
  function timeAt(value,back){
    const key=back?'back':'out';
    const landmark=distance.findIndex(d=>Math.abs(d-value)<.001);
    if(landmark>=0)return anchors[landmark][key];
    const i=position(value,points).i;
    const f=(value-distance[i-1])/(distance[i]-distance[i-1]);
    return anchors[i-1][key]+(anchors[i][key]-anchors[i-1][key])*f;
  }
  // Keep a constant visual gap on both renderers. The underlying route is shared.
  function parallel(path,shift){
    const normals=path.slice(1).map(([x,y],i)=>{
      const dx=x-path[i][0],dy=y-path[i][1],len=Math.hypot(dx,dy)||1;
      return [dy/len,-dx/len];
    });
    return path.map(([x,y],i)=>{
      const a=normals[i-1]||normals[0],b=normals[i]||a;
      const k=shift/Math.max(.8,1+a[0]*b[0]+a[1]*b[1]);
      return [x+k*(a[0]+b[0]),y+k*(a[1]+b[1])];
    });
  }
  function position(value,path){
    let i=1;
    while(i<distance.length-1 && distance[i]<value)i++;
    const f=(value-distance[i-1])/(distance[i]-distance[i-1]);
    return {i,pos:path[i-1].map((v,k)=>v+(path[i][k]-v)*f)};
  }
  function seek(e){
    const rect=overlay.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    let best=13,target;
    for(const {path,back} of lanes){
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],dx=path[i][0]-a,dy=path[i][1]-b;
        const f=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
        const d=Math.hypot(x-a-dx*f,y-b-dy*f);
        if(d<best){
          best=d;
          target=timeAt(distance[i-1]+(distance[i]-distance[i-1])*f,back);
        }
      }
    }
    if(target!==undefined)seekDelivery(target);
  }
  async function createGL(){
    const gl=window.maplibregl;
    const image=(url,[[w,s],[e,n]])=>({type:'image',url,coordinates:[[w,n],[e,n],[e,s],[w,s]]});
    const layers=['context','site'].map(id=>({
      id,type:'raster',source:id,paint:{'raster-brightness-max':.86,'raster-saturation':-.18,'raster-fade-duration':0}
    }));
    const map=new gl.Map({
      container:'satellite',center:points[14],zoom:16,pitch:0,bearing:0,
      dragPan:false,dragRotate:false,touchZoomRotate:false,touchPitch:false,
      doubleClickZoom:false,boxZoom:false,keyboard:false,
      scrollZoom:false,attributionControl:false,renderWorldCopies:false,
      style:{version:8,sources:{
        context:image('media/route/context.webp',contextBounds),
        site:image('media/route/minhang.webp',bounds),
      },layers}
    });
    await new Promise((resolve,reject)=>{
      const fail=e=>{map.remove(); reject(e.error);};
      map.once('error',fail);
      map.once('load',()=>{map.off('error',fail);resolve();});
    });
    const extent=points.reduce((box,point)=>box.extend(point),new gl.LngLatBounds());
    function fit(){
      map.resize();
      map.fitBounds(extent,{bearing:0,pitch:0,padding:{top:82,bottom:44,left:44,right:44},animate:false});
    }
    return {fit,project(point){
      const {x,y}=map.project(point);
      return [x,y];
    }};
  }
  // WebGL2 may be unavailable on embedded browsers or machines without GPU drivers.
  async function createFlat(){
    const container=find('#satellite');
    container.replaceChildren();
    container.className='';
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='vendor/leaflet/leaflet.js';
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    });
    const latlng=([x,y])=>[y,x];
    const ll=points.map(latlng), area=L.latLngBounds(bounds.map(latlng));
    const map=L.map(container,{preferCanvas:true,zoomSnap:0,zoomControl:false,dragging:false,
      scrollWheelZoom:false,keyboard:false,touchZoom:false,doubleClickZoom:false,boxZoom:false,attributionControl:false});
    function fit(){
      map.invalidateSize({pan:false});
      map.fitBounds(ll,{paddingTopLeft:[44,82],paddingBottomRight:[44,44],animate:false});
    }
    fit();
    L.imageOverlay('media/route/context.webp',contextBounds.map(latlng)).addTo(map);
    L.imageOverlay('media/route/minhang.webp',area).addTo(map);
    return {fit,project(point){
      const {x,y}=map.latLngToContainerPoint(latlng(point));
      return [x,y];
    }};
  }
  let view;
  try {view=await createGL();}
  catch(error){
    console.warn('Using 2D route preview',error);
    view=await createFlat();
  }
  const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
  overlay.classList.add('trip-lines');
  overlay.setAttribute('aria-hidden','true');
  find('.trip-view').append(overlay);
  function shape(type,attrs){
    const node=document.createElementNS(overlay.namespaceURI,type);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    overlay.append(node);
    return node;
  }
  const arrowSegments=[7,19];
  const lanes=['#237bff','#00c9a0'].map((color,index)=>{
    const edge=shape('polyline',{stroke:'white','stroke-width':4.2,opacity:.9});
    const line=shape('polyline',{stroke:color,'stroke-width':2.6});
    const arrows=arrowSegments.map(()=>shape('path',{d:'M-4 -3.5 L4 0 L-4 3.5 Z',fill:color,stroke:'white','stroke-width':1}));
    const hit=shape('polyline',{stroke:'transparent','stroke-width':20,class:'trip-hit'});
    hit.onclick=seek;
    return {color,back:index===1,edge,line,arrows,hit};
  });
  const cursor=shape('circle',{r:5,stroke:'white','stroke-width':2});
  const pins=moments.map(([time,label],i)=>{
    const pin=document.createElement('button');
    pin.className='trip-pin';
    const side=['left','right','left','left','left','down','right','right','down','right'][i];
    if(side)pin.dataset.side=side;
    function updateLabel(){
      pin.title=(i+1)+' · '+translate(label)+' · '+formatTime(time);
      pin.setAttribute('aria-label',pin.title);
    }
    updateLabel();
    document.addEventListener('openxnav-language',updateLabel);
    pin.innerHTML='<b>'+(i+1)+'</b>';
    pin.onclick=()=>seekMoment(time);
    find('.trip-view').append(pin);
    return pin;
  });
  function draw(){
    const lane=lanes[Number(returning)];
    const {pos}=position(at,lane.path);
    cursor.setAttribute('cx',pos[0]);
    cursor.setAttribute('cy',pos[1]);
    cursor.setAttribute('fill',lane.color);
  }
  function fit(){
    view.fit();
    const projected=points.map(view.project);
    lanes.forEach(({back,edge,line,arrows,hit},index)=>{
      const path=parallel(projected,back?3.6:-3.6);
      lanes[index].path=path;
      for(const node of [edge,line,hit])node.setAttribute('points',path.join(' '));
      arrowSegments.forEach((i,j)=>{
        const [x,y]=path[i],[u,v]=path[i+1];
        const angle=Math.atan2(v-y,u-x)*180/Math.PI+(back?180:0);
        arrows[j].setAttribute('transform','translate('+((x+u)/2)+' '+((y+v)/2)+') rotate('+angle+')');
      });
    });
    pins.forEach((pin,i)=>{
      const time=moments[i][0];
      const [x,y]=position(distanceAt(time),lanes[Number(time>=turn)].path).pos;
      const [dx,dy]={down:[0,24],up:[0,-24],left:[-24,0],right:[24,0]}[pin.dataset.side]||[0,0];
      pin.style.left=(x+dx)+'px';
      pin.style.top=(y+dy)+'px';
    });
    draw();
  }
  let lastTime=-1, lastStop=-1;
  function sync(){
    const t=video.hasAttribute('src')?video.currentTime:Number(video.dataset.resume)||0;
    if(t===lastTime) return;
    lastTime=t;
    returning=t>=turn;
    at=distanceAt(t);
    const current=deliveryFrame(t);
    if(current!==lastStop){
      pins.forEach((el,k)=>el.classList.toggle('is-current',k===current));
      lastStop=current;
    }
    draw();
  }
  for(const event of ['loadedmetadata','timeupdate','seeking','seeked','play','pause','ended']) video.addEventListener(event,sync);
  new ResizeObserver(fit).observe(find('#satellite'));
  fit();
  sync();
})().catch(error=>{
  const label=document.querySelector('.trip-label');
  label.dataset.error='Satellite map unavailable';
  label.textContent=translate(label.dataset.error);
  console.error(error);
});
