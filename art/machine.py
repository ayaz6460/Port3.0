"""Generate the portfolio computer, turntable views and screen coordinates with Blender 4.3."""
import json
import sys
sys.path.insert(0,"art")
from studio import *
# Group the original parts for separate, camera-aligned renders.
def part(name):
    group = b.data.collections.get(name)
    if not group:
        group = b.data.collections.new(name)
        sc.collection.children.link(group)
    b.context.view_layer.active_layer_collection = b.context.view_layer.layer_collection.children[name]

# Rounded rectangular rings for the recessed screen surround and convex glass
def ring(width,height,depth,r):
    points=[]
    for j in range(4):
        for i in range(13):
            angle=(j+i/12)*pi/2
            x=(width/2-r)*(1 if j in [0,3] else -1)+r*cos(angle)
            z=(height/2-r)*(1 if j<2 else -1)+r*sin(angle)
            points.append((x, depth,z+2.44))
    return points
def loft(rows,m,cap=False):
    verts=sum([ring(*r) for r in rows],[])
    faces=[]
    for i in range(1,len(rows)):
        for j in range(52):
            a=(i-1)*52+j
            p=(i-1)*52+(j+1)%52
            faces.append((a,p,p+52,a+52))
    if cap: faces.append(tuple(range(len(verts)-52,len(verts))))
    mesh=b.data.meshes.new('CRT')
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    for f in mesh.polygons: f.use_smooth=True
    o=b.data.objects.new('CRT',mesh)
    b.context.collection.objects.link(o)
    return finish(o,m)
part("base")
box((0,1.36,.108),(2.78,2.51,.2),shadow,.055)
box((0,1.36,.285),(2.95,2.66,.34),rear,.075)
box((0,1.38,.45),(2.91,2.58,.1),shadow,.04)
part("case")
box((0,1.63,2.145),(3.26,2.28,3.46),rear,.145,8)
box((0,.513,2.145),(3.22,.13,3.41),shadow,.065)
part("face")
box((0,.337,2.145),(3.31,.313,3.49),shell,.07,7)
box((0,.124,.87),(3.22,.225,.89),shell,.069,6)
loft([(3.32,3.5,.31,.095),(3.32,3.5,.08,.095),(3.31,3.49,.044,.09),(3.29,3.47,.022,.085),(3.25,3.43,.005,.08),(3.18,3.36,0,.07)],shell).location.z=-.295
# Front plate with an offset aperture
outer=ring(3.18,3.36,0,.07)
inner=ring(2.88,2.40,0,.23)
mesh=b.data.meshes.new('Bezel')
mesh.from_pydata([(x,y,z-.295) for x,y,z in outer]+inner,[],[(i,(i+1)%52,52+(i+1)%52,52+i) for i in range(52)])
o=b.data.objects.new('Bezel',mesh)
b.context.collection.objects.link(o)
finish(o,shell)
loft([(2.88,2.40,0,.23),(2.84,2.36,.003,.23),(2.808,2.328,.014,.24),(2.78,2.30,.031,.25),(2.65,2.17,.14,.275)],shell)
loft([(2.655,2.175,.133,.275),(2.58,2.10,.165,.30)],shadow)
loft([(2.60,2.12,.157,.3),(2.56,2.08,.129,.32),(2.45,1.98,.102,.32),(2.22,1.8,.08,.34),(1.8,1.47,.055,.37),(1.3,1.06,.039,.32),(.75,.62,.031,.18),(.25,.22,.028,.07)],glass,True)
# Drive, status light, maker's badge, speaker slots
box((.73,-.005,.87),(1.38,.03,.112),smoke,.015)
box((.73,-.021,.877),(1.35,.024,.071),black,.012)
box((1.31,-.012,.69),(.155,.04,.074),shadow,.015)
box((1.31,-.04,.69),(.13,.058,.056),rust,.012)
box((.106,-.015,.695),(.083,.027,.031),lamp)
box((-1.182,-.013,.86),(.475,.036,.35),smoke,.017)
box((-1.182,-.032,.86),(.443,.024,.317),rear,.01)
for i in range(6):
    bar=box((-1.182,-.052-.001*i,.86),(.252,.015,.043),rust,.004)
    bar.rotation_euler.y=i*pi/6
