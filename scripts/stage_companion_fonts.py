"""Stage SIL Open Font License fonts and their licences for same-origin delivery.
Font retrieval is optional; the CSS provides system fallbacks.
"""
from pathlib import Path
import urllib.request
import sys
root=Path(sys.argv[1])/'assets'/'fonts'
root.mkdir(parents=True,exist_ok=True)
sources={'racingsansone':['RacingSansOne-Regular.ttf'],'kaushanscript':['KaushanScript-Regular.ttf'],'barlow':['Barlow-Regular.ttf','Barlow-SemiBold.ttf']}
for family,files in sources.items():
    for file in files+['OFL.txt']:
        url=f'https://raw.githubusercontent.com/google/fonts/main/ofl/{family}/{file}'
        target=root/(f'{family}-OFL.txt' if file=='OFL.txt' else file)
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'ViceCityHub/5.3.0'})
            with urllib.request.urlopen(req,timeout=15) as r:
                data=r.read(2*1024*1024)
            if file.endswith('.ttf') and data[:4] not in (b'\x00\x01\x00\x00',b'OTTO',b'true'):raise ValueError('Not a font')
            if file=='OFL.txt' and b'OPEN FONT LICENSE' not in data:raise ValueError('Licence missing')
            target.write_bytes(data)
        except Exception as e:
            print(f'::warning::Font {file} unavailable: {e}')
    if not (root/f'{family}-OFL.txt').exists():
        for file in files:
            (root/file).unlink(missing_ok=True)
