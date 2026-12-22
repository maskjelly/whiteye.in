# Renders the homepage star in Blender 5.2:
#   blender -b --factory-startup -P scripts/build-star.py -- 300 2000 "app/(site)/star"
# scripts/star-plate.jpg is the same scene without the planet, at 200 samples and 1100 px wide.
import bpy,sys,numpy as np
from mathutils import Vector,Euler
a=sys.argv[sys.argv.index('--')+1:]; spp=int(a[0]); W=int(a[1]); H=int(W*1.25); out=a[2]
rng=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(n,emit=None,col=(.1,.1,.1),rough=.35,metal=1):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit[0],1); b.inputs['Emission Strength'].default_value=emit[1]
    return m
# large-scale noise on the sphere: decides where the shell is unfinished
K=[(rng.normal(size=3)*f,rng.uniform(0,6.28),1/f**.8) for f in (1.3,1.3,1.8,2.5,2.5,3.5,5,7,10,14) for _ in range(3)]
def noise(p): return sum(w*np.sin(p@k+ph) for k,ph,w in K)/1.9
def shell(R,rows,thr,cap,fill,name,m,seed):
    r=np.random.default_rng(seed); P=[];s=np.pi/rows
    for i in range(rows):
        la=-np.pi/2+(i+.5)*s; n=max(6,int(2*np.pi*np.cos(la)/(s*1.1547)))
        lo=(np.arange(n)+.5*(i%2))/n*2*np.pi
        P.append(np.c_[np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.full(n,np.sin(la))])
    P=np.concatenate(P); Rm=np.array(Euler((.42,.33,.6)).to_matrix()); Q=P@Rm.T; D=np.array([-.36,-.82,.44]); D/=np.linalg.norm(D); an=np.arccos(np.clip(Q@D,-1,1)); lat=np.arcsin(P[:,2])
    seam=np.abs(((lat/np.pi*14)%1)-.5)<.488
    nz=noise(P+seed); nz=(nz-nz.mean())/nz.std(); keep=(an>thr+nz*.075+r.normal(size=len(P))*.022)&(an<cap+nz*.10+r.normal(size=len(P))*.03)&(nz<9+r.normal(size=len(P))*.05)&seam&(r.random(len(P))<.994); P=P[keep]
    N=len(P); up=np.array([0,0,1.]); e=np.cross(up,P); e/=np.linalg.norm(e,axis=1)[:,None]; no=np.cross(P,e)
    t=r.normal(size=(N,3))*.02; n2=P+t; n2/=np.linalg.norm(n2,axis=1)[:,None]
    e=e-(e*n2).sum(1)[:,None]*n2; no=np.cross(n2,e)
    h=s*R*fill/np.sqrt(3); ang=np.pi/6+np.arange(6)*np.pi/3
    V=(P*R*(1+r.normal(size=N)*.0012)[:,None])[:,None]+h*(np.cos(ang)[None,:,None]*e[:,None]+np.sin(ang)[None,:,None]*no[:,None])
    me=bpy.data.meshes.new(name); me.vertices.add(N*6); me.vertices.foreach_set('co',V.reshape(-1).astype('f4'))
    me.loops.add(N*6); me.loops.foreach_set('vertex_index',np.arange(N*6,dtype='i4'))
    me.polygons.add(N); me.polygons.foreach_set('loop_start',np.arange(N,dtype='i4')*6)
    me.update(calc_edges=True); me.materials.append(m)
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.rotation_euler=(.42,.33,.6)
    print(name,N)
pan=mat('panel',col=(.30,.33,.37),rough=.38)
shell(1.0,800,.60,9,.992,'a',pan,0)
shell(1.035,460,.80,.98,.95,'b',pan,3)
def ball(r,loc,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=r,location=loc); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
ball(.13,(0,0,0),mat('star',((.86,.93,1),110)))
# a planet passing in front, for scale
ball(.019,(-.235,-2.9,.17),mat('planet',col=(.05,.06,.07),rough=.9,metal=0))
l=bpy.data.lights.new('k','SUN'); l.energy=.5; l.color=(.75,.86,1); l.angle=.6
o=bpy.data.objects.new('k',l); sc.collection.objects.link(o); o.rotation_euler=Vector((-.8,-.5,-.35)).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
c=bpy.data.cameras.new('c'); c.lens=74; c.sensor_fit='HORIZONTAL'; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=(.0,-4.6,0); co.rotation_euler=(np.pi/2,0,0); c.shift_x=-.10; c.shift_y=.02; sc.camera=co
sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
for d in p.devices: d.use=True
sc.cycles.device='GPU'; sc.cycles.samples=spp; sc.cycles.use_denoising=False; sc.cycles.max_bounces=5; sc.cycles.sample_clamp_indirect=6
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.filepath=out+'.exr'
bpy.ops.render.render(write_still=True)
im=bpy.data.images.load(out+'.exr'); im.colorspace_settings.name='Non-Color' ; A=np.empty(W*H*4,'f4'); im.pixels.foreach_get(A); A=A.reshape(H,W,4)[...,:3]
A=np.minimum(A,30)
fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(W)[None]
def blur(X,s): g=np.exp(-2*(np.pi*s)**2*(fx**2+fy**2)); return np.stack([np.fft.irfft2(np.fft.rfft2(X[...,i])*g,s=(H,W)) for i in range(3)],-1)
B=A+.0
for s,k in ((.0025,.10),(.012,.05),(.05,.035)): B=B*(1-k)+k*blur(np.minimum(A,14),s*W)
B=np.maximum(B,0)*1.0
x=B*.8; T=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); T=np.clip(T,0,1)
g=T.mean(-1,keepdims=True); T=g+(T-g)*.75
bg=np.array([12,14,16])/255.
T=np.where(T<=.0031308,T*12.92,1.055*np.maximum(T,1e-6)**(1/2.4)-.055)
T=bg+(1-bg)*T+rng.normal(size=(H,W,1))*.007
o=bpy.data.images.new('o',W,H); o.colorspace_settings.name='sRGB'; o.pixels.foreach_set(np.concatenate([np.clip(T,0,1),np.ones((H,W,1))],-1).astype('f4').ravel())
o.file_format='JPEG'; o.filepath_raw=out+'.jpg'; o.save(quality=88)
