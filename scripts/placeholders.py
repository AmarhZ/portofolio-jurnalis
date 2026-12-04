# Membuat foto pengganti monokrom (bukan foto asli). Jalankan: python3 scripts/placeholders.py
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
C = np.array([23,23,23]); O = np.array([245,244,240])
def noise(w,h,s,rng):
    a = rng.random((h//s+2, w//s+2))
    return np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((w,h), Image.BICUBIC), float)/255
def scene(i, w, h):
    rng = np.random.default_rng(i*97+5)
    y = np.linspace(0,1,h)[:,None]
    hz = rng.uniform(.45,.65)
    img = np.clip(.88 - .38*(y/hz), .35, .9) * np.ones((h,w))
    img += (noise(w,h,260,rng)-.5)*.22
    layers = 4
    for k in range(layers):
        base = hz + k*(1-hz)/layers*.9 - .05
        xs = np.linspace(0,1,w)
        line = base + sum(np.sin(xs*rng.uniform(2,6)*(j+1)+rng.uniform(0,7))*(.05/(j+1)**1.4) for j in range(5))
        mask = (np.mgrid[0:h,0:w][0]/h) > line[None,:]
        tone = .58 - k*.15 + (noise(w,h,40,rng)-.5)*.14 + (noise(w,h,6,rng)-.5)*.08
        img = np.where(mask, tone, img)
    canvas = Image.fromarray((np.clip(img,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    d = ImageDraw.Draw(canvas)
    # sosok siluet
    for _ in range(int(rng.integers(1,4))):
        x = rng.uniform(.15,.85)*w; s = rng.uniform(.12,.3)*h; fy = rng.uniform(.8,.96)*h
        r = s*.09
        d.ellipse([x-r,fy-s,x+r,fy-s+2*r], fill=16)
        d.polygon([(x-s*.1,fy-s*.8),(x+s*.1,fy-s*.8),(x+s*.14,fy-s*.4),(x+s*.08,fy-s*.4),(x+s*.1,fy),(x+s*.03,fy),(x,fy-s*.35),(x-s*.04,fy),(x-s*.11,fy),(x-s*.08,fy-s*.4),(x-s*.14,fy-s*.4)], fill=16)
    a = np.asarray(canvas.filter(ImageFilter.GaussianBlur(.8)), float)/255
    yy,xx = np.mgrid[0:h,0:w]
    a *= 1 - .35*(((xx/w-.5)**2+(yy/h-.5)**2)*1.6)
    a += rng.normal(0,.035,(h,w))
    a = np.clip(a,0,1)[...,None]
    return Image.fromarray((C + a*(O-C)).astype(np.uint8))
sizes = {1:(2400,1500),2:(2000,1333),3:(2000,1333),4:(1400,1750),5:(2000,1333),6:(2000,1400),7:(1800,1200),8:(2000,1333),9:(2000,1333),10:(1400,1750),11:(1400,1750)}
for i,(w,h) in sizes.items():
    scene(i,w,h).save(f"public/placeholder/{i:02d}.webp", quality=72)
