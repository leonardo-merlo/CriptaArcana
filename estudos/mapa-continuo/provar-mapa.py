"""Provas de um mapa de salas ligadas, sem depender de luta. As partidas inteiras ficam em jornada.py.

    PYTHONUTF8=1 python estudos/mapa-continuo/provar-mapa.py mapa [caminhos grupo retoma medir]
"""
import json, os, sys
from abre import jogo, planta
from provar import MANETES, entra
ANDA = """globalThis.passa=s=>{for(let i=0;i<s*30;i++)tick(1/30);};
globalThis.livra=(...s)=>{X.key=true;X.fresta=true;X.seen.add(7);for(const i of s)X.cleared.add(i);};
globalThis.poe=(i)=>{for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;pedraEnter(i);X.luta=X.ev=X.resto=null;if(X.cleared.has(i))X.wait=99;passa(.2);};"""

def caminhos(mapa):
    """Todas as passagens, nos dois sentidos, andando pelo meio de cada trecho. Mede tranco de altura e volta ao mesmo lugar do mapa."""
    with jogo(mapa, semente=3) as j:
        planta(j); j(ANDA)
        r = j("""(()=>{const sai=[],n=Object.keys(CT.mapa.salas).length;players[0].invuln=1e9;
          for(const def of CT.mapa.ligas)for(const ida of [1,0]){
            const a=ida?def.a:def.b,b=ida?def.b:def.a;livra(...Array(n).keys());poe(a);const T=ida?def.trechos:[...def.trechos].reverse(),p=players[0];
            const pts=[];{const [x,z]=ctBoca(def,a);pts.push([x+CT.base.x,z+CT.base.z]);}
            T.forEach((t,k)=>{const q=T[k+1];if(q)pts.push([(Math.max(t.x0,q.x0)+Math.min(t.x1,q.x1))/2,(Math.max(t.z0,q.z0)+Math.min(t.z1,q.z1))/2]);});
            {const [x,z]=ctBoca(def,b),[ux,uz]=PORTA_LADOS[ctLado(def,b)];pts.push([x+CT.base.x-ux,z+CT.base.z-uz]);}
            p.pos.set(pts[0][0]-CT.base.x,0,pts[0][1]-CT.base.z);p.alt=0;p.bom=null;passa(.1);
            let k=1,salto=0,t=0,antes=null,tela=0,preso=0;
            window.__bot=(q,I)=>{const x=pts[k][0]-CT.base.x-q.pos.x,z=pts[k][1]-CT.base.z-q.pos.z,l=Math.hypot(x,z);if(l<.5&&k<pts.length-1)k++;else if(l>.2){I.mx=x/l;I.mz=z/l;}return I;};
            for(;t<30&&X.room!==b;t+=1/60){tick(1/60);const y=p.alt+CT.base.y,c=camTarget.y+CT.base.y,m=[p.pos.x+CT.base.x,p.pos.z+CT.base.z];
              if(antes){salto=Math.max(salto,Math.abs(y-antes[0]));tela=Math.max(tela,Math.abs(c-antes[1]));preso=Math.max(preso,Math.hypot(m[0]-antes[2],m[1]-antes[3]));}antes=[y,c,...m];}
            passa(.3);window.__bot=null;sai.push([pedraRooms[a]+' > '+pedraRooms[b],X.room===b,+t.toFixed(1),+salto.toFixed(2),+tela.toFixed(2),+preso.toFixed(2),+(p.alt).toFixed(2)]);}
          return sai})()""")
        for v in r: print(v)
        assert all(v[1] and v[3] < .3 and v[4] < .3 and v[5] < .4 and abs(v[6]) < .1 for v in r), 'Passagem com problema'
        # Sem a chave e sem o segredo achado, a passagem não abre.
        print('fechadas', j("""(()=>{const f=[],n=Object.keys(CT.mapa.salas).length;for(let i=0;i<n;i++)X.cleared.add(i);X.key=false;X.fresta=false;
          for(let i=0;i<n;i++){X.seen.delete(7);poe(i);const p=players[0];for(const d of CT.mapa.ligas)if((d.a===i||d.b===i)&&!CT.abertas.has(d)){const [x,z]=ctBorda(d,i),[ux,uz]=PORTA_LADOS[ctLado(d,i)];f.push([d.a+'-'+d.b,'de '+i,blocked(x-CT.base.x+ux*2.5,z-CT.base.z+uz*2.5,.5)]);}}return f})()"""))
        print('caminhos ok', mapa)

