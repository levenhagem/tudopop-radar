import concurrent.futures, urllib.request, urllib.parse, xml.etree.ElementTree as ET, json, hashlib, re, unicodedata
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
sources = {q: 'https://news.google.com/rss/search?q='+urllib.parse.quote(q+' when:2d')+'&hl=pt-BR&gl=BR&ceid=BR:pt-419' for q in ['fofocas celebridades','site:portalleodias.com','site:hugogloss.uol.com.br','site:revistaquem.globo.com','site:ofuxico.com.br','influenciadores polêmica','BBB reality','celebridades internacionais','notícia curiosa inusitada','história emocionante solidariedade','animais fofos resgate adoção','vídeo viral internet','acontecimento bizarro inusitado','descoberta curiosa ciência','reencontro emocionante','boa notícia superação','curiosidades mundo']}
def collect(pair):
    name,url=pair
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'TudoPOP-Radar/0.1 RSS reader'})
        with urllib.request.urlopen(req,timeout=20) as response:
            root=ET.fromstring(response.read(4000000))
        rows=[]
        for item in root.findall('.//item'):
            title=item.findtext('title','').strip()
            source=item.findtext('source',name)
            link=item.findtext('link','')
            try: date=parsedate_to_datetime(item.findtext('pubDate','')).astimezone(timezone.utc)
            except Exception: continue
            if not title or not link: continue
            clean=title.removesuffix(' - '+source)
            key=re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFKD',clean.lower()).encode('ascii','ignore').decode())
            age=max(0,(datetime.now(timezone.utc)-date).total_seconds()/3600)
            score=min(100,round(max(0,65-age*2)+sum(8 for w in ['polêmica','traição','termin','revela','briga','viral','flagra','inusitado','emocionante','resgate','surpreende','fofo','reencontro','solidariedade','bizarro','curioso'] if w in clean.lower())))
            rows.append(dict(id=hashlib.sha256(key.encode()).hexdigest()[:20],title=clean,source=source,url=link,date=date.isoformat(),score=score))
        return name,rows,'OK ('+str(len(rows))+')'
    except Exception as e: return name,[],'Falha: '+type(e).__name__
p=Path('data/news.json')
try: old=json.loads(p.read_text())
except Exception: old={'items':[]}
items={n['id']:n for n in old['items']}
status={}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for name,rows,state in pool.map(collect,sources.items()):
        status[name]=state
        for n in rows: items[n['id']]=n
if not any(v.startswith('OK (') and v != 'OK (0)' for v in status.values()):
    raise RuntimeError('Nenhuma fonte retornou notícias: '+str(status))
now=datetime.now(timezone.utc)
rows=[n for n in items.values() if (now-datetime.fromisoformat(n['date'])).total_seconds()<172800]
rows=sorted(rows,key=lambda n:n['date'],reverse=True)[:500]
p.parent.mkdir(exist_ok=True)
p.write_text(json.dumps(dict(updated=now.isoformat(),items=rows,sources=status),ensure_ascii=False))
