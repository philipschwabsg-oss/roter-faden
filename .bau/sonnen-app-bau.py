# Quelle: index.html der Sonnen-App bei Claude, als .bau/quelle.html neben dieses Skript (als .bau/bau.py) legen. Immer beide Fassungen zusammen erneuern.
# Baut die Webseite aus der Claude-Fassung: quelle.html -> index.html
import re,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));h=open('quelle.html').read()
def r(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:90]);h=h.replace(a,b)
U='https://philipschwabsg-oss.github.io/roter-faden/sonnen-app/';D='Raus aus dem Nebel: Die nächsten Ziele mit Sonne ab St. Gallen, mit Fahrzeit, Chance und Webcam.'
h,n=re.subn(r'<meta name="claude:search"[^>]*>\n',f'<meta name="description" content="{D}"><meta name="theme-color" content="#1b6ca6"><link rel="canonical" href="{U}"><meta property="og:type" content="website"><meta property="og:locale" content="de_CH"><meta property="og:url" content="{U}"><meta property="og:title" content="Sonnen-App: Wo scheint die Sonne?"><meta property="og:description" content="{D}"><meta property="og:image" content="{U}teilen.jpg"><meta name="twitter:card" content="summary_large_image"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">\n',h);assert n==1
r('<title>Sonnen-App</title>','<title>Sonnen-App: Wo scheint die Sonne?</title>')
h,n=re.subn(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>\n<style>\n','<style>\n'+''.join(f'@font-face{{font-family:Overpass;font-weight:{w};font-display:swap;src:url(fonts/overpass-latin-{w}-normal.woff2) format("woff2")}}\n' for w in(400,600,800)),h);assert n==1
h,n=re.subn(r'<p>Nur für dich, nicht Teil.*?</p>','<p>Testversion, privat betrieben und ohne Werbung. Deine Angaben bleiben auf diesem Gerät. <a href="impressum.html">Impressum und Datenschutz</a></p>',h);assert n==1
# Wetter direkt bei Open-Meteo holen
i=h.index("const r=await C.callTool(");j=h.index("if(!Array.isArray(w)||w.length!==a.length)throw 0;")
h=h[:i]+"const hs=fetch(SLF,{signal:AbortSignal.timeout(12000)}).then(x=>x.ok?x.json():null).catch(()=>null).then(x=>{const q=messung(x);if(q){WX.m=q;WX.ma=Date.now();if(akt)detail(akt);else start()}return x}),r=await fetch(u,{signal:AbortSignal.timeout(20000)}).then(x=>x.status>=500?fetch(u,{signal:AbortSignal.timeout(20000)}):x);if(!r.ok)throw{n:r.status,g:(await r.json().catch(()=>({}))).reason||''};const w=await r.json(),sl=await hs;"+h[j:]
r("m=e?.code==='server_not_connected'?'Dafür muss der Konnektor Parallel Search verbunden sein.':'Das Wetter konnte nicht geladen werden. Bitte nochmals versuchen.';","m=navigator.onLine===false?'Du bist gerade ohne Internet.':e?.n===429?/daily/i.test(e.g)?'Der Wetterdienst ist über deine Verbindung für heute ausgeschöpft. Wechsle zwischen WLAN und Mobilfunk oder versuche es morgen wieder.':'Der Wetterdienst ist gerade überlastet. Bitte in ein paar Minuten nochmals.':'Der Wetterdienst antwortet gerade nicht. Bitte nochmals versuchen.';")
# Speicher auf dem Gerät statt Datenbank
i=h.index("(async()=>{const c=window.claude;if(!c?.use)return;");j=h.index("const neu=()=>{if(akt)detail(akt)")
h=h[:i]+"""{const K='sonne-daten',hol=()=>{try{return JSON.parse(localStorage.getItem(K)||'{}')}catch{return{}}},ohr=[];let M=hol();
 const leg=()=>{try{localStorage.setItem(K,JSON.stringify(M))}catch{}ohr.forEach(f=>f())},snap=p=>({exists:p in M,data:()=>M[p]});
 db={doc:p=>({set:async d=>{M[p]=JSON.parse(JSON.stringify(d));leg()},update:async d=>{M[p]={...M[p],...d};leg()},delete:async()=>{delete M[p];leg()},onSnapshot:f=>{const g=()=>f(snap(p));ohr.push(g);g()}}),collection:c=>({onSnapshot:f=>{const g=()=>f({docs:Object.keys(M).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.slice(c.length+1),data:()=>M[k]}))});ohr.push(g);g()}})};
 C=true;$('holen').hidden=false;"""+h[j:]
r("else if(!akt)start()}},()=>{})})();\n}</script></body></html>","""else if(!akt)start()}},()=>{});
 const bil=()=>fetch('bilder.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(x=>x&&bilderNeu(x.c)).catch(()=>{});bil();document.addEventListener('visibilitychange',()=>{if(!document.hidden)bil()});
 const alt=()=>Date.now()-new Date(WX.at)>36e5||versatz()!==0||!WX.o[0].n;if(alt())holen();const auto=()=>{if(!document.hidden&&alt()&&Date.now()-PROBE>3e5)holen()};document.addEventListener('visibilitychange',auto);setInterval(auto,6e5)}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}</script></body></html>""")
r("Deine Angaben bleiben auf diesem Gerät. <a","Deine Angaben bleiben auf diesem Gerät. Tipp: Über das Menü des Browsers kannst du die App auf den Startbildschirm legen. <a")
r("<style>\n@font-face","<link rel=\"preload\" href=\"fonts/overpass-latin-800-normal.woff2\" as=\"font\" type=\"font/woff2\" crossorigin><link rel=\"preconnect\" href=\"https://api.open-meteo.com\" crossorigin>\n<style>\n@font-face")
assert 'claude.ai/artifact' not in h
open('../index.html','w').write(h)
json.dump({"name":"Sonnen-App","short_name":"Sonne","lang":"de-CH","start_url":"./","scope":"./","display":"standalone","background_color":"#1b6ca6","theme_color":"#1b6ca6","icons":[{"src":f"icon-{q}.png","sizes":f"{q}x{q}","type":"image/png","purpose":p} for q in(192,512) for p in("any","maskable")]},open('../manifest.webmanifest','w'),ensure_ascii=False,indent=1)
s=open('/home/claude/philipschwabsg-oss/familienkueche/sw.js').read() if os.path.exists('/home/claude/philipschwabsg-oss/familienkueche/sw.js') else None
if s:open('../sw.js','w').write(s.replace('kueche-','sonne-').replace('gabarito','overpass'))
open('../.nojekyll','w').close()
