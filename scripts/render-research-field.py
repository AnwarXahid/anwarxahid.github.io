"""Rebuild the hero figure, particle trajectories and social card. Requires Pillow and NumPy."""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parents[1] / "public/media/research"
SIZE = 920
SAMPLES = 800
STRANDS = 96
t = np.linspace(0, 2 * np.pi, SAMPLES + 1)
s = np.linspace(0, 2 * np.pi, STRANDS, endpoint=False)
rng = np.random.default_rng(29)

# A trefoil wrapped in fine helical strands. Camera depth determines occlusion.
radius = 1.35 + .48 * np.cos(3 * t)
spine = np.array([radius * np.cos(2 * t), radius * np.sin(2 * t), .8 * np.sin(3 * t)]).T
tangent = np.gradient(spine, axis=0)
tangent /= np.linalg.norm(tangent, axis=1)[:, None]
normal = np.cross(tangent, [0, 0, 1])
normal /= np.linalg.norm(normal, axis=1)[:, None]
binormal = np.cross(tangent, normal)
phase = s[:, None] + 2 * t
width = .39 + .075 * np.sin(3 * t - .7)
surface = spine + width[:, None] * (np.cos(phase)[:, :, None] * normal + np.sin(phase)[:, :, None] * binormal)
def rotate(points, axis, radians):
    values = np.rollaxis(points.copy(), -1)
    a, b = (axis + 1) % 3, (axis + 2) % 3
    values[a], values[b] = (values[a] * np.cos(radians) - values[b] * np.sin(radians),
                            values[a] * np.sin(radians) + values[b] * np.cos(radians))
    return np.moveaxis(values, 0, -1)
camera = rotate(rotate(rotate(surface, 0, .39), 1, -.42), 2, -.24)
depth = camera[:, :, 2]
xy = camera[:, :, :2].copy() * (1 + .04 * depth[:, :, None])
xy[:, :, 1] *= -1
lo, hi = xy.min(axis=(0,1)), xy.max(axis=(0,1))
xy = (xy - (hi + lo)/2) * (.90 * SIZE / max(hi - lo)) + SIZE/2
screen = xy.round().astype(int)
light = np.gradient(camera, axis=1)
across = np.roll(camera, -1, axis=0) - np.roll(camera, 1, axis=0)
normals = np.cross(across, light)
normals /= np.maximum(1e-9, np.linalg.norm(normals, axis=2)[:, :, None])
if np.mean((normals * (camera - np.mean(camera, axis=0))).sum(axis=2)) < 0: normals *= -1
illumination = np.clip(normals @ [-.36, .52, .78], -.5, 1)
depth_ratio = (depth - depth.min()) / np.ptp(depth)
signal = (.14 + .75 * (illumination + .5)/1.5) * (.48 + .57 * depth_ratio)
signal *= (.65 + .38 * rng.random(STRANDS)[:, None])
signal = np.clip((signal - .10) * 1.75, .01, 1)
color = np.stack([12 + 191 * signal ** 2, 47 + 208 * signal, 47 + 187 * signal], axis=2).astype(int)
image = Image.new('RGBA', (SIZE, SIZE))
draw = ImageDraw.Draw(image)
# Paint strips back-to-front. A darker surface behind the filaments shows which loop passes in front.
paths = np.dstack(np.unravel_index(np.argsort(depth[:, :-1], axis=None), (STRANDS, SAMPLES)))[0]
z_image = Image.new('F', (SIZE, SIZE), -5)
z_draw = ImageDraw.Draw(z_image)
for i, j in paths:
    ni = (i + 1) % STRANDS
    point = tuple(screen[i,j])
    next_point = tuple(screen[i,j+1])
    base = tuple((color[i,j] * np.array([.26,.42,.43])).astype(int))
    quad = [point,next_point,tuple(screen[ni,j+1]),tuple(screen[ni,j])]
    draw.polygon(quad, fill=base + (245,))
    z_draw.polygon(quad, fill=float(depth[i,j]))
z_buffer = np.array(z_image)
for i, j in paths:
    x,y = screen[i,j]
    if depth[i,j] + .05 < z_buffer[y,x]:
        continue
    brightness = np.clip(signal[i,j] * 1.28, 0, 1)
    line_color = (int(24+200*brightness**2),int(38+217*brightness),int(41+187*brightness))
    draw.line([(x,y), tuple(screen[i,j+1])], fill=line_color + (255,), width=1 + int(i % 3 == 0 or brightness > .7))
    if (i * 73 + j * 29) % 191 == 0 and signal[i,j] > .35:
        draw.ellipse((x-1,y-1,x+1,y+1),fill=(174,255,225,255))

image.save(OUT / 'field-knot.webp', quality=92, method=6)
# Keep the mobile poster unchanged and send the small motion data only to animation-capable clients.
flows = []
for i in range(3,STRANDS,11):
    samples = []
    for j in range(0,SAMPLES,4):
        x,y = xy[i,j]
        visible = bool(depth[i,j] + .06 >= z_buffer[screen[i,j,1],screen[i,j,0]])
        samples.append([round(x/SIZE,4),round(y/SIZE,4),int(visible)])
    flows.append(samples)
(OUT / 'field-traces.json').write_text(json.dumps(flows,separators=(',',':')) + '\n')

card = Image.new('RGB',(1200,630),'#0b1210')
paint = ImageDraw.Draw(card)
for x in range(0,1200,36):
    for y in range(0,630,36): paint.point((x,y),fill='#345247')
card.paste(image.resize((590,590),Image.LANCZOS),(605,18),image.getchannel('A').resize((590,590),Image.LANCZOS))
def typeface(size,bold=False):
    name='Lato-Heavy.ttf' if bold else 'Lato-Regular.ttf'
    return ImageFont.truetype('/usr/share/fonts/truetype/lato/'+name,size)
paint.text((55,55),'ANWAR HOSSAIN ZAHID',font=typeface(25,True), fill='#a7ffd9')
paint.text((55,174),'Making AI systems',font=typeface(59,True),fill='#eff6f2')
paint.text((55,245),'tell the truth',font=typeface(63,True),fill='#a7ffd9')
paint.text((55,319),'and show their work.',font=typeface(55,True),fill='#eff6f2')
paint.text((56,528),'Computer Science  /  Iowa State University',font=typeface(24),fill='#b0c6be')
card.save(OUT / 'field-social.jpg',quality=90,optimize=True)
