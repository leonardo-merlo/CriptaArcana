import sys,base64,subprocess,shutil;sys.path.insert(0,'tools')
from pathlib import Path
from prova import jogo
parte=sys.argv[1]
nomes={20:'Queda da Geleira',21:'Retorno do Trovão',22:'Bigorna',23:'Fenda Rúnica',24:'Avalanche',25:'Chuva de Estrelas',26:'Flecha da Lua',27:'Laço Lunar',28:'Salto Crescente',29:'Eclipse'}
C={'m':[('toran','martelo','c',2.7)]+[('toran','martelo',i,t) for i,t in((20,1.7),(21,1.6),(22,2.1),(23,1.7),(24,1.3))]+[('lira','martelo','c',2.7),('kael','martelo',20,1.7)],
   'a':[('lira','arco','c',2.5)]+[('lira','arco',i,t) for i,t in((25,2.6),(26,1.5),(27,2.0),(28,1.5),(29,4.2))]+[('toran','arco','c',2.5),('kael','arco',25,2.3)]}[parte]
D=Path('../q-'+parte);D.mkdir(exist_ok=True)
Q=dict(toran='Toran',lira='Lira',kael='Kael');A=dict(martelo='Martelo Rúnico',arco='Arco Lunar')
with jogo(raiz='.',semente=8,tamanho=(1920,1080)) as j:
    j.limpar()
    j('''globalThis.sons=[];globalThis.tq=0;pedraSom=(n,o={})=>{if(!pedraReceitas[n])return;const u=sons.findLast(s=>s.n===n);if(u&&tq-u.t<(pedraReceitas[n][2].min??.045))return;
      let v=o.vol??1,pan=0;if(o.x!==undefined){const dx=o.x-p.pos.x,dz=(o.z??p.pos.z)-p.pos.z;v*=1/(1+(Math.hypot(dx,dz)/9)**1.7);pan=clamp(dx/10,-.8,.8);}if(u&&tq-u.t<.22)v*=.7;sons.push({n,t:tq,v,pan,tom:o.tom??1});};
     readInput=(o=>pl=>{const r=o(pl);if(pl===p){pl.aim.set(mx0+mira,0,1);r.fire=globalThis.fogo;}return r;})(readInput);globalThis.fogo=false;globalThis.mx0=-2;globalThis.mira=4;
     globalThis.corpo=id=>pedraVez(p,()=>{scene.remove(p.mesh);p.mesh=pedraElenco.cria(id);scene.add(p.mesh);p.mesh.add(p.shield);equipWeapon(p,p.weapons[0]);});
     globalThis.poe=l=>{for(const e of [...enemies]){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();}enemies.length=0;for(const f of [...X.effects])f.animate=()=>true;for(const s of projs)s.life=0;
       p.obra=null;p.combo=0;p.emenda=0;X.ready.fill(0);X.lock=0;p.cd.basic=0;p.pos.set(mx0,0,1);[[0,1],[.7,-.2],[.6,2.1],[1.6,.7]].forEach(([x,z],i)=>{const e=nasce(['osso','osso','osso','osso'][i],mx0+l+x,z);e.st.stun=99;e.hp=e.maxHp=9999;});}''')
    n=0;leg=[]
    for corpo,arma,acao,dur in C:
        longe=1.7 if arma=='martelo' and acao in('c',22) else 3.1 if arma=='martelo' else 5
        j(f"fogo=false;mira={longe+.6};corpo('{corpo}');pedraVez(p,()=>equipWeapon(p,p.weapons.find(w=>w.type==='{arma}')));poe({longe});snapCam()");j.passo(.45)
        j("DBG.steps=0")
        base=20 if arma=='martelo' else 25;i0=n
        for f in range(round((dur+.3)*30)):
            j(f'tq={n}/30')
            if f==9: j('fogo=true' if acao=='c' else f'p.pd.page[pedraTypes.indexOf("{arma}")]={acao-base};pedraVez(p,()=>pedraCast(p,"q"))')
            if acao==29 and f==27:j('fogo=true')
            j('tick(1/60);tick(1/60)')
            (D/f'{n:05d}.jpg').write_bytes(j._quadro((640,300,832,468),1280));n+=1
        leg.append((i0/30,n/30,f"{Q[corpo]} · {A[arma]}",'Sequência de três golpes' if acao=='c' else nomes[acao]))
    j('fogo=false')
    print(j('sons.length'),n, j('[...new Set(sons.map(s=>s.n))].join()'))
    j.page.evaluate('n=>{window.__dur=n}',n/30)
    j('''window.__wav=(async()=>{const T=44100,off=new OfflineAudioContext(2,Math.ceil((window.__dur+.6)*T),T),m=off.createDynamicsCompressor();m.threshold.value=-12;m.ratio.value=5;m.connect(off.destination);const c={};
      for(const s of sons){const k=s.n+'/'+(Math.floor(s.t*30)%(pedraReceitas[s.n][2].v||1));c[k]??=await pedraRende(s.n,+k.split('/')[1]);const b=off.createBufferSource();b.buffer=c[k];b.playbackRate.value=s.tom;const g=off.createGain();g.gain.value=s.v*1.1;const q=off.createStereoPanner();q.pan.value=s.pan;b.connect(g).connect(q).connect(m);b.start(s.t);}
      const r=await off.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1),o=new Int16Array(L.length*2);let pico=0;for(let i=0;i<L.length;i++){pico=Math.max(pico,Math.abs(L[i]),Math.abs(R[i]));o[2*i]=clamp(L[i],-1,1)*32767;o[2*i+1]=clamp(R[i],-1,1)*32767;}
      window.__pico=pico;const u=new Uint8Array(o.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t);})();0''')
    (D/'som.raw').write_bytes(base64.b64decode(j.page.evaluate('window.__wav')));print('pico',j('window.__pico'),j.erros)
fonte='C\\:/Windows/Fonts/segoeuib.ttf';f=[]
for i,(a,b,t,s) in enumerate(leg):
    for k,(txt,y,tam,cor) in enumerate(((t,612,26,'0xffd98a'),(s,644,40,'white'))):
        q=D/f'l{i}{k}.txt';q.write_text(txt,encoding='utf8')
        f.append(f"drawtext=fontfile='{fonte}':textfile={q.name}:x=44:y={y}:fontsize={tam}:fontcolor={cor}:borderw=3:bordercolor=black@0.75:enable='gte(t,{a:.3f})*lt(t,{b:.3f})'")
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i','%05d.jpg','-f','s16le','-ar','44100','-ac','2','-i','som.raw','-vf',','.join(f),'-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest',f'../demo-{parte}.mp4'],cwd=D,check=True,stdin=subprocess.DEVNULL)
print('ok')
