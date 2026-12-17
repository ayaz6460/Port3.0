import bpy as b
from math import cos,sin,pi,radians
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import os
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=5
sc.cycles.max_bounces=4
sc.cycles.use_denoising=False
sc.cycles.use_adaptive_sampling=False
sc.render.film_transparent=True
sc.render.image_settings.file_format='WEBP'
sc.render.image_settings.quality=84
sc.render.image_settings.color_mode='RGBA'
sc.render.resolution_x=960
sc.render.resolution_y=960
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=b.data.worlds.new('Studio')
sc.world.color=(.44,.43,.40)
def mat(name,color,rough=.6,grain=False):
    m=b.data.materials.new(name)
    m.use_nodes=True
    nt=m.node_tree
    shader=nt.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Roughness'].default_value=rough
    if grain:
        noise=nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=240
        bump=nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.24
        bump.inputs['Distance'].default_value=.005
        nt.links.new(noise.outputs[0],bump.inputs['Height'])
        nt.links.new(bump.outputs[0],shader.inputs['Normal'])
    return m
shell=mat('Putty',(.63,.596,.505),grain=True)
rear=mat('Rear',(.49,.465,.394),grain=True)
keys=mat('Ivory',(.80,.77,.67))
smoke=mat('Ash',(.346,.323,.272))
shadow=mat('Crease',(.08,.065,.05))
rubber=mat('Rubber',(.018,.016,.013))
black=mat('Charcoal',(.006,.005,.004))
glass=mat('CRT',(.009,.009,.008),.27)
rust=mat('Vermilion',(.95,.078,.009),.4)
lamp=mat('LED',(1,.18,.01))
led=lamp.node_tree.nodes.get('Principled BSDF')
led.inputs['Emission Color'].default_value=(1,.12,.002,1)
led.inputs['Emission Strength'].default_value=2
def finish(obj,m,r=0,n=4):
    obj.data.materials.append(m)
    if r:
        bevel=obj.modifiers.new('Molding','BEVEL')
        bevel.width=r
        bevel.segments=n
        bevel.harden_normals=True
        obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    return obj
def box(pos,size,m,r=.01,n=4):
    b.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=b.context.object
    for v in o.data.vertices:
        for i,d in enumerate(size): v.co[i]*=d
    return finish(o,m,r,n)
def text(label,pos,size,m,angle=0):
    b.ops.object.text_add(location=pos,rotation=(angle,0,0))
    o=b.context.object
    o.data.body=label
    o.data.align_x='CENTER'
    o.data.align_y='CENTER'
    o.data.size=size
    return finish(o,m)
def wire(points,m,d=.024):
    c=b.data.curves.new('Cord','CURVE')
    c.dimensions='3D'
    c.resolution_u=16
    c.bevel_depth=d
    c.bevel_resolution=3
    sp=c.splines.new('BEZIER')
    sp.bezier_points.add(len(points)-1)
    for p,co in zip(sp.bezier_points,points):
        p.co=co
        p.handle_left_type=p.handle_right_type='AUTO'
    o=b.data.objects.new('Cord',c)
    b.context.collection.objects.link(o)
    return finish(o,m)

def light(x,y,z,size,power):
    b.ops.object.light_add(type='AREA',location=(x,y,z))
    l=b.context.object
    l.rotation_euler=(Vector((0,.6,1.8))-l.location).to_track_quat('-Z','Y').to_euler()
    l.data.energy=power
    l.data.shape='DISK'
    l.data.size=size
light(-4,-5,8,5,980)
light(2,5,7,4,465)
light(6,-3,4,4,100)
b.ops.object.camera_add()
cam=sc.camera=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=6.35
