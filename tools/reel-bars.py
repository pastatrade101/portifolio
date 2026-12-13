# Writes tools/shots-reel-bars.json: one 1600x40 browser bar per site (three dots and the site's address),
# rendered by headless Chrome (node tools/shoot-live.mjs tools/shots-reel-bars.json .reel).
import json, urllib.parse
HOST = {'gf': 'goldfinch-adventures.com', 'zv': 'zuvoyra.com', 'k2a': 'key2africasafaris.com', 'em': 'emneladventures.com',
        'zm': 'tanzaniasafari.tours', 'pz': 'kilimanjaropazurivilla.com', 'pt': 'app.pastatrade101.com'}
dot = 'rgba(18,21,27,.18)'
jobs = []
for k, host in HOST.items():
    html = (f'<!doctype html><body style="margin:0;height:40px;box-sizing:border-box;background:#f5f2ec;'
            f'border-bottom:1px solid rgba(18,21,27,.12);font:500 15px/39px -apple-system,system-ui,sans-serif;'
            f'letter-spacing:.01em;color:#5a5f6b;text-align:center;position:relative;overflow:hidden">'
            f'<i style="position:absolute;left:20px;top:15px;width:10px;height:10px;border-radius:50%;background:{dot};'
            f'box-shadow:17px 0 0 {dot},34px 0 0 {dot}"></i>{host}</body>')
    jobs.append({'name': f'bar-{k}', 'url': 'data:text/html,' + urllib.parse.quote(html), 'w': 1600, 'h': 40, 'dpr': 1, 'wait': 300})
json.dump(jobs, open('tools/shots-reel-bars.json', 'w'), indent=1)
print(len(jobs), 'bars')
