"""Regenerate local QR vectors from the only project URL registry.
Run: python -m pip install qrcode==8.2
     python scripts/generate-project-qr.py
"""
import json
from pathlib import Path
import qrcode

root = Path(__file__).resolve().parents[1]
projects = json.loads((root / 'src/data/projects.json').read_text())
codes = {}
for project in projects:
    if not project['url']:
        continue
    url = project['url']
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4)
    qr.add_data(url)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    size = len(matrix)
    paths = []
    for y, row in enumerate(matrix):
        x = 0
        while x < size:
            if not row[x]:
                x += 1
                continue
            end = x + 1
            while end < size and row[end]:
                end += 1
            paths.append(f'M{x} {y}h{end-x}v1h-{end-x}z')
            x = end
    codes[project['id']] = {'url': url, 'size': size, 'path': ''.join(paths)}
(root / 'src/data/project-qr.generated.json').write_text(json.dumps(codes, ensure_ascii=False, indent=2) + '\n')
