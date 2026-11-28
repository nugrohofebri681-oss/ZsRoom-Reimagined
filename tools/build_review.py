"""Rebuild review sprites and comparison proof from versioned source sheets."""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
VIEWS = ["front", "left", "back", "right", "front-three-quarter", "rear-three-quarter"]
ACTORS = {"zila": 155, "zs": 160}
SIZE = (128, 192)
PIVOT = (64, 174)


def build(actor, height):
    directory = ROOT / "art" / "characters" / actor / "review-v1"
    source = Image.open(directory / "turnaround.png").convert("RGBA")
    sw, sh = source.size
    views = []
    for idx, view in enumerate(VIEWS):
        x, y = idx % 3, idx // 3
        left, top = sw*x//3, sh*y//2
        region = source.crop((left, top, sw*(x+1)//3, sh*(y+1)//2))
        # Remove near-invisible matte noise, then retain the principal connected silhouette.
        alpha = region.getchannel("A")
        from scipy.ndimage import label
        import numpy as np
        a = np.array(alpha)
        labels, count = label(a >= 9)
        if count == 0:
            raise ValueError(f"Missing {actor} {view}")
        component = np.bincount(labels.ravel())[1:].argmax() + 1
        a[labels != component] = 0
        region.putalpha(Image.fromarray(a))
        b = region.getbbox()
        sprite = region.crop(b)
        factor = height / sprite.height
        sprite = sprite.resize((round(sprite.width*factor),height),Image.Resampling.LANCZOS)
        frame = Image.new("RGBA", SIZE)
        # Align the midpoint of the supporting shoes at ground contact.
        contact = sprite.getchannel("A").crop((0,height-3,sprite.width,height)).point(lambda v:255 if v>50 else 0).getbbox()
        foot_x = round((contact[0]+contact[2])/2)
        frame.paste(sprite,(PIVOT[0]-foot_x,PIVOT[1]-height))
        path = directory / (view+".png")
        frame.save(path,optimize=True)
        bounds = [left+b[0],top+b[1],left+b[2],top+b[3]]
        views.append(dict(view=view,source_bounds=bounds,scale=factor,bounds=frame.getbbox(),file=path.name))
    (directory/"metrics.json").write_text(json.dumps(dict(id=actor,version=1,status="REVIEW",source_dimensions=source.size,frame=SIZE,pivot=PIVOT,height_cm=height,views=views),indent=2)+"\n")
    return directory


def font(size):
    try:
        return ImageFont.truetype("DejaVuSans.ttf",size)
    except OSError:
        return ImageFont.load_default(size=size)


def proof():
    canvas = Image.new("RGB",(1320,740),"#fbf4e8")
    draw = ImageDraw.Draw(canvas)
    draw.text((34,22),"ZsRoom — Reimagined",font=font(34),fill="#55322d")
    draw.text((36,72),"Character foundation   /   P0-A   /   Review v1",font=font(20),fill="#85524b")
    for column,title in enumerate(["Front","Left profile","Back","Right profile","Front ¾","Rear ¾"]):
        draw.text((200+column*195,120),title,anchor="mt",font=font(18),fill="#55322d")
    for row,(actor,height) in enumerate(ACTORS.items()):
        ground=395+row*275
        draw.line((84,ground,1290,ground),fill="#be9e87",width=2)
        draw.text((22,ground-75),actor.title() if actor=="zila" else "Zs",font=font(22),fill="#743b40")
        draw.text((22,ground-44),f"{height} cm",font=font(16),fill="#795d51")
        for col,view in enumerate(VIEWS):
            sprite=Image.open(ROOT/"art"/"characters"/actor/"review-v1"/(view+".png")).resize((192,288),Image.Resampling.LANCZOS)
            canvas.paste(sprite,(200+col*195-96,ground-261),sprite)
    draw.text((36,700),"Neutral stance   •   shared scale   •   shoe baseline   •   owner approval pending",font=font(18),fill="#795d51")
    (ROOT/"qa").mkdir(exist_ok=True)
    canvas.save(ROOT/"qa"/"turnarounds.png",optimize=True)


if __name__ == "__main__":
    for actor,height in ACTORS.items():
        build(actor,height)
    proof()
    board = Image.new("RGB", (640, 560), "#fbf4e8")
    draw = ImageDraw.Draw(board)
    draw.text((30, 20), "Standing scale • front elevation", font=font(27), fill="#55322d")
    for center, (actor, height) in zip([205, 435], ACTORS.items()):
        sprite = Image.open(ROOT/"art"/"characters"/actor/"review-v1"/"front.png")
        sprite = sprite.resize((320,480), Image.Resampling.LANCZOS)
        board.paste(sprite, (center-160, 460-435), sprite)
        draw.line((center-90, 460-height*2.5, center+90, 460-height*2.5), fill="#bb9880")
        draw.text((center, 484), f"{actor.title()}   {height} px", anchor="mt", font=font(20), fill="#55322d")
    draw.line((70,460,570,460), fill="#85524b", width=2)
    draw.text((320,528), "Shared baseline • displayed at 2.5×", anchor="mt", font=font(16), fill="#795d51")
    board.save(ROOT/"qa"/"standing-scale.png", optimize=True)
