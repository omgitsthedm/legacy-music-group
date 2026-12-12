"""Render the original decorative studio lead. All dimensions are in mm.
blender -b -t 5 -P scripts/art/render-patch-lead.py -- <output directory> [frame numbers]
The photographed rack and the unplugged Bantam lead are visual references.
No studio equipment brand, routing diagram, external mesh, photo or texture is used.
"""
import bpy, math, sys, os
from mathutils import Vector
from math import pi, sin, cos, sinh, cosh, asinh
args = sys.argv[sys.argv.index("--") + 1:]
folder = args[0]
frames = [int(s) for s in args[1:]] or list(range(13))
os.makedirs(folder, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=14
scene.cycles.use_denoising=True
scene.render.resolution_x=832
scene.render.resolution_y=440
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.color_depth='8'
scene.view_settings.view_transform='AgX'
scene.world=bpy.data.worlds.new('Studio bounce')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.72,.75,.79,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.38

def mat(name, color, metal=0., rough=.4):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    return m
matte=mat('Powder coated blued steel',(.026,.049,.068),.57,.34)
side=mat('Machined black lip',(.026,.032,.035),.76,.28)
chrome=mat('Turned nickel',(.58,.61,.64),.94,.22)
brass=mat('Sleeve junction',(.32,.23,.13),.79,.29)
boot=mat('Carbon black molded plug',(.011,.014,.015),.025,.44)
soft=mat('Flex relief',(.021,.026,.026),.02,.48)
black=mat('Socket interior',(.004,.006,.007),.05,.66)
letter=mat('Bone screenprint',(.69,.69,.62),.15,.52)
copper=mat('Burnt orange PVC',(.68,.069,.014),.025,.32)
p=copper.node_tree.nodes.get('Principled BSDF');p.inputs['Coat Weight'].default_value=.23;p.inputs['Coat Roughness'].default_value=.31

def assign(obj,m):
    obj.data.materials.append(m);return obj
def block(name,loc,dims,m,radius):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dims;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);assign(o,m)
    b=o.modifiers.new('Bent steel edge','BEVEL');b.width=radius;b.segments=4
    o.modifiers.new('Normals','WEIGHTED_NORMAL');return o
def turned(name,rings,material,anchor,axis,segments=48):
    vs=[];faces=[]
    for s,rad in rings:
        for n in range(segments):
            th=2*pi*n/segments;vs.append((rad*cos(th),rad*sin(th),s))
    for j in range(len(rings)-1):
        for n in range(segments):
            k=j*segments+n;kn=j*segments+(n+1)%segments
            faces.append((k,kn,kn+segments,k+segments))
    faces.append(tuple(range(segments-1,-1,-1)));last=(len(rings)-1)*segments;faces.append(tuple(last+n for n in range(segments)))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);ob.location=Vector(anchor);ob.rotation_mode='QUATERNION';ob.rotation_quaternion=Vector(axis).to_track_quat('Z','Y');assign(ob,material)
    for face in mesh.polygons[:-2]:face.use_smooth=True
    return ob
out=(0,-1,0)
def type_on_plate(t,x,z):
    c=bpy.data.curves.new('Port marking','FONT');c.body=t;c.size=2.85;c.align_x='CENTER';c.align_y='CENTER';c.space_character=1.05
    o=bpy.data.objects.new('Screenprinted port',c);bpy.context.collection.objects.link(o);o.location=(x,-2.061,z);o.rotation_euler=(pi/2,0,0);assign(o,letter)
def jack(x,z,tag):
    a=(x,-2.08,z)
    turned(tag+' chamfered nut',[(0,4.95),(.75,5.05),(1.3,4.75),(1.62,4.35)],chrome,a,out,6)
    turned(tag+' dark throat',[(1.44,3.92),(1.7,3.61),(1.77,3.09)],black,a,out)
    # Flat annular lip, followed by a dark recessed opening.
    turned(tag+' nickel aperture',[(1.77,2.93),(1.92,2.84),(1.93,2.65)],chrome,a,out)
    turned(tag+' inside opening',[(1.94,2.56),(1.97,2.54)],black,a,out)
def screw(x,z):
    a=(x,-2.1,z)
    turned('Bracket screw',[(0,2.95),(.55,3.15),(1.1,2.55)],side,a,out)
    for rot in [.59,.59+pi/2]:
        o=block('Phillips recess',(x,-3.24,z),(3.8,.14,.57),black,.11);o.rotation_euler[1]=rot

# The rack has a pair of rows and a short overhanging lip, like the studio photograph.
block('Rear folded rack edge',(0,2.3,25),(205,8.4,27.5),side,1.8)
block('Front patch strip',(0,0,25),(205,4.1,28.2),matte,1.45)
for i,x in enumerate([-77,-55,-33,-11,11,33,55,77]):
    jack(x,28,'A');jack(x,17.2,'B');type_on_plate('%02d'%(i+1),x,35.4)
for x in [-96,96]:
    for z in [16.8,33.5]:screw(x,z)

