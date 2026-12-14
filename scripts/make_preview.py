"""Render a static design preview of the result home for the side panel.

This is a design illustration, not a browser screenshot.
"""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[1]
data=json.loads((root/'src/mock/saju.json').read_text(encoding='utf-8'))['base']
out=root/'preview'
out.mkdir(exist_ok=True)
S=2
def xy(box):return tuple(round(v*S) for v in box)
def font(size,serif=False,bold=False):return ImageFont.truetype(str(root/'public/fonts'/('NotoSerifKR-VF.ttf' if serif else 'NotoSansKR-VF.ttf')),round(size*S))
paper='#F6F0E4';surface='#FFFCF5';ink='#242821';muted='#60675B';line='#B7AA93';red='#A43D32';soft='#EEE4D2'
color={'wood':'#245A50','fire':red,'earth':'#7C590A','metal':'#6B624E','water':'#303F5E'}
im=Image.new('RGB',(360*S,850*S),paper);d=ImageDraw.Draw(im)
def rect(box,fill,radius=0,outline=None,width=1):d.rounded_rectangle(xy(box),radius*S,fill=fill,outline=outline,width=width*S)
def text(x,y,value,size=17,fill=ink,serif=False,bold=False,anchor=None):d.text((x*S,y*S),value,font=font(size,serif,bold),fill=fill,anchor=anchor)
def rule(y,x1=16,x2=344):d.line(xy((x1,y,x2,y)),fill=line,width=S)

text(16,18,'▣',30,red)
text(54,18,'모두의 팔자',17,ink,bold=True)
text(54,42,'아이고내팔자야',12,muted)
d.ellipse(xy((313,26,333,46)),outline=muted,width=2*S)
d.ellipse(xy((320,33,326,39)),outline=muted,width=2*S)
for x1,y1,x2,y2 in [(323,21,323,26),(323,46,323,51),(308,36,313,36),(333,36,338,36)]:
    d.line(xy((x1,y1,x2,y2)),fill=muted,width=2*S)
rule(69)
text(17,88,'나님의 사주',15,red,bold=True)
text(17,115,'여덟 글자에 담긴 이야기',27,ink,serif=True,bold=True)
text(17,155,'결과는 지금 임시 데이터로 보여 드려요.',14,muted)

rect((16,193,344,493),surface,17,line)
text(34,212,'사주팔자',15,red,bold=True)
rect((282,208,326,252),surface,6,red,2)
text(304,230,'팔자',15,red,bold=True,anchor='mm')
text(34,246,data['title'],24,ink,serif=True,bold=True)
pillars=data['pillars']
for index,pillar in enumerate(pillars):
    x=34+index*74
    text(x+31,292,pillar['label'],13,ink,bold=True,anchor='mm')
    for row in range(2):
        y=312+row*77
        part=[pillar['stem'],pillar['branch']][row] if index else None
        c=color[part['element']] if part else muted
        rect((x,y,x+64,y+70),soft,8,c,1)
        text(x+32,y+24,part['hanja'] if part else '—',28,c,serif=True,bold=True,anchor='mm')
        text(x+32,y+53,(part['reading']+' · '+part['meaning']) if part else '시간 모름',10,c,bold=True,anchor='mm')
text(34,474,'천간은 위, 지지는 아래에 표시했어요.',12,muted)

rect((16,509,344,599),surface,17,line)
rect((16,509,21,599),red,2)
text(36,523,'올해의 한 줄',15,red,bold=True)
text(36,543,'올해는 서두르기보다 쌓아 둔',17,ink,serif=True,bold=True)
text(36,567,'힘을 꺼낼 때예요.',17,ink,serif=True,bold=True)

for y,glyph,title,sub in [(615,'木','사주 자세히','오행 · 성향 · 대운 · 올해 운'),(716,'卦','토정비결 펼치기','올해의 괘와 열두 달 운세')]:
    rect((16,y,344,y+89),surface,17,line)
    rect((29,y+17,79,y+67),'#F2DED7',25)
    text(54,y+42,glyph,26,red,serif=True,bold=True,anchor='mm')
    text(91,y+16,title,18,ink,bold=True)
    text(91,y+47,sub,13,muted)
    text(318,y+26,'→',21,red)

rect((0,813,360,850),surface)
rule(813,0,360)
for x,label in [(55,'내 팔자'),(180,'저장한 사람'),(305,'설정')]:text(x,831,label,13,red if x==55 else muted,bold=True,anchor='mm')
im.save(out/'result-home-preview.png')
print(out/'result-home-preview.png')
