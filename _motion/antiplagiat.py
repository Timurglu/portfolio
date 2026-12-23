"""Render both Antiplagiat loops from the original UI states (Pillow, imageio-ffmpeg)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import imageio_ffmpeg as ff
import math

root = Path(__file__).resolve().parents[1] / 'assets/cases/antiplagiat'
def state(n):
    src = Image.open(next(root.glob(f'web-0{n}-*.png')))
    return src.convert('RGB').resize((1920, src.height//2), Image.Resampling.LANCZOS)

base, typing, waiting, first, last, closed = map(state, range(2,8))
button = closed.crop((1528,100,1697,172))
menu = base.crop((1675,100,1737,172))
panel = base.crop((1426,180,1883,706))
suggestions = panel.crop((20,300,440,437))
ImageDraw.Draw(panel).rectangle((20,300,440,437),'white')
# Join the two scroll positions on their shared paragraph.
thread = Image.new('RGB',(430,710),'white')
thread.paste(first.crop((1440,250,1870,585)))
thread.paste(last.crop((1440,255,1870,600)),(0,335))
arrow = Image.new('RGBA',(104,136))
ImageDraw.Draw(arrow).polygon([(10,8),(10,105),(35,81),(54,121),(73,112),(54,73),(89,73),(10,8)],
                            fill='#14171e',outline='white',width=6)
shadow = Image.new('RGBA',arrow.size,(0,0,0,0))
shadow.paste((0,0,0,100),(0,6,104,142),arrow.getchannel('A'))
shadow = shadow.filter(ImageFilter.GaussianBlur(6))
shadow.alpha_composite(arrow)

def ease(x):
    x=max(0,min(1,x))
    return x*x*x*(10+x*(-15+6*x))

def paste(im, tile, x, y, alpha=1):
    if alpha<=0: return
    mask = Image.new('L',tile.size,round(255*alpha)) if alpha<1 else None
    im.paste(tile,(round(x),round(y)),mask)

def dashboard(progress):
    im=base.copy()
    spare=round(468*(1-progress))
    if spare:
        draw=ImageDraw.Draw(im)
        draw.rectangle((380,180,1890,710),'white')
        # Only the empty space grows. Keep graph labels and status chips at 1:1.
        for y,h,edges in [(184,238,[391,637]),(438,124,[391,909]),(578,124,[391,909])]:
            for i,x in enumerate(edges):
                end=edges[1]-16 if i==0 else 1412
                left=x+i*(spare//2)
                right=end+(spare//2 if i==0 else spare)
                draw.rounded_rectangle((left,y,right-1,y+h-1),24,outline='#e3e3e3')
                if y==184:
                    count=1 if i==0 else 4
                    for j in range(count):
                        cx=round(x+(j+.5)*(end-x)/count)
                        target=left+(j+.5)*(right-left)/count
                        paste(im,base.crop((cx-92,y+17,cx+92,y+h-17)),target-92,y+17)
                else:
                    paste(im,base.crop((x+14,y+8,end-14,y+h-8)),left+14,y+8)
    ImageDraw.Draw(im).rectangle((1450,100,1740,174),'white')
    paste(im,menu,1675-165*(1-progress),100)
    paste(im,button,1570,100,1-ease(progress*2))
    return im

def cursor(t):
    x,y=1250,446
    for start,duration,tx,ty,bend in [(0.38,1.15,1656,137,-55),(2.35,.93,1550,651,61),
            (4.54,.73,1828,651,-27),(5.59,.86,1871,507,12),(9.62,.74,1676,529,-22),
            (11.22,1,1842,222,35),(13.03,1.2,1250,446,58)]:
        u=ease((t-start)/duration)
        x,y=x+(tx-x)*u,y+(ty-y)*u+bend*4*u*(1-u)
    return round(x),round(y)

def render(t):
    def ramp(start,length):
        return ease((t-start)/length)
    progress=ramp(1.77,.56)*(1-ramp(12.55,.54))
    im=dashboard(progress)
    if progress:
        chat=panel.copy()
        paste(chat,suggestions,20,300+12*(1-ramp(1.97,.39)),1-ramp(3.43,.29))
        if 3.41<t<5.48:
            ImageDraw.Draw(chat).rectangle((40,452,312,488),'white')
            stops=[0,14,22,32,37,46,55,65,74,87,97,107,115,126,135,145,150,161,173]
            n=sum(t>=3.65+j*.062+.03*math.sin(j*2) for j in range(18))
            width=stops[n]
            if n:
                paste(chat,typing.crop((1465,634,1465+width,666)),39,454)
                paste(chat,typing.crop((1806,628,1850,672)),380,448)
            if n or t<3.61:
                ImageDraw.Draw(chat).line((41+width,460,41+width,479),'#333',2)
        if t>=5.48:
            enter=ramp(5.48,.31)
            paste(chat,waiting.crop((1654,265,1860,314)),228,85+286*(1-enter),enter)
            paste(chat,waiting.crop((1806,628,1850,672)),380,448,1-ramp(9.16,.18))
            paste(chat,waiting.crop((1450,318,1630,373)),24,138,
                  ramp(5.74,.15)*(1-ramp(6.32,.17))*(.75+.25*math.cos(14*t)))
        if t>=6.47:
            part=thread.copy()
            lines=(t-6.47)*8.25
            d=ImageDraw.Draw(part)
            for j in range(21):
                top=73+24*j
                width=round(430*min(1,max(0,lines-j)))
                if width<430: d.rectangle((width,top,429,top+23),'white')
            d.rectangle((0,578,429,679),'white')
            cta=ramp(9.07,.34)
            paste(part,last.crop((1440,501,1870,596)),0,581+10*(1-cta),cta)
            scroll=round(330*ramp(7.65,1.78))
            paste(chat,part.crop((0,5+scroll,430,366+scroll)),14,75)
        paste(im,chat,1426+468*(1-progress),180,ease(progress*2))
    x,y=cursor(t)
    press=sum(ramp(at,.09)-ramp(at+.09,.15) for at in [1.67,3.32,5.38,12.45])
    w=round(28-4*press)
    pointer=shadow.resize((w,round(w*1.31)),Image.Resampling.LANCZOS)
    im.paste(pointer,(x-3,y-3),pointer)
    return im

def cover(im,t):
    u=ease((t-.23)/1.97)*(1-ease((t-12.65)/1.87))
    pad=Image.new('RGB',(1920,1440),'white')
    pad.paste(im,(0,180))
    w=1920/(1+.85*u)
    y=720-78*u-.375*w
    return pad.resize((1280,960),Image.Resampling.BICUBIC,box=(1920-w,y,1920,y+.75*w))

def encode(name,size):
    out=ff.write_frames(str(root/(name+'.mp4')),size,fps=60,codec='libx264',quality=None,
        macro_block_size=2,output_params=['-crf','15','-preset','veryfast','-movflags','+faststart'])
    out.send(None)
    return out

if __name__=='__main__':
    demo=encode('assistant-demo-open',(1920,1080))
    cube=encode('cover-chat',(1280,960))
    try:
        for i in range(900):
            im=render(i/60)
            face=cover(im,i/60)
            if not i:
                face.save(root/'cover-chat.jpg',quality=95)
                im.save(root/'assistant-demo-open-poster.jpg',quality=95)
            demo.send(im.tobytes())
            cube.send(face.tobytes())
    finally:
        demo.close()
        cube.close()
