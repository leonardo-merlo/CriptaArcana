"""Mede o engasgo como o jogador sente: tempo de cada quadro, com o desenho, ao vencer uma sala e andar até a vizinha.

    PYTHONUTF8=1 python andar-engasgo.py mapa [detalhe]
"""
import os, sys
from abre import jogo, planta
from provar import entra
def mede(m, detalhe=False):
    if m == 'prisao': os.environ.setdefault('PLANTA', '0')
    with jogo(m, semente=5, tamanho=(1920, 1080)) as j:
        planta(j); entra(j, 4)
        j("""globalThis.C={};globalThis.cron=(nome,f)=>function(...a){const t=performance.now();try{return f.apply(this,a);}finally{C[nome]=(C[nome]||0)+performance.now()-t;}};
          ctConstroi=cron('constroi',ctConstroi);ctMonta=cron('caminho',ctMonta);ctGrade=cron('grade',ctGrade);ctTroca=cron('troca',ctTroca);
          {const gl=renderer.getContext();for(const n of ['texImage2D','texSubImage2D','texStorage2D','generateMipmap','bufferData','linkProgram','getProgramParameter','getUniformLocation'])gl[n]=cron(n,gl[n].bind(gl));}""") if detalhe else j('globalThis.C={}')
        r = j("""(()=>{let lentos=0,total=0;const gl=renderer.getContext(),px=new Uint8Array(4),fora=[],limpa=()=>{for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;X.luta=X.ev=X.resto=null;X.wait=99;},n=Object.keys(CT.mapa.salas).length;
          const quadros=(q,nome)=>{let pior=0;for(let k=0;k<q;k++){limpa();total++;for(const c in C)delete C[c];const a=performance.now();tick(1/60);const b=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const c=performance.now();pior=Math.max(pior,c-a);
            if(c-a>70)lentos++;if(c-a>70)fora.push(nome+' q'+k+' '+(c-a).toFixed(0)+' = tick '+(b-a).toFixed(0)+' + desenho '+(c-b).toFixed(0)+'  '+Object.entries(C).filter(([,v])=>v>3).map(([k,v])=>k+' '+v.toFixed(0)).join(', '));}return pior;};
          X.key=true;X.fresta=true;X.seen.add(7);pedraEnter(0);quadros(60,'começo');const vistas=[],trocas=[];
          const visita=(i)=>{X.cleared.add(i);const a=quadros(30,pedraRooms[i]+' vencida');vistas.push([pedraRooms[i],Math.round(a)]);
            for(const l of CT.mapa.ligas){const v=l.a===i?l.b:l.b===i?l.a:-1;if(v<0||X.cleared.has(v))continue;const t0=performance.now();pedraEnter(v,false,true);trocas.push(Math.round(performance.now()-t0));const p=ctBoca(l,v);players.forEach((q,k)=>{q.pos.set(p[0]+k*.4,0,p[1]);q.alt=0;});limpa();vistas.push(['entra '+pedraRooms[v],Math.round(quadros(12,'entra '+pedraRooms[v]))]);visita(v);
              pedraEnter(i,false,true);players.forEach((q,k)=>q.pos.set(k*.4,0,2));limpa();quadros(8,'volta '+pedraRooms[i]);}};
          visita(0);return [vistas,fora,trocas,lentos,total];})()""")
        for a in r[0]: print('  ', *a)
        print('\n'.join(r[1])); print(m, 'pior quadro', max(a[1] for a in r[0]), 'ms; quadros acima de 70 ms:', r[3], 'de', r[4], '; troca de sala', r[2])
if __name__ == '__main__': mede(sys.argv[1], len(sys.argv) > 2)
