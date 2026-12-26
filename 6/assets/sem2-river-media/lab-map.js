(function(){
 if(!window.L)return;
 const create=L.map, maps=[];
 // Satellite imagery has no political-border lines; the authoritative local country polygons provide the borders.
 const tile=L.tileLayer;
 L.tileLayer=function(url,opts={}){if(typeof url==='string'&&url.includes('tile.openstreetmap.org'))return tile('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{...opts,maxNativeZoom:18,attribution:'Супутникова підкладка © Esri та постачальники; міжнародні межі Natural Earth'});return tile(url,opts)};
 const countries=fetch('../../assets/maps/world-countries-ukraine-110m.geojson').then(r=>{if(!r.ok)throw Error('Картографічні дані недоступні');return r.json()});
 L.map=function(el,opts){let m=create(el,opts);maps.push(m);const node=m.getContainer();const note=document.createElement('small');note.className='mapDisclaimer';note.textContent='Міжнародно визнані кордони України: АР Крим і Севастополь — Україна. Оглядова карта; не навігаційна.';node.after(note);
 countries.then(g=>{
  const vector=L.geoJSON(g,{interactive:false,style:f=>({color:f.id==='804'?'#ffcf35':'#b5d4ef',weight:f.id==='804'?3:1,fillColor:f.id==='804'?'#f4cb45':'#b7d5d6',fillOpacity:f.id==='804'?.18:.08})}).addTo(m);
  vector.bringToBack();
  m.attributionControl.addAttribution('Natural Earth public domain');
  // Local geometry continues to provide a readable physical reference if satellite tiles fail.
  if(m.getZoom()>5){fetch('../../assets/maps/europe-recognized-50m.geojson').then(r=>r.ok?r.json():null).then(g2=>{if(!g2)return;vector.remove();L.geoJSON(g2,{interactive:false,style:f=>({color:f.id==='804'?'#ffcf35':'#b5d4ef',weight:f.id==='804'?3:1,fillColor:f.id==='804'?'#f4cb45':'#b7d5d6',fillOpacity:f.id==='804'?.18:.06})}).addTo(m).bringToBack()}).catch(()=>{})}
 }).catch(()=>{note.textContent+=' Скористайтеся статичними картами в атласі цього уроку.'});
 return m;
 };
})();