text('AYAZ',(-.661,-.012,.858),.155,rubber,pi/2)
part("case")
for i in range(18):
    y=1.07+i*.085
    box((1.628,y,3.164),(.012,.045,.84),shadow,.006)
    box((1.635,y,3.19),(.008,.033,.78),rubber,.003)
    box((1.627,y,.733),(.02,.045,.285),shadow,.005)
    box((0,y,3.875),(2.35,.044,.008),shadow,.004)
part("base")
for i in range(7):
    box((1.473, .23+i*.087,.282),(.012,.042,.143),shadow,.005)
part("keyboard")
# Keyboard
ky=-1.14
box((-.03,ky,.111),(3.76,1.23,.211),rear,.06)
box((-.03,ky,.204),(3.77,1.245,.16),shell,.055)
box((-.03,ky,.279),(3.588,1.117,.044),shadow,.018)
rows=['!1234567890-+<','QWERTYUIOP[]','ASDFGHJKL;','ZXCVBNM,.?','']
for row,letters in enumerate(rows):
    specs=[(c,1) for c in letters]
    if row==0: specs[-1]=('DEL',2)
    elif row==1: specs=[('TAB',1.5)]+specs+[('\\',1.5)]
    elif row==2: specs=[('CAPS',2)]+specs+[('RETURN',3)]
    elif row==3: specs=[('SHIFT',2.5)]+specs+[('SHIFT',2.5)]
    else: specs=[('CTRL',1.5),('ALT',1.5),('*',1),('',6.5),('*',1),('<',1),('>',1),('^',1.5)]
    x=-1.77
    y=ky+.436-row*.218
    for label,units in specs:
        w=units*.232
        m=rust if label in ['!','RETURN'] else smoke if len(label)>1 or row==4 and label else keys
        k=box((x+w/2,y,.367),(w-.013,.206,.157),m,.022,3)
        for v in k.data.vertices:
            if v.co.z>0:
                v.co.x*=1-.036/w
                v.co.y*=.82
        text('ESC' if label=='!' else label,(x+w/2,y-.01,.447),.053 if len(label)>1 or label=='!' else .068,keys if m==rust else rubber)
        x+=w
# Cables and mouse
wire([(-1.35,-.65,.175),(-1.6,-.34,.095),(-2.26,-.41,.032),(-2.59,.09,.033),(-2.24,.65,.04),(-1.23,.76,.21)],shadow,.028)
mx,my=2.38,-.81
wire([(mx,my+.32,.121),(2.58,.1,.035),(3.06,.617,.034),(2.88,1.26,.03),(2.06,1.52,.031),(1.33,1.71,.158)],rubber,.024)
box((mx,my,.093),(.616,.919,.169),shadow,.08)
box((mx,my,.182),(.64,.939,.232),shell,.099,7)
box((mx,my+.16,.284),(.553,.42,.068),shadow,.032)
for i in (-1,1): box((mx+i*.137,my+.16,.3),(.263,.418,.076),rear,.037)
part("studio")
# Studio
b.ops.mesh.primitive_plane_add(size=200,location=(0,0,0))
floor=b.context.object
floor.visible_camera=False
finish(floor,keys)
def pose(angle):
    a=radians(angle)
    el=radians(18)
    target=Vector((.21,.42,1.70))
    cam.location=target+Vector((sin(a)*cos(el),-cos(a)*cos(el),sin(el)))*14
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    b.context.view_layer.update()
    def project(x,z):
        p=world_to_camera_view(sc,cam,Vector((x,.03,z)))
        return [round(p.x,6),round(1-p.y,6)]
    return [project(-1,3.19),project(1,3.19),project(-1,1.69)]
if __name__ == "__main__":
    out=os.path.abspath('public/machine')
    coords=[pose(28+(i-16)*.56) for i in range(33)]
    with open('components/poses.json','w') as file: json.dump(coords,file)
    frames = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    for i in map(int, frames or range(len(coords))):
        pose(28+(i-16)*.56)
        sc.render.resolution_x=sc.render.resolution_y=960 if i==16 else 820
        sc.render.image_settings.quality=84 if i==16 else 70
        sc.render.filepath=out+'/'+str(i)+'.webp'
        b.ops.render.render(write_still=True)
