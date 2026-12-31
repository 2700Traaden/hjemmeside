"""Bygger det nye udtryk. python3 byg.py proeve  -> proeve/ (kopi).  python3 byg.py live -> retter siden selv."""
import re,os,glob,sys
MODE=sys.argv[1]; V='305'
NYE={'menu.js','menutraad.js','nyt-udtryk.css','nyt-udtryk.js'}
TR='<svg class="mtraad" viewBox="0 0 210 60" aria-hidden="true" fill="none" stroke="#D9972B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 47C26 47 30 24 52 24S70 46 90 46 112 14 130 22 126 50 146 48 164 40 176 40"/><path d="M174 14h24M174 50h24M177 14q4 5 4 9v18q0 4-4 9M195 14q-4 5-4 9v18q0 4 4 9" stroke="#54341E"/><path d="M181 24h10M181 30h10M181 36h10M181 42h10"/></svg>'
SIDE='''
<aside class="side" aria-label="Kalender og månedens deal">
  <section class="kal" hidden><h2>Kalender</h2><div class="maaned"></div><div class="dagens"></div><a class="mere" href="faelleskalender/">Se hele kalenderen</a></section>
  <!-- Månedens deal: rettes her hver måned. Siden Tilbud henter den selv herfra. -->
  <section class="deal" data-serie="tilbud"><h2>Månedens deal</h2><p class="dm">Januar</p><p class="dt">2 retter<br>for 265 kr.</p><p class="ds">Spisehuset i Den Gamle Skole</p><p class="dv">Mandag til lørdag efter kl. 17</p></section>
</aside>'''
KOP='<svg viewBox="110 50 420 450" width="112" height="120" role="img" aria-label="2700 Zappa" style="display:block;margin:0 auto 10px"><mask id="zk1" maskUnits="userSpaceOnUse" x="0" y="0" width="580" height="580"><rect width="580" height="580" fill="#fff"/><g fill="#000"><path d="M140 176 Q285 128 430 176 V286 Q285 330 140 286 Z" stroke="#000" stroke-width="16"/><rect x="0" y="180" width="580" height="400"/></g></mask><g mask="url(#zk1)"><circle cx="285" cy="152" r="84" fill="#F7B267"/></g><mask id="zk2" maskUnits="userSpaceOnUse" x="0" y="0" width="580" height="580"><rect width="580" height="580" fill="#fff"/><g fill="#000"><path d="M140 176 Q285 128 430 176 V286 Q285 330 140 286 Z"/><path d="M156 298 Q285 340 414 298 L402 470 Q285 502 168 470 Z"/></g></mask><g mask="url(#zk2)"><path d="M418 262 C520 246 536 410 398 408" fill="none" stroke="#4A5A2C" stroke-width="30"/></g><mask id="zk3" maskUnits="userSpaceOnUse" x="0" y="0" width="580" height="580"><rect width="580" height="580" fill="#fff"/><g fill="#000"><path d="M136 199 Q285 150 434 199" fill="none" stroke="#000" stroke-width="7"/><rect x="159.0" y="217" width="18" height="52" rx="9.0"/><rect x="209.0" y="209" width="26" height="52" rx="13.0"/><rect x="270.0" y="205" width="30" height="52" rx="15.0"/><rect x="335.0" y="209" width="26" height="52" rx="13.0"/><rect x="393.0" y="217" width="18" height="52" rx="9.0"/></g></mask><g mask="url(#zk3)"><path d="M140 176 Q285 128 430 176 V286 Q285 330 140 286 Z" fill="#4A5A2C"/></g><mask id="zk4" maskUnits="userSpaceOnUse" x="0" y="0" width="580" height="580"><rect width="580" height="580" fill="#fff"/><g fill="#000"><path d="M178.5 455 V353.5 A7.5 7.5 0 0 1 193.5 353.5 V455 Z"/><path d="M207.5 466 V364.5 A10.5 10.5 0 0 1 228.5 364.5 V466 Z"/><path d="M249.5 472 V370.5 A12.5 12.5 0 0 1 274.5 370.5 V472 Z"/><path d="M295.5 472 V370.5 A12.5 12.5 0 0 1 320.5 370.5 V472 Z"/><path d="M341.5 466 V364.5 A10.5 10.5 0 0 1 362.5 364.5 V466 Z"/><path d="M376.5 455 V353.5 A7.5 7.5 0 0 1 391.5 353.5 V455 Z"/></g></mask><g mask="url(#zk4)"><path d="M156 298 Q285 340 414 298 L402 470 Q285 502 168 470 Z" fill="#4A5A2C"/></g></svg>'
NOTE='<p class="proeve">Prøveside. Den rigtige hjemmeside er ikke ændret endnu.</p>'
def konv(f):
    s=open(f).read(); d=f.count('/'); r='../'*d; front=f=='index.html'
    if 'nyt-udtryk.css' in s and MODE=='live': return s
    s=re.sub(r'\s*<aside class="(adscol|ads)".*?</aside>',(lambda m:SIDE) if front else '',s,flags=re.S)
    s=re.sub(r'<script src="[^"]*assets/annoncer\.js[^"]*"></script>\s*','',s)
    s=re.sub(r'(assets/menu(?:traad)?\.js)(\?v=\d+)?"',r'\1?v='+V+'"',s)
    s=s.replace('</head>',f'<link rel="stylesheet" href="{r}assets/nyt-udtryk.css?v={V}">\n</head>',1)
    i=s.rindex('</body>'); s=s[:i]+f'<script src="{r}assets/nyt-udtryk.js?v={V}"></script>\n'+s[i:]
    if front:
        s=s.replace('</header>',TR+'</header>',1); h='<div class="page-title"><h1>Overblik</h1></div>'; assert h in s
        s=s.replace(h,'<div class="page-title"><h1>I denne uge</h1></div>',1)
        s=re.sub(r'(class="fname"><b>)(Guide til ugen i 2700|Guide til din uge)(</b>)',r'\1Ugeguiden\3',s); s=re.sub(r'(class="fname"><b>)2700 Tilbud',r'\1Tilbud 2700',s)
    else:
        s=re.sub(r'(<div class="banner-right">.*?</div>)',lambda m:m.group(1)+TR,s,count=1,flags=re.S)
        s=s.replace('<p>Zappa Deals</p>','')
        if f.startswith('faelleskalender'):
            s=re.sub(r'<script src="(calendar|latest-todo)\.js[^"]*"></script>\s*','',s); s=re.sub(r'<h1>#2700 Fælles.*?</h1>','<h1>Fælleskalenderen</h1>',s,flags=re.S); s=s.replace('<div id="latestTodo"></div>','')
        if f=='kunst/index.html': pass
    s=re.sub(r'<svg[^>]*aria-label="2700 Zappa".*?</svg>',lambda m:KOP,s,flags=re.S)
    return s
