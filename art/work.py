"""Run with blender -b -P art/work.py from the repository root."""
import sys
sys.path.insert(0,"art")
from studio import *
import random
cam.data.ortho_scale=7.95
cam.location=(0,-5,12)
cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.resolution_x,sc.render.resolution_y=1040,650
sc.cycles.samples=8
sc.render.image_settings.quality=87
def save(name,rotation):
    group=b.data.objects.new('Assembly',None)
    sc.collection.objects.link(group)
    for obj in sc.objects:
        if obj.type in ['MESH','FONT','CURVE']:
            obj.parent=group
    group.rotation_euler=[radians(d) for d in rotation]
    sc.render.filepath=os.path.abspath('public/work/'+name+'.webp')
    b.ops.render.render(write_still=True)
    for o in list(group.children)+[group]: b.data.objects.remove(o,do_unlink=True)
def disc(x,y,z,r,m):
    b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=.012,location=(x,y,z))
    finish(b.context.object,m)
def logo(x,y,z,m):
    for i in range(6):
        p=box((x,y,z+.001*i),(.425,.07,.008),m,.004)
        p.rotation_euler.z=i*pi/6
# Audio bars
for i,h in enumerate([.4,1,2.1,1.45,3.2,2.15,1,1.8,2.5,1,.4]):
    box(((i-5)*.395,0,0),(.323,h,.54),rust,.155,10)
save('voice',(11,-22,-11))
# Fee card
for x,y,z,m in [(-.32,.32,-.32,rust),(0,0,0,rubber)]:
    box((x,y,z),(4.42,2.8,.09),m,.045,7)
logo(-1.71,.94,.05,rust)
text('Campus',(-.88,.94,.05),.289,keys)
text('PAYMENT', (1.47,.94,.05),.156,keys)
box((-1.54,.14,.05),(.68,.505,.04),rear,.019)
for i in [-1,1]:
    box((-1.54+i*.137,.14,.074),(.015,.5,.009),smoke,.002)
    box((-1.54+i*.24,.14,.074),(.19,.012,.009),smoke,.002)
text('0 8 0 7     2 0 2 6     0 4 4 6     6 4 6 0',(0,-.49,.05),.226,keys)
text('S T U D E N T',(-1.313,-1,.05),.145,keys)
disc(1.42,-1,.056,.238,rust)
disc(1.71,-1,.061,.238,keys)
save('fees',(4,20,18))
# QRollCall ID
box((0,0,-.14),(2.98,3.92,.26),rubber,.12)
box((0,0,.004),(2.78,3.70,.02),keys,.009)
box((0,1.36,.023),(2.78,.967,.018),rust,.009)
text('QRollCall',(0,1.217,.036),.433,keys)
box((0,1.62,.04),(.81,.128,.026),black)
random.seed(10)
for i in range(21):
    for j in range(21):
        a,bj=min(i,20-i),min(j,20-j)
        marker=(a<8 and bj<8 and (i<8 or j>12))
        d=max(abs(a-3),abs(bj-3))
        if ((d in [0,1,3]) if marker else random.random()>.5):
            box(((i-10)*.091,(j-10)*.091-.31,.024),(.092,.092,.01),black,0)
text('S T U D E N T   /   0 0 0 1',(0,-1.55,.024),.156,black)
box((0,2.5,.12),(.6,1.85,.13),rubber,.048)
box((0,1.992,.175),(.66,.49,.17),smoke,.05)
disc(0,2,.274,.085,rear)
save('roll',(-4,20,-14))
# Desktop status monitor
box((0,0,-.25),(4.5,2.84,1.16),rear,.19,7)
box((0,0,.35),(4.52,2.85,.56),shell,.12,7)
box((-.49,0,.635),(3.15,2.39,.17),shadow,.084)
box((-.49,0,.68),(3.02,2.28,.25),glass,.124,8)
for i in range(-4,5): box((-.49+i*.32,0,.807),(.007,1.912,.003),smoke,0)
for j in range(-3,4): box((-.49,j*.3,.807),(2.69,.007,.003),smoke,0)
for i,(x,y) in enumerate(zip([-1.82,-1.33,-1.19,-1,-.8,-.575,-.305,-.08,.16,.31,.52,.84],[0,0,.24,-.17,.84,-.72,.09,0,.29,-.09,0,0])):
    if i:
        dx,dy=x-px,y-py
        o=box(((x+px)*.5,(y+py)*.5,.815),((dx**2+dy**2)**.5+.031,.049,.02),lamp,.01)
        o.rotation_euler.z=__import__('math').atan2(dy,dx)
    px,py=x,y
for y in [.78,.09]:
    disc(1.62,y,.64,.298,shadow)
    b.ops.mesh.primitive_cylinder_add(vertices=48,radius=.235,depth=.28,location=(1.62,y,.79))
    finish(b.context.object,rubber,.026)
    box((1.62,y+.109,.932),(.031,.19,.012),keys,.005)
for i in range(6): box((1.62,-.51-i*.109,.636),(.72,.057,.016),shadow,.006)
save('monitor',(0,-19,9))
