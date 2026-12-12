# Cắt ảnh thẻ + bản đồ từ PDF gốc. Cần poppler-utils (pdftoppm) và Pillow.
# Dùng: python3 tools/extract_images.py "THẺ BÀI BOARD GAME.pdf"
import subprocess,sys,os,tempfile
from PIL import Image
pdf=sys.argv[1];out=os.path.join(os.path.dirname(__file__),"..","public","img");os.makedirs(out,exist_ok=True)
t=tempfile.mkdtemp();subprocess.check_call(["pdftoppm","-r","100","-png",pdf,t+"/pg"])
def page(n):
    for f in os.listdir(t):
        if f.startswith("pg") and f.endswith("-%02d.png"%n) or f.endswith("-%d.png"%n) and f.startswith("pg"):
            return Image.open(os.path.join(t,f)).convert("RGB")
X=[27,311,594,878];Y=[24,421];W=266;H=382
def crop(pg,r,c):return page(pg).crop((X[c],Y[r],X[c]+W,Y[r]+H)).resize((200,287))
pos=[(4,1,c) for c in range(4)]+[(5,0,0),(5,0,1),(5,0,2),(5,0,3),(5,1,1),(5,1,0),(5,1,2),(5,1,3)]
for pg in range(6,11):pos+=[(pg,r,c) for r in range(2) for c in range(4)]
pos+=[(11,0,0),(11,0,3),(11,1,0),(11,1,1),(11,1,2),(11,1,3)]
met=[(13,0,3),(13,1,1),(12,0,2),(12,1,0),(12,0,3),(13,1,2),(12,1,1),(13,0,1),(13,0,0),(12,1,3),(12,0,0),(13,1,0),(13,1,3),(13,0,2),(12,0,1),(11,0,1),(11,0,2),(12,1,2)]
for i,p in enumerate(pos):crop(*p).save(f"{out}/c{i}.jpg",quality=80)
for i,p in enumerate(met):crop(*p).save(f"{out}/m{i}.jpg",quality=80)
for z in range(24):s=z>>1;crop(1+s//4,z&1,s%4).save(f"{out}/z{z}.jpg",quality=80)
page(14).save(f"{out}/map.jpg",quality=75)
print("OK",len(pos),len(met))
