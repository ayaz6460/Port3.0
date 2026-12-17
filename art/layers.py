"""Render the layers of the exploded view in the final turntable pose."""
import sys
sys.path.insert(0, 'art')
from machine import *

# The rear shell gets a recessed interior that's only visible when the face lifts.
part("case")
box((0,.438,2.15),(3.06,.072,3.22),smoke,.033)
box((0,.385,2.15),(2.9,.055,3.07),rubber,.026)
box((0,.353,2.28),(2.52,.05,2.2),black,.023)
for j in range(13):
    box((0,.338,.86+j*.032),(2.43,.08,.013),shadow,.005)
for side in [-1,1]:
    for z in [.72,3.58]:
        box((side*1.33,.308,z),(.18,.168,.18),rear,.035)
    for j in range(6):
        box((side*1.33,.318,1.3+j*.32),(.095,.16,.072),smoke,.024)

part("board")
copper = mat('Copper',(.72,.265,.065),.34)
pcb = mat('PCB',(.019,.103,.073),.53)
solder = mat('Solder',(.67,.686,.59),.35)

def pin(x,z,r,d,y,m):
    b.ops.mesh.primitive_cylinder_add(vertices=20,radius=r,depth=d,location=(x,y,z),rotation=(pi/2,0,0))
    finish(b.context.object,m,.004,2)

def chip(x,z,w,h):
    box((x,.302,z),(w,.135,h),rubber,.025)
    box((x,.23,z),(w-.06,.018,h-.06),black,.006)
    for s in (-1,1):
        for j in range(int(h/.082)):
            box((x+s*w/2,.324,z-h/2+.05+j*.082),(.115,.084,.037),solder,.007)
    pin(x-w/2+.064,z+h/2-.075,.021,.006,.218,keys)

box((0,.407,2.14),(2.98,.082,3.18),pcb,.029,6)
for i in range(26):
    x=i*.104-1.3
    box((x,.362,.703),(.072,.015,.285),copper,.006)
    # Routed traces and through-holes
    wire([(x,.362,.85),(x,.362,1.05),(x*.67,.362,1.37),(x*.67,.362,2.08)],copper,.009)
    wire([(x,.362,3.57),(x,.362,3.35),(x*.62,.362,3.01),(x*.62,.362,2.13)],copper,.009)
    pin(x,3.59,.022,.015,.363,solder)
for s in (-1,1):
    for z in [.72,3.58]:
        pin(s*1.36,z,.084,.068,.34,copper)
        pin(s*1.36,z,.045,.071,.33,black)
    for j in range(7):
        x=s*(1.23-.087*j)
        wire([(x,.356,1.11),(x,.356,1.82),(x*.38,.356,2.25)],copper,.011)
chip(-.23,2.19,1.02,1.12)
text('AYAZ',(-.23,.202,2.25),.238,keys,pi/2)
text('A-03',(-.23,.202,2.02),.136,smoke,pi/2)
for i in range(4):
    chip(-1.03+i*.68,3.14,.436,.55)
for i in range(5):
    chip(-1.115+i*.562,1.206,.353,.426)
for i in range(2):
    for j in range(5):
        x=.695+i*.43
        z=1.73+j*.208
        box((x,.222,z),(.354,.253,.16),shadow,.02)
        box((x,.08,z),(.31,.052,.138),rust if i else rear,.019)
for i in range(3):
    z=1.79+i*.36
    pin(-1.15,z,.161,.34,.181,rubber)
    pin(-1.15,z,.155,.021,.011,solder)
    for a in [0,pi/2]:
        bar=box((-1.15,-.005,z),(.196,.014,.012),smoke,.005)
        bar.rotation_euler.y=a
for j in range(2):
    wire([(-1.41,.32,2.6),(-1.525,-.05,2.99),(-1.34,-.24,3.59),(-.87,.1,3.515+j*.109)],rust if j else rubber,.041)

pose(28+16*.56)
sc.render.resolution_x=sc.render.resolution_y=960
sc.render.image_settings.quality=85
names = ['case','board','face','base','keyboard']
for name in names:
    for group in names:
        b.data.collections[group].hide_render = group!=name
    sc.render.filepath=os.path.abspath('public/machine/'+name+'.webp')
    b.ops.render.render(write_still=True)
