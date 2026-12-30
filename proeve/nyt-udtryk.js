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
    if(d.length>1&&d[0]===d[0].toUpperCase()&&/[A-ZÆØÅ]{3}/.test(d[0])){var k=ny('small','',d.shift().trim());n.nodeValue=d.join(' – ');s.insertBefore(k,n)}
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

  function vaelger(){
    var titel=document.querySelector('.feedcol .page-title');if(!titel||document.querySelector('.vaelg'))return;
    var poster=alle('.feedcol>.fpost'),nav=ny('div','vaelg');nav.setAttribute('role','group');nav.setAttribute('aria-label','Vælg serie');
    function vis(v){
      alle('button',nav).forEach(function(k){k.setAttribute('aria-pressed',String(k.value===v))});
      var synlige=poster.filter(function(p){var ja=!v||p.getAttribute('data-serie')===v;p.toggleAttribute('data-skjul',!ja);return ja});
      // Mobilannoncer: altid efter første viste opslag og derefter efter hvert tredje.
      alle('.feedcol>.ann-mobil').forEach(function(a,i){var p=synlige[i*3];a.toggleAttribute('data-skjul',!p);if(p)p.insertAdjacentElement('afterend',a)});
    }
    VALG.forEach(function(x){
      if(x[0]&&!poster.some(function(p){return p.getAttribute('data-serie')===x[0]}))return;
      var k=ny('button','',x[1]);k.type='button';k.value=x[0];if(x[0])k.setAttribute('data-serie',x[0]);
      k.onclick=function(){vis(x[0])};nav.appendChild(k)});
    titel.insertAdjacentElement('afterend',nav);vis('');
    window.addEventListener('hashchange',function(){vis('')});
  }

  function start(){
    historier(document);
    alle('.fpost').forEach(opslag);
    alle('.feature').forEach(function(f){var h=f.querySelector('.feature-headline'),i=f.querySelector('.segment-sign');
      var s=serie((h?h.textContent:'')+' '+(i?i.alt:''))||(/\/guides\//.test(location.pathname)?'guide':'');if(s)f.setAttribute('data-serie',s)});
    if(/\/tilbud\//.test(location.pathname))document.body.setAttribute('data-serie','tilbud');
    vaelger();
  }
  function klar(){(window.opslagKlar||Promise.resolve()).then(start,start)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',klar);else klar();
})();
