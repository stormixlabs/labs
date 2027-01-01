# Rasterizes the lettering into seven 128x128 masks. Mask 0 lies on top of the Sx block.
#   uv run --with pillow python bench/letters.py SpaceGrotesk-VariableFont_wght.ttf
import sys
from PIL import Image, ImageDraw, ImageFont
S=128; K=8; out=bytearray()
def font(px):
    f=ImageFont.truetype(sys.argv[1],px); f.set_variation_by_axes([600]); return f
for i,t in enumerate(("Sx","In","Vn","Sc","Sk","Mo","Tr")):
    im=Image.new("L",(S*K,S*K),0); d=ImageDraw.Draw(im)
    def put(txt,h_cap,x,base,track=-.045,sx=1.0):
        f=font(int(h_cap/.7)); layer=Image.new("L",(S*K*2,S*K),0); g=ImageDraw.Draw(layer); cx=0
        for n,c in enumerate(txt):
            if n==0: cx=-f.getbbox(c)[0]
            g.text((cx,base),c,font=f,fill=255,anchor="ls"); cx+=f.getlength(c)+track*h_cap/.7
        layer=layer.resize((int(S*K*2*sx),S*K)); im.paste(255,(int(x),0),layer)
    if i==0:
        put("Sx",.45*S*K,.13*S*K,.87*S*K); put("Labs",.105*S*K,.13*S*K,.245*S*K,-.01)
    else:
        put(t,.62*S*K,.06*S*K,.82*S*K,sx=1.19/1.9)
    out+=im.resize((S,S),Image.LANCZOS).tobytes()
open("src/bench/letters.bin","wb").write(out)
