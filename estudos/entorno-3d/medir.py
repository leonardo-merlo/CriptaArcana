"""Tempo de desenho com quatro jogadores e seis inimigos, 1920x1080, trocando o entorno de hoje e o novo na mesma página, quadro a quadro.
python medir.py [salas] [-relevo|-arvores|-paredao]: com -nome, compara o novo sem e com aquela parte
TELA=960x540 muda o tamanho da tela. Mostra 25%, 50%, desenhos e triângulos, e em cpu o tempo só de mandar desenhar."""
import sys
from abre import *
if __name__ == '__main__':
    parte = next((a[1:] for a in sys.argv[1:] if a[0] == '-'), '')
    with jogo(DEPOIS, tamanho=tuple(map(int, os.getenv('TELA', '1920x1080').split('x')))) as j:
        grupo(j, 4)
        for i in [int(a) for a in sys.argv[1:] if a[0] != '-'] or [1, 3, 5]:
            vai(j, i); j("X.luta=X.ev=null;X.wait=99")
            r = j("const PARTE='%s';" % parte+"""(()=>{const gl=renderer.getContext(),px=new Uint8Array(4),out={jogadores:players.length};
              if(!enemies.length)['ent','cogumelo','cogumelo','javali','javali','vagalume'].forEach((t,k)=>nasce(t,k*1.4-3.5,-3));for(let k=0;k<20;k++)tick(1/60);
              const T=[[],[]],C=[[],[]],info=[];for(let i=0;i<130;i++){const v=i%2;if(PARTE)scene.traverse(o=>{if(o.name===PARTE)o.visible=!!v;});else entTroca(!!v);players.forEach(p=>{p.hp=p.maxHp;p.invuln=9;});updCamera(1/60);
                const a=performance.now();renderer.render(scene,camera);if(i>9)C[v].push(performance.now()-a);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>9)T[v].push(performance.now()-a);info[v]=[renderer.info.render.calls,renderer.info.render.triangles];}
              const q=(L,p)=>+L.sort((a,b)=>a-b)[Math.floor(L.length*p)].toFixed(1);
              const d=T[0].map((a,k)=>T[1][k]-a);
              out.hoje=[q([...T[0]],.25),q([...T[0]],.5),...info[0]];out.novo=[q([...T[1]],.25),q([...T[1]],.5),...info[1]];out.dif=q(d,.5);out.cpu=[q(C[0],.5),q(C[1],.5)];out.tela=[renderer.domElement.width,renderer.domElement.height];
              for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;return JSON.stringify(out)})()""")
            print('sala', i, parte, r, flush=True)
