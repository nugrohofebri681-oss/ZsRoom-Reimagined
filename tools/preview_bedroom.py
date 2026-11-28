"""Render a registered actor at a named bedroom anchor."""
import argparse
import json
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
ROOM=ROOT/'art/scenes/W01/home/bedroom'

def read(path):
    return json.loads(path.read_text())

def render(actor, anchor_name):
    scene=read(ROOM/'scene.json')
    anchor=read(ROOM/'anchors.json')[anchor_name]
    motion_dir=ROOT/'art/characters'/actor/'motion-v1'
    density=read(motion_dir/'density-2x.json')
    group=density['poses']
    frame=next(f for f in group['frames'] if f['id']==anchor['pose'])
    x,y,w,h=frame['rect']
    sprite=Image.open(motion_dir/group['atlas']).crop((x,y,x+w,y+h))
    px,py=frame['pivot']
    if anchor.get('flip_x'):
        sprite=sprite.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        px=sprite.width-px
    scale=scene['canonical_to_image']/density['pixels_per_canonical_pixel']
    sprite=sprite.resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
    px,py=round(px*scale),round(py*scale)
    if angle:=anchor.get('rotation_degrees_ccw'):
        center=max(sprite.size)+4
        pad=Image.new('RGBA',(center*2,center*2))
        pad.paste(sprite,(center-px,center-py))
        sprite=pad.rotate(angle,resample=Image.Resampling.BICUBIC)
        px=py=center
    base=Image.open(ROOM/scene['runtime']).convert('RGBA')
    x,y=anchor['position']
    base.alpha_composite(sprite,(x-px,y-py))
    for name in anchor['masks']:
        entry=scene['masks'][name]
        base.alpha_composite(Image.open(ROOM/entry['file']),tuple(entry['origin']))
    return base

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('actor',choices=['zila','zs'])
    parser.add_argument('anchor',choices=read(ROOM/'anchors.json').keys())
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    render(args.actor,args.anchor).save(args.output)
