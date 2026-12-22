# Renders the preview objects in Blender 5.2, one per project, contribution, company and essay:
#   blender -b --factory-startup -P scripts/build-objects.py -- 220 1200 <folder> [names...]
# Then run scripts/export-objects.mjs on the same folder.
import bpy,sys,numpy as np
from mathutils import Vector,Euler
a=sys.argv[sys.argv.index('--')+1:]; SPP=int(a[0]); W=int(a[1]); H=int(W*1.25); OUT=a[2]; ONLY=a[3:]
pi=np.pi; rng=np.random.default_rng(7)

def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rot(*e): return np.array(Euler(e).to_matrix())
def fib(n):
    i=np.arange(n)+.5; z=1-2*i/n; t=pi*(1+5**.5)*i; r=np.sqrt(1-z*z); return np.c_[r*np.cos(t),r*np.sin(t),z]

def mat(kind):
    m=bpy.data.materials.new(kind); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; i=b.inputs
    if kind.startswith('lit'):
        i['Base Color'].default_value=(0,0,0,1); i['Emission Color'].default_value=(.86,.93,1,1); i['Emission Strength'].default_value=float(kind[3:])
    else: i['Base Color'].default_value=(.30,.33,.37,1); i['Metallic'].default_value=1; i['Roughness'].default_value=.44
    return m
def add(V,F,kind,R):
    n=F.shape[1]; me=bpy.data.meshes.new('m'); V=V.reshape(-1,3)@R.T
    me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel().astype('f4'))
    me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype('i4'))
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',(np.arange(len(F))*n).astype('i4'))
    me.update(calc_edges=True); me.materials.append(mat(kind)); o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o)
