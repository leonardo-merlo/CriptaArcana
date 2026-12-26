"""Mede a dificuldade com o jogo que o Léo descreveu: andar em volta dos inimigos e bater, sem nunca esquivar.

    PYTHONUTF8=1 python tests/dificuldade.py [partidas] [prisao, esgotos, geleira, deserto ou floresta]

Para cada nível e cada grupo de inimigos conta os golpes que saíram, os que acertaram, a vida perdida por minuto
e quanto de uma vida inteira cada luta gasta. O segundo jogador, o atento, também lê o gesto e esquiva, com atraso e erro humanos. O herói não morre durante a medida: a vida perdida é somada e reposta.
"""
from pathlib import Path
import json, os, sys
os.environ.setdefault('PAGINA', 'testar.html')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'tools'))
from prova import jogo

CASOS = {
    'Esqueletos': ('prisao', [['osso', -4, -3], ['osso', 4, -3], ['osso', 0, -5]]),
    'Corrompidos': ('prisao', [['preso', -4, -3], ['preso', 4, -3]]),
    'Guardas': ('prisao', [['pr_guarda', -4, -3], ['pr_guarda', 4, -3], ['pr_besteiro', 0, -6]]),
    'Prisão mista': ('prisao', [['osso', -4, -3], ['preso', 4, -3], ['mago', 0, -6], ['pr_besteiro', 5, -5]]),
    'Executor': ('prisao', [['carrasco', 0, -5]]),
    'Carcereiro': ('prisao', [['chaves', 0, -5]]),
    'Ratos e Afogado': ('esgotos', [['rato', -4, -3], ['rato', 4, -3], ['afogado', 0, -4]]),
    'Escafandrista': ('esgotos', [['escafandro', 0, -5], ['rato', 4, -3]]),
    'Vexa': ('esgotos', [['vexa', 0, -5]]),
    'Lobos': ('geleira', [['lobo', -4, -3], ['lobo', 4, -3], ['lobo', 0, -5]]),
    'Espírito e Lobo': ('geleira', [['espirito', 0, -5], ['lobo', 4, -3]]),
    'Estilhaços': ('geleira', [['estilhaco', -4, -3], ['estilhaco', 4, -3], ['estilhaco', 0, -5]]),
    'Yeti': ('geleira', [['yeti', 0, -5]]),
    'Skarn': ('geleira', [['skarn', 0, -1.4]]),
    'Escaravelhos': ('deserto', [['escaravelho', -4, -3], ['escaravelho', 4, -3], ['escaravelho', 0, -5]]),
    'Escorpião': ('deserto', [['escorpiao', 0, -5]]),
    'Múmia e Sacerdote': ('deserto', [['mumia', -3, -3], ['sacerdote', 1, -5]]),
    'Deserto misto': ('deserto', [['mumia', -4, -3], ['sacerdote', 0, -5], ['escaravelho', 4, -3]]),
    'Sekhet': ('deserto', [['farao', 0, -4.4]]),
    'Javalis': ('floresta', [['javali', -4, -3], ['javali', 4, -3]]),
    'Cogumelos e Vagalume': ('floresta', [['cogumelo', -3, -3], ['cogumelo', 3, -3], ['vagalume', 0, -5]]),
    'Ent': ('floresta', [['ent', 0, -5]]),
    'Floresta mista': ('floresta', [['cogumelo', -4, -3], ['vagalume', 0, -5], ['javali', 4, -3]]),
    'Sylvara': ('floresta', [['driade', 0, -4.4]]),
}
PREPARA = r"""
globalThis.M={};
// Circula no raio do alcance da arma, sempre de frente para o inimigo mais perto. Ao encostar na parede, inverte.
window.__bot=(p,I)=>{
  Object.assign(I,{mx:0,mz:0,fire:false,dash:false,shield:false});if(p.dead)return I;
  const e=enemies.filter(e=>!e.dead&&e.spawnT<=0).sort((a,b)=>!!a.sob-!!b.sob||d2(a.pos,p.pos)-d2(b.pos,p.pos))[0];if(!e)return I;
  const l=Math.sqrt(d2(e.pos,p.pos))||1,ux=(e.pos.x-p.pos.x)/l,uz=(e.pos.z-p.pos.z)/l,quer=M.longe?6.5:e.r+1.75,erro=clamp((l-quer)*.9,-1,1);
  p.aim.copy(e.pos);
  const anda=s=>{const x=ux*erro-uz*s,z=uz*erro+ux*s,h=Math.hypot(x,z)||1;return [x/h,z/h];};
  let [x,z]=anda(M.lado);
  if(blocked(p.pos.x+x*1.1,p.pos.z+z*1.1,p.r)){M.lado*=-1;[x,z]=anda(M.lado);if(blocked(p.pos.x+x*.8,p.pos.z+z*.8,p.r)){const c=Math.hypot(p.pos.x,p.pos.z)||1;x=-p.pos.x/c;z=-p.pos.z/c;}}
  I.mx=x;I.mz=z;I.fire=l<(M.longe?9:e.r+2.4);
  if(M.atento){
    // Falta quanto para cada golpe que pode alcançar o herói. Decide uma vez por golpe se percebe e com que erro.
    for(const o of enemies){
      if(o.dead)continue;const perto=Math.sqrt(d2(o.pos,p.pos));let chave=null,falta=9;const te=teles.find(t=>t.dono===o&&!t.line);
      if(o.acao&&!o.acao.bateu&&o.acao.etapa.areas?.length){chave=o.acao.etapa;falta=(chave.aviso-o.acao.t+(o.acao.segura||0))/tempoNow();if(perto>9)continue;}
      else if(o.technique&&!o.technique.recover&&!o.technique.struck){chave=o.technique.stages[o.technique.index];falta=(chave.warn-o.technique.elapsed)/tempoNow();if(perto>4)continue;}
      else if(te){chave=te;falta=te.dur-te.t;if(Math.hypot(te.x-p.pos.x,te.z-p.pos.z)>4)continue;}
      else if(o.wind>0){chave=o.wT??={};falta=o.wind/tempoNow();if(perto>3.4&&o.type!=='pr_besteiro')continue;}
      else {o.wT=null;continue;}
      if(!M.plano.has(chave))M.plano.set(chave,Math.random()<.12?-9:.2+(Math.random()+Math.random()-1)*.16);
      if(falta<=M.plano.get(chave)){M.plano.set(chave,-9);if(p.cd.dash<=0)I.dash=true;else M.guarda=.35;}
    }
    if(M.guarda>0){M.guarda-=1/60;I.shield=true;I.fire=false;}
  }
  return I;
};
globalThis.mede=(nivel,longe,lista,limite,atento)=>{
  M.longe=longe;M.atento=atento;M.plano=new WeakMap();M.guarda=0;
  pedraAjustes.nivel=nivel;
  for(const e of enemies){clearTechnique(e);scene.remove(e.mesh);e.bar.remove();if(e.line)scene.remove(e.line);}enemies.length=0;
  X.cleared=new Set(pedraRooms.keys());X.ev=X.luta=null;X.cellTimer=Infinity;pedraEnter(['skarn','farao','driade'].includes(lista[0][0])?5:typeof floresta!=='undefined'&&floresta?0:typeof deserto!=='undefined'&&deserto?4:typeof geleira!=='undefined'&&geleira?3:2,true);X.lock=0;
  const p=players[0];P=p;pedraVez(p,()=>equipWeapon(p,p.weapons[pedraTypes.indexOf(longe?'arco':'sword')]));p.pos.set(0,0,4);p.hp=p.maxHp;p.energy=100;M.lado=1;
  for(const [t,x,z] of lista)nasce(t,x,z);if(['skarn','farao','driade'].includes(lista[0][0]))X.boss=enemies[0];
  // A luta fecha as passagens, como no jogo. Aberta, o herói saía da sala no meio da medida.
  const sala=X.room;X.cleared.delete(sala);X.wave=9;
  let t=0,perda=0,golpes=0,certo=0,junto=0;const antes=new Map();
  while(t<limite&&enemies.some(e=>!e.dead)){
    p.invuln=Math.min(p.invuln,0);const hp=p.hp;tick(1/60);t+=1/60;
    if(p.hp<hp){perda+=hp-p.hp;certo++;}p.hp=p.maxHp;if(p.dead||S.mode!=='play'||X.room!==sala)throw Error('a medida saiu da luta');
    for(const e of enemies){const a=e.dead?null:e.acao||e.technique||(e.prep?1:null);if(a&&a!==antes.get(e))golpes++;antes.set(e,a);}
  }
  return [t,perda,golpes,certo,p.maxHp];
};
"""

