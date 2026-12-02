#!/usr/bin/env python3
"""Membuat model GLB dummy (kotak) dengan konvensi node: floor-N dan room-<id>.
Pemakaian: python3 scripts/generate-dummy-glb.py layout.json public/models
layout.json diekspor dari data/hospital.ts (spec + rooms)."""
import json, struct, sys
CAT = {'public':'#b8d5c5','emergency':'#e06a5f','clinic':'#5fb3b3','diagnostic':'#7aa6d6','inpatient':'#d9c48f','wellness':'#9fcf9a','support':'#cfd8d3'}
def rgb(h): return [int(h[i:i+2],16)/255 for i in (1,3,5)]+[1]
class G:
    def __init__(s): s.bin=bytearray(); s.views=[]; s.acc=[]; s.meshes=[]; s.mats=[]; s.nodes=[]; s.matidx={}
    def mat(s,color):
        if color not in s.matidx: s.matidx[color]=len(s.mats); s.mats.append({'pbrMetallicRoughness':{'baseColorFactor':rgb(color),'metallicFactor':0,'roughnessFactor':.8}})
        return s.matidx[color]
    def _buf(s,data,target):
        while len(s.bin)%4: s.bin.append(0)
        off=len(s.bin); s.bin+=data; s.views.append({'buffer':0,'byteOffset':off,'byteLength':len(data),'target':target}); return len(s.views)-1
    def box(s,w,h,d,color):
        x,y,z=w/2,h/2,d/2; P=[];N=[];I=[]
        faces=[((1,0,0),[(x,-y,z),(x,-y,-z),(x,y,-z),(x,y,z)]),((-1,0,0),[(-x,-y,-z),(-x,-y,z),(-x,y,z),(-x,y,-z)]),((0,1,0),[(-x,y,z),(x,y,z),(x,y,-z),(-x,y,-z)]),((0,-1,0),[(-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z)]),((0,0,1),[(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]),((0,0,-1),[(x,-y,-z),(-x,-y,-z),(-x,y,-z),(x,y,-z)])]
        for n,vs in faces:
            b=len(P)
            for v in vs: P.append(v); N.append(n)
            I+= [b,b+1,b+2,b,b+2,b+3]
        pb=b''.join(struct.pack('<3f',*v) for v in P); nb=b''.join(struct.pack('<3f',*v) for v in N); ib=b''.join(struct.pack('<H',i) for i in I)
        pv=s._buf(pb,34962); nv=s._buf(nb,34962); iv=s._buf(ib,34963)
        mn=[min(v[i] for v in P) for i in range(3)]; mx=[max(v[i] for v in P) for i in range(3)]
        a=len(s.acc); s.acc+= [{'bufferView':pv,'componentType':5126,'count':len(P),'type':'VEC3','min':mn,'max':mx},{'bufferView':nv,'componentType':5126,'count':len(N),'type':'VEC3'},{'bufferView':iv,'componentType':5123,'count':len(I),'type':'SCALAR'}]
        s.meshes.append({'primitives':[{'attributes':{'POSITION':a,'NORMAL':a+1},'indices':a+2,'material':s.mat(color)}]}); return len(s.meshes)-1
    def node(s,name,pos=(0,0,0),mesh=None,children=None):
        n={'name':name,'translation':list(pos)}
        if mesh is not None: n['mesh']=mesh
        if children: n['children']=children
        s.nodes.append(n); return len(s.nodes)-1
    def write(s,roots,path):
        j={'asset':{'version':'2.0','generator':'hexa dummy glb'},'scene':0,'scenes':[{'nodes':roots}],'nodes':s.nodes,'meshes':s.meshes,'materials':s.mats,'accessors':s.acc,'bufferViews':s.views,'buffers':[{'byteLength':len(s.bin)}]}
        js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
        b=bytes(s.bin)+b'\0'*((4-len(s.bin)%4)%4)
        out=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b
        open(path,'wb').write(out)
lay=json.load(open(sys.argv[1])); out=sys.argv[2]; spec=lay['spec']; W=spec['footprint']['w']; D=spec['footprint']['d']; H=spec['floorHeight']
cat={r['id']:r['category'] for f in spec['floors'] for r in f['rooms']}
g=G(); floors=[]
for lv in range(1,len(spec['floors'])+1):
    kids=[g.node('slab',(0,-0.15,0),g.box(W+0.6,0.3,D+0.6,'#f2f2ec'))]
    for r in [r for r in lay['rooms'] if r['level']==lv]:
        m=g.box(r['w']-0.2,2.4,r['d']-0.2,CAT[cat[r['id']]])
        kids.append(g.node('room-'+r['id'],(r['cx'],1.2,r['cz']),m))
    floors.append(g.node(f'floor-{lv}',(0,(lv-1)*H,0),children=kids))
g.write([g.node('hospital',children=floors)],out+'/hospital.glb')
# MRI sederhana
m=G(); body=m.node('gantry',(0,1.5,0),m.box(2.8,2.8,1.6,'#eef3f0')); tbl=m.node('table',(0,0.9,1.0),m.box(0.7,0.12,2.8,'#087f83'))
m.write([m.node('mri',children=[body,tbl])],out+'/mri-scanner.glb')
print('ok')
