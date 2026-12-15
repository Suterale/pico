"""Genera le icone del sito in icone/ da una griglia 16x16 in pixel art.

Uso:  python3 scripts/icone.py   (dalla cartella del gioco; serve Pillow)
Crea favicon.svg, favicon-32.png, apple-touch-icon.png, icona-192/512.png,
icona-maskable-512.png e anteprima.png (1200x630, per i link condivisi).
"""
from PIL import Image, ImageDraw, ImageFont

# colori dalla palette di style.css
P = {'.': '#2a1b3d', 's': '#c9a876', 'w': '#fdfbf5', 'r': '#ff8fb1', 'y': '#ffd36e',
     'l': '#e6c08a', 'd': '#b98a52', 'm': '#86e3b5', 'g': '#2f9e62', 'v': '#5a4673'}
# una polaroid appesa al filo con la molletta: sole e colline
G = [
    "................",
    "................",
    ".......dd.......",
    "sssssssllsssssss",
    "...wwwwllwwww...",
    "...wrrrrrrrrw...",
    "...wrrrrryyrw...",
    "...wrrrrryyrw...",
    "...wrrmrrrrrw...",
    "...wrmmmrrmmw...",
    "...wmmgmmmmgw...",
    "...wwwwwwwwww...",
    "...wwwwwwwwww...",
    "...wwvvvvvwww...",
    "...wwwwwwwwww...",
    "................",
]
N = 16


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def icona(lato, margine=0):
    im = Image.new('RGB', (N, N))
    for y, riga in enumerate(G):
        for x, c in enumerate(riga):
            im.putpixel((x, y), rgb(P[c]))
    dentro = lato - 2 * margine
    out = Image.new('RGB', (lato, lato), rgb(P['.']))
    out.paste(im.resize((dentro, dentro), Image.NEAREST), (margine, margine))
    return out


icona(192).save('icone/icona-192.png')
icona(512).save('icone/icona-512.png')
icona(512, 96).save('icone/icona-maskable-512.png')   # margine per le icone ritagliate a cerchio
icona(180).save('icone/apple-touch-icon.png')
icona(32).save('icone/favicon-32.png')

rett = [f'<rect width="16" height="16" fill="{P["."]}"/>'] + [
    f'<rect x="{x}" y="{y}" width="1" height="1" fill="{P[c]}"/>'
    for y, riga in enumerate(G) for x, c in enumerate(riga) if c != '.']
with open('icone/favicon.svg', 'w') as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'
            + ''.join(rett) + '</svg>\n')

og = Image.new('RGB', (1200, 630), (12, 8, 23))
og.paste(icona(352), (80, 139))
d = ImageDraw.Draw(og)
F = lambda nome, px: ImageFont.truetype('fonts/' + nome, px)
d.text((500, 190), "PICO", font=F('press-start-2p-latin.woff2', 96), fill=(255, 143, 177))
d.text((500, 330), "Metti in fila il mondo,\ndal più piccolo al più grande.",
       font=F('vt323-latin.woff2', 44), fill=(253, 251, 245), spacing=6)
og.save('icone/anteprima.png')
print('icone generate in icone/')
