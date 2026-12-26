"""Apoio a personagens de pele à mostra: pontos na superfície, pintura, espinhos e planos marcados. Usa escultura.py sem alterar nada nela."""
import math
import numpy as np
import bpy
import escultura as E
from escultura import curva, junta, torneado, rgb

def sup(arg, o, d, r=.8):
    """Ponto e direção para fora na superfície da argila, vindo de longe na direção d até o ponto o."""
    o, d = np.array(o, float), np.array(d, float); d /= np.linalg.norm(d)
    t = np.linspace(r, 0, 1400); P = o+t[:, None]*d; p = P[int(np.argmax(arg.campo(P) < 0))]
    e = .004; g = arg.campo(np.concatenate([p+e*np.eye(3), p-e*np.eye(3)])); g = g[:3]-g[3:]
    return p, g/(np.linalg.norm(g)+1e-9)

def faixa(arg, pontos, larg, cor, alto=.004, n=7):
    """Pintura, cicatriz ou rachadura colada na pele. pontos = [(origem, direção)]."""
    Q = curva([sup(arg, *q)[0] for q in pontos], n); c = np.mean([np.array(o, float) for o, _ in pontos], 0)
    P = [sup(arg, c, q-c) for q in Q]; W = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(larg)), larg); T = np.gradient(np.array([p for p, _ in P]), axis=0)
    V, F = [], []
    for (p, q), w, t in zip(P, W, T):
        t = t/(np.linalg.norm(t)+1e-9); l = np.cross(t, q)
        V += [p-l*w-q*.004, p-l*w+q*alto, p+q*alto*1.4, p+l*w+q*alto, p+l*w-q*.004]
    for i in range(n-1):
        for k in range(5): j = (k+1) % 5; F.append((i*5+k, i*5+j, i*5+5+j, i*5+5+k))
    F += [(4, 3, 2, 1, 0), tuple(range(n*5-5, n*5))]; junta(V, F, rgb(cor))

def piramide(cor, p, d, r, h, n=4, giro=.5, base=None):
    """Espinho facetado que sai do ponto p na direção d."""
    d = np.array(d, float); d /= np.linalg.norm(d); a = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); m = lambda q: np.array(p)+a*q[0]+d*q[1]+b*q[2]
    if base: torneado(base, [(0, -.02, 0, r*1.22, r*1.22, .7), (0, .012, 0, r*1.2, r*1.2, 1), (0, .024, 0, r*1.02, r*1.02, 1.3)], n, giro, m=m)
    torneado(cor, [(0, 0, 0, r, r, .72), (0, h*.45, 0, r*.6, r*.6, .9), (0, h, 0, .003, .003, 1.2)], n, giro, m=m, varia=.22)

def exporta(destino, angulos, padrao=38):
    """Igual a escultura.exporta, com o ângulo da quina escolhido por peça. Ângulo menor deixa os músculos em planos."""
    objs = E.pinta(); total = 0
    for nome, (bm, *_) in objs.items():
        me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=math.radians(angulos.get(nome, padrao))); ob = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(ob)
        x, y, z = E.PECAS[nome]['origem']; ob.location = (x, -z, y); me.color_attributes.active_color = me.color_attributes['Color']; total += len(me.polygons); print('  ', nome, len(me.polygons))
    print('triângulos', total)
    bpy.ops.export_scene.gltf(filepath=str(destino), export_format='GLB', export_materials='NONE', export_active_vertex_color_when_no_material=True)

def mao(s, palma, dedo, k=1.0, grosso=1.0, garra=0.0):
    """Mão meio fechada em volta do cabo, com o punho em y = -0,33. k aumenta tudo, garra afina e alonga a ponta dos dedos."""
    M = E.Argila().elipse((0, -.31, -.006), (.034*k, .046*k, .044*k), .02).elipse((s*.008, -.29, -.012), (.032*k, .038*k, .036*k), .02).capsula((0, -.24, 0), (0, -.29, 0), .03*k, .03*k, .02)
    M.malha((-.1, -.4, -.11), (.1, -.2, .1), .007*k, 100, palma)
    for i in range(4):
        z = (.034-i*.0225)*k; r = (.0125-.0008*abs(i-1.2))*k*grosso
        P = [(s*.024*k, -.312, z), (s*.04*k, -.342, z*1.05), (s*.022*k, -.372, z*1.02), (-s*.012*k, -.366, z), (-s*.018*k, -.345, z*.95)]
        E.tubo(rgb(dedo)*(1+.08*(i % 2)), P, [r, r*1.1, r*1.04, r*.95, r*(.6-.5*garra)], 6, 5)
        E.caixa(rgb(dedo)*1.2, (s*.0415*k, -.33, z*1.03), (.007*k, .009*k, .009*k), .35)
    E.tubo(rgb(dedo)*1.05, [(-s*.018*k, -.285, .032*k), (-s*.028*k, -.315, .05*k), (-s*.008*k, -.342, .056*k), (s*.012*k, -.35, .05*k)], [.014*k, .0145*k, .0125*k, .008*k*(1-garra*.7)], 6, 5)

def sobre(arg, eixo=(0, 0)):
    """Superfície que veste a argila: u é o ângulo a partir da frente, v a altura, d a distância para fora."""
    from functools import lru_cache
    @lru_cache(None)
    def ponto(u, v): return sup(arg, (eixo[0], v, eixo[1]), (math.sin(u), 0, math.cos(u)), .6)
    def f(u, v, d=0): p, q = ponto(round(float(u), 5), round(float(v), 5)); return p+q*d
    f.normal = lambda u, v: ponto(round(float(u), 5), round(float(v), 5))[1]
    return f
