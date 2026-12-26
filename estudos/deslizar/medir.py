"""Anda em rumos sorteados e conta quantas vezes o personagem para em algo que dava para contornar, com o ajuste desligado e ligado.

    PYTHONUTF8=1 python medir.py mapa [rumos por sala] [jogadores]
"""
import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'mapa-continuo'))
from abre import jogo, planta
from importlib import import_module
ANDA = import_module('provar-mapa').ANDA
def medir(mapa, rumos=40, n=1):
    # hoje-<mapa> usa o testar.html, em que Esgotos e Geleira têm as salas soltas. acampamento mede o acampamento.
    solto = mapa.startswith('hoje-') or mapa == 'acampamento'; nome = {'acampamento': 'prisao'}.get(mapa, mapa.replace('hoje-', ''))
    if mapa == 'acampamento':
        from playwright.sync_api import Page
        ida = Page.goto; Page.goto = lambda self, url, **k: ida(self, url+'&acampamento', **k)
    with jogo(nome, pagina=f"estudos/deslizar/{'testar' if solto else mapa}.html", semente=3) as j:
        planta(j); j(ANDA)
        for k in range(int(n)-1): j(f'pedraEntra({k});players.at(-1).invuln=1e9')
        r = j("""(()=>{const RUMOS=%d,n=CT.ligado?Object.keys(CT.mapa.salas).length:acampamento?1:6,todas=[...Array(n).keys()],p=players[0];p.invuln=1e9;const sai=[],D0=desliza;let TT=null;desliza=(...a)=>{const ox=DESLIZA.x,oz=DESLIZA.z,anda=DESLIZA.anda,px=a[0].pos.x,pz=a[0].pos.z,t=performance.now();D0(...a);TT.ativo+=performance.now()-t>.02;{const q=a[0],l=Math.hypot(q.pos.x-ox,q.pos.z-oz),v=Math.hypot(q.iv.x,q.iv.z)*a[1];if(anda&&q.kb.lengthSq()<.25&&(q.pos.x!==px||q.pos.z!==pz)&&l>v*1.06+1e-4)TT.longo++;}const m=performance.now()-t;TT.ms+=m;TT.pior=Math.max(TT.pior,m);};
          // Existe caminho curto até um ponto à frente? Busca no piso alcançável, sem usar a conta do ajuste.
          const evita=(l,x,z,ux,uz)=>{const a0=Math.round(x*4),b0=Math.round(z*4);let ini=null;for(let i=-1;i<2&&!ini;i++)for(let k=-1;k<2;k++)if(l[pedraNo(a0+i,b0+k)]){ini=[a0+i,b0+k];break;}if(!ini)return false;
            // Vale se rende pelo menos .3 de avanço por passo andado, com avanço de .8 ou mais.
            const D=new Map([[ini.join(),0]]),fila=[[0,...ini]];while(fila.length){fila.sort((a,b)=>b[0]-a[0]);const [c0,a,b]=fila.pop();if(c0>D.get(a+','+b))continue;const f=(a/4-x)*ux+(b/4-z)*uz;if(f>.8&&f/c0>.3)return true;
              for(const [c,d] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=(a+c)+','+(b+d),n=c0+(c&&d?.354:.25);if(n>3||n>=(D.get(k)??9)||!l[pedraNo(a+c,b+d)])continue;D.set(k,n);fila.push([n,a+c,b+d]);}}return false;};
          for(const lig of [false,true]){let semente=11;const rnd=()=>(semente=(semente*16807)%%2147483647)/2147483647;DESLIZA.ligado=lig;
            const T={ajuste:lig,ms:0,pior:0,ativo:0,longo:0,rumos:0,paradas:0,evitaveis:0,tremeu:0,dentro:0,fora:0,rapido:0,salas:{},ex:[],tr:[]};TT=T;
            for(const i of todas){if(!acampamento){livra(...todas);poe(i);}const chefe=!acampamento&&i===todas.length-1;const l=X.livre;let ev=0;
              for(let k=0;k<RUMOS;k++){let a,b;for(let q=0;q<400;q++){a=Math.floor(rnd()*127)-63;b=Math.floor(rnd()*79)-39;if(l[pedraNo(a,b)])break;}
                if(X.room!==i)poe(i);const amigos=players.slice(1);if(chefe){X.cleared.delete(i);if(CT.ligado)ctGrade();}p.pos.set(a*.25,0,b*.25);p.bom=null;p.alt=0;p.contorno=null;amigos.forEach((q,k)=>{let c=a,d=b;for(const [e,f] of [[4,0],[-4,0],[0,4],[0,-4],[4,4],[-4,-4],[4,-4]].slice(k))if(l[pedraNo(a+e,b+f)]){c=a+e;d=b+f;break;}q.pos.set(c*.25,0,d*.25);q.bom=null;q.alt=0;q.contorno=null;});const an=rnd()*TAU,ux=Math.cos(an),uz=Math.sin(an);T.rumos++;
                window.__bot=(b,I)=>{I.mx=ux;I.mz=uz;return I;};
                let hist=[],parou=false,ida=0;for(let q=0;q<110&&X.room===i;q++){const x=p.pos.x,z=p.pos.z;if(chefe)X.wait=1e9;tick(1/60);const d=Math.hypot(p.pos.x-x,p.pos.z-z);if(X.room!==i)break;
                  if(q>2){if(d>p.speed/60*1.08)T.rapido++;for(const q of players){if(blocked(q.pos.x,q.pos.z,q.r-.2))T.dentro++;if(!pisoVale(q.pos.x,q.pos.z))T.fora++;}}
                  hist.push([p.pos.x,p.pos.z,d]);if(hist.length>15){const h=hist.at(-16),rede=Math.hypot(p.pos.x-h[0],p.pos.z-h[1]),c=hist.slice(-15).reduce((s,v)=>s+v[2],0);if(rede<.12){parou=true;if(c>.5){T.tremeu++;T.tr.push([i,...hist[0].slice(0,2).map(v=>+v.toFixed(2)),...h.slice(0,2).map(v=>+v.toFixed(2)),Math.round(an*57.3),+c.toFixed(2)]);}break;}}}
                if(parou&&X.room===i){T.paradas++;if(evita(l,p.pos.x,p.pos.z,ux,uz)){T.evitaveis++;ev++;if(T.ex.length<14)T.ex.push([i,+p.pos.x.toFixed(2),+p.pos.z.toFixed(2),Math.round(an*57.3)]);}}}
              T.salas[pedraRooms[i]]=ev;}
            sai.push(T);}
          window.__bot=null;desliza=D0;sai.push(pedraOnde());return sai;})()""" % int(rumos))
        for v in r: print(json.dumps(v, ensure_ascii=False))
        print('erros', j.erros[:2])
if __name__ == '__main__': medir(*sys.argv[1:])
