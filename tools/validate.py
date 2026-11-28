"""Run from anywhere with Python and Pillow. Exit nonzero on technical failure."""
from pathlib import Path
import json
import sys
from PIL import Image, ImageStat
from build_review import ACTORS, ROOT, SIZE, PIVOT, VIEWS

def inspect_actor(name, target):
    root=ROOT/"art"/"characters"/name/"review-v1"
    metadata=json.loads((root/"metrics.json").read_text())
    marks=json.loads((root/"source.json").read_text())
    issues=[]
    source=Image.open(root/"turnaround.png")
    if source.mode!="RGBA" or list(source.size)!=metadata["source_dimensions"]:
        issues.append("source mode or dimensions")
    if tuple(metadata["pivot"])!=PIVOT or tuple(metadata["frame"])!=SIZE:
        issues.append("frame contract")
    if [v["view"] for v in metadata["views"]]!=VIEWS:
        issues.append("direction inventory")
    measurements=[]
    for view in metadata["views"]:
        if view["file"]!=view["view"]+".png":
            issues.append("filename "+view["view"])
        with Image.open(root/view["file"]) as image:
            bounds=image.getbbox()
            if image.mode!="RGBA" or image.size!=SIZE or not bounds:
                raise ValueError("invalid frame "+view["file"])
            x,y,r,b=bounds
            alpha=image.getchannel("A")
            if alpha.getextrema()[0]!=0 or x<=0 or r>=SIZE[0]:
                issues.append("missing margin "+view["view"])
            sw,sh=view["source_bounds"][2]-view["source_bounds"][0],view["source_bounds"][3]-view["source_bounds"][1]
            contact=alpha.crop((0,b-3,SIZE[0],b)).point(lambda v:255 if v>50 else 0).getbbox()
            if abs((contact[0]+contact[2])/2-PIVOT[0])>2 or b!=PIVOT[1]:
                issues.append("foot registration "+view["view"])
            if list(bounds)!=view["bounds"] or b-y!=target or abs((r-x)-target*sw/sh)>2:
                issues.append("scale or bounds "+view["view"])
            rgb=ImageStat.Stat(image.convert("RGB"),alpha.point(lambda v:255 if v>=128 else 0)).mean
            measurements.append(dict(view=view["view"],width=r-x,height=b-y,mean_rgb=[round(c,1) for c in rgb],source_height=sh))
    front=measurements[0]
    head=marks["chin_y"]-metadata["views"][0]["source_bounds"][1]
    heights=[v["source_height"] for v in measurements]
    drift=max(max(abs(a-b) for a,b in zip(v["mean_rgb"],front["mean_rgb"])) for v in measurements)
    return dict(actor=name,technical="FAIL" if issues else "PASS",issues=issues,views=measurements,
                front_head_ratio=round(front["source_height"]/head,2),
                shoulder_span_px_at_runtime=round(marks["shoulder_span_source_px"]*target/front["source_height"],1),
                raw_height_spread_pct=round(100*(max(heights)-min(heights))/front["source_height"],2),
                max_mean_color_delta=round(drift,1),palette_screen="REVIEW" if drift>24 else "PASS",
                artistic="REVIEW")

def main():
    result=[]
    for name,height in ACTORS.items():
        try:
            result.append(inspect_actor(name,height))
        except (ValueError, OSError, KeyError, TypeError, IndexError) as e:
            result.append(dict(actor=name,technical="FAIL",issues=[str(e)]))
    passed=all(r["technical"]=="PASS" for r in result)
    ratio=None
    if passed:
        ratio=result[1]["views"][0]["height"]/result[0]["views"][0]["height"]
        passed=abs(ratio-160/155)<0.001
    report=dict(technical="PASS" if passed else "FAIL",artistic="REVIEW",relative_height=ratio,actors=result)
    print(json.dumps(report,indent=2))
    return 0 if passed else 1

if __name__=="__main__":
    sys.exit(main())