def mede(partidas=4, regioes=('prisao', 'esgotos', 'geleira', 'deserto', 'floresta')):
    saida = {}
    for regiao in regioes:
        with jogo(semente=5) as j:
            j(PREPARA); j(f"if('{regiao}'!=='prisao')pedraRegiao('{regiao}')")
            for caso, (r, lista) in CASOS.items():
                if r != regiao: continue
                for longe, atento in ((0, 0), (1, 0), (0, 1), (1, 1)):
                    linha = []
                    for nivel in ('facil', 'normal', 'dificil'):
                        v = [j(f"mede('{nivel}',{longe},{json.dumps(lista)},{75 if len(lista)==1 else 60},{atento})") for _ in range(partidas)]
                        t, perda, golpes, certo = (sum(x[i] for x in v) for i in range(4))
                        linha.append((perda/partidas/v[0][4], 100*certo/max(1, golpes), t/partidas))
                    saida[caso, longe, atento] = linha
                    print(f"{caso:16} {'longe' if longe else 'perto'} {'atento ' if atento else 'circula'} " + ' | '.join(f'{a:5.2f} vidas {b:4.0f}% acerta {c:3.0f} s' for a, b, c in linha), flush=True)
    return saida

if __name__ == '__main__':
    mede(int(sys.argv[1]) if len(sys.argv) > 1 else 4, sys.argv[2:] or ('prisao', 'esgotos', 'geleira'))
