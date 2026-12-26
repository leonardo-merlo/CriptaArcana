"""Tira de uma página da Floresta o retrato do mapa: distância até o piso, altura do piso e a faixa das trilhas escondidas. O vale.py lê o arquivo gravado.
python campo.py [saida.json]   ORIGEM=caminho da página, a partir da raiz do projeto"""
from abre import *
import json
if __name__ == '__main__':
    saida = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name('campo.json')
    with jogo(os.getenv('ORIGEM', ANTES)) as j:
        c = j("({passo:flrCampo.passo,X0:flrCampo.X0,Z0:flrCampo.Z0,nx:flrCampo.nx,nz:flrCampo.nz,D:[...flrCampo.D].map(v=>+v.toFixed(2)),F:[...flrCampo.F].map(v=>+v.toFixed(2)),segredo:CONTINUO.floresta.ligas.filter(l=>l.segredo).flatMap(l=>l.trechos.map(t=>[t.x0,t.x1,t.z0,t.z1]))})")
        saida.write_text(json.dumps(c, separators=(',', ':'))); print(saida, 'trilhas escondidas', c['segredo'], 'ponto de vista', j('[S.zoom,camera.position.y-camTarget.y,camera.position.z-camTarget.z]'), 'erros', j.erros)
