"""Liga a voz de tigre do Skarn: python estudos/skarn-rugido/ligar.py <pasta do jogo>

Funciona antes ou depois das trocas de estudos/sons-golpes. Se algum trecho mudou, para sem gravar nada.
"""
from pathlib import Path
import re, shutil, sys
AQUI = Path(__file__).resolve().parent; RAIZ = Path(sys.argv[1])
textos = {}
def troca(f, de, para, regex=False):
    t = textos.setdefault(f, (RAIZ/f).read_bytes().decode('utf8'))
    fim = '\r\n' if '\r\n' in t else '\n'; para = para.replace('\n', fim)
    if regex:
        achados = re.findall(de, t); assert len(achados) == 1, (f, de, len(achados)); textos[f] = re.sub(de, lambda _: para, t)
    else:
        assert t.count(de) == 1, (f, de, t.count(de)); textos[f] = t.replace(de, para)

troca('src/ordem.json', '"core/audio-receitas.js",', '"core/audio-receitas.js",\n  "core/audio-gravacoes.js",')
troca('build.mjs', "const model = name =>", """// Gravações da voz do Skarn: assets/sons/skarn-<som>-<variante>.mp3.
const gravacoes = Object.fromEntries(Object.entries({desperta:2,rugido:2,brada:3,agonia:1,rosna:3,sopro:1})
  .map(([nome, n]) => ['skarn-'+nome, Array.from({length:n}, (_, i) => readFileSync(new URL('assets/sons/skarn-'+nome+'-'+(i+1)+'.mp3', import.meta.url)).toString('base64'))]));
const model = name =>""")
troca('build.mjs', "  .replace('__CARTAS_ICONES__'", "  .replace('__GRAVACOES__', () => JSON.stringify(gravacoes))\n  .replace('__CARTAS_ICONES__'")
# A mesa ganha k.fita. A variante é a mesma que a receita já sorteia.
troca('src/core/audio-receitas.js', "    // Ar que cresce e some em curva de sino", """    // Gravação de audio-gravacoes.js. Enquanto não foi lida, a receita fica muda.
    fita(nome,vol=1){
      const l=pedraFitas[nome];if(!l)return;
      const s=ctx.createBufferSource(),g=ctx.createGain();
      s.buffer=l[(semente-1)%l.length];s.playbackRate.value=tom;g.gain.value=vol;s.connect(g).connect(destino);s.start(t0);
    },
    // Ar que cresce e some em curva de sino""")
troca('src/core/audio-pedra.js', "function pedraRende(nome,variante=0){", "async function pedraRende(nome,variante=0){\n  await pedraFitasProntas;")
S = 'src/inimigos/geleira-skarn.js'
troca(S, r"  // A voz: grave no peito[^\r\n]*", "  // A voz é a gravação de um tigre, mais lenta e mais grave, escolhida pelo Léo em 25/12/2026. Nada sintetizado por cima.", True)
for nome, dur, op, vol in [
    ('desperta', 3.7, 'v:2,pri:5,duck:.5,eco:.8', 1.4), ('rugido', 2.85, 'v:2,pri:5,duck:.42,eco:.7', 1.35),
    ('brada', 1.7, 'v:3,pri:5,min:.25,duck:.3,eco:.55', 1), ('agonia', 3.05, 'v:1,pri:5,duck:.5,eco:.9', 1.15),
    ('rosna', 1.1, 'v:3,pri:4,min:.2,eco:.4', 1.05)]:
    troca(S, rf"  'skarn-{nome}':\[[^\r\n]*", f"  'skarn-{nome}':[{dur},1,{{{op}}},k=>{{k.fita('skarn-{nome}',{vol});}}],", True)
# No sopro fica o vento do gelo e sai só a garganta sintetizada.
troca(S, r"k\.brado\(1\.7,\.42,\{[^}]*\}\);", "k.fita('skarn-sopro',.55);", True)

for f, t in textos.items(): (RAIZ/f).write_bytes(t.encode('utf8'))
shutil.copy(AQUI/'novos/src/core/audio-gravacoes.js', RAIZ/'src/core/audio-gravacoes.js')
(RAIZ/'assets/sons').mkdir(parents=True, exist_ok=True)
for f in (AQUI/'novos/assets/sons').glob('*.mp3'): shutil.copy(f, RAIZ/'assets/sons')
print('Voz do Skarn ligada')
