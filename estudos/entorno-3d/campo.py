"""Tira da página de hoje o retrato do mapa: distância até o piso e altura do piso em cada ponto. Grava campo.json, que o vale.py lê."""
from abre import *
import json
with jogo(ANTES) as j:
    c = j("({passo:flrCampo.passo,X0:flrCampo.X0,Z0:flrCampo.Z0,nx:flrCampo.nx,nz:flrCampo.nz,D:[...flrCampo.D].map(v=>+v.toFixed(2)),F:[...flrCampo.F].map(v=>+v.toFixed(2))})")
    Path(__file__).with_name('campo.json').write_text(json.dumps(c, separators=(',', ':')))
    print(j("JSON.stringify([!!X,CT.mapa.salas,camera.position.toArray(),S.zoom,Object.keys(CT.longe),renderer.getPixelRatio(),renderer.info.render])"))
