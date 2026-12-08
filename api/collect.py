import concurrent.futures, urllib.request, urllib.parse, xml.etree.ElementTree as ET, json, hashlib, re, unicodedata
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
sources = {q: 'https://news.google.com/rss/search?q='+urllib.parse.quote(q+' when:2d')+'&hl=pt-BR&gl=BR&ceid=BR:pt-419' for q in ['fofocas celebridades','site:portalleodias.com','site:hugogloss.uol.com.br','site:revistaquem.globo.com','site:ofuxico.com.br','influenciadores polêmica','BBB reality','celebridades internacionais','notícia curiosa inusitada','história emocionante solidariedade','animais fofos resgate adoção','vídeo viral internet','acontecimento bizarro inusitado','descoberta curiosa ciência','reencontro emocionante','boa notícia superação','curiosidades mundo']}
def collect(pair):
    name,url=pair
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'TudoPOP-Radar/0.1 RSS reader'})
        with urllib.request.urlopen(req,timeout=8) as response:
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

from http.server import BaseHTTPRequestHandler
import threading, time
lock=threading.Lock()
cached=None
cached_at=0
class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        global cached,cached_at
        with lock:
            if cached is not None and time.monotonic()-cached_at<60:
                payload=cached
            else:
                items={}
                status={}
                with concurrent.futures.ThreadPoolExecutor(max_workers=17) as pool:
                    for name,rows,state in pool.map(collect,sources.items()):
                        status[name]=state
                        for n in rows: items[n['id']]=n
                if not items:
                    self.send_response(503)
                    self.end_headers()
                    self.wfile.write(b'No sources available')
                    return
                now=datetime.now(timezone.utc)
                rows=sorted(items.values(),key=lambda n:n['date'],reverse=True)[:500]
                payload=json.dumps(dict(updated=now.isoformat(),items=rows,sources=status),ensure_ascii=False).encode()
                cached=payload
                cached_at=time.monotonic()
        self.send_response(200)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(payload)