class Scene:
    def __init__(s,tilt=(0,0,0)): s.R=rot(*tilt)
    def tiles(s,P,X,Y,kind='panel',jit=.02):
        """Flat panels at P. X and Y are half-width vectors."""
        N=unit(np.cross(X,Y)); k=rng.normal(size=(2,len(P),1))*jit
        X=X+N*np.linalg.norm(X,axis=1,keepdims=True)*k[0]; Y=Y+N*np.linalg.norm(Y,axis=1,keepdims=True)*k[1]
        add(np.stack([P-X-Y,P+X-Y,P+X+Y,P-X+Y],1),np.arange(len(P)*4).reshape(-1,4),kind,s.R)
    def surf(s,f,nu,nv,fill=.95,keep=None,seam=0,kind='panel',brick=True,jit=.02):
        """Tiles a parametric surface f(u, v), with u and v from 0 to 1."""
        u,v=np.meshgrid((np.arange(nu)+.5)/nu,(np.arange(nv)+.5)/nv); 
        if brick: u=u+(np.arange(nv)%2)[:,None]*.5/nu
        u,v=u.ravel(),v.ravel(); e=1e-4; P=f(u,v)
        X=(f(u+e,v)-f(u-e,v))/(2*e)/nu/2*fill; Y=(f(u,v+e)-f(u,v-e))/(2*e)/nv/2*fill
        k=rng.random(len(P))<.994
        if keep is not None: k&=keep(u,v,P)
        if seam: k&=(np.floor(v*nv)%seam)!=0
        s.tiles(P[k],X[k],Y[k],kind,jit)
    def boxes(s,C,X,Y,Z,kind='panel'):
        c=np.array([[i,j,k] for i in(-1,1) for j in(-1,1) for k in(-1,1)])
        V=C[:,None]+c[None,:,:1]*X[:,None]+c[None,:,1:2]*Y[:,None]+c[None,:,2:]*Z[:,None]
        q=np.array([[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
        add(V,(q[None]+np.arange(len(C))[:,None,None]*8).reshape(-1,4),kind,s.R)
    def cubes(s,C,size,kind='panel'):
        C=np.atleast_2d(C); z=np.broadcast_to(np.atleast_2d(size),C.shape); s.boxes(C,*[z*np.eye(3)[i] for i in range(3)],kind)
    def rods(s,A,B,r,kind='panel'):
        d=B-A; n=unit(np.cross(d,np.where(np.abs(unit(d)[:,2:])>.9,[1.,0,0],[0,0,1.]))); m=unit(np.cross(d,n)); r=np.broadcast_to(np.asarray(r,float).reshape(-1,1),(len(A),1))
        s.boxes((A+B)/2,n*r,m*r,d/2,kind)
    def ball(s,c,r,kind): s.surf(sphere(c,r),96,48,1.02,kind=kind,brick=False,jit=0)
def sphere(c,r): return lambda u,v: np.array(c)+r*np.c_[np.sin(pi*v)*np.cos(2*pi*u),np.sin(pi*v)*np.sin(2*pi*u),-np.cos(pi*v)]
def tube(path,r):
    def f(u,v):
        e=1e-3; p=path(u); t=unit(path(u+e)-path(u-e)); a=unit(np.cross(t,[.13,.21,.97])); b=np.cross(t,a); w=2*pi*v[:,None]
        return p+r*(np.cos(w)*a+np.sin(w)*b)
    return f
circle=lambda R:(lambda u: R*np.c_[np.cos(2*pi*u),np.sin(2*pi*u),0*u])

def instantkv():
    s=Scene((.42,.25,0)); n,m=170,34; z,t=np.meshgrid(np.arange(m),np.arange(n)); z,t=z.ravel(),t.ravel(); k=rng.random(len(z))<.965; z,t=z[k],t[k]
    A=t/n*2*pi; d=np.c_[np.cos(A),np.sin(A),0*A]; q=np.c_[-np.sin(A),np.cos(A),0*A]; out=.80+rng.random(len(z))**6*.13; C=d*out[:,None]+np.c_[0*A,0*A,(z-m/2+.5)*.053]
    hit=np.argmin(np.linalg.norm(C@s.R.T-[-.22,-.9,.22],axis=1)); C[hit]+=d[hit]*.16; o=np.arange(len(C))!=hit; up=np.tile([0,0,.0225],(len(C),1))
    s.boxes(C[o],d[o]*.11,q[o]*.0085,up[o]); s.boxes(C[hit:hit+1],d[hit:hit+1]*.13,q[hit:hit+1]*.011,up[hit:hit+1],'lit60'); s.rods(np.array([[0,0,-.8]]),np.array([[0,0,.8]]),.10,'lit14'); return {}
def morse():
    s=Scene((1.0,.35,.2)); s.surf(tube(circle(.98),.24),560,130,.97,lambda u,v,P:(np.abs((u%1)-.70)>.075+rng.normal(size=len(u))*.006),seam=13); s.surf(tube(circle(.98),.035),300,12,1.02,kind='lit55',jit=0); return {}
def rushort():
    s=Scene((.98,.0,-.5)); s.surf(lambda u,v:(lambda z:np.c_[np.sqrt(.018+z*z*.52)*np.cos(2*pi*u),np.sqrt(.018+z*z*.52)*np.sin(2*pi*u),z])((v-.5)*2.5),360,330,.96,seam=30); s.ball((0,0,-.02),.10,'lit90'); return dict(dist=5.4,key=1.5)
def tivm():
    s=Scene((.30,0,-.35)); n=17
    for i in range(n):
        t=-1.75+i/(n-1)*2.7; d=np.array([np.sin(t),-np.cos(t),0]); 
        s.surf(lambda u,v:d*(.12+u[:,None]*1.0)+np.c_[0*u,0*u,(v-.5)*1.45],64,90,.94,lambda u,v,P:~((np.abs(u-.5)<.40)&(np.abs(v-.5)<.43)&(rng.random(len(u))<.10+.8*(i/n)**2)),brick=False)
    s.rods(np.array([[0,0,-.74]]),np.array([[0,0,.74]]),.035,'lit60'); return {}
def firescope():
    s=Scene((-1.02,.42,0))
    for i in range(6):
        r,h,z=.24+.17*i,.34+.07*i,1.05-.29*i
        s.surf(lambda u,v:np.c_[r*(.12+.88*v)*np.cos(2*pi*u),r*(.12+.88*v)*np.sin(2*pi*u),z-h*v**1.25],int(110+75*i),30+6*i,.95,seam=12)
        s.ball((0,0,z-h*.55),.028+.003*i,'lit60')
    return dict(dist=5.9)
def rove():
    s=Scene((.15,.42,.4))
    for p in(0,pi):
        s.surf(lambda u,v:(lambda t,r:np.c_[r*np.cos(t),r*np.sin(t),(u-.5)*2.3+(v-.5)*.24])(u*4.6*pi+p,.66+0*u),760,24,.95,seam=12)
    s.rods(np.array([[0,0,-1.1]]),np.array([[0,0,1.1]]),.028,'lit75'); return dict(dist=5)
def corners():
    s=Scene((.10,.13,.24)); q=lambda x,z:(np.abs(x)**4.6+np.abs(z)**4.6)<.86**4.6
    s.surf(lambda u,v:np.c_[(u-.5)*2,0*u,(v-.5)*2],190,190,.95,lambda u,v,P:q(P[:,0],P[:,2]),seam=24)
    t=np.linspace(0,2*pi,1200); r=.90/(np.abs(np.cos(t))**4.6+np.abs(np.sin(t))**4.6)**(1/4.6); P=np.c_[r*np.cos(t),0*t+.10,r*np.sin(t)]; s.rods(P[:-1],P[1:],.012,'lit70'); return dict(key=2.2)
def comuse():
    s=Scene((1.25,.1,.3)); f=lambda u:.36*np.c_[np.sin(2*pi*u)+2*np.sin(4*pi*u),np.cos(2*pi*u)-2*np.cos(4*pi*u),-np.sin(6*pi*u)*1.2]
    s.surf(tube(f,.155),900,84,.96,seam=12); s.ball((0,0,0),.10,'lit110'); return {}
def atuin():
    s=Scene((.42,.12,.35)); S=fib(46); S=S[S[:,2]>-.12]*[1,1,1]; S=unit(S)
    def cell(P): d=np.sort(np.arccos(np.clip(unit(P/[1,1,.72])@S.T,-1,1)),1); return d[:,1]-d[:,0]
    dome=lambda u,v:np.c_[np.cos(v*pi/2)*np.cos(2*pi*u),np.cos(v*pi/2)*np.sin(2*pi*u),np.sin(v*pi/2)*.72]
    def f(u,v): P=dome(u,v); return P*(1+.10*np.minimum(cell(P)*2.2,.55))[:,None]
    s.surf(f,560,190,.98,lambda u,v,P:cell(dome(u,v))>.035,jit=.015); s.ball((0,0,.12),.16,'lit60'); return dict(up=.05,key=1.6)
def astgrep():
    s=Scene((.1,0,.2)); A,B,R,L=[],[],[],[]
    def go(p,d,l,r,n):
        q=p+d*l; A.append(p);B.append(q);R.append(r)
        if n==0: L.append(q); return
        x=unit(np.cross(d,[.3,.9,.1])); y=np.cross(d,x); w=rng.random()*6.28
        for i in range(3): t=w+i*2.094+rng.normal()*.2; go(q,unit(d*.80+(x*np.cos(t)+y*np.sin(t))*.62),l*.735,r*.66,n-1)
    go(np.array([0,0,-1.12]),np.array([0,0,1.]),.60,.034,7); A,B,R,L=map(np.array,(A,B,R,L)); s.rods(A,B,np.maximum(R,.0028)); h=rng.random(len(L))<.035; s.cubes(L[~h],.0075); s.cubes(L[h],.013,'lit90'); s.ball((0,.1,.12),.05,'lit150'); return dict(up=-.02)
def gitcliff():
    s=Scene((.34,0,-1.05)); m,n=64,150; z,y=np.meshgrid(np.arange(m),np.arange(n)); z,y=z.ravel(),y.ravel(); w=np.cumsum(rng.normal(size=m))*.018; g=np.cumsum(rng.normal(size=n))*.022
    x=.18+w[z]-w.mean()+g[y]-g.mean()+rng.normal(size=len(z))*.008+(z<m*.42)*.26; C=np.c_[(x-1)/2,(y/n-.5)*2,(z/m-.5)*1.7]; s.boxes(C,np.c_[(x+1)/2,0*x,0*x],np.tile([0,.96/n,0],(len(z),1)),np.tile([0,0,.70/m],(len(z),1)))
    s.rods(np.array([[.86,-.94,-.35]]),np.array([[.86,.90,-.35]]),.022,'lit75'); return dict(dist=5.2)
def podman():
    s=Scene((.3,.2,.1)); C=np.array([[0,0,0],*[[.66*np.cos(t),.66*np.sin(t),0] for t in np.arange(6)*pi/3],*[[.38*np.cos(t),.38*np.sin(t),.54] for t in np.arange(3)*2*pi/3+.5],*[[.38*np.cos(t),.38*np.sin(t),-.54] for t in np.arange(3)*2*pi/3+.5]])
    for i,c in enumerate(C): s.surf(sphere(c,.32),130,72,.90 if i%4==1 else .97,(lambda u,v,P:np.abs(v-.5)>.03) if i%4==1 else None,seam=0 if i%4==1 else 12); s.ball(c,.10,'lit60')
    return {}
def webtui():
    s=Scene((.62,0,.72)); n=44; x,y=map(np.ravel,np.meshgrid(np.arange(n),np.arange(n))); b=lambda k:np.random.default_rng(k).random((n//2+1,n//2+1)); f=b(1)[x//4,y//2]; h=.03+.32*(f>.45)*(.3+f)*(rng.random(len(x))<.86); lit=(f>.93)&(rng.random(len(x))<.22); C=np.c_[(x/n-.5)*1.9,(y/n-.5)*1.9,h/2-.1]; S=np.c_[0*h+.0185,0*h+.0185,h/2]
    s.cubes(C[~lit],S[~lit]); s.cubes(C[lit],S[lit],'lit28'); return dict(key=1.6)
def nimbus():
    s=Scene((.12,0,.2)); C=np.array([[-.62,0,-.18],[-.28,.1,.12],[.12,0,.30],[.50,.05,.02],[.80,0,-.22],[.1,-.28,-.1],[-.3,-.25,-.18],[.45,-.25,-.2]]); R=np.array([.36,.44,.50,.42,.28,.44,.36,.34])
    for i in range(8): s.surf(sphere(C[i],R[i]),230,120,.93,lambda u,v,P:np.all([np.linalg.norm(P-C[j],axis=1)>R[j]-.004 for j in range(8) if j!=i],0)&(P[:,2]>-.42+.02*np.sin(P[:,0]*9)),jit=.05)
    s.ball((0,0,-.05),.17,'lit50'); s.ball((.5,0,-.15),.08,'lit50'); s.ball((-.5,0,-.2),.08,'lit50'); return {}
def iamb():
    s=Scene((.15,0,.1))
    for i in range(10):
        t=i/9; big=i%2; r=.235 if big else .085; c=(-.62*np.cos(t*2.4*pi)*(1-.1*t),.55*np.sin(t*2.4*pi),1.0-2.0*t); s.surf(sphere(c,r),150 if big else 70,76 if big else 36,.96,seam=13 if big else 0)
        if not big: s.ball(c,.05,'lit70')
    s.rods(np.array([[0,0,-1.1]]),np.array([[0,0,1.1]]),.010,'lit60'); return dict(dist=5)
def dial9():
    s=Scene((1.12,.28,0))
    for r,n,l,h in((.34,72,.05,.05),(.52,120,.07,.04),(.76,180,.11,.05),(1.0,270,.06,.09)):
        t=np.arange(n)/n*2*pi; k=np.where(np.arange(n)%(n//9)==0,1.9,1.); d=np.c_[np.cos(t),np.sin(t),0*t]; q=np.c_[-np.sin(t),np.cos(t),0*t]; z=np.tile([0,0,1.],(n,1)); lit=(np.arange(n)%(n//9)==0)&(np.arange(n)//(n//9)==6)
        for g,kd in((~lit,'panel'),(lit,'lit60')):
            if g.any(): s.boxes((d*r+z*(h*k[:,None]))[g],(d*l)[g],(q*r*2.1/n)[g],(z*(h*k[:,None]))[g],kd)
    s.surf(lambda u,v:np.c_[(.1+v)*1.02*np.cos(2*pi*u),(.1+v)*1.02*np.sin(2*pi*u),0*u-.03],500,90,.95); s.ball((0,0,.12),.10,'lit60'); return {}
def linkme():
    s=Scene((.9,.3,.5)); 
    for g in(0,1):
        c=circle(.62); f=(lambda u:c(u)+[-.33,0,0]) if g==0 else (lambda u:c(u)[:,[0,2,1]]+[.33,0,0]); s.surf(tube(f,.155),470,92,.96,seam=13)
    s.ball((-.33,0,0),.10,'lit70'); s.ball((.40,0,0),.10,'lit70'); return {}
def referrush():
    s=Scene((.3,.2,0)); D=fib(1500); l=.42+.62*rng.random(1500)**2.2; s.rods(D*.20,D*l[:,None],.0042); s.cubes(D*l[:,None],.0125); s.ball((0,0,0),.15,'lit60'); return {}
def extraordinary():
    s=Scene((.42,0,.6)); n=36; x,y=map(np.ravel,np.meshgrid(np.arange(n),np.arange(n))); h=.05+.14*rng.random(len(x)); one=(x==17)&(y==17); C=np.c_[(x/n-.5)*2,(y/n-.5)*2,h/2-.55]; S=np.c_[0*h+.0225,0*h+.0225,h/2]; s.cubes(C[~one],S[~one]); s.cubes([[-.028,-.028,.18]],[[.0225,.0225,.73]],'lit42'); return dict(up=.05,key=1.4)
def polynomials():
    s=Scene((.52,0,.4)); s.surf(lambda u,v:(lambda x,y:np.c_[x,y,.34*(x**3-3*x*y*y)*1.1])((u-.5)*2.0,(v-.5)*2.0),210,210,.95,lambda u,v,P:np.hypot(P[:,0],P[:,1])<1,seam=21,brick=False); s.ball((0,0,-.42),.12,'lit80'); return dict(key=1.6)
def storage():
    s=Scene((.36,.16,0))
    for i in range(9):
        c=np.array([.34,-.12,0]) if i==5 else np.zeros(3); s.surf(lambda u,v:c+np.c_[(.2+.75*v)*np.cos(2*pi*u),(.2+.75*v)*np.sin(2*pi*u),0*u+(i-4)*.19],420,64,.95,seam=16)
        t=np.arange(500)/500*2*pi; s.boxes(c+np.c_[.955*np.cos(t),.955*np.sin(t),0*t+(i-4)*.19],np.c_[np.cos(t),np.sin(t),0*t]*.006,np.c_[-np.sin(t),np.cos(t),0*t]*.0057,np.tile([0,0,.022],(500,1)))
    s.rods(np.array([[0,0,-.85]]),np.array([[0,0,.85]]),.07,'lit38'); return {}
def byzantine():
    s=Scene((.42,0,.62)); g=np.linspace(-.8,.8,6); C=np.stack(np.meshgrid(g,g,g),-1).reshape(-1,3); bad=np.isin(np.arange(216),[int(np.argmin(np.linalg.norm(C@s.R.T-p,axis=1))) for p in([-.35,-.9,.35],[.45,-.85,-.25],[-.1,-.7,-.75])]); s.cubes(C[~bad],.105); e=rot(.5,.6,.4)*.098; n=bad.sum(); s.boxes(C[bad],*[np.tile(e[:,i],(n,1)) for i in range(3)],'lit9'); s.ball((0,0,0),.05,'lit200'); return dict(dist=5.2)
def consensus():
    s=Scene((.36,0,.25))
    for i in range(5):
        t=i*2*pi/5+.3; d=np.array([np.cos(t),np.sin(t),0]); q=np.array([-np.sin(t),np.cos(t),0]); h=.95 if i==3 else .72
        for sd in(-1,1): s.surf(lambda u,v:d*(.70+.05*sd)+q*(u[:,None]-.5)*.50+np.c_[0*u,0*u,v*2*h-.85],44,int(92*h*2),.95,seam=23)
        for sd in(-1,1): s.surf(lambda u,v:d*(.65+.1*u[:,None])+q*.25*sd+np.c_[0*u,0*u,v*2*h-.85],8,int(92*h*2),.95)
        s.surf(lambda u,v:d*(.65+.1*u[:,None])+q*(v[:,None]-.5)*.5+[0,0,2*h-.85],8,44,.95)
    s.ball((0,0,-.1),.12,'lit80'); s.surf(lambda u,v:np.c_[1.1*np.sqrt(v)*np.cos(2*pi*u),1.1*np.sqrt(v)*np.sin(2*pi*u),0*u-.87],420,90,.95); return dict(up=.0)
def ordering():
    s=Scene((.60,.1,.68)); n=11
    for i in range(n):
        for g in(0,1):
            def f(u,v): x=(u-.5)*2; y=(i-(n-1)/2)*.18+(v-.5)*.125; z=.075*np.cos(x/.18*pi+i*pi+g*pi); return np.c_[x,y,z] if g==0 else np.c_[y,x,z]
            s.surf(f,250,14,.94)
    s.ball((0,0,-.5),.2,'lit60'); return dict(key=1.5)
def log():
    s=Scene((.34,.10,.5)); n=74; z=np.arange(n)/n; t=z*1.25+rng.normal(size=n)*.03; X=np.c_[np.cos(t),np.sin(t),0*t]*.42; Y=np.c_[-np.sin(t),np.cos(t),0*t]*.42; C=np.c_[0*z,0*z,(z-.5)*2.15]; Z=np.tile([0,0,.0095],(n,1)); s.boxes(C[:-1],X[:-1],Y[:-1],Z[:-1]); s.boxes(C[-1:]+[0,0,.05],X[-1:],Y[-1:],Z[-1:],'lit30'); s.rods(np.array([[0,-.0,-1.05]]),np.array([[0,0,1.0]]),.20,'lit26'); return dict(dist=5,key=1.6)
def network():
    s=Scene((.2,.1,0)); P=fib(44)*(.95+rng.normal(size=(44,1))*.05); A,B=[],[]
    for i in range(44):
        for j in np.argsort(np.linalg.norm(P-P[i],axis=1))[[1,2,3,4,9,17]]:
            t=np.linspace(0,1,26)[:,None]; q=P[i]*(1-t)+P[j]*t; q=q*(1-.30*np.sin(pi*t)*rng.random())+[0,0,0]; A.append(q[:-1]);B.append(q[1:])
    s.rods(np.concatenate(A),np.concatenate(B),.0058); h=rng.random(44)<.2; s.cubes(P[~h],.032); s.cubes(P[h],.032,'lit40'); s.ball((0,0,0),.12,'lit70'); return {}

ALL=dict(instantkv=instantkv,morse=morse,rushort=rushort,tivm=tivm,firescope=firescope,rove=rove,**{'plain-corners':corners},comuse=comuse,atuin=atuin,**{'ast-grep':astgrep,'git-cliff':gitcliff,'podman-desktop':podman},webtui=webtui,nimbus=nimbus,iamb=iamb,dial9=dial9,linkme=linkme,referrush=referrush,extraordinary=extraordinary,polynomials=polynomials,storage=storage,byzantine=byzantine,consensus=consensus,ordering=ordering,log=log,network=network)

# My own projects get a slight cold tint. Everything else stays silver.
TINT={'instantkv':(.62,.80,1.30),'morse':(.60,1.06,1.16),'rushort':(.80,.80,1.36),'tivm':(.98,.80,1.26),'firescope':(.60,.94,1.32),'rove':(.64,1.10,.96),'plain-corners':(.86,.92,1.16),'comuse':(1.06,.78,1.14)}
def shoot(name,fn):
    global rng; rng=np.random.default_rng(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; o=dict(dist=4.7,up=0,key=.9); o.update(fn())
    for d,e,an in(((.65,.6,-.65),1.7,.5),((-.8,.25,-.2),.9,.8)):
        l=bpy.data.lights.new('k','SUN'); l.energy=e*o['key']; l.color=(.75,.86,1); l.angle=an; k=bpy.data.objects.new('k',l); sc.collection.objects.link(k); k.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler()
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.6,.75,1); w.node_tree.nodes['Background'].inputs[1].default_value=.10
    c=bpy.data.cameras.new('c'); c.lens=60; c.sensor_fit='HORIZONTAL'; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=(0,-o['dist'],o['up']); co.rotation_euler=(pi/2,0,0); sc.camera=co
    sc.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=True
    y=sc.cycles; y.device='GPU'; y.samples=SPP; y.use_denoising=True; y.max_bounces=5; y.sample_clamp_indirect=6
    sc.render.film_transparent=True; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.filepath=f'{OUT}/{name}.exr'; bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(f'{OUT}/{name}.exr'); im.colorspace_settings.name='Non-Color'; A=np.empty(W*H*4,'f4'); im.pixels.foreach_get(A); A=np.minimum(A.reshape(H,W,4)[...,:3],30)
    pad=W//4; A=np.pad(A,((pad,pad),(pad,pad),(0,0))); h2,w2=A.shape[:2]; fy=np.fft.fftfreq(h2)[:,None]; fx=np.fft.rfftfreq(w2)[None]
    def blur(X,s): g=np.exp(-2*(pi*s)**2*(fx**2+fy**2)); return np.stack([np.fft.irfft2(np.fft.rfft2(X[...,i])*g,s=(h2,w2)) for i in range(3)],-1)
    B=A
    for s,k in((.0025,.10),(.012,.05),(.05,.035)): B=B*(1-k)+k*blur(np.minimum(A,14),s*W)
    x=np.maximum(B[pad:-pad,pad:-pad],0)*.8; T=np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1); g=T.mean(-1,keepdims=True); T=g+(T-g)*.75; 
    if name in TINT:
        t=np.array(TINT[name]); t=t/(t@[.2126,.7152,.0722]); T=np.clip(T*(1+(t-1)*.75*(1-g**2)),0,1)
    T=np.where(T<=.0031308,T*12.92,1.055*np.maximum(T,1e-6)**(1/2.4)-.055)
    bg=np.array([12,14,16])/255.; T=bg+(1-bg)*T
    o=bpy.data.images.new('o',W,H); o.colorspace_settings.name='sRGB'; o.pixels.foreach_set(np.concatenate([np.clip(T,0,1),np.ones((H,W,1))],-1).astype('f4').ravel()); o.file_format='PNG'; o.filepath_raw=f'{OUT}/{name}.png'; o.save(); print('DONE',name,flush=True)
import os,traceback
for n,f in ALL.items():
    if ONLY and n not in ONLY: continue
    try: shoot(n,f); os.remove(f'{OUT}/{n}.exr')
    except Exception: print('FAILED',n); traceback.print_exc()
