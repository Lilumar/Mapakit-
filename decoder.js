/* IEEE 754 lossless reconstruction: delta-coded 1e-9 grid + signed bit residuals */
function decodeMunicipal(buffer, props){
 const b=new Uint8Array(buffer);let i=0;
 const U=()=>{let x=0,m=1,v;do{v=b[i++];x+=(v&127)*m;m*=128;}while(v&128);return x};
 const S=()=>{const x=U();return x%2?-(x+1)/2:x/2};
 const len=U();let end=i+len,j=end,last=0,at=0,d=0;
 function next(){if(j>=b.length){at=Infinity;return;}const tmp=i;i=j;last+=U();at=last;d=S();j=i;i=tmp;}
 next();const buf=new ArrayBuffer(8),f64=new Float64Array(buf),u64=new BigUint64Array(buf);let c=0;
 const fix=x=>{let v=x/1e9;if(c===at){f64[0]=v;u64[0]+=BigInt(d);v=f64[0];next()}c++;return v};
 const fs=[],count=U();for(let a=0;a<count;a++){
  const code=String(U()).padStart(5,'0'),type=U(),polys=[], pn=U();
  for(let q=0;q<pn;q++){const rn=U(),rings=[];for(let r=0;r<rn;r++){const vn=U(),vs=[];let x=0,y=0;for(let k=0;k<vn;k++){x+=S();y+=S();vs.push([fix(x),fix(y)]);}rings.push(vs);}polys.push(rings);}
  fs.push({type:'Feature',properties:props[code]||{i:code},geometry:type?{type:'MultiPolygon',coordinates:polys}:{type:'Polygon',coordinates:polys[0]}});
 }
 if(i!==end||at!==Infinity)throw new Error('Longitud de geometría no válida');
 return {type:'FeatureCollection',features:fs};
}
if(typeof module!=='undefined')module.exports=decodeMunicipal;
