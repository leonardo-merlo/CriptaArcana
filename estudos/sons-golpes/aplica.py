"""Aplica trocas exatas de texto. Se algum trecho mudou, para sem gravar nada."""
from pathlib import Path
import re, sys
def aplica(trocas):
    """trocas: (arquivo dentro de src, som ou None, trecho que sai, trecho que entra, vezes)"""
    raiz = Path(sys.argv[1])/'src'
    textos = {f: (raiz/f).read_bytes().decode('utf8') for f in {t[0] for t in trocas}}
    for f, som, de, para, vezes in trocas:
        t = textos[f]; assert t.count(de) == vezes, (f, som, 'mudou')
        assert not som or re.findall(r"'([\w-]+)':\[", t[:t.index(de)])[-1] == som, (som, 'fora do lugar')
        textos[f] = t.replace(de, para)
    for f, t in textos.items(): (raiz/f).write_bytes(t.encode('utf8'))
    print(len(trocas), 'trocas feitas')
