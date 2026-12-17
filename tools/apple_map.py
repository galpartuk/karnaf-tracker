"""Build {feed guid: Apple Podcasts episode page} for the newest 200 episodes (Apple's lookup limit).
Usage: python -I tools/apple_map.py <out.json>"""
import sys,json,urllib.request,re
URL='https://itunes.apple.com/lookup?id=1776399040&entity=podcastEpisode&limit=200&country=il'
d=json.load(urllib.request.urlopen(URL))['results']
m={}
for r in d:
    if r.get('wrapperType')=='podcastEpisode' and r.get('episodeGuid') and r.get('trackId'):
        m[r['episodeGuid']]=f"https://podcasts.apple.com/il/podcast/id1776399040?i={r['trackId']}"
json.dump(m,open(sys.argv[1],'w'))
print(len(m),'episodes matched to Apple Podcasts')
