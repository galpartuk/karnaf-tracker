"""Build {episode number: YouTube video id} from the show's YouTube playlist, filling gaps
from the channel's uploads (only titles that name the show).
Usage: python -I tools/yt_map.py <out.json>   (needs yt-dlp on PATH)"""
import sys,re,json,subprocess,os
PL='https://www.youtube.com/playlist?list=PLZPgleW4baxpCtioKMLwGfWxeUUIuZi49'
CH='https://www.youtube.com/channel/UC_VrAKGMer2nRfHu6kx84Pg/videos'
env=dict(os.environ,PYTHONUTF8='1')
ids={}
for url,need_name in ((PL,False),(CH,True)):
    out=subprocess.run(['yt-dlp','--flat-playlist','--print','%(id)s\t%(title)s',url],capture_output=True,env=env).stdout.decode('utf-8','replace')
    for l in out.splitlines():
        i,_,t=l.partition('\t')
        m=re.match(r'\s*(?:פרק|Chapter|Episode)\s*(\d+)\b',t)
        if m and (not need_name or 'קרנף' in t or 'Rhino' in t): ids.setdefault(int(m.group(1)),i)
json.dump(ids,open(sys.argv[1],'w'))
print(len(ids),'episodes matched to YouTube videos')
