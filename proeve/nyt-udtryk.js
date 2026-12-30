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

  // ---- I denne uge: laves af de opslag, der allerede ligger på siden, så den passer sig selv ----
  var MDR=['januar','februar','marts','april','maj','juni','juli','august','september','oktober','november','december'];
  function dato(t){var m=/(\d{1,2})\.\s*([a-zæøå]+)(?:\s+(\d{4}))?/i.exec(t||'');if(!m)return null;var i=MDR.indexOf(m[2].toLowerCase());return i<0?null:new Date(+(m[3]||0),i,+m[1])}
  function postDato(p){var s=p.querySelector('.fname span');return dato(s&&s.textContent)}
  function idag(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
  function gammel(p){var d=postDato(p);return !!d&&(idag()-d)/864e5>14}

  function punkt(serie,etiket,tekst,under,maal){
    var li=ny('li',under?'nu':''),a=ny('a'),sp=ny('span','',tekst);if(serie)li.setAttribute('data-serie',serie);
    a.href='#'+maal;a.appendChild(ny('small','',etiket));if(under)sp.appendChild(ny('span','',under));a.appendChild(sp);a.insertAdjacentHTML('beforeend',PIL);li.appendChild(a);return li}

  function denneUge(){
    var titel=document.querySelector('.feedcol .page-title');if(!titel||document.querySelector('.ugen'))return;
    var poster=alle('.feedcol>.fpost'),nu=new Date(),boks=ny('section','ugen');boks.setAttribute('aria-label','I denne uge');
    var dage=ny('div','dage');dage.setAttribute('aria-hidden','true');
    ['Man','Tir','Ons','Tor','Fre','Lør','Søn'].forEach(function(x,i){dage.appendChild(ny(i===(nu.getDay()+6)%7?'b':'span','',x))});boks.appendChild(dage);
    // Nyheder: første historie fra det nyeste opslag i hver nyhedsserie, højst 14 dage gammelt.
    var nyt=ny('ul');
    [['clickbait','Lokaludvalget'],['raadhus','Rådhuset'],['kbh','København'],['sport','Sport']].forEach(function(x){
      var p=poster.filter(function(p){return p.getAttribute('data-serie')===x[0]&&!gammel(p)})[0],st=p&&p.querySelector('.story[id]');if(!st)return;
      var k=st.querySelector('summary').cloneNode(true),sm=k.querySelector('small');if(sm)sm.remove();
      nyt.appendChild(punkt(x[0],x[1],k.textContent.trim(),'',st.id))});
    if(nyt.children.length){boks.appendChild(ny('h2','','Nyt'));boks.appendChild(nyt)}
    // Det sker: de næste arrangementer fra guiderne. Højst to pr. dag og tre i alt.
    var fund=[],set={};
    poster.filter(function(p){return p.getAttribute('data-serie')==='guide'&&!gammel(p)}).forEach(function(p){
      var pd=postDato(p);
      alle('.story[id]',p).forEach(function(st){
        var d=dato(st.querySelector('summary').textContent);if(!d||!pd)return;
        d.setFullYear(pd.getFullYear());if(d-pd<-3e10)d.setFullYear(pd.getFullYear()+1);
        if(d<idag())return;
        alle('.story-body p',st).forEach(function(q){
          var b=q.querySelector('strong');if(!b)return;
          var linje=(q.innerHTML.split(/<br\s*\/?>/i)[1]||'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').split(' · '),tid=linje.filter(function(l){return /^Kl\./.test(l.trim())})[0]||'';
          var t=tid.match(/\d{1,2}\.\d{2}/g);if(!t)return;
          var slut=t[t.length-1].split('.');if(+d===+idag()&&(+slut[0]*60+ +slut[1])<=nu.getHours()*60+nu.getMinutes())return;
          fund.push({d:d,start:+t[0],navn:b.textContent.trim(),sted:linje[0].split(',')[0].trim(),tid:tid.trim(),id:st.id})})})});
    fund.sort(function(a,b){return a.d-b.d||a.start-b.start});
    var det=ny('ul'),pr={};
    fund.forEach(function(f){var n=f.navn.replace(/ [–(].*$/,'').toLowerCase();if(set[n]||(pr[+f.d]||0)>=2||det.children.length>=3)return;set[n]=1;pr[+f.d]=(pr[+f.d]||0)+1;
      var om=Math.round((f.d-idag())/864e5),dag=om===0?'I dag':om===1?'I morgen':['Søndag','Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag'][f.d.getDay()]+' '+f.d.getDate()+'. '+MDR[f.d.getMonth()];
      det.appendChild(punkt('guide',dag+' · '+f.tid.replace('Kl.','kl.'),f.navn,f.sted,f.id))});
    if(det.children.length){boks.appendChild(ny('h2','','Det sker'));boks.appendChild(det)}
    var m=ny('a','mere','Se hele kalenderen');m.href=(document.querySelector('.ri[data-k=cal]')||{}).href||'faelleskalender/';boks.appendChild(m);
    titel.insertAdjacentElement('afterend',boks);
  }

  function vaelger(){
    var titel=document.querySelector('.feedcol .page-title');if(!titel||document.querySelector('.vaelg'))return;
    var poster=alle('.feedcol>.fpost'),nav=ny('div','vaelg');nav.setAttribute('role','group');nav.setAttribute('aria-label','Vælg serie');
    function vis(v){
      // Alle: de seneste 14 dage, men altid mindst 6 opslag. En valgt serie: alt, hvad der ligger på forsiden. Resten er i arkivet.
      var h=location.hash.slice(1),e=h&&document.getElementById(h),maal=e&&e.closest('.fpost');
      alle('button',nav).forEach(function(k){k.setAttribute('aria-pressed',String(k.value===v))});
      var synlige=poster.filter(function(p){var ja=v?p.getAttribute('data-serie')===v:!gammel(p)||poster.indexOf(p)<6||p===maal;p.toggleAttribute('data-skjul',!ja);return ja});
      // Mobilannoncer: altid efter første viste opslag og derefter efter hvert tredje.
      alle('.feedcol>.ann-mobil').forEach(function(a,i){var p=synlige[i*3];a.toggleAttribute('data-skjul',!p);if(p)p.insertAdjacentElement('afterend',a)});
    }
    VALG.forEach(function(x){
      if(x[0]&&!poster.some(function(p){return p.getAttribute('data-serie')===x[0]}))return;
      var k=ny('button','',x[1]);k.type='button';k.value=x[0];if(x[0])k.setAttribute('data-serie',x[0]);
      k.onclick=function(){vis(x[0])};nav.appendChild(k)});
    (document.querySelector('.ugen')||titel).insertAdjacentElement('afterend',nav);vis('');
    window.addEventListener('hashchange',function(){vis('')});
  }

  function start(){
    historier(document);
    alle('.fpost').forEach(opslag);
    alle('.feature').forEach(function(f){var h=f.querySelector('.feature-headline'),i=f.querySelector('.segment-sign');
      var s=serie((h?h.textContent:'')+' '+(i?i.alt:''))||(/\/guides\//.test(location.pathname)?'guide':'');if(s)f.setAttribute('data-serie',s)});
    if(/\/tilbud\//.test(location.pathname))document.body.setAttribute('data-serie','tilbud');
    denneUge();
    vaelger();
  }
  function klar(){(window.opslagKlar||Promise.resolve()).then(start,start)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',klar);else klar();
})();
