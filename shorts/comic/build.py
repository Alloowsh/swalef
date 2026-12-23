from PIL import Image, ImageDraw, ImageFont, ImageFilter
import subprocess, os
D='/home/user/gharvid/'
F=ImageFont.truetype(D+'cairo800.ttf', 62, layout_engine=ImageFont.Layout.RAQM)
END=69.6
# (image, narrator side x for the tail, start, text)
S=[
 (1,700,0.0,"ثلاثة رجال… انحبسوا في غار\nوالصخرة سدّت عليهم الباب!"),
 (2,330,6.24,"خرجوا في سفر، فنزل المطر\nفدخلوا غارًا في الجبل"),
 (3,720,11.32,"فنزلت صخرة كبيرة…\nوسدّت باب الغار!"),
 (4,300,15.32,"قالوا: ما ينجّيكم إلا أن تدعوا الله\nبأصلح عمل عملتموه"),
 (5,880,21.44,"الأول قال: يا رب، كان لي\nأبوان كبيران"),
 (5,880,26.16,"جئتهما بالحليب\nفوجدتهما نائمَين…"),
 (6,200,29.6,"فبقيت واقفًا والإناء بيدي\nحتى طلع الفجر"),
 (6,200,33.8,"فانفرجت الصخرة قليلًا"),
 (7,720,36.32,"الثاني قال: يا رب، قدرت على الحرام…\nفتركته خوفًا منك"),
 (7,720,42.28,"فانفرجت أكثر!"),
 (8,250,44.0,"الثالث قال: كان عندي أجير\nترك أجره ومشى"),
 (8,250,48.68,"فنمّيته له حتى صار\nإبلًا وبقرًا وغنمًا"),
 (9,820,53.06,"فلما رجع، أعطيته كله\nولم آخذ منه شيئًا"),
 (10,560,57.54,"فانفرجت الصخرة…\nوخرجوا يمشون!"),
 (10,560,60.88,"رواه البخاري ومسلم"),
 (10,560,62.96,"أي الثلاثة أثّر فيك أكثر؟\nاكتب بالتعليقات… واشترك"),
]
def frame(img, tx, text, out):
    im=Image.open(D+f's{img:02d}.png').convert('RGB').resize((1080,1920),Image.LANCZOS)
    text=text.replace('…','').replace(':','،').replace('!','').replace('،،','،')
    lines=[l.strip() for l in text.split('\n')]
    Fz=F
    while max(ImageDraw.Draw(Image.new('RGB',(1,1))).textlength(l,font=Fz,direction='rtl') for l in lines)>760: Fz=ImageFont.truetype(D+'cairo800.ttf', Fz.size-4, layout_engine=ImageFont.Layout.RAQM)
    d=ImageDraw.Draw(im)
    ws=[d.textlength(l,font=Fz,direction='rtl') for l in lines]
    lh=92; tw=max(ws); th=lh*len(lines)
    bw=min(1040,tw+250); bh=th+90
    cx=540; top=150
    x0=cx-bw/2; y0=top
    # shadow + bubble
    sh=Image.new('RGBA',im.size,(0,0,0,0)); sd=ImageDraw.Draw(sh)
    sd.ellipse((x0+8,y0+12,x0+bw+8,y0+bh+12),fill=(0,0,0,110))
    im=Image.alpha_composite(im.convert('RGBA'),sh.filter(ImageFilter.GaussianBlur(8)))
    d=ImageDraw.Draw(im)
    tail_base=max(x0+bw*0.25,min(x0+bw*0.75,tx))
    tip=(tx, y0+bh+130)
    d.polygon([(tail_base-40,y0+bh-30),(tail_base+40,y0+bh-30),tip],fill='white',outline='black')
    d.ellipse((x0,y0,x0+bw,y0+bh),fill='white',outline='black',width=6)
    d.line([(tail_base-40,y0+bh-24),tip],fill='black',width=6); d.line([(tail_base+40,y0+bh-24),tip],fill='black',width=6)
    d.polygon([(tail_base-34,y0+bh-40),(tail_base+34,y0+bh-40),(tip[0]*0.15+tail_base*0.85,y0+bh+10)],fill='white')
    for i,l in enumerate(lines):
        d.text((cx, y0+45+lh*i+lh/2), l, font=Fz, fill='black', anchor='mm', direction='rtl')
    im.convert('RGB').save(out)
lst=open(D+'seg/list.txt','w')
for i,(img,tx,st,txt) in enumerate(S):
    out=D+f'seg/f{i:02d}.png'; frame(img,tx,txt,out)
    en=S[i+1][2] if i+1<len(S) else END
    lst.write(f"file '{out}'\nduration {en-st:.3f}\n")
lst.write(f"file '{out}'\n"); lst.close()
