"""Loop the two carousels on the finished dashboard."""
from finta import Image, ImageChops, ff, root, size, art, new, ease, mask, bg

base = new.crop((256, 138, 1424, 774))
promos = [im.crop((880, 372, 1376, 508)) for im in (new, art('after-2'))]
cards = new.crop((386, 588, 980, 740))
fade = Image.new('L', (693, 152))
for x in range(fade.width):
    opacity = ease(min(x, fade.width - 1 - x) / 37)
    fade.paste(round(255 * opacity), (x, 0, x + 1, fade.height))

def frame(t):
    im = base.copy()
    offset = round(198 * sum(ease((t-start)/.93) for start in (.6, 3.35, 6.1)))
    strip = Image.new('RGB', fade.size, bg)
    for i in range(-1, 3):
        strip.paste(cards, (48 + cards.width*i - offset, 0))
    im.paste(Image.composite(strip, Image.new('RGB', fade.size, bg), fade), (82, 450))
    for x in (82, 775):
        box = (x-12, 499, x+12, 523)
        im.paste(base.crop(box), box, mask(24, 24, 12))

    step = sum(ease((t-start)/.85) for start in (2, 5))
    banner = Image.new('RGB', promos[0].size, bg)
    for i in range(3):
        banner.paste(promos[i%2], (round((i-step)*496), 0))
    im.paste(banner, (624, 234), mask(496, 136, 16))
    return im

if __name__ == '__main__':
    assert ImageChops.difference(frame(0),frame(479/60)).getbbox() is None
    frame(0).save(root/'dashboard-after.png')
    encoder = ff.write_frames(str(root/'dashboard-after.mp4'), size, fps=60, codec='libx264',
        quality=None, macro_block_size=2, output_params=['-crf','15','-preset','fast','-movflags','+faststart'])
    encoder.send(None)
    for i in range(480):
        encoder.send(frame(i/60).tobytes())
    encoder.close()
