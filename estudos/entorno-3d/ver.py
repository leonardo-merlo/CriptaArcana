"""Fotos na câmera de jogo. python ver.py antes|depois pasta [lugares]"""
import sys
from abre import *
LUGARES = {'0': (0,), '1': (1,), '2': (2,), '3': (3,), '4': (4,), '5': (5,), 'a': (0, 0, -13), 'b': (1, -20, 1), 'c': (1, 20, -3), 'd': (2, 0, -22), 'e': (3, 0, -22), 'f': (4, 0, -14)}
if __name__ == '__main__':
    qual, pasta, *l = sys.argv[1:]
    with jogo({'antes': ANTES, 'depois': DEPOIS}[qual]) as j:
        j.page.add_style_tag(content='#banner{display:none!important}')
        q = []
        for n in l or LUGARES:
            vai(j, *LUGARES[n]); f = f'{pasta}/{qual}-{n}.jpg'; j.foto(f, (0, 0, 1920, 1080)); q.append((n, j._quadro((0, 0, 1920, 1080), 960)))
        j.folha(f'{pasta}/{qual}.jpg', q, 3)
        print('erros', j.erros[:2], j('JSON.stringify(renderer.info.render)'))
