"""Render the three illustrative posters and silent, four-second WebM loops.

Run from the repository root with Python, Pillow and GStreamer's VP8 plugin.
The website and its build need none of these authoring dependencies.
"""
from math import cos, exp, pi, sin
from pathlib import Path
from random import Random
from subprocess import PIPE, Popen

from PIL import Image, ImageDraw, ImageFilter

W, H = 720, 400
TAU = 2 * pi
OUT = Path("public/media/research")
COVERS = {
    "halguard": ((7, 23, 23), (107, 255, 199)),
    "agents": ((16, 19, 39), (164, 153, 255)),
    "advice": ((25, 18, 23), (255, 164, 122)),
}


def mix(a, b, fraction):
    return tuple(int(v + (u - v) * fraction) for v, u in zip(a, b))


def background(key):
    base, accent = COVERS[key]
    image = Image.new("RGB", (W, H), base)
    draw = ImageDraw.Draw(image)
    for y in range(0, H, 16):
        for x in range(0, W, 16):
            draw.point((x, y), fill=mix(base, accent, .14))
    for x, y in ((42, 39), (W-42, 39), (42, H-39), (W-42, H-39)):
        color = mix(base, accent, .55)
        draw.line((x-4, y, x+4, y), fill=color)
        draw.line((x, y-4, x, y+4), fill=color)
    return image


def filament(draw, phase, base, accent):
    # The mint bundle passes through a detector. One ungrounded branch separates.
    rand = Random(19)
    for lane in range(54):
        z = lane / 53
        stretch = rand.uniform(.65, 1.05)
        angle = z * TAU
        def point(x):
            t = x / W
            spread = 5 + 92 * exp(-((t-.33)/.21)**2) + 47 * exp(-((t-.9)/.26)**2)
            y = H*.50 + sin(angle+TAU*t*1.25+.16*sin(TAU*phase))*spread*stretch
            return x, y + 8*cos(t*TAU+angle)
        draw.line([point(x) for x in range(53, W-42, 4)], fill=mix(base, accent, .2+.5*z), width=1)
        if lane % 6 == 0:
            x, y = point(55+((phase+z)*1.17 % 1)*(W-100))
            draw.ellipse((x-2,y-2,x+2,y+2),fill=(215,255,234))
    x=448
    for width in [12,20,28]:
        draw.ellipse((x-width,103,x+width,298),outline=mix(base,accent,.48),width=1)
    branch = [(x,204-70*(1-exp(-(x-450)/61))) for x in range(450,650,3)]
    draw.line(branch,fill=(255,157,118),width=2)
    x,y=branch[-1]
    draw.ellipse((x-6,y-6,x+6,y+6),outline=(255,157,118),width=2)


def agent(draw, phase, base, accent):
    # Isometric stages: plan, tool, receipt. A second path ends before the receipt.
    def project(x,y,z):
        return 359 + (x-y)*.95, 220 + (x+y)*.34-z
    for z in [-40,29,98]:
        corners=[project(x,y,z) for x,y in [(-103,-80),(103,-80),(103,80),(-103,80),(-103,-80)]]
        draw.polygon(corners,fill=mix(base,accent,.05),outline=mix(base,accent,.65))
        for offset in range(-60,61,20):
            draw.line((project(-103,offset,z),project(103,offset,z)),fill=mix(base,accent,.16))
            draw.line((project(offset,-80,z),project(offset,80,z)),fill=mix(base,accent,.16))
    points=[(63,258),(131,258),(211,230),(272,253),(351,226),(351,159),(420,182),(420,112),(495,87),(567,111),(651,111)]
    draw.line(points, fill=mix(base,accent,.81),width=2)
    for i in [2,4,6,8,10]:
        x,y=points[i]
        draw.ellipse((x-6,y-6,x+6,y+6),fill=base,outline=accent,width=2)
    place=phase*(len(points)-1)
    index=int(place)
    x,y=points[index]; xx,yy=points[index+1]
    x+=(xx-x)*(place-index);y+=(yy-y)*(place-index)
    draw.ellipse((x-4,y-4,x+4,y+4),fill=(245,240,255))
    for l in range(4):
        draw.line((496+l*18,181,507+l*18,185),fill=(245,162,140),width=2)
    draw.line((570,188,581,199),fill=(245,162,140),width=2)
    draw.line((581,188,570,199),fill=(245,162,140),width=2)


def advice(draw, phase, base, accent):
    # Contours widen around a region of uncertainty; two possible routes diverge.
    def xy(u,v):
        x=360+u*255+v*33
        peak=102*exp(-((u-.18)**2*3.8+(v+.08)**2*2.7))
        trough=29*exp(-((u+.48)**2*7+(v-.36)**2*5))
        y=220+v*91+u*26-peak+trough
        return x,y
    for j in range(46):
        v=-1+2*j/45
        ridge=[xy(-1+2*i/100,v) for i in range(101)]
        draw.line(ridge,fill=mix(base,accent,.25+.51*(1-abs(v))),width=1)
    for i in range(0,41,2):
        u=-1+2*i/40
        draw.line([xy(u,-1+2*j/60) for j in range(61)],fill=mix(base,accent,.24),width=1)
    for n in range(3):
        pts=[]
        for k in range(100):
            u=-.92+1.85*k/99
            v=.1+.13*sin(u*4) + (n-1)*.52*max(0,u+.35)
            pts.append(xy(u,v))
        color=(255,225,186) if n==1 else accent
        draw.line(pts,fill=color,width=2)
        x,y=pts[int(phase*99)]
        draw.ellipse((x-3,y-3,x+3,y+3),fill=(255,242,215))
    x,y=xy(.18,-.08)
    draw.line((x,y-12,x,y-37),fill=accent,width=1)
    draw.ellipse((x-5,y-5,x+5,y+5),outline=accent,width=2)


def render_all():
    OUT.mkdir(parents=True, exist_ok=True)
    for key, render in zip(COVERS, [filament, agent, advice]):
        bg=background(key)
        args=["gst-launch-1.0", "-q", "fdsrc", "!", "rawvideoparse", "format=rgb",
              f"width={W}", f"height={H}", "framerate=18/1", "!", "videoconvert", "!",
              "vp8enc", "deadline=1", "target-bitrate=330000", "!", "webmmux", "!",
              "filesink", f"location={OUT/key}.webm"]
        with Popen(args, stdin=PIPE) as encoder:
            for frame in range(72):
                image=bg.copy()
                draw=ImageDraw.Draw(image)
                render(draw,frame/72,*COVERS[key])
                if frame==0:
                    image.save(OUT/f"{key}.webp",quality=92,method=6)
                encoder.stdin.write(image.tobytes())
            encoder.stdin.close()
            if encoder.wait() != 0:
                raise RuntimeError(f"Could not encode {key}")

if __name__ == "__main__":
    render_all()
