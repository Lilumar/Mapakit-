(()=>{
const G=window.__g2;if(!G)return;const {map,Sd,h0}=G;
const threshold=11,small=12.5, target=map.getTargetElement();
const base=document.createElement('div');base.id='ign-unlabelled';base.style.cssText='position:absolute;inset:0;visibility:hidden;pointer-events:none';target.prepend(base);
const labels=document.createElement('canvas');labels.id='municipal-labels';labels.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2';target.append(labels);
const below=target.querySelector('.ol-viewport');below.style.zIndex=1;
let ml,loaded=false,active=false,raf=0,position,loadError=false,street=true;
const renderStats=window.__labels={threshold,small,active:false,visible:[],baseReady:false};
const anchors=new WeakMap();const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
function anchor(f){if(!anchors.has(f)){const g=f.getGeometry();const p=g.getType()==='MultiPolygon'?g.getPolygons().reduce((a,b)=>b.getArea()>a.getArea()?b:a):g;anchors.set(f,p.getInteriorPoint().getCoordinates().slice(0,2));}return anchors.get(f);}
function syncBase(){const v=map.getView(),c=v.getCenter();if(!c||!ml)return;const lng=c[0]*180/20037508.342789244,lat=(2*Math.atan(Math.exp(c[1]/6378137))-Math.PI/2)*180/Math.PI,z=v.getZoom()-1;
 if(!position||Math.abs(position[0]-lng)+Math.abs(position[1]-lat)+Math.abs(position[2]-z)>1e-9){position=[lng,lat,z];ml.jumpTo({center:[lng,lat],zoom:z});}}
function init(){try{ml=new maplibregl.Map({container:base,style:'style.json',interactive:false,attributionControl:false,fadeDuration:0,renderWorldCopies:false});syncBase();ml.once('idle',()=>{loaded=true;schedule();});ml.on('error',e=>{renderStats.error=(e.error||e).message;if(!loaded)loadError=true;});}catch(e){loadError=true;renderStats.error=e.message;}}
function schedule(){if(!raf)raf=requestAnimationFrame(draw);}
function draw(){raf=0;const size=map.getSize();if(!size)return;const z=map.getView().getZoom(),show=z>=threshold;
 if(show&&street&&!ml&&!loadError)init(); if(show&&street&&ml)syncBase();
 const enabled=show&&(!street||loaded);
 active=enabled;const raster=street&&!active;if(raster!==h0.getVisible())h0.setVisible(raster);base.style.visibility=active&&street?'visible':'hidden';
 renderStats.active=active;renderStats.baseReady=loaded;
 const d=window.devicePixelRatio||1,w=size[0],h=size[1];if(labels.width!==Math.round(w*d)||labels.height!==Math.round(h*d)){labels.width=Math.round(w*d);labels.height=Math.round(h*d);labels.style.width=w+'px';labels.style.height=h+'px';}
 const ctx=labels.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);renderStats.visible=[];if(!active)return;
 const bounds=target.getBoundingClientRect();const blocked=[...document.querySelectorAll('.btns,.ol-overviewmap,#scale')].filter(e=>e.getClientRects().length).map(e=>{const a=e.getBoundingClientRect();return [a.left-bounds.left-4,a.top-bounds.top-4,a.right-bounds.left+4,a.bottom-bounds.top+4];});
 const near=Sd.getFeaturesInExtent(map.getView().calculateExtent(size)).filter(f=>!f.get('shared')&&(z>=small||f.get('pop')>=25000)).sort((a,b)=>b.get('pop')-a.get('pop'));
 ctx.font='600 13px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle='rgba(255,255,255,.96)';ctx.fillStyle='#263e43';
 function rect(x,y,tw){return [x-tw,y-10,x+tw,y+10];}
 const allowed=b=>b[0]>=5&&b[1]>=5&&b[2]<=w-5&&b[3]<=h-5&&!blocked.some(a=>intersects(a,b));
 for(const f of near){const g=f.getGeometry(), raw=f.get('n'), n=raw.replace(/^(.+), (El|La|Los|Las)$/,'$2 $1'),tw=ctx.measureText(n).width/2+5;let p=map.getPixelFromCoordinate(anchor(f));
  if(!p||!allowed(rect(...p,tw))){if(z<small)continue;const e=g.getExtent(), a=map.getPixelFromCoordinate([e[0],e[3]]), b=map.getPixelFromCoordinate([e[2],e[1]]);p=null;let best=Infinity;for(let x=Math.max(a[0],tw+6);x<=Math.min(b[0],w-tw-6);x+=13)for(let y=Math.max(a[1],16);y<=Math.min(b[1],h-16);y+=13){if(!allowed(rect(x,y,tw)))continue;const dist=(x-w/2)**2+(y-h/2)**2;if(dist>=best)continue;if(g.intersectsCoordinate(map.getCoordinateFromPixel([x,y]))){p=[x,y];best=dist;}}}
  if(!p)continue;const [x,y]=p;blocked.push(rect(x,y,tw));ctx.strokeText(n,x,y);ctx.fillText(n,x,y);renderStats.visible.push(n);}

}
document.addEventListener('click',e=>{const t=e.target.closest('[data-b]');if(t){street=t.dataset.b==='osm';schedule();}},true);map.on('postrender',schedule);map.on('change:size',()=>{if(ml)ml.resize();schedule();});Sd.on('change',schedule);schedule();
})();