def til_proeve(s,f):
    d=f.count('/'); r='../'*d; dirn=os.path.dirname(f)
    s=re.sub(r'<title>','<meta name="robots" content="noindex,nofollow">\n<title>Prøve: ',s,count=1)
    s=re.sub(r'<script[^>]*cloudflareinsights[^>]*></script>|<link rel="canonical"[^>]*>|<meta property="og:[^>]*>|<script src="[^"]*assets/opslag\.js[^"]*"></script>','',s)
    def ret(m):
        u=m.group(2)
        if re.match(r'https?:|mailto:|tel:|#|data:|/|\$',u) or not u: return m.group(0)
        q=u.split('?')[0].split('#')[0]; full=os.path.normpath(os.path.join(dirn,q))
        if full.startswith('assets/') and (os.path.basename(full) in NYE): return m.group(0)
        if q.endswith('/') or q in('.','./') or full.endswith('.html'):
            return m.group(0) if not full.startswith('skattejagt') else m.group(1)+'../'*(d+1)+full+'/"'
        return m.group(1)+'../'*(d+1)+full+u[len(q):]+'"'
    s=re.sub(r'((?:src|href)=")([^"]*)"',ret,s)
    if f.startswith('broenshoej-memes'):
        s=s.replace('<script>\n/* ---------- FAKE NEWS','<script>\n[MEMES,FAKENEWS].forEach(function(l){l.forEach(function(x){if(x.image)x.image="../../broenshoej-memes/"+x.image;if(x.images)x.images=x.images.map(function(i){return "../../broenshoej-memes/"+i})})});\n/* ---------- FAKE NEWS')
    s=re.sub(r'(<div class="page-title">)',lambda m:NOTE+m.group(1),s,count=1)
    return s
F=['index.html']+[p for x in ('faelleskalender','guides','kunst','tilbud','broenshoej-memes','om','arkiv') for p in glob.glob(x+'/index.html')]+sorted(glob.glob('kunst/*/index.html'))+sorted(glob.glob('del/*.html'))
for f in F:
    s=konv(f)
    if MODE=='proeve': s=til_proeve(s,f); ud='proeve/'+f; os.makedirs(os.path.dirname(ud),exist_ok=True)
    else: ud=f
    open(ud,'w').write(s)
print(len(F),'sider')
