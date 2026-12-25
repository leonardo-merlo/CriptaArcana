"""Confere leitura e câmera com o entorno novo: luta com quatro jogadores, grupo espalhado, câmera mais perto e a trilha escondida.
python confere.py pasta"""
import sys
from abre import *
INIMIGOS = "['ent','cogumelo','cogumelo','javali','javali','vagalume'].forEach((t,k)=>nasce(t,k*1.6-4,-3.5))"
LIMPA = "for(const e of enemies){scene.remove(e.mesh);e.bar.remove();}enemies.length=0"
PERTO = "camera.position.sub(new THREE.Vector3(camTarget.x,0,camTarget.z)).multiplyScalar(.85).add(new THREE.Vector3(camTarget.x,0,camTarget.z))"
if __name__ == '__main__':
    pasta, q, tela = sys.argv[1], [], (0, 0, 1920, 1080)
    with jogo(DEPOIS) as j:
        j.page.add_style_tag(content='#banner{display:none!important}'); grupo(j, 4)
        def tira(nome): j.foto(f'{pasta}/confere-{nome}.jpg', tela); q.append((nome, j._quadro(tela, 960)))
        for sala in (1, 2, 5):
            vai(j, sala); j(LIMPA); j(INIMIGOS); j('players.forEach(p=>p.invuln=99)'); j.passo(.6); tira(f'luta {sala}')
            if sala == 1: j(PERTO); tira('luta 1 mais perto')
            j(LIMPA)
        vai(j, 1); j("players.forEach((p,i)=>{p.pos.x=[-8,8,-7,7][i];p.pos.z=[-4,-4,4,4][i];});S.zoom=1.6"); j.passo(.05); j('S.zoom=1.6;updCamera(0)'); tira('espalhados')
        vai(j, 2); j("X.fresta=true;ctRefaz()"); j.passo(1); tira('trilha aberta')
        j.folha(f'{pasta}/confere.jpg', q, 3); print('erros', j.erros[:3], [n for n, _ in q])
