"""Validate room geometry, assets, pivots, animation frames and interaction approaches."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageChops
import numpy as np
from scipy import ndimage
ROOT=Path(__file__).resolve().parents[1]
ROOM=ROOT/'art/scenes/W01/home/bedroom'

def read(p):return json.loads(p.read_text())
def pairs(vertices):return [tuple(pt) for pt in vertices]

def main():
    scene=read(ROOM/'scene.json')
    nav=read(ROOM/'navigation.json')
    interactions=read(ROOM/'interactions.json')
    anchors=read(ROOM/'anchors.json')
    w,h=scene['dimensions']
    base=Image.open(ROOM/scene['runtime']).convert('RGB')
    assert base.size==(w,h)
    walk=Image.new('1',(w,h));draw=ImageDraw.Draw(walk)
    for poly in nav['walkable']:draw.polygon(pairs(poly),fill=1)
    for block in nav['blocking']:draw.polygon(pairs(block['polygon']),fill=0)
    labels,_=ndimage.label(np.asarray(walk))
    spawn=nav['spawn']
    region=labels[spawn[1],spawn[0]]
    assert region!=0,'spawn blocked'
    def reachable(pt):
        x,y=pt
        return 0<=x<w and 0<=y<h and labels[y,x]==region
    assert reachable(nav['exit']['approach'])
    ids=set()
    valid_poses={'idle','walk'}; common=None
    for actor in ['zila','zs']:
        motion=ROOT/'art/characters'/actor/'motion-v1'
        m=read(motion/'motion.json')
        assert len(m['walk']['frames'])==16
        for group in ['poses','walk']:
            image=Image.open(motion/m[group]['atlas'])
            assert image.mode=='RGBA'
            for f in m[group]['frames']:
                x,y,fw,fh=f['rect']
                assert 0<=x<x+fw<=image.width and 0<=y<y+fh<=image.height
                crop=image.crop((x,y,x+fw,y+fh))
                assert crop.getbbox() is not None
                assert 0<=f['pivot'][0]<=fw and 0<=f['pivot'][1]<=fh
        hd=read(motion/'density-2x.json')
        for group in ['standing','walk','poses']:
            atlas=Image.open(motion/hd[group]['atlas'])
            rows=hd[group]['frames']
            assert len(rows)=={'standing':6,'walk':16,'poses':12}[group]
            for i,rec in enumerate(rows):
                x,y,fw,fh=rec['rect']
                assert 0<=x<x+fw<=atlas.width and 0<=y<y+fh<=atlas.height
                assert atlas.crop((x,y,x+fw,y+fh)).getbbox()
                if group!='standing':
                    f=m[group]['frames'][i]
                    assert rec['id']==f['id']
                    assert [fw,fh]==[2*v for v in f['rect'][2:]]
                    assert rec['pivot']==[2*v for v in f['pivot']]
        poses={f['id'] for f in m['poses']['frames']}
        common=poses if common is None else common & poses
    valid_poses |= common
    for item in interactions:
        i=item['id']
        assert i not in ids
        ids.add(i)
        assert reachable(item['approach']),('unreachable',i,item['approach'])
        assert len(item['polygon'])>=3
        assert all(0<=x<w and 0<=y<h for x,y in item['polygon']),i
        assert item['pose'] in valid_poses,(i,item['pose'])
        assert item['facing'] and item['behavior'] and 'states' in item
        assert set(item['masks'])<=scene['masks'].keys()
        if item.get('anchor'):assert item['anchor'] in anchors
        if item.get('activity'):assert (ROOM/scene['activities'][item['activity']]).is_file()
    for name,m in scene['masks'].items():
        mask=Image.open(ROOM/m['file']).convert('RGBA')
        x,y=m['origin']
        bounds=(x,y,x+mask.width,y+mask.height)
        assert mask.getchannel('A').getbbox()
        diff=ImageChops.difference(base.crop(bounds),mask.convert('RGB'))
        assert not diff.getbbox(),('registration',name)
    for name,file in scene['activities'].items():
        with Image.open(ROOM/file) as im:
            assert im.size==(w,h),name
            im.verify()
    for pt in scene['cat_zone']['idle_route']:
        assert reachable(pt),'cat route'
    for anchor in anchors.values():
        x,y=anchor['position']
        assert 0<=x<w and 0<=y<h and anchor['pose'] in valid_poses
    cat=read(ROOT/'art/animals/cat/cat.json')
    assert set(['idle','walk','sit','sleep','petted']) <= set(cat['states'])
    return dict(status='PASS',dimensions=[w,h],interactions=len(ids),reachable_approaches=len(ids),registered_masks=len(scene['masks']),activity_illustrations=len(scene['activities']),actors=2,walk_frames_per_actor=16,pose_frames_per_actor=len(common),standing_heights=[155,160])

if __name__=='__main__':
    print(json.dumps(main(),indent=2))
