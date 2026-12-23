"""Render from the four original FINTA artboards with Pillow and imageio-ffmpeg."""
from PIL import Image, ImageDraw, ImageChops
from pathlib import Path
from functools import lru_cache
import imageio_ffmpeg as ff

root=Path(__file__).resolve().parents[1]/'assets/cases/FINTA'
def art(name):
    return Image.open(root/(name+'.png')).convert('RGB')
old,new=art('before-1'),art('after-1')
bg=(247,249,251)
size=(1168,636)
def mix(a,b,k):
    return round(a+(b-a)*k)
def ease(x):
    x=min(1,max(0,x))
    return x*x*x*(10+x*(-15+6*x))

@lru_cache(32)
def mask(w,h,r):
    m=Image.new('L',(w*3,h*3))
    ImageDraw.Draw(m).rounded_rectangle((0,0,w*3-1,h*3-1),3*r,255)
    return m.resize((w,h),Image.Resampling.LANCZOS)
def put(canvas,layer,x,y,alpha=1,r=0):
    if alpha<=0:return
    m=mask(*layer.size,r) if r else None
    if alpha<1:
        m=m.point(lambda i:round(i*alpha)) if m else Image.new('L',layer.size,round(alpha*255))
    canvas.paste(layer,(x,y),m)

def panel(w,h):
    im=Image.new('RGB',(w,h),'white')
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,w-1,h-1),16,fill=bg,outline=(226,232,242))
    return im

banner=old.crop((304,152,1376,340))
bell=banner.crop((804,0,1072,188))
promo=new.crop((880,372,1376,508))
decline=old.crop((880,584,1376,720))
fee=old.crop((304,584,856,720))
fee2=new.crop((304,372,856,508))
small=old.crop((304,744,1376,912))
large=new.crop((304,532,1068,760))
stats=new.crop((1092,532,1376,760))
cards=[large.crop((86+198*i,60,276+198*i,174)) for i in range(3)]
labels=[large.crop((86+198*i,181,276+198*i,206)) for i in range(3)]
mini=[small.crop((x-76,52,x+76,148)) for x in (186,338,490)]
def slider(k,t):
    h=mix(168,228,k)
    w=mix(1072,764,k)
    rail=panel(w,h)
    put(rail,small.crop((20,17,322,48)),20,17,1-k)
    put(rail,large.crop((20,17,190,48)),20,17,k)
    put(rail,large.crop((590,17,750,48)),w-174,17,k)
    put(rail,small.crop((718,20,1054,148)),718,20,1-ease(k*3))
    # Scroll the whole strip under a stationary edge mask.
    right=mix(669,727,k)
    strip=Image.new('RGB',(right-34,h-56),bg)
    travel=ease((t-.46)/.86)-ease((t-9.32)/.98)
    shift=ease((t-4.65)/.9)+ease((t-5.63)/.86)+ease((t-6.58)/1.06)
    if shift == 3: shift=0
    for i in range(-2,8):
        j=i%3
        u=ease((t-3.02-.085*j)/.92)*(1-ease((t-8.04-.07*(2-j))/.88))
        x=mix(186+152*(i+1-travel),181+198*(i-shift),k)-34
        if x < -100 or x>strip.width+100:continue
        if u<1:
            put(strip,mini[j],x-76,2,1-ease(u*2.2))
        if u>0:
            cw,ch=mix(64,190,u),mix(40,114,u)
            face=cards[j].resize((cw,ch),Image.Resampling.LANCZOS)
            put(strip,face,x-cw//2,10,ease(u*2.2))
            put(strip,labels[j],x-95,17+ch,ease((u-.55)/.45))
    for x in range(38):
        for pos in (x,strip.width-1-x):
            strip.paste(bg,(pos,0,pos+1,strip.height),Image.new('L',(1,strip.height),round(255*(1-ease(x/38)))))
    rail.paste(strip,(34,50))
    for cx,src in ((34,34),(right,727)):
        put(rail,large.crop((src-12,105,src+12,129)),cx-12,mix(102,117,k)-12,1,12)
    return rail

cover_size = (1168, 876)
old_balance = old.crop((304,364,1376,560))
new_balance = new.crop((304,152,1376,348))
transactions = new.crop((304,784,1376,1024))

def frame(t, cover=False):
    def q(a,b):return ease((t-a)/(b-a))
    # The two rows close independently as the banner docks.
    dock=q(1.64,2.85)-q(8.93,10.22)
    lift=q(1.87,3.1)-q(8.68,9.94)
    grid=q(3,4.18)-q(7.97,9.12)
    im=Image.new('RGB',cover_size if cover else size,'white')
    if cover:
        top=32
        balance_y=mix(top+212,56,lift)
        put(im,Image.blend(old_balance,new_balance,lift),48,balance_y)
        y=balance_y+220
        y2=y+160
        put(im,transactions,48,y2+mix(168,228,grid)+24)
    else:
        top=60
        y=mix(272,151,lift)-round(29*grid)
        y2=mix(432,311,q(1.98,3.21)-q(8.58,9.84))-round(29*grid)
    put(im,Image.blend(fee,fee2,lift),48,y)
    fade=q(1.48,2.18)-q(9.54,10.32)
    put(im,decline,624,y+round(12*fade),1-fade)
    put(im,stats,836,y2+round(16*(1-grid)),ease((grid-.62)/.38))
    put(im,slider(grid,t),48,y2)
    bw,bh=mix(1072,496,dock),mix(188,136,dock)
    tile=Image.new('RGB',(bw,bh),banner.getpixel((300,5)))
    text=q(1.49,2.16)-q(9.68,10.33)
    put(tile,banner.crop((12,18,711,181)),12,18-round(18*text),1-text)
    ratio=bh/188
    icon=bell.resize((round(268*ratio),bh),Image.Resampling.LANCZOS)
    put(tile,icon,bw-icon.width,0)
    reveal=q(2.85,3.31)-q(8.42,8.93)
    if reveal:
        put(tile,promo,0,round((1-reveal)*bh))
    put(im,tile,1120-bw,mix(top,y,q(2.08,2.97)-q(8.79,9.71)),1,16)
    return im

if __name__=='__main__':
    import sys
    cover = '--cover' in sys.argv
    name = 'dashboard-cover' if cover else 'dashboard'
    first = frame(0,cover)
    assert ImageChops.difference(first,frame(11,cover)).getbbox() is None
    first.save(root/(name+'-poster.png'))
    encoder=ff.write_frames(str(root/(name+'.mp4')),first.size,fps=60,codec='libx264',quality=None,macro_block_size=2,output_params=['-crf','15','-preset','fast','-movflags','+faststart'])
    encoder.send(None)
    for i in range(660):
        encoder.send(frame(i/60,cover).tobytes())
    encoder.close()
