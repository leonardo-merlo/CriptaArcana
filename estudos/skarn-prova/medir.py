"""Custo de cada item, com quatro jogadores e o Skarn, em 1920x1080. Liga e desliga em rodízio na mesma cena parada,
para que outro programa pesando no notebook atinja todos os casos por igual.
    PYTHONUTF8=1 python estudos/skarn-prova/medir.py [voltas]"""
import json, os, sys, time
from pagina import jogo
voltas = int(sys.argv[1]) if len(sys.argv) > 1 else 14
with jogo(semente=201, tamanho=(1920, 1080)) as j:
    j("window.__m=[0,1,2].map(i=>({index:i,id:'manete',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));navigator.getGamepads=()=>__m;tick(1/60);")
    j("for(let i=0;i<3;i++)pedraEntra(i);gelLutaSkarn();")
    j("for(let i=0;i<460;i++){players.forEach(p=>{p.hp=p.maxHp;p.invuln=9;});tick(1/60);}")
    assert j('players.length') == 4 and not j('X.boss.sob')
    r = j("""(voltas=>{
      const gl=renderer.getContext(),px=new Uint8Array(4),b=[];scene.traverse(o=>{if(o.material?.customProgramCacheKey?.()==='boneco-acabado')b.push([o,o.material]);});
      const liso=bonecoPele(.7,false);liso.userData.luz.value=1;
      const nev=['acb-nevoa','acb-feixe'].map(n=>pedraBase.fixos[n]),desenha=()=>{renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};
      const poe=c=>{for(const n of ACB_ITENS)ACB[n]=c==='tudo'||(c!=='nada'&&c!==n)?1:0;if(c==='pele')ACB.relevo=ACB.canto=0;
        for(const [o,m] of b)o.material=c==='nada'||c==='pele'?liso:m;for(const m of nev)m.visible=c!=='nada'&&c!=='nevoa';acp.length=0;
        if(c==='explosao')acbRompe(X.boss.pos.x,X.boss.pos.z,1.25);acbTick(0);if(c==='explosao')acpAnda(.12);};
      const casos=['tudo','cor','pele','nevoa','pano','explosao','nada'],T=Object.fromEntries(casos.map(c=>[c,[]])),info={};
      for(const c of casos){poe(c);for(let i=0;i<4;i++)desenha();info[c]=[renderer.info.render.calls,renderer.info.render.triangles];}
      for(let v=0;v<voltas;v++)for(let k=0;k<casos.length;k++){const c=casos[(k*(v%2?1:casos.length-1)+v)%casos.length];poe(c);desenha();desenha();const a=performance.now();for(let i=0;i<8;i++)desenha();T[c].push((performance.now()-a)/8);}
      const fora={};for(const c of casos){const t=T[c].slice().sort((a,b)=>a-b);fora[c]={ms:+t[t.length>>1].toFixed(2),melhor:+t[0].toFixed(2),
        dif:+T[c].map((x,i)=>T.tudo[i]-x).sort((a,b)=>a-b)[t.length>>1].toFixed(2),info:info[c]};}
      poe('tudo');const q=[];for(let i=0;i<120;i++){players.forEach(p=>{p.hp=p.maxHp;p.invuln=9;});const a=performance.now();tick(1/60);const m=performance.now();desenha();q.push([m-a,performance.now()-a]);}
      const md=i=>q.map(x=>x[i]).sort((a,b)=>a-b);fora.partida={conta:+md(0)[60].toFixed(2),total:+md(1)[60].toFixed(2),p95:+md(1)[114].toFixed(2)};
      return {pecas:b.length,perdido:gl.isContextLost(),fora};})(VOLTAS)""".replace('VOLTAS', str(voltas)))
    print('peças com relevo', r['pecas'], 'perdeu a imagem', r['perdido'])
    for k, v in r['fora'].items(): print(f'{k:9}', json.dumps(v))
    print('"dif" é quanto o quadro com tudo custa a mais do que sem o item, em ms. "pele" junta relevo e sombra dos cantos.')
