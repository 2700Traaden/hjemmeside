/* 2700-Tråden: nyt udtryk (december 2026). Hører sammen med nyt-udtryk.css.
   Seriefarver, solen der vandrer med, når man bladrer, del-knap og "vælg serie" på forsiden.
   Går noget galt, vises siden bare uden det ekstra. */
(function(){
  var PIL='<svg class="pil" viewBox="0 0 46 26" aria-hidden="true"><path d="M2 13H40M28 2L42 13L28 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Segmenterne i undermenuen under Overblik. Adressen er fx 2700traaden.dk/?serie=clickbait
  var SEGMENTER=[
    ['clickbait','Clickbait fra Lokaludvalget','clickbait',/clickbait/i],
    ['djoefsk','Fra djøf’sk til dansk','raadhus',/djøf/i],
    ['koebenhavneri','Det rene københavneri','kbh',/københavneri/i],
    ['ugeguiden','Ugeguiden','guide',/^(ugeguiden|guide til)/i],
    ['weekendguiden','Weekendguiden','guide',/^weekendguiden/i],
    ['lokalsporten','Lokalsporten Kort','sport',/lokalsport/i],
    ['mikrofonholderi','Mikrofonholderi','mikrofon',/mikrofon/i]];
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
    var aaben=-1,fri=false;
    function vis(i){aaben=i;paneler.forEach(function(x,j){x.hidden=j!==i;poster[j].classList.toggle('valgt',j===i);poster[j].querySelector('.card').setAttribute('aria-expanded',String(j===i))});tip.hidden=i>=0;flyt()}
    function tryk(i){if(aaben===i){vis(-1);return}vis(i);til(i);
      // Vis begyndelsen af teksten, så man kan se, at der er sket noget.
      setTimeout(function(){var t=laes.getBoundingClientRect().top,h=window.innerHeight;if(t>h*.55)window.scrollBy({top:t-h*.35,behavior:'smooth'})},60)}
    bane.addEventListener('click',function(e){if(fri)return;var c=e.target.closest('.card');if(!c)return;e.stopPropagation();e.preventDefault();tryk(poster.indexOf(c.closest('.fpost')))},true);

    function max(){return bane.scrollWidth-bane.clientWidth}
    function pos(i){var p=poster[i];return Math.max(0,Math.min(max(),p.offsetLeft-poster[0].offsetLeft+start+p.offsetWidth/2-bane.clientWidth/2))}
    var start=parseFloat(getComputedStyle(bane).paddingLeft)||0;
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

  // ---- Undermenu under Overblik: folder sig ud i selve menuen. Tråden løber ned langs segmenterne, og solen følger musen. ----
  function undermenu(){
    var valgt=(/[?&]serie=([a-z]+)/.exec(location.search)||[])[1]||'';
    function lav(hjem,medAlt){var u=ny('div','under'),base=hjem.getAttribute('href').replace(/[?#].*$/,''),sol=ny('i','usol'),nu=null;
      u.setAttribute('role','group');u.setAttribute('aria-label','Segmenter i Overblik');u.appendChild(sol);
      function til(a){sol.style.top=a?(a.offsetTop+a.offsetHeight/2)+'px':'0px';u.classList.toggle('start',!a)}
      function punkt(id,navn,s){var a=ny('a','',navn);a.href=base+(id?'?serie='+id:'');if(s)a.setAttribute('data-serie',s);
        if(id===valgt){a.setAttribute('aria-current','true');nu=a}
        a.addEventListener('mouseenter',function(){til(a)});a.addEventListener('focus',function(){til(a)});u.appendChild(a)}
      if(medAlt)punkt('','Hele overblikket','');
      SEGMENTER.forEach(function(x){punkt(x[0],x[1],x[2])});
      u.addEventListener('mouseleave',function(){til(nu)});u.hjem=function(){til(nu)};til(null);return u}
    var a=document.querySelector('nav.rail .ri[data-k=home]'),rail=a&&a.parentNode;
    if(a&&!rail.querySelector('.under')){var d=lav(a,false);a.insertAdjacentElement('afterend',d);
      // Den bliver åben, til musen forlader menuen, så punkterne nedenunder ikke hopper.
      var aabn=function(){if(!rail.classList.contains('udfoldet')){rail.classList.add('udfoldet');d.hjem()}};
      a.addEventListener('mouseenter',aabn);a.addEventListener('focus',aabn);
      rail.addEventListener('mouseleave',function(){rail.classList.remove('udfoldet')});
      rail.addEventListener('focusout',function(e){if(!rail.contains(e.relatedTarget)&&!rail.matches(':hover'))rail.classList.remove('udfoldet')})}
    var t=document.querySelector('nav.tabbar .ri[data-k=home]');
    if(t&&document.querySelector('.bane')){var m=lav(t,true);m.className+=' mobil';m.hidden=true;document.body.appendChild(m);
      t.setAttribute('aria-expanded','false');
      var saet=function(x){m.hidden=!x;t.setAttribute('aria-expanded',String(x));if(x)m.hjem()};
      t.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();saet(m.hidden)});
      document.addEventListener('click',function(e){if(!m.hidden&&!m.contains(e.target))saet(false)});
      document.addEventListener('keydown',function(e){if(e.key==='Escape')saet(false)})}
  }

  // ---- Kalenderen i højre kolonne (kun på computer). Samme ark som Fælleskalenderen. ----
  var ARK='https://docs.google.com/spreadsheets/d/1PWLmtu42SbQSfXVM2TlnvUH8TZwIJMstVzK55UTZTmA/gviz/tq?tqx=out:csv&gid=1471785629';
  function csv(t){var ud=[],l=[],f='',q=false,i,c;
    for(i=0;i<t.length;i++){c=t[i];
      if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
      else if(c==='"')q=true;else if(c===','){l.push(f);f=''}else if(c==='\n'){l.push(f);ud.push(l);l=[];f=''}else if(c!=='\r')f+=c}
    if(f||l.length){l.push(f);ud.push(l)}return ud}
  function kalender(){
    var boks=document.querySelector('.kal');if(!boks||!window.matchMedia('(min-width:1000px)').matches||boks.getAttribute('data-hentet'))return;
    boks.setAttribute('data-hentet','1');
    fetch(ARK,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
      var rk=csv(t),h=rk.shift().map(function(x){return x.trim().toLowerCase()}),k=function(n){return h.indexOf(n)};
      var a=k('dato'),b=k('tidspunkt'),c=k('arrangementets navn'),d=k('sted'),e=k('link til begivenhed'),nu=new Date(),idag=new Date(nu.getFullYear(),nu.getMonth(),nu.getDate());
      var alt=rk.map(function(x){var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec((x[a]||'').trim()),u=/(\d{1,2})[.:](\d{2})/.exec(x[b]||'');
        return m&&x[c]&&{d:new Date(+m[3],m[2]-1,+m[1]),min:u?u[1]*60+ +u[2]:-1,tid:u?u[1]+'.'+u[2]:'',navn:x[c].trim(),sted:(x[d]||'').split(',')[0].trim(),link:/^https?:\/\//.test((x[e]||'').trim())?x[e].trim():''}})
        .filter(function(x){return x&&x.d>=idag}).sort(function(x,y){return x.d-y.d||x.min-y.min});
      if(!alt.length)return;
      var md=boks.querySelector('.maaned'),dg=boks.querySelector('.dagens'),vist=new Date(nu.getFullYear(),nu.getMonth(),1),valgt=null,UGED=['Søndag','Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag'];
      function liste(){dg.textContent='';
        // Uden valgt dag: de næste tre, der ikke er begyndt endnu.
        var l=valgt?alt.filter(function(x){return +x.d===+valgt}):alt.filter(function(x){return +x.d>+idag||x.min>=nu.getHours()*60+nu.getMinutes()}).slice(0,3);
        l.forEach(function(x){var r=ny(x.link?'a':'div','ev'),v=ny('div','evd'),t=ny('div');
          if(x.link){r.href=x.link;r.target='_blank';r.rel='noopener'}
          v.appendChild(ny('small','',+x.d===+idag?'I dag':UGED[x.d.getDay()]));v.appendChild(ny('b','',x.d.getDate()+'.'));
          t.appendChild(ny('strong','',x.navn));t.appendChild(ny('span','',(x.tid?'Kl. '+x.tid+' · ':'')+x.sted));r.appendChild(v);r.appendChild(t);dg.appendChild(r)})}
      function maaned(){md.textContent='';
        var top=ny('div','mtop'),f=ny('button','','‹'),n=ny('button','','›'),g=ny('div','mgit');f.type=n.type='button';f.setAttribute('aria-label','Forrige måned');n.setAttribute('aria-label','Næste måned');
        f.disabled=vist<=idag;f.onclick=function(){vist.setMonth(vist.getMonth()-1);maaned()};n.onclick=function(){vist.setMonth(vist.getMonth()+1);maaned()};
        top.appendChild(ny('b','',MDR[vist.getMonth()]+' '+vist.getFullYear()));top.appendChild(f);top.appendChild(n);md.appendChild(top);
        'M T O T F L S'.split(' ').forEach(function(x){g.appendChild(ny('i','',x))});
        for(var t=(vist.getDay()+6)%7;t--;)g.appendChild(ny('span'));
        for(var q=1,sl=new Date(vist.getFullYear(),vist.getMonth()+1,0).getDate();q<=sl;q++)(function(q){
          var dt=new Date(vist.getFullYear(),vist.getMonth(),q),an=alt.filter(function(x){return +x.d===+dt}).length,kn=ny('button','',String(q));kn.type='button';
          if(+dt===+idag)kn.className='idag';if(valgt&&+dt===+valgt)kn.className+=' valgt';
          if(!an)kn.disabled=true;else{kn.setAttribute('aria-label',q+'. '+MDR[vist.getMonth()]+', '+an+(an===1?' arrangement':' arrangementer'));kn.onclick=function(){valgt=valgt&&+valgt===+dt?null:dt;maaned();liste()}}
          g.appendChild(kn)})(q);
        md.appendChild(g)}
      maaned();liste();boks.hidden=false;
    }).catch(function(){})
  }

  function start(){
    historier(document);
    alle('.fpost').forEach(opslag);
    alle('.feature').forEach(function(f){var h=f.querySelector('.feature-headline'),i=f.querySelector('.segment-sign');
      var s=serie((h?h.textContent:'')+' '+(i?i.alt:''))||(/\/guides\//.test(location.pathname)?'guide':'');if(s)f.setAttribute('data-serie',s)});
    if(/\/tilbud\//.test(location.pathname))document.body.setAttribute('data-serie','tilbud');
    forside();
    undermenu();
    kalender();window.addEventListener('resize',kalender);
  }
  function klar(){(window.opslagKlar||Promise.resolve()).then(start,start)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',klar);else klar();
})();
