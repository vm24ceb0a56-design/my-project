"""python3 -I fetch.py <instagram url> <out dir>
Downloads a public reel through its embed page and writes v.mp4, a.wav, ov*.jpg (2 fps) and all/s*.jpg (every frame, numbered).
Exits 1 when Instagram withholds the video (common with licensed music); slides and the cover still land as s*.jpg."""
import html, os, re, subprocess, sys

url, out = sys.argv[1], sys.argv[2]
kind, code = re.search(r'instagram\.com/(reel|p)/([\w-]+)', url).groups()
os.makedirs(out + '/all', exist_ok=True); os.chdir(out)
curl = lambda u, o: subprocess.run(['curl', '-sSfL', '-m', '90', '-A', 'Mozilla/5.0', '-o', o, '--', u], check=True)
curl(f'https://www.instagram.com/{kind}/{code}/embed/captioned/', 'p.html')
raw = open('p.html').read()
text = re.sub(r'(?s)<(script|style).*?</\1>', '', raw)
print(re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', text)))[:1200])
flat = re.sub(r'\\+u0026', '&', re.sub(r'\\+/', '/', raw)).replace('\\', '')
video = re.search(r'"video_url":"(https://[^"]+)"', flat)
if not video:
    for i, u in enumerate(dict.fromkeys(re.findall(r'"display_url":"(https://[^"]+)"', flat))):
        curl(u, f's{i:02d}.jpg')
    sys.exit('no public video in the embed page; saved the slides or cover only')
curl(video[1], 'v.mp4')
ff = lambda *a: subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-i', 'v.mp4', *a])
num = "drawtext=text='%{n}':fontsize=15:fontcolor=red:box=1:boxcolor=white:x=2:y=2"
jobs = [ff('-vn', '-ac', '1', '-ar', '16000', 'a.wav'), ff('-vf', 'fps=2,scale=300:-1,tile=6x6', 'ov%d.jpg'), ff('-vf', f'scale=220:-1,{num},tile=8x14', 'all/s%02d.jpg')]
[j.wait() for j in jobs]
subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,nb_frames', '-of', 'compact', 'v.mp4'])
