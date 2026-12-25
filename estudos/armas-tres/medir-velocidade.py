"""python jt-perf.py <raiz> <modo>: 4 jogadores lutando, mede cada onda de cada sala e mostra as mais pesadas."""
import sys,json;sys.path[:0]=['tools','tests']
from prova import jogo
import jornada
raiz,modo=sys.argv[1:3]
with jogo(modo,raiz=raiz,semente=5,tamanho=(1920,1080)) as j:
    j(jornada.PREPARA)
    j("window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60);if(typeof crtAbre==='function')crtAbre=()=>{X.jorSobe=0;};")
    j("globalThis.armaDe=(q,a)=>pedraVez(q,()=>equipWeapon(q,q.weapons.find(w=>w.type===a)))")
    j("""readInput=(o=>pl=>{const r=o(pl);return {...r,fire:true};})(readInput)""")
    j("armaDe(players[0],'cajado');[['toran','sword'],['kael','dagger'],['nix','cajado']].forEach(([c,w],i)=>{const q=pedraEntra(i);pedraTrocaCorpo(q,c);armaDe(q,w);})")
    print(j("players.map(q=>q.weapon.type)"))
    j("""globalThis.imune=()=>players.forEach(p=>{p.invuln=99;p.hp=p.maxHp});
    globalThis.mede=()=>{const gl=renderer.getContext(),b=new Uint8Array(4),r=[],t=[];
      for(const e of enemies)if(!e.dead&&e.hp<9e6){e.hp=e.maxHp=9e6;}
      for(let i=0;i<90;i++){imune();let a=performance.now();tick(1/60);const m=performance.now();__game.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);r.push(performance.now()-a);t.push(m-a);}
      const s=v=>v.slice(15).sort((x,y)=>x-y),q=s(r);renderer.info.autoReset=false;renderer.info.reset();__game.render();const n=renderer.info.render.triangles,c=renderer.info.render.calls;renderer.info.autoReset=true;
      const cont={};for(const e of enemies)if(!e.dead)cont[e.type]=(cont[e.type]||0)+1;
      return {sala:X.room,onda:X.wave,vivos:enemies.filter(e=>!e.dead).length,tipos:cont,total:+q[37].toFixed(1),p95:+q[71].toFixed(1),conta:+s(t)[37].toFixed(1),tri:n,des:c};};""")
    tudo=[]
    for sala in range(10 if modo=='expedicao' else 6):
        j(f"X.key=true;X.lock=0;pedraEnter({sala});imune()")
        for onda in range(6):
            for _ in range(8):
                j("imune()");j.passo(.5)
                if j("enemies.filter(e=>!e.dead).length")==0 and _>5:break
            if j("enemies.filter(e=>!e.dead).length")==0:break
            tudo.append(j('mede()'))
            j("for(const e of enemies.slice())if(!e.dead)killEnemy(e);X.feitos.add('ronda').add('batida')")
    print(raiz[-12:],modo,'medidas',len(tudo))
    cheia=max(tudo,key=lambda v:v['vivos']);lenta=max(tudo,key=lambda v:v['total'])
    print(' mais cheia',json.dumps(cheia));print(' mais lenta',json.dumps(lenta))
    for s in sorted({v['sala'] for v in tudo}):
        v=max((x for x in tudo if x['sala']==s),key=lambda x:x['total']);print('  ',s,v['vivos'],v['total'],v['p95'],v['tri'])
    print(j.erros)
