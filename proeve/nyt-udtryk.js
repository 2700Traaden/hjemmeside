/* 2700-Tråden: nyt udtryk (december 2026). Hører sammen med nyt-udtryk.css.
   Seriefarver, solen der vandrer med, når man bladrer, del-knap og "vælg serie" på forsiden.
   Går noget galt, vises siden bare uden det ekstra. */
(function(){
  var PIL='<svg class="pil" viewBox="0 0 46 26" aria-hidden="true"><path d="M2 13H40M28 2L42 13L28 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var VALG=[['','Alle'],['clickbait','Clickbait'],['raadhus','Djøf’sk'],['kbh','Københavneri'],['guide','Guiden'],['sport','Sport'],['tilbud','Tilbud']];
  // Serien findes ud fra navnet, så nye opslag selv får den rigtige farve.
  function serie(t){t=(t||'').toLowerCase();
    if(/clickbait|lokaludvalg/.test(t))return 'clickbait';
    if(/djøf|rådhus|østfront/.test(t))return 'raadhus';
    if(/københavneri|udland/.test(t))return 'kbh';
    if(/lokalsport/.test(t))return 'sport';
    if(/tilbud/.test(t))return 'tilbud';
    if(/mikrofon/.test(t))return 'mikrofon';
    if(/guide/.test(t))return 'guide';
    return '';}
  function alle(s,r){return [].slice.call((r||document).querySelectorAll(s))}
  function ny(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}

  function historier(rod){alle('.story>summary',rod).forEach(function(s){
    var n=s.firstChild;if(!n||n.nodeType!==3)return;
    var d=n.nodeValue.split(' – ');
    if(d.length>1&&/^\s*UGENS [A-ZÆØÅ ]+$/.test(d[0])){var k=ny('small','',d.shift().trim());n.nodeValue=d.join(' – ');s.insertBefore(k,n)}
  })}

  function del(p,navn,knap){
    // Kun de faste opslag har egen side i del/. Andre deles med et link til stedet på forsiden.
    var url=location.origin+(p.classList.contains('opost')?'/#'+p.id:'/del/'+p.id+'.html');
    if(navigator.share){navigator.share({title:navn+' – 2700-Tråden',url:url}).catch(function(){});return}
    var ok=function(){knap.textContent='Link kopieret';setTimeout(function(){knap.textContent='Del'},2000)};
    if(navigator.clipboard)navigator.clipboard.writeText(url).then(ok,function(){prompt('Kopiér linket:',url)});else prompt('Kopiér linket:',url);
  }

  function opslag(p){
    var b=p.querySelector('.fname b'),strip=p.querySelector('.strip');if(!b||!strip||p.querySelector('.solbar'))return;
    var navn=b.textContent.trim(),s=serie(navn);if(s)p.setAttribute('data-serie',s);
    var fb=p.querySelector('.fcap b');if(fb&&fb.textContent.trim()===navn)fb.hidden=true;
    var m=/^(.+?)( – |: )(.+)$/.exec(navn);
    if(m&&!b.children.length){b.textContent=m[1];b.appendChild(ny('i','',m[3]))}
    var sm=p.querySelector('.all>summary');if(sm)sm.insertAdjacentHTML('beforeend',PIL);
    var antal=strip.children.length,bar=ny('div','solbar'),streg=ny('div','solstreg'),nr=ny('span','nr'),d=ny('button','del','Del');
    streg.setAttribute('aria-hidden','true');streg.appendChild(ny('i'));
    d.type='button';d.setAttribute('aria-label','Del '+navn);d.onclick=function(){del(p,navn,d)};
    bar.appendChild(streg);if(antal>1)bar.appendChild(nr);bar.appendChild(d);
    p.querySelector('.fwrap').insertAdjacentElement('afterend',bar);
    var venter=false;
    function flyt(){venter=false;var max=strip.scrollWidth-strip.clientWidth,f=max>0?Math.min(1,Math.max(0,strip.scrollLeft/max)):0;
      streg.style.setProperty('--p',f.toFixed(3));nr.textContent=(Math.round(f*(antal-1))+1)+'/'+antal}
    strip.addEventListener('scroll',function(){if(!venter){venter=true;requestAnimationFrame(flyt)}},{passive:true});flyt();
  }

  // ---- Forsiden: ugens opslag som karrusel med billeder, resten som tekstlinjer. Passer sig selv efter dato. ----
  var MDR=['januar','februar','marts','april','maj','juni','juli','august','september','oktober','november','december'];
  var UGE=7,MINDST=3,LINJER=10;
  function alder(p){var s=p.querySelector('.fname span'),m=/(\d{1,2})\.\s*([a-zæøå]+)\s+(\d{4})/i.exec(s?s.textContent:'');
    if(!m)return 999;var n=new Date();return Math.round((new Date(n.getFullYear(),n.getMonth(),n.getDate())-new Date(+m[3],MDR.indexOf(m[2].toLowerCase()),+m[1]))/864e5)}

  // Nyhedsserierne får deres første historie som overskrift, de andre deres egen titel.
  function overskrift(p){
    var s=p.getAttribute('data-serie'),st=p.querySelector('.story>summary'),fb=p.querySelector('.fcap b'),t='';
    if(/clickbait|raadhus|kbh|sport/.test(s||'')&&st){var k=st.cloneNode(true),sm=k.querySelector('small');if(sm)sm.remove();t=k.textContent.trim()}
    if(!t&&fb)t=fb.textContent.trim();
    return t||p.querySelector('.fname b').textContent.trim()}

  function karrusel(titel,poster){
    var top=ny('div','kartop'),streg=ny('div','solstreg'),nr=ny('span','nr'),l=ny('button','karpil','‹'),r=ny('button','karpil','›'),bane=ny('div','bane');
    streg.setAttribute('aria-hidden','true');streg.appendChild(ny('i'));l.type=r.type='button';l.setAttribute('aria-label','Forrige opslag');r.setAttribute('aria-label','Næste opslag');
    top.appendChild(streg);top.appendChild(nr);top.appendChild(l);top.appendChild(r);
    bane.tabIndex=0;bane.setAttribute('role','group');bane.setAttribute('aria-label','Ugens opslag');
    titel.insertAdjacentElement('afterend',top);top.insertAdjacentElement('afterend',bane);
    poster.forEach(function(p){
      var kort=p.querySelectorAll('.strip>.card'),bar=p.querySelector('.solbar');
      if(bar){var v=ny('button','visalle',kort.length>1?'Se alle '+kort.length+' billeder':'Se billedet');v.type='button';v.onclick=function(){kort[0].click()};bar.insertBefore(v,bar.firstChild)}
      bane.appendChild(p)});
    function trin(){return poster.length>1?poster[1].offsetLeft-poster[0].offsetLeft:1}
    function flyt(){var max=bane.scrollWidth-bane.clientWidth,f=max>0?Math.min(1,Math.max(0,bane.scrollLeft/max)):0;
      streg.style.setProperty('--p',f.toFixed(3));nr.textContent=(Math.round(f*(poster.length-1))+1)+'/'+poster.length;l.disabled=f<.01;r.disabled=f>.99||max<=0}
    var venter=false;bane.addEventListener('scroll',function(){if(!venter){venter=true;requestAnimationFrame(function(){venter=false;flyt()})}},{passive:true});
    l.onclick=function(){bane.scrollBy({left:-trin(),behavior:'smooth'})};r.onclick=function(){bane.scrollBy({left:trin(),behavior:'smooth'})};
    window.addEventListener('resize',flyt);flyt();
    return bane;
  }

  function linje(p){
    var b=p.querySelector('.fname b').cloneNode(true),i=b.querySelector('i'),k=ny('button','rk'),sp=ny('span','',overskrift(p));if(i)i.remove();
    k.type='button';k.setAttribute('aria-expanded','false');
    k.appendChild(ny('small','',b.textContent.trim()+' · '+p.querySelector('.fname span').textContent.replace(/\s+\d{4}$/,'')));
    k.appendChild(sp);k.insertAdjacentHTML('beforeend',PIL);
    k.onclick=function(){aabn(p,!p.classList.contains('aaben'))};
    p.classList.add('raekke');p.insertBefore(k,p.firstChild)}
  function aabn(p,ja){p.classList.toggle('aaben',ja);p.querySelector('.rk').setAttribute('aria-expanded',String(ja))}

  function forside(){
    var titel=document.querySelector('.feedcol .page-title');if(!titel||document.querySelector('.bane'))return;
    var poster=alle('.feedcol>.fpost'),nye=poster.filter(function(p,i){return i<MINDST||alder(p)<UGE}),gamle=poster.filter(function(p){return nye.indexOf(p)<0});
    var bane=karrusel(titel,nye),h=ny('h2','tidl','Tidligere opslag'),nav=ny('div','vaelg');
    nav.setAttribute('role','group');nav.setAttribute('aria-label','Vælg serie');
    bane.insertAdjacentElement('afterend',h);h.insertAdjacentElement('afterend',nav);
    gamle.forEach(linje);
    function maal(){var e=location.hash.length>1&&document.getElementById(location.hash.slice(1));return e?e.closest('.fpost'):null}
    function vis(v){
      alle('button',nav).forEach(function(k){k.setAttribute('aria-pressed',String(k.value===v))});
      var m=maal();gamle.forEach(function(p,i){var ja=v?p.getAttribute('data-serie')===v:i<LINJER||p===m;p.toggleAttribute('data-skjul',!ja)});
    }
    VALG.forEach(function(x){
      if(x[0]&&!gamle.some(function(p){return p.getAttribute('data-serie')===x[0]}))return;
      var k=ny('button','',x[1]);k.type='button';k.value=x[0];if(x[0])k.setAttribute('data-serie',x[0]);
      k.onclick=function(){vis(x[0])};nav.appendChild(k)});
    // Et link til et bestemt opslag (fx /#lu1102) finder og åbner det, også når det er en linje.
    function fraLink(){var m=maal();if(m&&gamle.indexOf(m)>=0){vis('');aabn(m,true)}}
    vis('');fraLink();window.addEventListener('hashchange',fraLink);
  }

  function start(){
    historier(document);
    alle('.fpost').forEach(opslag);
    alle('.feature').forEach(function(f){var h=f.querySelector('.feature-headline'),i=f.querySelector('.segment-sign');
      var s=serie((h?h.textContent:'')+' '+(i?i.alt:''))||(/\/guides\//.test(location.pathname)?'guide':'');if(s)f.setAttribute('data-serie',s)});
    if(/\/tilbud\//.test(location.pathname))document.body.setAttribute('data-serie','tilbud');
    forside();
  }
  function klar(){(window.opslagKlar||Promise.resolve()).then(start,start)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',klar);else klar();
})();
