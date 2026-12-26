"""O que aparece em volta durante a luta, e se todos cabem na tela com a câmera mais perto.

    PYTHONUTF8=1 python ver-entorno.py mapa pasta-das-fotos [pagina]
"""
import sys
from abre import jogo, planta
from provar import entra
def ver(mapa, pasta, pagina=None):
    with jogo(mapa, pagina=pagina, semente=5, tamanho=(1920, 1080)) as j:
        planta(j); entra(j, 4); n = j('Object.keys(CT.mapa.salas).length'); q = []
        j("""globalThis.limpa=()=>{for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0;};
          globalThis.chega=i=>{X.key=true;const l=CT.mapa.ligas.find(l=>(l.a===i||l.b===i)&&(!l.se||l.se()));limpa();
            if(l){const v=l.a===i?l.b:l.a;X.cleared.add(v);X.cleared.delete(i);pedraEnter(v);limpa();X.luta=X.ev=X.resto=null;for(let k=0;k<5;k++)tick(1/60);pedraEnter(i,false,true);}
            for(const p of players)p.invuln=1e9;for(let k=0;k<80;k++)tick(1/60);};
          globalThis.junta=r=>{players.forEach((p,k)=>{const a=k*Math.PI/2+.8;p.pos.set(Math.cos(a)*r,0,Math.sin(a)*r*.7+1);p.alt=0;});for(const e of enemies)e.t=9;};
          globalThis.fora=()=>{camera.updateMatrixWorld();return players.filter(p=>[0,2].some(y=>{const v=new THREE.Vector3(p.pos.x,y,p.pos.z).project(camera);return Math.abs(v.x)>.97||Math.abs(v.y)>.97;})).length;};""")
        for i in range(n):
            j(f'chega({i});junta(1.5);for(let k=0;k<90;k++){{tick(1/60);junta(1.5);}}')
            r = j("""(()=>{const gl=renderer.getContext(),px=new Uint8Array(4),t=[];for(let k=0;k<40;k++){const a=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);t.push(performance.now()-a);}
              return [pedraRooms[X.room],'zoom '+S.zoom.toFixed(2),'inimigos '+enemies.length,'aberto '+CT.aberto,'salas '+[...CT.salas.keys()],'caminhos '+CT.ligas.size,'desenho '+t.sort((a,b)=>a-b)[20].toFixed(1)+' ms'];})()""")
            f = f'{pasta}/{mapa}-{i}.jpg'; j.foto(f); q.append((r[0], f))
            sobra = j('[3,6,9,12.5].map(r=>{for(let k=0;k<150;k++){tick(1/60);junta(r);}for(let k=0;k<3;k++)updCamera(1/60);return fora();})')
            print(*r, 'fora da tela', sobra)
        j.folha(f'{pasta}/{mapa}-entorno.jpg', q, 3); assert not j.erros, j.erros[:3]
if __name__ == '__main__': ver(*sys.argv[1:])
