"""Geometria compartilhada pelos personagens no Blender."""
from math import cos, sin, tau
import bpy

verts, faces, colors = [], [], []

def face(indices, color):
    faces.append(indices)
    colors.append(color)


def loft(color, rows, n=8):
    """Perfis elípticos do pé para a cabeça, com deslocamento lateral e frontal."""
    start = len(verts)
    for k, (x, y, z, w, d) in enumerate(rows):
        base = len(verts)
        for i in range(n):
            a = tau*(i+.5)/n
            verts.append((x+w*cos(a), -z+d*sin(a), y))
            if k:
                u, v = base+i, base+(i+1)%n
                face((u-n, v-n, v, u), color)
    face(tuple(reversed(range(start, start+n))), color)
    face(tuple(range(base, base+n)), color)


def oval(color, x, y, z, w, h, d, n=8):
    loft(color, [(x,y+h*t,z,w*r,d*r) for t,r in
                 [(-1,.28),(-.35,.95),(.32,1),(1,.25)]], n)


def finish(name, origin=(0,0,0)):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    attr = mesh.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
    for poly, rgb in zip(mesh.polygons, colors):
        # Acabamento pintado nos vértices, sem separar peças em novos materiais.
        metal = rgb in (0x8992A6,0xE1DAD1,0x68728D,0x38374A,0xD8D4CC,0x687683,
                        0x899AB9,0xE4E7F1,0xFFB452,0xECA451,0xEAAF58,0xE9A64B)
        x,y,up = poly.normal
        rgb8 = [(rgb >> b & 255) for b in (16,8,0)]
        low,high = min(verts[i][2] for i in poly.vertices),max(verts[i][2] for i in poly.vertices)
        for i in poly.loop_indices:
            u,v,h = verts[mesh.loops[i].vertex_index]
            # Sombra na base, reflexo estreito no aço e no latão.
            slope = (h-low)/(high-low)-.5 if high-low>.012 else 0
            tint = 1.08 + .23*up - .11*x - .08*y + slope*(.43 if metal else .29)
            lift = .08*max(0,up)**2 if max(rgb8)>60 else 0
            if metal:
                glint = max(0,.92*cos(14*u+3*h)+.08)**6
                lift += .26*glint + .09*max(0,up)
                tint -= .12
            attr.data[i].color_srgb = (*[min(1,c*tint/255+lift) for c in rgb8],1)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    x,y,z = origin
    obj.location = (x,-z,y)
    verts.clear()
    faces.clear()
    colors.clear()



def panel(color, x, y, z, points, depth=.018):
    """Placa com contorno no plano frontal. Corrige o sentido de peças espelhadas."""
    start = len(verts)
    n = len(points)
    if sum(a*d-b*c for (a,b),(c,d) in zip(points, points[1:]+points[:1])) < 0:
        points = points[::-1]
    for dz in (0, depth):
        verts.extend((x+u, -z-dz, y+v) for u,v in points)
    face(tuple(start+i for i in reversed(range(n))),color)
    face(tuple(start+n+i for i in range(n)),color)
    for i in range(n):
        a,b=start+i,start+(i+1)%n
        face((a,b,b+n,a+n),color)


def pleat(color, x, y, z, points, depth=.018):
    """Dobra em relevo sobre um painel convexo, com a bainha no plano original."""
    panel(color,x,y,z,points,depth)
    n=len(points)
    ring=faces.pop(-n-1)
    colors.pop(-n-1)
    center=len(verts)
    verts.append((x+sum(a for a,b in points)/n,-z-depth-.035,y+sum(b for a,b in points)/n))
    for a,b in zip(ring,ring[1:]+ring[:1]):
        face((a,b,center),color)


def band(color, y, w, d, thickness, x=0, z=0, n=8):
    loft(color,[(x,y,z,w,d),(x,y+thickness,z,w,d)],n)


def clasp(x,y,z,w,h,metal,center):
    for scale,tint in [(1,metal),(.68,center)]:
        a,b=w*scale,h*scale
        panel(tint,x,y,z, [(-a,-b),(a,-b),(a,b),(-a,b)],.012)
        z+=.013


def keyhole(x,y,z,k,metal):
    panel(metal,x,y,z,[(u*k,v*k) for u,v in
        [(0,.23),(.16,.115),(.16,-.14),(.1,-.14),(.1,-.21),(-.1,-.21),(-.1,-.14),(-.16,-.14),(-.16,.115)]])
    panel(0x190F18,x,y,z+.02,[(u*k,v*k) for u,v in
        [(-.052,-.135),(-.028,-.012),(-.069,.031),(-.062,.096),(0,.128),
         (.062,.096),(.069,.031),(.028,-.012),(.052,-.135)]],.008)


def sword(width,length):
    """Lâmina com dois gumes e crista central, eixo local alinhado à mão."""
    band(0x392435,-.235,.051,.053,.428,n=6)
    oval(0xCD8139,0,-.237,0,.075,.071,.076,5)
    panel(0xE9A64B,0,.15,-.059,[(-.282,-.075),(-.25,.026),(0,.069),
                                (.25,.026),(.282,-.075),(0,-.026)],.118)
    oval(0xFFCD68,0,.159,0,.081,.089,.092,5)
    loft(0xE4E7F1,[(0,.186,0,width,.051),(0,length*.8,0,width*.83,.04),
                   (0,length,0,.003,.002)],6)
    loft(0x899AB9,[(0,.205,0,width*.7,.066),(0,length*.77,0,width*.52,.059),
                   (0,length*.948,0,.003,.009)],6)


def lower_body(x,hip,pants,boot,plate,trim):
    """Pernas e joelheiras para o sistema de passos já usado pelo jogo."""
    r=x*.72
    length=(hip-.115)*.5
    loft(pants,[(0,-length,0,r*.79,r*.85),(0,.08,0,r,r*1.17),
                (0,length,0,r*1.07,r*1.22)],7)
    finish('leg',(x,.115+length,0))
    loft(0x201922,[(0,-.115,.047,r*1.08,r*1.69),(0,-.069,.047,r*1.1,r*1.72)])
    loft(boot,[(0,-.068,.047,r*1.1,r*1.72),(0,.022,.04,r*1.04,r*1.65),
               (0,.092,0,r*.87,r),(0,.31,0,r*1.07,r*1.21)])
    band(plate,.026,r*1.13,r*1.29,.046,z=.044)
    band(trim,.255,r*1.15,r*1.3,.025)
    band(plate,.28,r*1.21,r*1.38,.061)
    finish('boot',(x,.115,0))
    oval(plate,0,0,r,r*.99,.105,.061,5)
    panel(trim,0,0,r+.059,[(-r*.7,0),(0,-.052),(r*.7,0),(0,-.025)],.006)
    finish('knee',(x,.115+length,0))

