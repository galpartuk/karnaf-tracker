import sys,json,re,html
import xml.etree.ElementTree as E
from email.utils import parsedate_to_datetime
src,out=sys.argv[1],sys.argv[2]
ytmap={int(k):v for k,v in json.load(open(sys.argv[3])).items()} if len(sys.argv)>3 else {}
apmap=json.load(open(sys.argv[4])) if len(sys.argv)>4 else {}
try:  # keep links found earlier: Apple's lookup only returns the newest 200 episodes
    old={e['id']:e for e in json.load(open(out,encoding='utf-8'))}
except Exception: old={}
r=E.parse(src).getroot()
NS={'it':'http://www.itunes.com/dtds/podcast-1.0.dtd','c':'http://purl.org/rss/1.0/modules/content/'}
eps=[];yt=0
for it in r.findall('.//item'):
    t=it.findtext('title') or ''
    m=re.search(r'פרק\s*(\d+)',t)
    enc=it.find('enclosure')
    content=it.findtext('c:encoded',namespaces=NS) or ''
    y=re.search(r'https://(?:www\.)?(?:youtube\.com/watch\?v=[\w-]+|youtu\.be/[\w-]+)',content)
    if y: yt+=1
    d=re.sub(r'<[^>]+>',' ',html.unescape(it.findtext('description') or ''))
    d=re.sub(r'\s+',' ',d).strip()[:260]
    eps.append({'id':it.findtext('guid'),'n':int(m.group(1)) if m else None,'t':t,
      'd':parsedate_to_datetime(it.findtext('pubDate')).strftime('%Y-%m-%d'),
      'len':int(float(it.findtext('it:duration',namespaces=NS) or 0)),
      'mp3':enc.get('url') if enc is not None else None,'yt':('https://www.youtube.com/watch?v='+ytmap[int(m.group(1))]) if m and int(m.group(1)) in ytmap else (y.group(0) if y else None),'s':d})
    g=eps[-1]['id']; eps[-1]['ap']=apmap.get(g) or old.get(g,{}).get('ap')
    if not eps[-1]['yt']: eps[-1]['yt']=old.get(g,{}).get('yt')
json.dump(eps,open(out,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(eps),'youtube links:',sum(1 for e in eps if e['yt']),'no number:',sum(e['n'] is None for e in eps))
print('apple links:',sum(1 for e in eps if e.get('ap')),'no youtube:',[e['n'] for e in eps if not e['yt']])