def grupo(mapa):
    with jogo(mapa, semente=7) as j:
        planta(j); entra(j, 4); j(ANDA)
        r = j("""(()=>{const sai=[],n=Object.keys(CT.mapa.salas).length,todos=players.map(p=>p.invuln=1e9);
          for(const def of CT.mapa.ligas){const a=def.a,b=def.b;X.cleared.clear();livra(...[...Array(n).keys()].filter(i=>i!==b));poe(a);
            const p=players[0],B=ctBoca(def,b),A=ctBoca(def,a);let t=0;
            // Um anda até a outra sala, três ficam parados na boca de cá: são trazidos, a passagem espera e fecha com todos dentro.
            const T=def.trechos,pts=T.slice(1).map((q,k)=>[(Math.max(T[k].x0,q.x0)+Math.min(T[k].x1,q.x1))/2,(Math.max(T[k].z0,q.z0)+Math.min(T[k].z1,q.z1))/2]),[ux,uz]=PORTA_LADOS[ctLado(def,b)],w=CT.base;
            pts.push([B[0]+w.x-ux,B[1]+w.z-uz]);if(CT.mapa.salas[b].calma)pts.push([B[0]+w.x-ux*5,B[1]+w.z-uz*5]);let k=0;
            window.__bot=(q,I)=>{if(q!==p)return I;const x=pts[k][0]-CT.base.x-q.pos.x,z=pts[k][1]-CT.base.z-q.pos.z,l=Math.hypot(x,z);if(l<.5&&k<pts.length-1)k++;else if(l>.3){I.mx=x/l;I.mz=z/l;}return I;};
            p.pos.set(A[0],0,A[1]+1);players.slice(1).forEach((q,i)=>q.pos.set(A[0]+(i-1)*.9,0,A[1]));const calma=!!CT.mapa.salas[b].calma;
            for(;t<30&&X.room!==b;t+=1/30){tick(1/30);for(const q of players)if(!Number.isFinite(q.pos.x+q.alt))throw Error('invalido');}
            for(let i=0;i<60&&calma;i++)tick(1/30);
            const dentro=players.every(q=>ctCaixa(ctAgora(),q.pos.x,q.pos.z)&&!blocked(q.pos.x,q.pos.z,q.r*.6)),fechou=CT.abertas.size===0;
            window.__bot=null;sai.push([a+'-'+b,X.room===b,+t.toFixed(1),calma||dentro,calma||fechou,Math.max(...players.map(q=>Math.hypot(q.pos.x-p.pos.x,q.pos.z-p.pos.z))).toFixed(1)]);}
          return sai})()""")
        for v in r: print(v)
        assert all(v[1] and v[3] and v[4] for v in r), 'Grupo'
        print('grupo ok', mapa)

def retoma(mapa):
    with jogo(mapa, semente=4) as j:
        j(ANDA); j("X.cleared.add(0);players[0].invuln=1e9;poe(1);for(let n=0;n<80&&!ctCalma();n++){for(const e of enemies.slice())if(!e.dead)killEnemy(e);passa(1);if(pmEstado.tela==='cartas')pedraMenuFecha();}passa(3)")
        antes = j('[X.room,[...X.cleared].sort(),S.gold]')
        j.page.reload(wait_until='commit', timeout=120000); j.page.wait_for_function('window.__pronto===true', timeout=90000)
        depois = j('[X.room,[...X.cleared].sort(),S.gold]'); print(antes, depois, j('[...CT.salas.keys()]'), j.page.evaluate('Object.keys(localStorage)'))
        assert antes == depois and j('CT.ligado&&ctCalma()'); print('retoma ok', mapa)

def medir(mapa):
    """Tempo por quadro em cada sala com 4 jogadores e 6 inimigos, no jogo de hoje e na cópia."""
    tipos = {'deserto': ['mumia', 'mumia', 'escaravelho', 'escorpiao', 'mumia', 'sacerdote'],
             'geleira': ['lobo', 'lobo', 'estilhaco', 'espirito', 'lobo', 'estilhaco'],
             'esgotos': ['rato', 'afogado', 'rato', 'escafandro', 'rato', 'afogado'],
             'prisao': ['preso', 'pr_guarda', 'osso', 'mago', 'pr_besteiro', 'osso']}.get(mapa)
    for pagina in ('testar.html', None):
        with jogo(mapa, pagina=pagina, semente=5, tamanho=(1920, 1080)) as j:
            planta(j); entra(j, 4)
            r = j("""(tipos=>{const gl=renderer.getContext(),px=new Uint8Array(4),fora={},ct=typeof CT!=='undefined'&&CT.ligado,limpa=()=>{for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;};
              const med=nome=>{const t=[];for(let i=0;i<90;i++){players.forEach(p=>{p.hp=p.maxHp;p.invuln=9;});const a=performance.now();tick(1/60);renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>20)t.push(performance.now()-a);}
                t.sort((a,b)=>a-b);fora[nome]=[+t[t.length>>1].toFixed(1),+t[t.length*.95|0].toFixed(1),renderer.info.render.calls,renderer.info.render.triangles];};
              const n=ct?Object.keys(CT.mapa.salas).length:pedraSalas.length;for(let i=0;i<n;i++)X.cleared.add(i);X.key=true;
              for(let i=0;i<n;i++){limpa();const a=performance.now();pedraEnter(i);const troca=performance.now()-a;X.luta=X.ev=null;X.wait=99;tick(1/60);players.forEach((p,k)=>p.pos.set(k*1.6-2.4,0,2));(tipos||ESG_ONDAS?.[1]||[]).forEach((t,k)=>nasce(t,k-2.5,-3));med(pedraRooms[i]);fora[pedraRooms[i]].push(+troca.toFixed(0));}
              if(ct){limpa();const viz=CT.mapa.ligas[0];X.cleared.add(0);pedraEnter(viz.a);X.wait=99;for(let i=0;i<30;i++)tick(1/60);const T=[];let m=0;for(const l of CT.mapa.ligas){pedraEnter(l.a);X.wait=99;X.fresta=true;X.seen.add(7);const a=performance.now();pedraEnter(l.b,false,true);T.push(+(performance.now()-a).toFixed(0));for(let i=0;i<12;i++){const b=performance.now();tick(1/60);m=Math.max(m,performance.now()-b);}}fora['troca andando']=T;fora['maior montagem em um quadro']=+m.toFixed(0);}
              return fora})(TIPOS)""".replace('TIPOS', json.dumps(tipos)))
            print(pagina or f'cópia ligada ({mapa})'); [print('  ', k, v) for k, v in r.items()]

if __name__ == '__main__':
    for parte in sys.argv[2:] or ['caminhos', 'grupo', 'retoma', 'medir']: globals()[parte](sys.argv[1])
