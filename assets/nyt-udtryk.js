/* 2700-Tråden: nyt udtryk (december 2026). Hører sammen med nyt-udtryk.css.
   Seriefarver, solen der vandrer med, når man bladrer, del-knap og "vælg serie" på forsiden.
   Går noget galt, vises siden bare uden det ekstra. */
(function(){
  var ROD=(document.currentScript&&document.currentScript.src||location.href).replace(/assets\/nyt-udtryk\.js.*$/,'');
  var PIL='<svg class="pil" viewBox="0 0 46 26" aria-hidden="true"><path d="M2 13H40M28 2L42 13L28 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Segmenterne i undermenuen under Overblik. Adressen er fx 2700traaden.dk/?serie=clickbait
  var SEGMENTER=[
    ['clickbait','Clickbait fra Lokaludvalget','clickbait',/clickbait/i],
    ['djoefsk','Fra djøf’sk til dansk','raadhus',/djøf/i],
    ['koebenhavneri','Det rene københavneri','kbh',/københavneri/i],
    ['ugeguiden','Ugeguiden','guide',/^(ugeguiden|guide til)/i],
    ['weekendguiden','Weekendguiden','guide',/^weekendguiden/i],
    ['maanedsguiden','Månedsguiden','guide',/^månedsguiden/i],
    ['lokalsporten','Lokalsporten Kort','sport',/lokalsport/i],
    ['mikrofonholderi','Mikrofonholderi','mikrofon',/mikrofon/i]];
  // Serien findes ud fra navnet, så nye opslag selv får den rigtige farve.
  function serie(t){t=(t||'').toLowerCase();
    if(/clickbait|lokaludvalg/.test(t))return 'clickbait';
    if(/djøf|rådhus|østfront/.test(t))return 'raadhus';
    if(/københavneri|udland/.test(t))return 'kbh';
    if(/lokalsport/.test(t))return 'sport';
    if(/tilbud|2700 deals/.test(t))return 'tilbud';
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
    var s=p.getAttribute('data-serie'),st=p.querySelector('.story>summary,.historie>h3'),fb=p.querySelector('.fcap b'),t='';
    if(/clickbait|raadhus|kbh|sport/.test(s||'')&&st){var k=st.cloneNode(true),sm=k.querySelector('small');if(sm)sm.remove();t=k.textContent.trim()}
    if(!t&&fb)t=fb.textContent.trim();
    return t||p.querySelector('.fname b').textContent.trim()}

  // Hele teksten på én gang: fold-ud-historierne laves om til almindelige afsnit med overskrift.
  function foldUd(p){
    alle('.story',p).forEach(function(s){
      var d=ny('section','historie'),h=ny('h3'),o=s.querySelector('summary'),k=s.querySelector('.story-body');if(s.id)d.id=s.id;
      while(o.firstChild)h.appendChild(o.firstChild);d.appendChild(h);if(k)d.appendChild(k);s.replaceWith(d)});
    var a=p.querySelector('details.all');if(!a)return;
    var t=ny('div','helt'),i=a.querySelector('.alle');if(i)t.appendChild(i);a.replaceWith(t)}

  // Forsiderne i karrusellen: de to seneste hentes straks, resten når siden er klar. Fejler et billede, prøves det igen.
  function billede(p,nu){var b=p.querySelector('.strip>.card img');if(!b)return;
    var forsoeg=0,src=b.getAttribute('src');
    function igen(){if(forsoeg>=3)return;forsoeg++;setTimeout(function(){b.src=src+(src.indexOf('?')<0?'?':'&')+'igen='+Date.now()},forsoeg*800)}
    function hent(){b.loading='eager'}
    b.addEventListener('error',igen);if(b.complete&&!b.naturalWidth&&b.loading!=='lazy')igen();
    if(nu)hent();else if(document.readyState==='complete')hent();else window.addEventListener('load',hent)}

  function karrusel(titel,poster,segment){
    var top=ny('div','kartop'),dage=ny('div','dage'),sol=ny('i','sol'),l=ny('button','karpil','‹'),r=ny('button','karpil','›'),bane=ny('div','bane');
    var tip=ny('p','tip','Tryk på et opslag for at læse det'),laes=ny('div','laes');
    l.type=r.type='button';l.setAttribute('aria-label','Ældre opslag');r.setAttribute('aria-label','Nyere opslag');
    // Ugen går altid fra mandag til søndag. Det nyeste opslag står forrest, og man swiper tilbage i dagene.
    // Kommer man forbi mandag, viser linjen ugen før, og overskriften skifter til "Sidste uge".
    var h1=titel.querySelector('h1'),idag=(new Date().getDay()+6)%7,vist=null,knap=[];
    var plads=poster.map(function(p,i){if(segment)return {uge:0,dag:i};var x=alder(p)-idag,u=x>0?Math.ceil(x/7):0;return {uge:u,dag:Math.min(6,idag-alder(p)+7*u)}});
    // Et enkelt segment viser datoerne på opslagene i stedet for ugedagene.
    var kol=segment?poster.map(function(p){return p.querySelector('.fname span').textContent.replace(/^(\d+\. [a-zæøå]{3}).*/i,'$1')}):['Man','Tir','Ons','Tor','Fre','Lør','Søn'];
    dage.style.setProperty('--kol',kol.length);
    kol.forEach(function(navn,n){
      var k=ny('button','',navn);k.type='button';k.onclick=function(){for(var i=poster.length-1;i>=0;i--)if(plads[i].uge===vist&&plads[i].dag===n){til(i);return}};
      knap.push(k);dage.appendChild(k)});
    function visUge(u){if(u===vist)return;vist=u;if(segment)return;
      if(h1)h1.textContent=u===0?'I denne uge':u===1?'Sidste uge':'Tidligere';
      knap.forEach(function(k,n){k.textContent=u===0&&n===idag?'I dag':['Man','Tir','Ons','Tor','Fre','Lør','Søn'][n];
        k.classList.toggle('idag',u===0&&n===idag);
        k.disabled=!plads.some(function(x){return x.uge===u&&x.dag===n})})}
    dage.appendChild(sol);top.appendChild(l);top.appendChild(dage);top.appendChild(r);
    bane.setAttribute('role','group');bane.setAttribute('aria-label','Ugens opslag');
    titel.insertAdjacentElement('afterend',top);top.insertAdjacentElement('afterend',bane);bane.insertAdjacentElement('afterend',tip);tip.insertAdjacentElement('afterend',laes);

    var paneler=poster.map(function(p,i){
      var kort=p.querySelectorAll('.strip>.card'),bar=p.querySelector('.solbar'),pa=ny('div','panel'),h=ny('div','panelbund'),luk=ny('button','luk','Luk');
      foldUd(p);pa.hidden=true;pa.setAttribute('data-til',p.id);if(p.hasAttribute('data-serie'))pa.setAttribute('data-serie',p.getAttribute('data-serie'));
      var v=ny('button','visalle',kort.length>1?'Se alle '+kort.length+' billeder':'Se billedet');v.type=luk.type='button';
      v.onclick=function(){fri=true;kort[0].click();fri=false};luk.onclick=function(){vis(-1);bane.scrollIntoView({behavior:'smooth',block:'center'})};
      h.appendChild(v);if(bar)h.appendChild(bar.querySelector('.del'));h.appendChild(luk);
      ['.fhead','.fcap','.helt'].forEach(function(s){var e=p.querySelector(s);if(e)pa.appendChild(e)});
      pa.insertBefore(h,pa.querySelector('.fcap'));
      if(bar)bar.remove();
      var k=kort[0];k.tabIndex=0;k.setAttribute('role','button');k.setAttribute('aria-expanded','false');k.setAttribute('aria-label','Læs: '+overskrift(pa));
      k.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tryk(i)}});
      bane.appendChild(p);laes.appendChild(pa);return pa});
    // Luft efter det seneste opslag, så det kan stå i midten. Et rigtigt element, for Safari springer tomme ::after over.
    var luft=ny('div','luft','\u00a0');luft.setAttribute('aria-hidden','true');bane.appendChild(luft);
    poster.forEach(function(p,i){billede(p,i>=poster.length-2)});
    var aaben=-1,fri=false;
    function vis(i){aaben=i;paneler.forEach(function(x,j){x.hidden=j!==i;poster[j].classList.toggle('valgt',j===i);poster[j].querySelector('.card').setAttribute('aria-expanded',String(j===i))});tip.hidden=i>=0;flyt()}
    function tryk(i){if(aaben===i){vis(-1);return}vis(i);til(i);
      // Vis begyndelsen af teksten, så man kan se, at der er sket noget.
      setTimeout(function(){var t=laes.getBoundingClientRect().top,h=window.innerHeight;if(t>h*.55)window.scrollBy({top:t-h*.35,behavior:'smooth'})},60)}
    bane.addEventListener('click',function(e){if(fri)return;var c=e.target.closest('.card');if(!c)return;e.stopPropagation();e.preventDefault();tryk(poster.indexOf(c.closest('.fpost')))},true);

    function max(){return bane.scrollWidth-bane.clientWidth}
    function pos(i){var p=poster[i];return Math.max(0,Math.min(max(),p.getBoundingClientRect().left-bane.getBoundingClientRect().left+bane.scrollLeft+p.offsetWidth/2-bane.clientWidth/2))}
    // Hvilket opslag man står ved, også midt mellem to. På brede skærme vises flere ad gangen, og så bruges andelen.
    function sted(){var m=max(),n=poster.length,x=bane.scrollLeft,i;if(m<=0||n<2)return n-1;
      for(i=0;i<n-1;i++)if(pos(i+1)-pos(i)<4)return Math.min(1,Math.max(0,x/m))*(n-1);
      for(i=0;i<n-1;i++)if(x<=pos(i+1))return i+Math.max(0,x-pos(i))/(pos(i+1)-pos(i));
      return n-1}
    function til(i){bane.scrollTo({left:pos(i),behavior:'smooth'})}
    function flyt(){
      var s=sted(),i=Math.floor(s),n=Math.min(i+1,poster.length-1),nu=plads[Math.round(s)],
          d=plads[i].uge===plads[n].uge?plads[i].dag+(plads[n].dag-plads[i].dag)*(s-i):nu.dag;
      her=Math.round(s);visUge(nu.uge);sol.style.left=((d+.5)/kol.length*100)+'%';knap.forEach(function(k,n){k.classList.toggle('nu',n===nu.dag)});l.disabled=bane.scrollLeft<4;r.disabled=bane.scrollLeft>max()-4}
    var venter=false,ro,her=poster.length-1;
    bane.addEventListener('scroll',function(){
      if(!venter){venter=true;requestAnimationFrame(function(){venter=false;flyt()})}
      // Teksten følger med, når man swiper videre med et opslag åbent.
      clearTimeout(ro);ro=setTimeout(function(){var i=Math.round(sted());if(aaben>=0&&aaben!==i)vis(i)},180)},{passive:true});
    function skridt(){return poster.length>1?poster[1].offsetLeft-poster[0].offsetLeft:0}
    l.onclick=function(){bane.scrollBy({left:-skridt(),behavior:'smooth'})};r.onclick=function(){bane.scrollBy({left:skridt(),behavior:'smooth'})};
    bane.scrollLeft=max();
    // Bliv ved det samme opslag, når vinduet ændrer størrelse eller telefonen vendes.
    window.addEventListener('resize',function(){bane.scrollLeft=pos(her);flyt()});flyt();
    return {slut:laes,aabn:function(p){var i=poster.indexOf(p);vis(i);bane.scrollLeft=pos(i)}};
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
    var poster=alle('.feedcol>.fpost'),v=/[?&]serie=([a-z]+)/.exec(location.search),seg=v&&SEGMENTER.filter(function(x){return x[0]===v[1]})[0];
    if(seg){
      var kun=poster.filter(function(p){return seg[3].test(p.querySelector('.fname b').textContent.trim())});
      if(kun.length){
        poster.forEach(function(p){if(kun.indexOf(p)<0)p.remove()});poster=kun;
        titel.querySelector('h1').textContent=seg[1];titel.parentNode.setAttribute('data-serie',seg[2]);document.title=seg[1]+' – 2700-Tråden';
      }else seg=null}
    var nye=poster.filter(function(p,i){return seg?i<5:i<MINDST||alder(p)<UGE}),gamle=poster.filter(function(p){return nye.indexOf(p)<0});
    var kar=karrusel(titel,nye.slice().reverse(),seg),h=ny('h2','tidl','Tidligere opslag');
    if(gamle.length)kar.slut.insertAdjacentElement('afterend',h);
    gamle.forEach(function(p,i){linje(p);foldUd(p);if(!seg&&i>=LINJER)p.setAttribute('data-skjul','')});
    // Et link til et bestemt opslag (fx /#lu1102) finder og åbner det, også når det er en linje.
    function maal(){var e=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(!e)return null;var pa=e.closest('.panel');return pa?document.getElementById(pa.getAttribute('data-til')):e.closest('.fpost')}
    function fraLink(){var m=maal();if(m&&nye.indexOf(m)>=0)kar.aabn(m);if(m&&gamle.indexOf(m)>=0){m.removeAttribute('data-skjul');aabn(m,true)}}
    fraLink();window.addEventListener('hashchange',fraLink);
  }

  // ---- Undermenuer under Overblik og Fælleskalender: folder sig ud i selve menuen. Tråden løber ned langs punkterne, og solen følger musen. ----
  function undermenu(){
    var q=new URLSearchParams(location.search),kal=/\/faelleskalender\//.test(location.pathname);
    var MENU=[
      {k:'home',navn:'Segmenter i Overblik',alt:'Hele overblikket',felt:'serie',her:!!document.querySelector('.bane'),punkter:SEGMENTER.map(function(x){return [x[0],x[1],x[2]]})},
      {k:'cal',navn:'Vælg slags i kalenderen',alt:'Hele kalenderen',felt:'vis',her:kal,punkter:GRUPPER.slice(0,9).map(function(x){return [x[0],x[1],'']})},
      {k:'guides',navn:'Guider',alt:'Alle guider',mappe:true,her:/\/guides\//.test(location.pathname),punkter:GUIDER.map(function(x){return [x[0],x[1],'']})},
      {k:'kunst',navn:'Lokal kunst',alt:'',mappe:true,her:/\/kunst\//.test(location.pathname),vist:sideVist('galleri'),punkter:KUNST.map(function(x){return [x[0],x[1],'']})},
      {k:'tilbud',navn:'Tilbud',alt:'Alle tilbud',mappe:true,her:/\/tilbud\//.test(location.pathname),vist:sideVist(''),punkter:TILBUD.map(function(x){return [x[0],x[1],'']})}];
    function lav(hjem,m,titel){var u=ny('div','under'),base=hjem.getAttribute('href').replace(/[?#].*$/,''),valgt=m.her?('vist' in m?m.vist:m.mappe?guideVist():q.get(m.felt)||''):null,sol=ny('i','usol'),nu=null;
      u.setAttribute('role','group');u.setAttribute('aria-label',m.navn);u.appendChild(sol);
      function til(a){sol.style.top=a?(a.offsetTop+a.offsetHeight/2)+'px':'0px';u.classList.toggle('start',!a)}
      function punkt(id,navn,s){var a=ny('a','',navn);a.href=base+(id&&id!=='galleri'?m.mappe?id+'/':'?'+m.felt+'='+id:'');if(s)a.setAttribute('data-serie',s);
        if(id===valgt){a.setAttribute('aria-current','true');nu=a}
        a.addEventListener('mouseenter',function(){til(a)});a.addEventListener('focus',function(){til(a)});u.appendChild(a)}
      if(titel){punkt('',titel,'');if(titel!==m.alt)u.querySelector('a').className='navn'}
      m.punkter.forEach(function(x){punkt(x[0],x[1],x[2])});
      u.addEventListener('mouseleave',function(){u.hjem()});u.hjem=function(){til(nu||(titel!==m.alt?u.querySelector('a'):null))};u.hjem();return u}
    // Computer: navnet, og ved Overblik og Kalender også undergrupperne, kommer frem i en boks ved siden af ikonet.
    var rail=document.querySelector('nav.rail');
    if(rail){var vent=0;
      // Menuen begynder under toppen og følger med op, når man ruller ned.
      var hoved=document.querySelector('header.mast,header.masthead'),foelg=function(){rail.style.top=(hoved?Math.max(0,Math.round(hoved.getBoundingClientRect().bottom)):0)+'px'};
      window.addEventListener('scroll',foelg,{passive:true});window.addEventListener('resize',foelg);window.addEventListener('load',foelg);foelg();
      alle('.ri',rail).forEach(function(a){
        var k=a.getAttribute('data-k'),s=a.querySelector('span'),navn=s?s.textContent:a.getAttribute('aria-label')||'';
        var m=MENU.filter(function(x){return x.k===k})[0],d=lav(a,m||{navn:navn,felt:'',her:false,punkter:[]},navn);
        // Uden mus står et kort navn under ikonet i stedet for boksen.
        if(s&&window.matchMedia('(hover:none)').matches)s.textContent={cal:'Kalender',guides:'Guiden',kunst:'Kunst',tilbud:'Tilbud',meme:'Memes',info:'Om'}[k]||navn;
        if(!m){d.classList.add('ene');d.querySelector('a').tabIndex=-1}
        if(k)d.setAttribute('data-k',k);a.insertAdjacentElement('afterend',d);d.ejer=a});
      var lister=function(){return alle('.under',rail)};
      var luk=function(){clearTimeout(vent);rail.classList.remove('udfoldet');lister().forEach(function(x){x.classList.remove('aaben')})};
      var skift=function(a){var d=lister().filter(function(x){return x.ejer===a})[0];luk();if(!d)return;
        var n=d.querySelector('.navn'),t=a.offsetTop+a.offsetHeight/2-n.offsetTop-n.offsetHeight/2;d.style.top=Math.max(8,Math.min(t,rail.clientHeight-d.offsetHeight-8))+'px';
        rail.classList.add('udfoldet');d.classList.add('aaben');d.hjem()};
      alle('.ri',rail).forEach(function(a){
        a.addEventListener('mouseenter',function(){clearTimeout(vent);
          // Lille pause, så man kan gå på skrå over til undermenuen uden at ramme nabopunktet.
          if(rail.querySelector('.under.aaben:not(.ene)'))vent=setTimeout(function(){skift(a)},200);else skift(a)});
        a.addEventListener('focus',function(){skift(a)})});
      lister().forEach(function(d){d.addEventListener('mouseenter',function(){clearTimeout(vent)})});
      rail.addEventListener('mouseleave',luk);
      rail.addEventListener('focusout',function(e){if(!rail.contains(e.relatedTarget)&&!rail.matches(':hover'))luk()})}
    // Mobil: ét tryk på ikonet åbner en boks over menuen med navnet og undergrupperne. Næste tryk går til siden.
    // Ikoner uden undergrupper (Memes og Om) går direkte til siden.
    var bar=document.querySelector('nav.tabbar');if(!bar)return;
    var NAVNE={home:'Overblik',cal:'Fælleskalender',guides:'2700 Guiden',kunst:'Lokal kunst',tilbud:'Tilbud 2700'},bokse=[];
    function lukAlle(){bokse.forEach(function(x){x.u.hidden=true;x.t.setAttribute('aria-expanded','false');x.t.classList.remove('vist')});bar.classList.remove('aaben')}
    MENU.forEach(function(m){
      var t=bar.querySelector('.ri[data-k='+m.k+']');if(!t)return;
      var u=lav(t,m,NAVNE[m.k]);u.className+=' mobil';u.setAttribute('data-k',m.k);u.hidden=true;
      if(m.punkter.length>6)u.classList.add('lang');
      var kryds=ny('button','kryds');kryds.type='button';kryds.setAttribute('aria-label','Luk');kryds.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 4 20 20M20 4 4 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
      kryds.onclick=function(){lukAlle();t.focus()};u.insertBefore(kryds,u.firstChild);
      document.body.appendChild(u);t.setAttribute('aria-expanded','false');bokse.push({t:t,u:u});
      t.addEventListener('click',function(e){
        var aaben=!u.hidden;if(aaben&&!m.her)return;
        e.preventDefault();e.stopPropagation();lukAlle();if(aaben)return;
        u.style.bottom=bar.offsetHeight-1+'px';u.hidden=false;u.scrollTop=0;u.style.setProperty('--hoej',u.scrollHeight+'px');t.setAttribute('aria-expanded','true');t.classList.add('vist');bar.classList.add('aaben');u.hjem()})});
    // pointerdown, fordi Safari på iPhone ikke melder klik på almindelig tekst.
    document.addEventListener('pointerdown',function(e){if(!e.target.closest('.under.mobil,nav.tabbar'))lukAlle()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')lukAlle()});
    window.addEventListener('pagehide',lukAlle);
  }

  // ---- Kalenderen i højre kolonne (kun på computer). Samme ark som Fælleskalenderen. ----
  var ARK='https://docs.google.com/spreadsheets/d/1PWLmtu42SbQSfXVM2TlnvUH8TZwIJMstVzK55UTZTmA/gviz/tq?tqx=out:csv&gid=1471785629';
  function csv(t){var ud=[],l=[],f='',q=false,i,c;
    for(i=0;i<t.length;i++){c=t[i];
      if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"')q=true;else if(c===','){l.push(f);f=''}else if(c==='\n'){l.push(f);ud.push(l);l=[];f=''}else if(c!=='\r')f+=c}
    if(f||l.length){l.push(f);ud.push(l)}return ud}
  var UGED=['Søndag','Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag'];
  function idagNu(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
  function tolk(rk,a,b,c,d,e,f,g){var idag=idagNu();
    return rk.map(function(x){var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec((x[a]||'').trim()),u=/(\d{1,2})[.:](\d{2})/.exec(x[b]||''),l=(x[e]||'').trim();
      return m&&x[c]&&{d:new Date(+m[3],m[2]-1,+m[1]),min:u?u[1]*60+ +u[2]:-1,tid:u?u[1]+'.'+u[2]:'',navn:x[c].trim(),sted:(x[d]||'').split(',')[0].trim(),link:/^https?:\/\//.test(l)?l:'',tekst:(x[f]||'').trim(),
        slags:(x[g]||'').split(',').map(function(s){s=s.trim();return /demokrati/i.test(s)?'Lokalsamfund':s}).filter(Boolean)}})
      .filter(function(x){return x&&x.d>=idag}).sort(function(x,y){return x.d-y.d||x.min-y.min})}
  function hentArk(){return fetch(ARK,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
      var rk=csv(t),h=rk.shift().map(function(x){return x.trim().toLowerCase()}),k=function(n){return h.indexOf(n)};
      return tolk(rk,k('dato'),k('tidspunkt'),k('arrangementets navn'),k('sted'),k('link til begivenhed'),k('kort beskrivelse'),k('arrangementstype'))})}
  function forbi(x){var n=new Date();return +x.d===+idagNu()&&x.min>=0&&x.min<n.getHours()*60+n.getMinutes()}

  // Månedsbladet. valg.d er den valgte dag; aendret() kaldes, når den skifter.
  function maanedsblad(md,alle_,valg,aendret){
    var idag=idagNu(),vist=new Date(idag.getFullYear(),idag.getMonth(),1);
    function tegn(){md.textContent='';
      var alt=alle_(),top=ny('div','mtop'),f=ny('button','','‹'),n=ny('button','','›'),g=ny('div','mgit');f.type=n.type='button';f.setAttribute('aria-label','Forrige måned');n.setAttribute('aria-label','Næste måned');
      f.disabled=vist<=idag;f.onclick=function(){vist.setMonth(vist.getMonth()-1);tegn()};n.onclick=function(){vist.setMonth(vist.getMonth()+1);tegn()};
      top.appendChild(ny('b','',MDR[vist.getMonth()]+' '+vist.getFullYear()));top.appendChild(f);top.appendChild(n);md.appendChild(top);
      'M T O T F L S'.split(' ').forEach(function(x){g.appendChild(ny('i','',x))});
      for(var t=(vist.getDay()+6)%7;t--;)g.appendChild(ny('span'));
      for(var q=1,sl=new Date(vist.getFullYear(),vist.getMonth()+1,0).getDate();q<=sl;q++)(function(q){
        var dt=new Date(vist.getFullYear(),vist.getMonth(),q),an=alt.filter(function(x){return +x.d===+dt}).length,kn=ny('button','',String(q));kn.type='button';
        if(+dt===+idag)kn.className='idag';if(valg.d&&+dt===+valg.d)kn.className+=' valgt';
        if(!an)kn.disabled=true;else{kn.setAttribute('aria-label',q+'. '+MDR[vist.getMonth()]+', '+an+(an===1?' arrangement':' arrangementer'));kn.onclick=function(){valg.d=valg.d&&+valg.d===+dt?null:dt;tegn();aendret()}}
        g.appendChild(kn)})(q);
      md.appendChild(g)}
    tegn();return tegn}
  function dagtal(d){var v=ny('div','evd');v.appendChild(ny('small','',+d===+idagNu()?'I dag':UGED[d.getDay()]));v.appendChild(ny('b','',d.getDate()+'.'));return v}
  function begivenhed(x,tag){var r=ny(x.link?'a':'div',tag);if(x.link){r.href=x.link;r.target='_blank';r.rel='noopener'}
    r.appendChild(ny('strong','',x.navn));r.appendChild(ny('span','',(x.tid?'Kl. '+x.tid+' · ':'')+x.sted));return r}

  // Kalenderen i højre kolonne på forsiden (kun på computer).
  function kalender(){
    var boks=document.querySelector('.kal');if(!boks||!window.matchMedia('(min-width:1000px)').matches||boks.getAttribute('data-hentet'))return;
    boks.setAttribute('data-hentet','1');
    hentArk().then(function(alt){if(!alt.length)return;
      var dg=boks.querySelector('.dagens'),valg={d:null};
      function liste(){dg.textContent='';
        // Uden valgt dag: de næste tre, der ikke er begyndt endnu.
        (valg.d?alt.filter(function(x){return +x.d===+valg.d}):alt.filter(function(x){return !forbi(x)}).slice(0,3)).forEach(function(x){
          var r=ny('div','ev');r.appendChild(dagtal(x.d));r.appendChild(begivenhed(x,'evt'));dg.appendChild(r)})}
      maanedsblad(boks.querySelector('.maaned'),function(){return alt},valg,liste);liste();boks.hidden=false;
    }).catch(function(){})
  }

  // ---- Undersiderne ----
  var forsideLofte;
  function forsiden(){return forsideLofte||(forsideLofte=fetch(ROD+'index.html').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){return new DOMParser().parseFromString(t,'text/html')}))}
  function fuldSti(s){return new URL(s,ROD+'index.html').href}
  function valgrad(navn,punkter,vis){var n=ny('div','valg');n.setAttribute('role','group');n.setAttribute('aria-label',navn);
    function saet(v){alle('button',n).forEach(function(k){k.setAttribute('aria-pressed',String(k.value===v))});vis(v)}
    punkter.forEach(function(x){var k=ny('button','',x[1]);k.type='button';k.value=x[0];if(x[2])k.setAttribute('data-serie',x[2]);k.onclick=function(){saet(x[0])};n.appendChild(k)});
    n.saet=saet;return n}

  // Undergrupperne i kalenderen. Børn, voksne, sport og lokalsamfund kommer fra arket. Resten findes ud fra ordene i arrangementet.
  function harSlags(s){return function(x){return x.slags.indexOf(s)>=0}}
  var GRUPPER=[
    ['boern','Børn',harSlags('Børnekultur')],
    ['voksne','Voksne',harSlags('Voksenkultur')],
    ['musik','Musik',function(x){return /koncert|musik|music|jazz|blues|\bkor|sang|synge|opera|band\b|rytmik|\bfeat\b|solo|klaver/i.test(x.navn)||/koncert|jazz|blues|spiller op/i.test(x.tekst)}],
    ['sport','Sport',harSlags('Sport')],
    ['krea','Krea',function(x){return /strik|broderi|drejekursus|keramik|værksted|krea|grafik|hækl|repair|workshop|tegne|male(kursus|aften)/i.test(x.navn)&&!/korworkshop/i.test(x.navn)}],
    ['natur','Natur',function(x){return x.slags.indexOf('Sport')<0&&/\bmosen?\b|mosetræf|\bnatur(?!videnskab|akse)|fugle|edderkop|flagermus|skovtur|gåtur|biodiversitet|hestefold/i.test(x.navn+' '+x.tekst)}],
    ['film','Film og bøger',function(x){return /film|biograf|bio[A-ZG]|tumlingebio|bogshow|bogklub|bøger|litter|læse|forfatter/i.test(x.navn)}],
    ['kirke','I kirkerne',function(x){return x.slags.indexOf('Sport')<0&&(/kirke|sognehus/i.test(x.sted)||/gudstjeneste|andagt|højmesse/i.test(x.navn))}],
    ['lokalsamfund','Lokalsamfund',harSlags('Lokalsamfund')],
    ['loppemarked','Loppemarked',harSlags('Loppemarked')]];

  // Fælleskalenderen: listen til venstre, månedsblad, søgning og ugens guide til højre.
  function kalenderside(){
    var w=document.querySelector('.cal-wrap');if(!w)return;
    var ind=w.querySelector('.submit'),ks=ny('div','kside'),li=ny('div','kliste'),hj=ny('div','khoejre'),md=ny('div','maaned'),so=ny('input','ksoeg'),gu=ny('a','kguide'),valg={d:null},alt=[],gruppe=null,maks=25,h1=document.querySelector('.page-title h1'),titel=h1?h1.textContent:'';
    so.type='search';so.placeholder='Søg i kalenderen';so.setAttribute('aria-label','Søg i kalenderen');
    hj.appendChild(md);hj.appendChild(so);if(ind){ind.className='kindsend';ind.textContent='Send et arrangement ind';hj.appendChild(ind)}
    var chips=ny('div');w.textContent='';w.appendChild(chips);ks.appendChild(li);ks.appendChild(hj);w.appendChild(ks);gu.hidden=true;hj.appendChild(gu);
    li.appendChild(ny('p','tip','Henter kalenderen…'));
    function passer(x){var q=so.value.trim().toLowerCase();return (!gruppe||gruppe[2](x))&&(!q||(x.navn+' '+x.sted+' '+x.tekst).toLowerCase().indexOf(q)>=0)}
    function liste(){li.textContent='';
      var l=alt.filter(passer).filter(function(x){return valg.d?+x.d===+valg.d:!forbi(x)}),sidst=null,mnd=null,dag;
      if(valg.d){var t=ny('button','kalle','Vis alle dage');t.type='button';t.onclick=function(){valg.d=null;tegn();liste()};li.appendChild(t)}
      if(!l.length)li.appendChild(ny('p','tip',so.value?'Der er ikke noget, der passer.':gruppe?'Der er ikke noget i kalenderen under '+gruppe[1]+' lige nu.':'Der er ikke flere arrangementer lige nu.'));
      l.slice(0,maks).forEach(function(x){
        var my=x.d.getFullYear()*12+x.d.getMonth();if(my!==mnd){mnd=my;li.appendChild(ny('h2','kmnd',MDR[x.d.getMonth()]))}
        if(+x.d!==sidst){sidst=+x.d;var r=ny('div','kdag');r.appendChild(dagtal(x.d));dag=ny('div','kting');r.appendChild(dag);li.appendChild(r)}
        var e=begivenhed(x,'kev');if(x.tekst)e.appendChild(ny('p','',x.tekst));dag.appendChild(e)});
      if(l.length>maks){var f=ny('button','kflere','Vis flere');f.type='button';f.onclick=function(){maks+=40;liste()};li.appendChild(f)}}
    var tegn=function(){};
    hentArk().catch(function(){return typeof STATIC_EVENTS!=='undefined'?tolk(STATIC_EVENTS,0,1,2,4,6,5,3):[]}).then(function(a){alt=a;
      tegn=maanedsblad(md,function(){return alt.filter(passer)},valg,liste);
      // På computer vælges gruppen i menuen. På mobil ligger valget også øverst på siden.
      var rk=valgrad('Vælg slags',[['','Alle']].concat(GRUPPER.filter(function(g){return alt.some(g[2])})),function(v){
        gruppe=GRUPPER.filter(function(g){return g[0]===v})[0]||null;valg.d=null;maks=25;if(h1)h1.textContent=gruppe?gruppe[1]:titel;
        try{history.replaceState(null,'',location.pathname+(v?'?vis='+v:''))}catch(e){}
        tegn();liste()});
      rk.classList.add('kunmobil');chips.appendChild(rk);
      var gl={'Børnekultur':'boern','Voksenkultur':'voksne','Sport':'sport','Loppemarked':'loppemarked','Lokalsamfund':'lokalsamfund'},q=new URLSearchParams(location.search);
      rk.saet(q.get('vis')||gl[q.get('cat')]||'');
      so.oninput=function(){tegn();liste()}});
    // Den nyeste guide fra forsiden.
    forsiden().then(function(d){var g=alle('.fpost',d).filter(function(p){var b=p.querySelector('.fname b');return b&&/^(ugeguiden|weekendguiden|guide til)/i.test(b.textContent.trim())})[0],im=g&&g.querySelector('.card img');if(!im)return;
      var i=ny('img');i.src=fuldSti(im.getAttribute('src'));i.alt=im.alt;i.width=1080;i.height=1350;gu.href=ROD+'#'+g.id;gu.appendChild(i);gu.appendChild(ny('span','','Læs guiden'));gu.hidden=false}).catch(function(){});
  }

  // Guiden og Tilbud: store forsider i et gitter. Arkivet: tekstlinjer pr. måned.
  // Undersiderne under Guiden. De tre faste guider findes i arkivet ud fra filnavnet. Spis og Indkøb er mærket med data-emne på guides/index.html.
  var GUIDER=[
    ['ugeguiden','Ugeguiden',/^ugen/,'arkiv/'],
    ['weekendguiden','Weekendguiden',/^(todo)?weekend/,'arkiv/'],
    ['maanedsguiden','Månedsguiden',/^maaned/,'arkiv/'],
    ['spis','Spis',null,'guides/'],
    ['indkoeb','Indkøb',null,'guides/']];
  function guideVist(){var e=document.querySelector('[data-guide]');return e?e.getAttribute('data-guide'):''}
  // Undersiderne under Tilbud og Lokal kunst. Galleriet er selve forsiden af Kunsthallen.
  var TILBUD=[['deals','2700 Deals'],['ugens','Ugens tilbud']],KUNST=[['galleri','Galleri'],['udstil','Udstil']];
  function sideVist(std){var e=document.querySelector('[data-side]');return e?e.getAttribute('data-side'):std}
  // Mobil: genveje øverst på siden. På computer ligger de i menuen.
  function genveje(sp,navn,base,liste,vist){
    var rk=ny('nav','valg kunmobil');rk.setAttribute('aria-label',navn);
    liste.forEach(function(g){var a=ny('a','',g[1]);a.href=ROD+base+(g[0]&&g[0]!=='galleri'?g[0]+'/':'');if(g[0]===vist)a.setAttribute('aria-current','page');rk.appendChild(a)});
    sp.insertBefore(rk,sp.firstChild);var nu=rk.querySelector('[aria-current]');
    var frem=function(){if(nu)rk.scrollLeft+=nu.getBoundingClientRect().left-rk.getBoundingClientRect().left-(rk.clientWidth-nu.offsetWidth)/2};frem();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(frem)}
  function guidekort(x){var a=ny('a','gkort'),im=ny('img');a.href=x.href;im.alt='';im.loading='lazy';im.width=1080;im.height=1350;
    im.onerror=function(){im.onerror=null;im.src=x.skilt};im.src=x.forside;
    a.appendChild(im);a.appendChild(ny('small','',x.lille));a.appendChild(ny('strong','',x.navn));return a}
  function guideside(){
    if(!/\/guides\//.test(location.pathname))return;
    var sp=document.querySelector('.content-column'),vist=guideVist();if(!sp)return;
    genveje(sp,'Vælg guide','guides/',[['','Alle']].concat(GUIDER),vist);
    var g=GUIDER.filter(function(x){return x[0]===vist})[0];if(!g)return;
    var fejl=function(t){sp.appendChild(ny('p','tom',t))};
    fetch(ROD+g[3]+'index.html').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html'),gi=ny('div','gitter'),li=ny('div','aliste');
      alle('.feature',d).forEach(function(f){
        var l=f.querySelector('.feature-headline a'),m=l&&/del\/([\w-]+)\.html/.exec(l.getAttribute('href')),i=f.querySelector('.segment-sign'),da=f.querySelector('.feature-date');if(!m)return;
        if(g[2]?!g[2].test(m[1]):(f.getAttribute('data-emne')||'').split(' ').indexOf(g[0])<0)return;
        var dato=da?da.textContent.trim():'',navn=l.textContent.trim();
        // Guiderne fra før midten af oktober 2026 har ingen forside. De står som tekst nederst.
        if(/2026$/.test(dato)&&/^(weekend0|ugen0|ugen1004|todoweekend100)/.test(m[1])){var r=ny('a','rk');r.href=ROD+'del/'+m[1]+'.html';r.setAttribute('data-serie','guide');r.appendChild(ny('small','',navn));r.appendChild(ny('span','',dato.replace(/\s+\d{4}$/,'')));r.insertAdjacentHTML('beforeend',PIL);li.appendChild(r);return}
        // De faste guider hedder næsten det samme hver gang, så dér er datoen overskriften.
        gi.appendChild(guidekort({href:ROD+'del/'+m[1]+'.html',navn:/^(ugen|todo|weekend)/.test(m[1])?dato.replace(/\s+\d{4}$/,''):navn,lille:/^(ugen|todo|weekend)/.test(m[1])?navn:dato,
          forside:ROD+'assets/slides/'+m[1].replace('nytaarsmenuer-2700','nytaar2026')+'/01.webp',skilt:i?ROD+i.getAttribute('src').replace(/^(\.\.\/)+/,''):''}))});
      if(gi.children.length)sp.appendChild(gi);if(li.children.length){sp.appendChild(ny('h2','tidl','Ældre guider'));sp.appendChild(li)}if(!gi.children.length&&!li.children.length)fejl('Der er ikke nogen guider her endnu.')}).catch(function(){fejl('Guiderne kunne ikke hentes. Prøv at genindlæse siden.')});
  }

  // Månedens deal hentes fra forsiden, så den kun skal rettes ét sted.
  function visDeal(foer,tom){return forsiden().then(function(d){var m=d.querySelector('.deal');
    if(!m||dealSlut(m)){if(tom)foer.insertBefore(ny('p','tom','Den næste deal er på vej. Kig forbi igen om lidt.'),foer.firstChild);return}
    m=document.importNode(m,true);m.classList.add('stor');var l=m.querySelector('a.mere');if(l){if(tom)l.remove();else l.href=fuldSti(l.getAttribute('href'))}foer.insertBefore(m,foer.querySelector('.valg')?foer.querySelector('.valg').nextSibling:foer.firstChild)}).catch(function(){})}
  function tilbudside(){
    if(!/\/tilbud\//.test(location.pathname))return;
    var sp=document.querySelector('.content-column'),vist=sideVist('');if(!sp)return;
    genveje(sp,'Vælg tilbud','tilbud/',[['','Alle']].concat(TILBUD),vist);
    if(vist==='deals')visDeal(sp.querySelector('.dealplads'),true);
    if(vist==='ugens')fetch(ROD+'tilbud/index.html').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
      var d=new DOMParser().parseFromString(t,'text/html'),gi=ny('div','gitter');
      alle('.feature',d).forEach(function(f){var l=f.querySelector('.feature-headline a'),m=l&&/del\/(tilbud\d+)\.html/.exec(l.getAttribute('href')),i=f.querySelector('.segment-sign'),da=f.querySelector('.feature-date');if(!m)return;
        gi.appendChild(guidekort({href:ROD+'del/'+m[1]+'.html',navn:l.textContent.trim(),lille:da?da.textContent.trim():'',forside:ROD+'assets/slides/'+m[1]+'/01.webp',skilt:i?ROD+i.getAttribute('src').replace(/^(\.\.\/)+/,''):''}))});
      sp.insertBefore(gi,sp.querySelector('.tilbutikker'))}).catch(function(){})}
  function kunstside(){
    if(!/\/kunst\//.test(location.pathname))return;
    var sp=document.querySelector('.content-column');if(!sp)return;
    if(!document.querySelector('.kunst-tilbage'))genveje(sp,'Vælg side','kunst/',KUNST,sideVist('galleri'));
    // Udstil: felterne bliver til en færdig mail. Billederne vedhæfter man selv i mailen.
    var f=document.querySelector('form.udstil');if(!f)return;
    function tekst(){return alle('[name]',f).map(function(e){return e.getAttribute('data-navn')+': '+e.value.trim()}).join('\n')}
    f.addEventListener('submit',function(e){e.preventDefault();
      location.href='mailto:'+f.getAttribute('data-til')+'?subject='+encodeURIComponent('Kunsthallen: '+f.elements.navn.value.trim())+'&body='+encodeURIComponent('Hej Tråden\n\nJeg vil gerne udstille i Kunsthallen.\n\n'+tekst()+'\n\nHUSK: Vedhæft billederne her i mailen (JPEG eller PNG).\n')});
    var k=f.querySelector('.kopi');k.addEventListener('click',function(){var ok=function(){k.textContent='Teksten er kopieret'};
      if(navigator.clipboard)navigator.clipboard.writeText(tekst()).then(ok,function(){});setTimeout(function(){k.textContent='Kopiér teksten'},2500)})}

  function oversigt(){
    var sp=document.querySelector('.content-column'),f=sp?alle('.feature',sp).filter(function(x){return x.querySelector('a[href*="del/"]')}):[],arkiv=/\/arkiv\//.test(location.pathname);
    if(!f.length||document.querySelector('#page-opslag'))return;
    var ting=f.map(function(x){var a=x.querySelector('.feature-headline a'),i=x.querySelector('.segment-sign'),t=x.querySelector('.teaser'),d=x.querySelector('.feature-date');
      return {el:x,href:a.getAttribute('href'),id:/del\/([\w-]+)\.html/.exec(a.getAttribute('href'))[1],navn:a.textContent.trim(),img:i,skilt:i?i.alt:'',tekst:t?t.textContent.trim():'',dato:d?d.textContent.trim():''}});
    if(!arkiv){var g=ny('div','gitter');
      ting.forEach(function(x){var ass=x.img?x.img.getAttribute('src').replace(/assets\/.*$/,'assets/'):'',id=x.id.replace('nytaarsmenuer-2700','nytaar2026');
        var a=guidekort({href:x.href,navn:x.navn,lille:x.dato,forside:ass+'slides/'+id+'/01.webp',skilt:x.img?x.img.getAttribute('src'):''});
        if(serie(x.skilt+' '+x.navn)==='tilbud')a.setAttribute('data-serie','tilbud');g.appendChild(a);x.el.remove()});
      sp.insertBefore(g,sp.firstChild);
      if(/\/tilbud\//.test(location.pathname)){
        g.insertAdjacentElement('beforebegin',ny('h2','tidl','Ugens tilbud'));
        var andre=alle('.gkort',g).filter(function(a){return !/del\/tilbud/.test(a.getAttribute('href'))});
        if(andre.length){var g2=ny('div','gitter');andre.forEach(function(a){g2.appendChild(a)});g.insertAdjacentElement('afterend',g2);g2.insertAdjacentElement('beforebegin',ny('h2','tidl','Guide til butikkerne'))}
        visDeal(sp,false)}
      return}
    var SEG=[['clickbait','Clickbait'],['raadhus','Djøf’sk'],['kbh','Københavneri'],['guide','Guider'],['sport','Sport'],['tilbud','Tilbud'],['memes','Memes']],li=ny('div','aliste');
    ting.forEach(function(x){x.s=/^(memes|scrapbog|oprustning|andedam)/.test(x.id)?'memes':serie(x.skilt+' '+x.navn)||(/^(ugen|todo|weekend|guide|jul2|nytaar)/.test(x.id)?'guide':/^sport/.test(x.id)?'sport':/^lu\d/.test(x.id)?'clickbait':/^ostfronten/.test(x.id)?'raadhus':'');x.el.remove()});
    var vist='';
    function tegn(over){li.textContent='';var mnd='';
      ting.forEach(function(x){if(vist&&x.s!==vist)return;
        var m=x.dato.replace(/^\d+\.\s*/,'');if(m!==mnd){mnd=m;li.appendChild(ny('h2','kmnd',m))}
        var a=ny('a','rk'),o=over[x.id]||{},gen=x.navn.replace(/\s+[–-].*$/,'')===(o.navn||'').replace(/\s+[–-].*$/,'')||/^(clickbait|fra djøf|det rene|lokalsporten|udland|sporten)/i.test(x.navn);
        a.href=x.href;if(x.s&&x.s!=='memes')a.setAttribute('data-serie',x.s);
        var et=(o.navn||(gen?x.navn:x.skilt)||'').replace(/\s+[–-] .*$/,'');
        a.appendChild(ny('small','',(et&&et.length<40&&et!==x.navn||gen?et+' · ':'')+x.dato.replace(/\s+\d{4}$/,'')));
        a.appendChild(ny('span','',gen?(o.over||x.tekst||x.navn):x.navn));a.insertAdjacentHTML('beforeend',PIL);li.appendChild(a)})}
    var over={},n=valgrad('Vælg serie',[['','Alle']].concat(SEG.filter(function(s){return ting.some(function(x){return x.s===s[0]})}).map(function(s){return [s[0],s[1],s[0]]})),function(v){vist=v;tegn(over)});
    sp.insertBefore(li,sp.firstChild);sp.insertBefore(n,li);n.saet('');
    forsiden().then(function(d){alle('.fpost',d).forEach(function(p){var b=p.querySelector('.fname b');if(!b)return;historier(p);var s=serie(b.textContent);if(s)p.setAttribute('data-serie',s);over[p.id]={navn:b.textContent.trim(),over:overskrift(p)}});tegn(over)}).catch(function(){});
  }

  // Et enkelt opslag (del/…): billederne til venstre, hele teksten til højre.
  function opslagside(){
    var a=document.querySelector('#page-opslag .feature');if(!a)return;
    var i=a.querySelector('.segment-sign'),h=a.querySelector('.feature-headline'),in_=a.querySelector('.feature-intro'),l=a.querySelector('.story-list'),navn=h?h.textContent.trim():document.title,s=serie((i?i.alt:'')+' '+navn);
    if(s)a.setAttribute('data-serie',s);foldUd(a);a.classList.add('enkelt');
    var ve=ny('div','ebill'),ho=ny('div','etekst'),d=ny('button','del','Del opslaget');d.type='button';
    if(i)ve.appendChild(i);[in_,l].forEach(function(x){if(x)ho.appendChild(x)});if(l)l.hidden=false;alle('button.see-more',ho).forEach(function(x){x.remove()});
    d.onclick=function(){var u=location.href.split('#')[0];if(navigator.share){navigator.share({title:navn+' – 2700-Tråden',url:u}).catch(function(){});return}
      if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){d.textContent='Link kopieret';setTimeout(function(){d.textContent='Del opslaget'},2000)},function(){prompt('Kopiér linket:',u)});else prompt('Kopiér linket:',u)};
    if(in_)in_.appendChild(d);a.textContent='';a.appendChild(ve);a.appendChild(ho);
    // Ligger opslaget stadig på forsiden, vises alle billederne, så man kan bladre.
    forsiden().then(function(doc){var p=doc.getElementById(a.id),im=p?alle('.card img',p):[];if(!im.length)return;
      var b=ny('div','ebane');im.forEach(function(x,n){var g=ny('img');g.src=fuldSti(x.getAttribute('src'));g.alt=x.alt;g.width=1080;g.height=1350;if(n)g.loading='lazy';b.appendChild(g)});
      ve.textContent='';ve.appendChild(b);if(im.length<2)return;
      var st=ny('div','solstreg'),bar=ny('div','solbar'),nr=ny('span','nr');st.setAttribute('aria-hidden','true');st.appendChild(ny('i'));bar.appendChild(st);bar.appendChild(nr);ve.appendChild(bar);
      function flyt(){var m=b.scrollWidth-b.clientWidth,f=m>0?Math.min(1,b.scrollLeft/m):0;st.style.setProperty('--p',f.toFixed(3));nr.textContent=(Math.round(f*(im.length-1))+1)+'/'+im.length}
      b.addEventListener('scroll',function(){requestAnimationFrame(flyt)},{passive:true});flyt();
      b.tabIndex=0;b.onclick=function(e){if(e.target.tagName!=='IMG')return;var sidst=b.scrollLeft>=b.scrollWidth-b.clientWidth-4;b.scrollTo({left:sidst?0:b.scrollLeft+b.clientWidth,behavior:'smooth'})}}).catch(function(){});
  }

  // Månedens deal vises til og med datoen i data-til (dansk tid). Derefter forsvinder den af sig selv, også under Tilbud.
  function dealSlut(m){var t=m.getAttribute('data-til');return !!t&&new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Copenhagen'}).format(new Date())>t}

  function start(){
    alle('.dealtekst').forEach(function(m){if(dealSlut(m))m.parentNode.removeChild(m)});
    alle('aside.side .deal').forEach(function(m){if(dealSlut(m))m.parentNode.removeChild(m)});
    historier(document);
    alle('.fpost').forEach(opslag);
    alle('.feature').forEach(function(f){var h=f.querySelector('.feature-headline'),i=f.querySelector('.segment-sign');
      var s=serie((h?h.textContent:'')+' '+(i?i.alt:''))||(/\/guides\//.test(location.pathname)?'guide':'');if(s)f.setAttribute('data-serie',s)});
    if(/\/tilbud\//.test(location.pathname))document.body.setAttribute('data-serie','tilbud');
    forside();
    kalenderside();oversigt();guideside();tilbudside();kunstside();opslagside();
    undermenu();
    kalender();window.addEventListener('resize',kalender);
  }
  function klar(){(window.opslagKlar||Promise.resolve()).then(start,start)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',klar);else klar();
})();
