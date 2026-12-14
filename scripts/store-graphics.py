"""Draws the Play Store app icon (512x512) and feature graphic (1024x500) from the app's own icon.

Usage: python scripts/store-graphics.py store-assets
"""
import sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
S = 2  # supersampling
PAPER, SURFACE, INK, MUTED, LINE, RED = (246, 240, 228), (255, 252, 245), (36, 40, 33), (96, 103, 91), (183, 170, 147), (164, 61, 50)
ELEMENTS = [('木', (36, 90, 80)), ('火', (164, 61, 50)), ('土', (124, 89, 10)), ('金', (107, 98, 78)), ('水', (48, 63, 94))]
SERIF, SANS = 'fonts-src/NotoSerifKR-VF.ttf', 'fonts-src/NotoSansKR-VF.ttf'


def font(path, size, weight):
    f = ImageFont.truetype(path, size * S)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def glyph_square():
    """The book mark on a red background that fills the whole square (Play rounds the corners itself)."""
    icon = Image.open('resources/icon.png').convert('RGB')
    crop = icon.crop((75, 75, 949, 949))
    px = crop.load()
    w, h = crop.size
    for y in range(h):
        for x in range(w):
            inside = 150 <= x <= 790 and 150 <= y <= 790
            if not inside and sum(px[x, y]) > 600:
                px[x, y] = RED
    return crop


mark = glyph_square()
mark.resize((512, 512), Image.LANCZOS).save(f'{out}/app-icon-512.png')

# Feature graphic. Play may crop the edges and lay its own buttons over the bottom, so the content stays inside.
W, H = 1024, 500
image = Image.new('RGB', (W * S, H * S), PAPER)
draw = ImageDraw.Draw(image)
P = lambda *values: [v * S for v in values]

# Faint book pattern rings on the right, as in the app's home screen.
for r, width in ((300, 3), (230, 3), (160, 2)):
    draw.ellipse(P(820 - r, 250 - r, 820 + r, 250 + r), outline=(234, 222, 202), width=width * S)

icon = mark.resize((200 * S, 200 * S), Image.LANCZOS)
rounded = Image.new('L', icon.size, 0)
ImageDraw.Draw(rounded).rounded_rectangle([0, 0, icon.size[0] - 1, icon.size[1] - 1], radius=44 * S, fill=255)
image.paste(icon, (90 * S, 110 * S), rounded)

draw.text(P(340, 98), '오래된 이야기를 오늘의 말로', font=font(SANS, 24, 600), fill=RED)
draw.text(P(336, 132), '모두의 팔자', font=font(SERIF, 72, 800), fill=INK)
draw.text(P(340, 230), '아이고내팔자야', font=font(SERIF, 34, 600), fill=MUTED)
draw.text(P(340, 290), '사주팔자 · 토정비결 · 한 해 운세', font=font(SANS, 28, 500), fill=INK)

x = 340
for hanja, color in ELEMENTS:
    draw.rounded_rectangle(P(x, 345, x + 52, 397), radius=12 * S, fill=SURFACE, outline=color, width=2 * S)
    f = font(SERIF, 30, 700)
    box = draw.textbbox((0, 0), hanja, font=f)
    draw.text(((x + 26) * S - (box[2] - box[0]) / 2 - box[0], 371 * S - (box[3] - box[1]) / 2 - box[1]), hanja, font=f, fill=color)
    x += 64

image.resize((W, H), Image.LANCZOS).save(f'{out}/feature-graphic-1024x500.png')
print('saved app-icon-512.png, feature-graphic-1024x500.png')
