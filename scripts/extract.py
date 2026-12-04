import xml.etree.ElementTree as ET, json, os, sys
# Usage: python scripts/extract.py [src_libs_dir] [out_json]
# Defaults match a standard SPACE GASS 14.5 install on Windows and write to public/data.json.
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.dirname(HERE)
src=sys.argv[1] if len(sys.argv)>1 else r'C:\Program Files\SPACE GASS 14.5\Standard Libraries'
dst=sys.argv[2] if len(sys.argv)>2 else os.path.join(ROOT,'public','data.json')
libs=[('Aust300','Aust300 (current hot rolled & hollow)'),('Aust250','Aust250 (legacy grade 250)'),('AustCold','AustCold (cold formed purlins etc)'),
      ('AustTimb','AustTimb (timber)'),('AustAlum','AustAlum (Capral aluminium)'),('AustOld','AustOld (BHP imperial)'),
      ('AustRail','AustRail (rail)'),('BridgeAu','BridgeAu (concrete bridge beams)')]
def num(x):
    try:
        v=float(x)
    except: return 0
    return float(f'{v:.6g}')
out={'libs':[],'groups':[],'secs':[]}
DIMS=['D','Bt','Bb','Btw','Bbw','Tt','Tb','Tw','Hf','Rr']
PROPS=['A','J','Iyp','Izp','Iw','Syp','Szp','Alpha','Cy','Cz']
for code,label in libs:
    r=ET.parse(os.path.join(src,f'LIBRARY_SECTION_{code}.sls')).getroot()
    li=len(out['libs']); out['libs'].append({'code':code,'label':label,'desc':r.findtext('Description')})
    for g in r.find('Groups'):
        gi=len(out['groups']); out['groups'].append({'lib':li,'name':g.findtext('Name')})
        for s in g.find('Sections'):
            sp=s.find('SectionProperties')
            shapes=s.find('Shapes')
            sh0=shapes[0]
            st=sh0.find('Strength')
            fy=fyw=fu=fyH=fuH=0
            if st is not None:
                for x in st:
                    if x.findtext('Type')=='Normal': fy,fyw,fu=num(x.findtext('Fy')),num(x.findtext('Fyw')),num(x.findtext('Fu'))
                    elif x.findtext('Type')=='High': fyH,fuH=num(x.findtext('Fy')),num(x.findtext('Fu'))
            pts=[]
            for sh in shapes:
                P=sh.find('Points')
                if P is not None and len(P):
                    pts.append({'neg':sh.findtext('Negative')=='true',
                                'p':[[num(p.findtext('Y')),num(p.findtext('Z'))] for p in P]})
            rec={'g':gi,'n':s.findtext('Name').strip(),'av':s.findtext('Availablility') or '',
                 'm':s.findtext('Material'),'t':sh0.findtext('ShapeType'),'fab':sh0.findtext('Fabrication'),
                 'd':[num(sh0.findtext(k)) for k in DIMS],
                 'p':[num(sp.findtext(k)) for k in PROPS],
                 'fy':[fy,fyw,fu,fyH,fuH]}
            if pts: rec['pts']=pts
            out['secs'].append(rec)
os.makedirs(os.path.dirname(dst),exist_ok=True)
json.dump(out,open(dst,'w'),separators=(',',':'))
print(len(out['secs']),'sections',os.path.getsize(dst),'bytes ->',dst)
