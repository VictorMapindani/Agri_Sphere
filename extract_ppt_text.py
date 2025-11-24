import zipfile
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')

pptx = Path('AgriSphere by Victor Mapindani H220133W.pptx')
with zipfile.ZipFile(pptx) as z:
    slides = []
    for name in z.namelist():
        if name.startswith('ppt/slides/slide') and name.endswith('.xml'):
            data = z.read(name).decode('utf-8', errors='ignore')
            parts = re.findall(r'>([^<>]+)<', data)
            text = ' '.join(p.strip() for p in parts if p.strip())
            slides.append((name, text))

for name, text in sorted(slides):
    print(f'--- {name} ---')
    print(text)
    print()
