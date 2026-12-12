/* Viser opslagene fra opslag/opslag.json (bygget af scripts/byg-opslag.mjs ud fra opslag/*.md).
   - Forsiden: opslagene flettes ind mellem de faste opslag efter dato. Kommende kalenderopslag
     står øverst (førstkommende først), og kalenderopslag med overstået dato vises ikke.
   - Undersider: viser opslagene i den kategori, siden hører til (arkivet viser alle).
   - Mobilannoncer flyttes bagefter, så første annonce stadig står under første opslag.
   Går noget galt, vises siden bare uden de nye opslag. */
(function(){
  var MDR=['januar','februar','marts','april','maj','juni','juli','august','september','oktober','november','december'];
  var sti=location.pathname.match(/\/(faelleskalender|guides|tilbud|arkiv)\/?(index\.html)?$/);
  var SIDE=sti?sti[1]:'';
  var BASE=sti?'../':'';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  var IDAG=iso(new Date());
  function dansk(s){var p=s.split('-');return (+p[2])+'. '+MDR[+p[1]-1]+' '+p[0]}
  function fraDansk(t){var m=/(\d{1,2})\.\s*([a-zæøå]+)\s+(\d{4})/i.exec(t||'');if(!m)return '';var i=MDR.indexOf(m[2].toLowerCase());if(i<0)return '';return m[3]+'-'+('0'+(i+1)).slice(-2)+'-'+('0'+m[1]).slice(-2)}
  function overstaaet(o){return o.kategori==='kalender'&&o.dato<IDAG}
  function etiket(o){return esc(o.kategoriNavn)+' · '+esc(o.bydel)+(o.status==='kladde'?' · <span style="color:#fff;background:#C0392B;padding:1px 6px;font-size:.7em;vertical-align:middle">KLADDE</span>':'')}

  function fpost(o){
    var s=document.createElement('section');
    s.className='fpost opost'; s.id=o.id; s.setAttribute('data-total','1');
    var kort=o.billede
      ? '<div class="card k-img" aria-label="'+esc(o.titel)+'"><img src="'+esc(BASE+o.billede)+'" alt="'+esc(o.titel)+'" loading="lazy"></div>'
      : '<div class="card" aria-label="'+esc(o.titel)+'" style="display:flex;align-items:center;justify-content:center;padding:8%;text-align:center"><div style="font-size:clamp(22px,9cqw,44px);line-height:1.15;font-weight:700;color:var(--orange,#D1803F)">'+esc(o.titel)+'</div></div>';
    s.innerHTML='<div class="fhead"><img class="av" src="'+esc(BASE+(o.billede||'assets/logo-text.png'))+'" alt=""><div class="fname"><b>'+etiket(o)+'</b><span>'+dansk(o.dato)+'</span></div></div>'
      +'<div class="fwrap"><div class="strip" tabindex="0" aria-label="Kort: '+esc(o.titel)+'">'+kort+'</div><button type="button" class="sa l" aria-label="Forrige">‹</button><button type="button" class="sa r" aria-label="Næste">›</button><span class="scount"></span></div>'
      +'<div class="sdots"></div>'
      +'<p class="fcap"><b>'+esc(o.titel)+'</b> '+esc(o.uddrag)+'</p>'
      +'<details class="all"><summary>Læs mere</summary><div class="alle">'+o.html+'</div></details>';
    return s;
  }

  function artikel(o){
    var a=document.createElement('article');
    a.className='feature opost'; a.id=o.id;
    a.innerHTML='<div class="feature-summary"><img class="segment-sign" src="'+esc(BASE+(o.billede||'assets/logo-text.png'))+'" alt="'+esc(o.titel)+'">'
      +'<div class="feature-intro"><div class="feature-date">'+dansk(o.dato)+' · '+etiket(o)+'</div>'
      +'<h2 class="feature-headline">'+esc(o.titel)+'</h2><p class="teaser">'+esc(o.uddrag)+'</p>'
      +'<button class="see-more" type="button">SE MERE ▾</button></div></div>'
      +'<div class="story-list" hidden><div class="story-body">'+o.html+'</div></div>';
    var knap=a.querySelector('.see-more'), liste=a.querySelector('.story-list');
    knap.addEventListener('click',function(){var skjult=liste.hasAttribute('hidden');if(skjult)liste.removeAttribute('hidden');else liste.setAttribute('hidden','');knap.textContent=skjult?'SE MINDRE ▴':'SE MERE ▾'});
    return a;
  }

  // Sæt nye elementer ind mellem de faste efter dato (nyeste først).
  function flet(container,faste,datoAf,nye,lav){
    nye.forEach(function(o){
      var el=lav(o), foran=null;
      for(var i=0;i<faste.length;i++){var d=datoAf(faste[i]); if(d&&d<o.dato){foran=faste[i];break}}
      if(foran) foran.parentNode.insertBefore(el,foran); else if(faste.length) faste[faste.length-1].parentNode.insertBefore(el,faste[faste.length-1].nextSibling); else container.appendChild(el);
      faste.push(el); faste.sort(function(x,y){return (datoAf(y)||'').localeCompare(datoAf(x)||'')});
    });
  }

  function forside(data){
    var feed=document.querySelector('.feedcol'); if(!feed) return;
    var faste=[].slice.call(feed.querySelectorAll(':scope > .fpost'));
    var datoAf=function(el){return el.getAttribute('data-dato')||fraDansk((el.querySelector('.fname span')||{}).textContent)};
    var kommende=data.opslag.filter(function(o){return o.kategori==='kalender'&&!overstaaet(o)}).sort(function(a,b){return a.dato.localeCompare(b.dato)});
    var andre=data.opslag.filter(function(o){return o.kategori!=='kalender'});
    var top=faste[0];
    kommende.forEach(function(o){var el=fpost(o);el.setAttribute('data-dato','9999');if(top)top.parentNode.insertBefore(el,top);else feed.appendChild(el)});
    flet(feed,faste,datoAf,andre,function(o){var el=fpost(o);el.setAttribute('data-dato',o.dato);return el});
  }

  function underside(data){
    var holder=document.getElementById('opslag-liste')||document.querySelector('.content-column');
    if(!holder) return;
    var vis=data.opslag.filter(function(o){
      if(SIDE!=='arkiv' && data.sider[o.kategori]!==SIDE) return false;
      if(SIDE!=='arkiv' && overstaaet(o)) return false;
      return true;
    });
    if(!vis.length) return;
    if(holder.id==='opslag-liste'){
      vis.sort(function(a,b){return o2(a).localeCompare(o2(b))});
      vis.forEach(function(o){holder.appendChild(artikel(o))});
      return;
    }
    var faste=[].slice.call(holder.querySelectorAll(':scope > article.feature'));
    var datoAf=function(el){return el.getAttribute('data-dato')||fraDansk((el.querySelector('.feature-date')||{}).textContent)};
    flet(holder,faste,datoAf,vis,function(o){var el=artikel(o);el.setAttribute('data-dato',o.dato);return el});
  }
  function o2(o){return o.kategori==='kalender'?o.dato:'~'+o.dato}

  // Samme regel som assets/annoncer.js: på mobil kommer første annonce efter første opslag,
  // de næste efter hvert tredje opslag.
  function flytAnnoncer(){
    if(!window.matchMedia('(max-width:800px)').matches) return;
    var ann=[].slice.call(document.querySelectorAll('.ann-mobil')); if(!ann.length) return;
    var behold=document.querySelector('.feedcol, .content-column'); if(!behold) return;
    ann.forEach(function(a){a.parentNode.removeChild(a)});
    var poster=behold.classList.contains('feedcol')
      ? [].slice.call(behold.querySelectorAll(':scope > .fpost'))
      : [].slice.call(behold.children).filter(function(x){return !x.classList.contains('opslag-fejl')&&(x.tagName!=='HR'&&x.textContent.trim()!==''||x.querySelector('img'))});
    for(var i=0,k=0;i<poster.length&&k<ann.length;i+=3,k++) poster[i].parentNode.insertBefore(ann[k],poster[i].nextSibling);
    for(;k<ann.length;k++) behold.appendChild(ann[k]);
  }

  function fejlboks(data){
    if(!data.kladder||!data.fejl||!data.fejl.length) return;
    var b=document.createElement('div'); b.className='opslag-fejl';
    b.setAttribute('style','margin:12px;padding:12px;border:2px solid #C0392B;background:#fff;color:#3E3A35;font-size:14px');
    b.innerHTML='<b>Forhåndsvisning – opslagsfiler med fejl:</b><ul>'+data.fejl.map(function(f){return '<li>'+esc(f.fil)+': '+esc(f.fejl)+(f.sprunget_over?' (vises ikke)':'')+'</li>'}).join('')+'</ul>';
    var m=document.querySelector('.feedcol, .content-column, .simple-content'); if(m) m.insertBefore(b,m.firstChild);
  }

  function vis(data){
    if(!data||!data.opslag) return;
    try{ if(SIDE) underside(data); else forside(data); }catch(e){ console.warn('Opslag kunne ikke vises',e); }
    try{ fejlboks(data); }catch(e){}
    try{ flytAnnoncer(); }catch(e){}
  }

  var hent=fetch(BASE+'opslag/opslag.json',{cache:'no-store'})
    .then(function(r){return r.ok?r.json():null})
    .catch(function(){return null})
    .then(vis);
  // Forsiden venter på opslagene, før karrusellerne sættes op – men højst 4 sekunder.
  window.opslagKlar=Promise.race([hent,new Promise(function(r){setTimeout(r,4000)})]);
  // Annoncer, der først placeres efter opslagene er vist, flyttes også på plads.
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){hent.then(function(){setTimeout(function(){try{flytAnnoncer()}catch(e){}},0)})});
})();
