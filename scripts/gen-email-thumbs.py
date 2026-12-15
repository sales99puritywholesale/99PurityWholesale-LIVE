# Small JPEG copies of the product photos for e-mails (Outlook cannot show .webp). Run after adding or replacing a photo: python scripts/gen-email-thumbs.py
import json, os
from PIL import Image

SRC, OUT = 'public/product-images', 'public/email-images'
files = set(json.load(open('src/lib/portal/product-thumbs.json', encoding='utf-8')).values())
for sizes in json.load(open('src/lib/portal/product-spec-images.json', encoding='utf-8')).values():
    files.update(sizes.values())
os.makedirs(OUT, exist_ok=True)
names = set()
for f in sorted(files):
    name = os.path.splitext(f)[0] + '.jpg'
    names.add(name)
    im = Image.open(os.path.join(SRC, f)).convert('RGB')
    side = min(im.size)
    left, top = (im.width - side) // 2, int((im.height - side) * 0.7)  # keep the vial, which sits low in a portrait photo
    im.crop((left, top, left + side, top + side)).resize((128, 128), Image.LANCZOS).save(os.path.join(OUT, name), quality=85, optimize=True)
for old in set(os.listdir(OUT)) - names:
    os.remove(os.path.join(OUT, old))
print(len(names), 'thumbnails')
