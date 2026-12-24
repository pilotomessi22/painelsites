# Deixa as ilustrações leves: python3 marca/imagens.py
from PIL import Image, ImageChops
o='marca/originais/%s.webp'; d='app/img/%s.webp'
def salvar(im,n,larg,q=80):
    im=im.resize((larg,round(im.height*larg/im.width)),Image.LANCZOS); im.save(d%n,quality=q,method=6)
salvar(Image.open(o%'pedido').convert('RGB').crop((0,220,1408,1540)),'pedido',720)
salvar(Image.open(o%'meta').convert('RGB'),'meta',900,76)
salvar(Image.open(o%'venda').convert('RGB').crop((60,100,1560,1440)).point(lambda v:min(255,round(v*255/250))),'venda',640)
# atendente sem fundo: tira o branco, menos rosto e relógio
im=Image.open(o%'atendente').convert('RGB'); r,g,b=im.split()
m=ImageChops.darker(ImageChops.darker(r,g),b).point(lambda v:0 if v>232 else 255)
for c in [(700,380,1010,650),(1240,1190,1320,1290)]: m.paste(255,c)
im.putalpha(m); salvar(im.crop((80,100,1520,1478)),'atendente',480,82)
