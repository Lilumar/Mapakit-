/* Prototipo local: un solo origen municipal, exclusivamente BDLJE íntegro, por celdas. */
(()=>{
const G=window.__g2;if(!G)return;
const {map,Sd,Ru,hs,h0}=G;
h0.setSource(new hs({url:'https://www.ign.es/wmts/ign-base?layer=IGNBase-gris&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fjpeg&TileMatrix={z}&TileCol={x}&TileRow={y}',attributions:'Mapa base © <a href="https://www.ign.es">IGN España</a> (CC BY 4.0)'}));
const L=x=>x*180/20037508.34,T=y=>180/Math.PI*(2*Math.atan(Math.exp(y/6378137))-Math.PI/2);
const reader=new Ru({dataProjection:'EPSG:4326',featureProjection:'EPSG:3857'});
const ready=new Map(),inflight=new Set();let index=[], wanted=new Set(), errors=new Set(),chunk=[], raf=0;
const stats=window.__exact={phases:[],ready,errors,wanted,stats:()=>({wanted:wanted.size,ready:ready.size,features:Sd.getFeatures().length,inflight:inflight.size,chunk:chunk.length,errors:[...errors]})};
const mask=document.createElement('span');mask.id='muni-status';mask.style.cssText='position:absolute;top:4.2rem;left:.7rem;z-index:3;font:12px system-ui;background:white;color:#222;padding:.3em .6em;border-radius:5px;pointer-events:none'; document.querySelector('#map').append(mask);
const packed=!location.search.includes("json=1"), options={};let props={};
function done(){const complete=[...wanted].filter(k=>ready.has(k)).length;mask.hidden=complete===wanted.size&&wanted.size>0;mask.textContent=errors.size?'Límites municipales: descarga incompleta':'Cargando límites municipales ('+complete+'/'+wanted.size+')';return complete;}
function flush(){raf=0;const fs=chunk;chunk=[];if(fs.length){fs.forEach(f=>f.set("__added",1,true));Sd.addFeatures(fs);}const n=done();if(n===wanted.size&&!inflight.size)stats.phases.push(performance.now());}
function enqueue(k){inflight.add(k);
fetch(packed?'packed/'+k.replace('.json','.bin'):'cells/'+k,options).then(r=>{if(!r.ok)throw new Error(r.status);return packed?r.arrayBuffer().then(async b=>{const sig=new Uint8Array(b,0,Math.min(b.byteLength,2));if(sig[0]===31&&sig[1]===139){b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();}return decodeMunicipal(b,props);}):r.json();}).then(j=>{if(!wanted.has(k))return;const fs=reader.readFeatures(j);ready.set(k,fs);chunk.push(...fs);}).catch(e=>{errors.add(k);console.warn(k,e);done();}).finally(()=>{inflight.delete(k);pump();if(!inflight.size&&!raf)raf=requestAnimationFrame(flush);});}
function pump(){if(inflight.size>=12)return;for(const k of wanted){if(!ready.has(k)&&!inflight.has(k)&&!errors.has(k))enqueue(k);if(inflight.size>=12)break;}}
function check(){if(!index.length)return;const v=map.getView(),sz=map.getSize();if(!sz)return;const e=v.calculateExtent(sz),x=L(e[0]),y=T(e[1]),X=L(e[2]),Y=T(e[3]);const cx=(x+X)/2,cy=(y+Y)/2;
wanted=new Set(index.filter(([,b])=>b[2]>=x&&b[0]<=X&&b[3]>=y&&b[1]<=Y).sort(([,a],[,b])=>(((a[0]+a[2])/2-cx)**2+((a[1]+a[3])/2-cy)**2)-(((b[0]+b[2])/2-cx)**2+((b[1]+b[3])/2-cy)**2)).map(([k])=>k));
if(raf){cancelAnimationFrame(raf);raf=0;}chunk=[];for(const[k,fs]of ready)if(!wanted.has(k)){fs.forEach(f=>Sd.removeFeature(f));ready.delete(k);}chunk=[...ready.values()].flat().filter(f=>!f.get("__added"));done();pump();if(!inflight.size&&!raf)raf=requestAnimationFrame(flush);}
if(location.search.includes('local=1')){const y=Math.log(Math.tan((90+37.45)*Math.PI/360))/(Math.PI/180)*20037508.34/180; map.getView().setCenter([-5.99*20037508.34/180,y]); map.getView().setZoom(11.5);}map.on('moveend',check);
Promise.all(['cell-index.json','directory.json'].map(p=>fetch(p).then(r=>r.json()))).then(([ii,j])=>{props=Object.fromEntries(j.map(p=>[p.i,p]));window.__municipalDirectory=j.filter(p=>!p.shared).map(p=>({get:k=>p[k],getProperties:()=>p}));index=ii;check();});
})();
