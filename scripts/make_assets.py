"""Draw original, offline vector and Capacitor source assets."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
assets = root / 'public' / 'assets'
assets.mkdir(parents=True, exist_ok=True)
def svg(name, body, size=128, bg='none'):
    (assets/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 128 128"><rect width="128" height="128" fill="{bg}"/>{body}</svg>', encoding='utf-8')

ink='#242821'; red='#A43D32'; paper='#F6F0E4'
svg('app-mark.svg',f'<rect x="10" y="10" width="108" height="108" rx="22" fill="{red}"/><path d="M30 38q17-6 34 3 17-9 34-3v48q-17-6-34 3-17-9-34-3Z" fill="none" stroke="{paper}" stroke-width="6" stroke-linejoin="round"/><path d="M64 42v47M38 51q9-2 17 2M73 53q9-4 17-2" stroke="{paper}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="99" cy="99" r="13" fill="{paper}"/><circle cx="99" cy="99" r="8" fill="{red}"/>')
svg('book-pattern.svg',f'<circle cx="64" cy="64" r="54" fill="none" stroke="{red}" stroke-width="2"/><circle cx="64" cy="64" r="41" fill="none" stroke="{red}" stroke-width="2"/><path d="M21 65q22-15 43 2 21-17 43-2M64 24v80M30 83q17-9 34 2 17-11 34-2" fill="none" stroke="{red}" stroke-width="3"/>')
svg('empty-book.svg',f'<path d="M20 37q22-8 44 5 22-13 44-5v55q-22-8-44 6-22-14-44-6Z" fill="#EEE4D2" stroke="{ink}" stroke-width="3"/><path d="M64 42v56M33 53q10-2 19 3M76 56q10-4 19-3" fill="none" stroke="{ink}" stroke-width="3"/><circle cx="99" cy="31" r="12" fill="{red}"/><path d="M99 25v12M93 31h12" stroke="{paper}" stroke-width="2"/>')
(assets/'share-background.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1200" viewBox="0 0 720 1200"><rect width="720" height="1200" fill="{paper}"/><path d="M22 22h676v1156H22z" fill="none" stroke="#B7AA93" stroke-width="2"/><path d="M40 160q320-35 640 0M40 1050q320 35 640 0" fill="none" stroke="#D5C7B0" stroke-width="2"/><circle cx="360" cy="590" r="260" fill="none" stroke="#E4D7C4" stroke-width="2"/><circle cx="360" cy="590" r="225" fill="none" stroke="#E4D7C4" stroke-width="2"/><path d="M360 330v520M100 590h520" stroke="#E4D7C4" stroke-width="2"/></svg>',encoding='utf-8')
elements={'wood':('#245A50','<path d="M64 100V30M64 56Q35 58 34 30M64 68Q95 68 95 31M48 100h32"/>'), 'fire':('#A43D32','<path d="M65 20q-2 25-17 34-17 14-8 36 9 21 28 18 26-5 25-32-1-17-16-31 2 24-13 28 5-18 1-53Z"/>'), 'earth':('#8B650D','<path d="M24 89 64 30l40 59Z"/><path d="M39 74h50"/>'), 'metal':('#6B624E','<path d="M64 20 99 41v44l-35 22-35-22V41Z"/><path d="M45 53h38M45 70h38"/>'), 'water':('#303F5E','<path d="M64 20q-29 39-29 55a29 29 0 0 0 58 0q0-16-29-55Z"/><path d="M47 79q6 14 18 14"/>')}
for name,(color,shape) in elements.items():
    svg(f'element-{name}.svg',f'<circle cx="64" cy="64" r="53" fill="none" stroke="{color}" stroke-width="3"/><g fill="none" stroke="{color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">{shape}</g>')

# Twelve distinct, simplified animal faces: one consistent medallion and ink-line language.
animals={
 'rat':('M38 51 24 35q-8-13 7-17l24 16 M90 51l14-16q8-13-7-17L73 34','M51 78q13 13 26 0'),
 'ox':('M41 49 20 20l5 34 M87 49l21-29-5 34','M48 80q16 15 32 0'),
 'tiger':('M45 45 25 25l2 30 M83 45l20-20-2 30','M48 50l8 10M80 50l-8 10M63 43v17'),
 'rabbit':('M42 48 33 8q-9-11-6 18l5 26 M86 48l9-40q9-11 6 18l-5 26','M51 81q13 9 26 0'),
 'dragon':('M39 48 33 20l15 12M89 48l6-28-15 12','M40 84q24 15 48 0M26 76h22M80 76h22'),
 'snake':('M39 45q25-22 50 0','M44 82q20 11 40 0M64 86v14m0 0-7 6m7-6 7 6'),
 'horse':('M40 47 30 16l20 20M88 47l10-31-20 20','M43 81q21 14 42 0M49 90h30'),
 'sheep':('M42 47q-30-7-20-30 20-10 25 16M86 47q30-7 20-30-20-10-25 16','M52 81q12 9 24 0'),
 'monkey':('M38 55q-26-19-25 10 0 22 28 18M90 55q26-19 25 10 0 22-28 18','M49 80q15 14 30 0'),
 'rooster':('M44 43q-8-25 6-25 8-10 14 1 13-12 18 2 11 3 4 23','M70 75l28-6-24 18'),
 'dog':('M38 46 13 31q-8 38 21 45M90 46l25-15q8 38-21 45','M48 83q16 11 32 0'),
 'pig':('M37 50 20 34q-10 18 11 31M91 50l17-16q10 18-11 31','M51 78q13 18 26 0')}
for name,(ears,mouth) in animals.items():
    svg(f'zodiac-{name}.svg',f'<circle cx="64" cy="64" r="55" fill="#EEE4D2" stroke="{red}" stroke-width="3"/><g fill="none" stroke="{ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">{ears}<path d="M38 53q2-20 26-23 24 3 26 23v27q-5 20-26 22-21-2-26-22Z"/><path d="M48 67h2M78 67h2" stroke-width="6"/>{mouth}</g><circle cx="64" cy="77" r="4" fill="{red}"/>')

def icon_image(size):
    im=Image.new('RGB',(size,size),paper); d=ImageDraw.Draw(im); s=size/1024
    def box(coords):return tuple(int(v*s) for v in coords)
    d.rounded_rectangle(box((75,75,949,949)),radius=int(200*s),fill=red)
    d.rounded_rectangle(box((230,280,794,705)),radius=int(40*s),outline=paper,width=int(35*s))
    d.line(box((512,300,512,720)),fill=paper,width=int(32*s))
    d.arc(box((270,300,515,660)),205,330,fill=paper,width=int(30*s))
    d.arc(box((509,300,754,660)),210,335,fill=paper,width=int(30*s))
    d.ellipse(box((735,735,850,850)),fill=paper)
    return im
icon_image(1024).save(assets/'icon-1024.png')
for size in (192,512):icon_image(size).save(assets/f'icon-{size}.png')
im=Image.new('RGB',(2732,2732),paper);d=ImageDraw.Draw(im);d.ellipse((290,290,2442,2442),outline='#D9CBB5',width=9);d.ellipse((390,390,2342,2342),outline='#D9CBB5',width=9);icon=icon_image(1000);im.paste(icon,(866,866));im.save(assets/'splash-2732.png')
resources = root / 'resources'
resources.mkdir(exist_ok=True)
icon_image(1024).save(resources / 'icon.png')
im.save(resources / 'splash.png')
print('Created', len(list(assets.iterdir())), 'assets')