def plug(name,location,axis):
    parts=[]
    def part(label,profile,m):parts.append(turned(name+' '+label,profile,m,location,axis))
    # Bantam/TRS: rounded tip, two real insulating rings, sleeve, nickel collar.
    part('tip',[(0,.61),(.31,1.11),(.85,1.72),(1.50,2.01),(2.1,2.02),(3.1,1.67),(4.22,1.70)],chrome)
    part('insulator one',[(4.2,1.72),(4.8,1.78)],black)
    part('ring',[(4.78,1.8),(5.18,2.04),(8.03,2.06)],chrome)
    part('insulator two',[(8.,2.03),(8.63,2.06)],black)
    part('sleeve',[(8.62,2.06),(16.2,2.06),(16.9,2.2)],chrome)
    part('nickel shoulder',[(16.85,3.48),(17.05,3.97),(18.25,4.13),(19.14,4.14),(19.6,3.92)],chrome)
    part('molded body',[(19.48,3.97),(19.85,4.45),(21.1,4.72),(26.5,4.78),(31.5,4.64),(33.3,4.48),(34.2,4.25),(35.3,4.12)],boot)
    part('tail',[(35.1,4.13),(36,4.16),(37,3.99),(38.15,3.88),(39.4,3.60),(41.2,3.53),(42.8,3.3),(45.5,2.89),(47.6,2.42),(48.3,2.12)],soft)
    for s,rad in [(36.6,4.15),(39.3,3.76),(41.9,3.48)]:
        part('mold relief',[(s-.28,rad-.17),(s-.12,rad),(s+.18,rad),(s+.34,rad-.16)],boot)
    return parts

left=Vector((-55,13.2,17.2))
plug('Seated left',left,Vector(out))
rightparts=plug('Moving right',(0,0,0),Vector(out))
wire=bpy.data.curves.new('Hanging lead','CURVE');wire.dimensions='3D';wire.resolution_u=8;wire.bevel_depth=2.08;wire.bevel_resolution=5
sp=wire.splines.new('BEZIER');count=31;sp.bezier_points.add(count-1)
cord=bpy.data.objects.new('One continuous PVC lead',wire);bpy.context.collection.objects.link(cord);assign(cord,copper)

def drape(b0,b1,v0,v1):
    # Short stiff lead-outs leave both molded boots on axis. The loose centre
    # is a catenary of fixed arc length under gravity, solved for unequal heights.
    p=b0+v0*7.8+Vector((0,0,-2));q=b1+v1*7.8+Vector((0,0,-2))
    flat=Vector((q.x-p.x,q.y-p.y,0));dist=flat.length;dz=q.z-p.z;target=math.sqrt(185.0**2-dz**2)
    lo,hi=dist/24,3000.
    for _ in range(42):
        mid=(lo+hi)/2
        if 2*mid*sinh(dist/(2*mid))>target:lo=mid
        else:hi=mid
    a=(lo+hi)/2;c=dist/2-a*asinh(dz/target)
    center=[]
    for i in range(count-4):
        t=i/(count-5);h=a*(cosh((dist*t-c)/a)-cosh(c/a))
        center.append(p+flat*t+Vector((0,-7.2*sin(pi*t)**1.6,h)))
    pts=[b0,b0+v0*4]+center+[b1+v1*4,b1]
    for pt,co in zip(sp.bezier_points,pts):
        pt.co=co;pt.handle_left_type='AUTO';pt.handle_right_type='AUTO'
def lamp(name,xyz,watts,size,colour,aim):
    d=bpy.data.lights.new(name,'AREA');d.energy=watts;d.shape='DISK';d.size=size;d.color=colour
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=xyz;o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
lamp('Large daylight softbox',(-115,-210,205),850000,168,(1,.88,.74),(0,0,-3))
lamp('Cool broad fill',(117,-140,85),360000,140,(.72,.86,1),(0,-15,1))
lamp('Top silver edge',(45,108,152),880000,95,(1,.92,.83),(0,0,16))
cam=bpy.data.cameras.new('Product lens');cam.type='ORTHO';cam.ortho_scale=221;cam.clip_end=2000
eye=bpy.data.objects.new('Lens',cam);bpy.context.collection.objects.link(eye);aim=Vector((0,-14,-5));eye.location=aim+Vector((127,-515,222));eye.rotation_euler=(aim-eye.location).to_track_quat('-Z','Y').to_euler();scene.camera=eye
for idx in frames:
    t=idx/12;ease=t*t*(3-2*t)
    # The steel pin is exposed at rest, then disappears inside its receiving jack.
    right=Vector((55+7*(1-ease),13.2-54*(1-ease),28-7*(1-ease)))
    axis=Vector((.93*(1-ease),-1.,-.27*(1-ease))).normalized()
    for o in rightparts:o.location=right;o.rotation_quaternion=axis.to_track_quat('Z','Y')
    drape(left+Vector(out)*48.05,right+axis*48.05,Vector(out),axis)
    scene.render.filepath=os.path.join(folder,'patch-%02d.png'%idx);bpy.ops.render.render(write_still=True)
