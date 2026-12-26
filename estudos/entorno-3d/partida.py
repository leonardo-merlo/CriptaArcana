"""Roda os testes da Floresta, sem mudar nada neles, na página com o entorno novo.
python partida.py floresta-caminho|floresta-luta|floresta-perigos [argumentos do teste]"""
import runpy, types
from abre import *
if __name__ == '__main__':
    nome = sys.argv[1]; falso = types.ModuleType('prova'); falso.jogo = lambda modo='floresta', **op: jogo(DEPOIS, **{'tamanho': (1280, 720), **op}); sys.modules['prova'] = falso
    alvo = RAIZ/'estudos/floresta/novos/tests'/f'{nome}.py'; sys.argv = [str(alvo), *sys.argv[2:]]; runpy.run_path(str(alvo), run_name='__main__')
