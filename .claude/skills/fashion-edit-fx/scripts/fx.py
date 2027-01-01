#!/usr/bin/env python3
"""Fashion-edit effects for real footage, with ffmpeg only.

  python3 fx.py list
  python3 fx.py <effect> in.mp4 out.mp4 [--second other.mp4] [--matte matte.mp4] [--at S] [--len S] [--amount 0..1] [--dir left|right|up|down]

invert and flash never go over three flashes a second at any --amount (photosensitive viewers).
--at / --len limit an effect to part of the clip (default: all of it). --matte is a black and white video, white = subject.
"""
import argparse, json, subprocess, sys

def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", path], capture_output=True, text=True)
    if out.returncode: sys.exit(f"can't read {path}: {out.stderr.strip()}")
    j = json.loads(out.stdout); s = j["streams"][0]; n, d = map(int, s["r_frame_rate"].split("/"))
    return s["width"] // 2 * 2, s["height"] // 2 * 2, n / d, float(j["format"]["duration"])

# Each effect returns a filter graph that reads [0:v] (and [1:v] = second clip or matte, [2:v] = matte) and ends in [v].
def low_shutter(a, v):
    n = max(3, min(60, round(v["fps"] * (.08 + .34 * a.amount)))); w = " ".join(str(round(1 + 1.6 * abs(2 * i / (n - 1) - 1), 2)) for i in range(n))
    return v["part"](f"tmix=frames={n}:weights='{w}',eq=contrast=1.12")
def invert(a, v):
    beat = .3 - .13 * a.amount; return v["base"] + f"[b]negate=enable='between(t,{v['t0']},{v['t1']})*mod(floor((t-{v['t0']})/{beat:.3f}),2)'[v]"
def match_cut(a, v):
    cut = v["t0"] or v["dur"] / 2; return v["base"] + f"[1:v]{v['fit']}[o];[b]trim=0:{cut},setpts=PTS-STARTPTS[x];[o]trim={cut},setpts=PTS-STARTPTS[y];[x][y]concat=n=2[v]"
def detail(a, v):
    z = 1.8 + 1.6 * a.amount; return v["part"](f"crop=w=iw/{z:.2f}:h=ih/{z:.2f}:x='(iw-ow)/2+iw*.03*sin(t)':y='(ih-oh)/2',scale={v['w']}:{v['h']}:flags=lanczos,unsharp=5:5:.6")
def lens(a, v):
    k = .12 + .4 * a.amount; r = round(2 + 10 * a.amount); return v["part"](f"lenscorrection=k1={k:.3f}:k2={k / 3:.3f}:i=bilinear,scale=iw*{1 + k * .9:.3f}:-2,crop={v['w']}:{v['h']},rgbashift=rh=-{r}:bh={r}")
def object_reveal(a, v):
    # the matte clip shows the crossing object in white: left of its centre plays the second clip. Without a matte, a soft black bar crosses instead.
    t0, d = v["t0"], max(.3, min(v["t1"] - v["t0"], .9)); p = f"(clip((T-{t0})/{d},0,1)*clip((T-{t0})/{d},0,1)*(3-2*clip((T-{t0})/{d},0,1))*1.5-.25)*W"
    return v["base"] + f"[1:v]{v['fit']}[o];[b][o]blend=all_expr='if(lt(X,{p}),B,A)'[m];[m]geq=lum='lum(X,Y)*(1-exp(-pow((X-{p})/(W*.13),4)))+16*exp(-pow((X-{p})/(W*.13),4))':cb='128+(cb(X,Y)-128)*(1-exp(-pow((X*2-{p.replace('W', '(W*2)')})/(W*.26),4)))':cr='128+(cr(X,Y)-128)*(1-exp(-pow((X*2-{p.replace('W', '(W*2)')})/(W*.26),4)))'[v]"
def object_pop(a, v):
    z = 1.06 + .3 * a.amount; r = 6
    return v["base"] + f"[1:v]{v['fit']},format=gray,split[k1][k2];[b]split[bg][fg];[bg]hue=s=0,eq=brightness=-.12:contrast=.9[bw];[k1]{','.join(['dilation'] * r)}[fat];color=white:s={v['w']}x{v['h']}:r={v['fps']}[wh];[wh][fat]alphamerge[line];[fg][k2]alphamerge[cut];[line][cut]overlay=shortest=1:format=auto,scale=w='iw*(1+{z - 1:.3f}*(1-exp(-9*max(t-{v['t0']},0))*cos(16*max(t-{v['t0']},0))))':h=-2:eval=frame[pop];[bw][pop]overlay=x='(W-w)/2':y='(H-h)/2':enable='gte(t,{v['t0']})'[v]"
def directional_blur(a, v):
    ang = {"left": 0, "right": 0, "up": 90, "down": 90}[a.dir]; cut = v["t0"] or v["dur"] / 2; r = 20 + 140 * a.amount; d = .16; sx, sy = {"left": (-1, 0), "right": (1, 0), "up": (0, -1), "down": (0, 1)}[a.dir]
    move = lambda e: f"split[p][q];[p][q]{'h' if sx else 'v'}stack,crop={v['w']}:{v['h']}:x='{f'mod({e}*{v_w(v)}+{v_w(v)},{v_w(v)})' if sx else 0}':y='{f'mod({e}*{v_h(v)}+{v_h(v)},{v_h(v)})' if sy else 0}'"
    e1 = f"({-sx or -sy})*pow(clip((t-{cut - d})/{d},0,1),3)*.98"; e2 = f"({sx or sy})*pow(1-clip((t-{cut})/{d},0,1),3)*.98"
    both = v["base"] + f"[1:v]{v['fit']}[o];[b]trim=0:{cut},{move(e1)}[x];[o]trim={cut},{move(e2).replace('[p]', '[p2]').replace('[q]', '[q2]')},setpts=PTS-STARTPTS[y];[x][y]concat=n=2[j];"
    return both + f"[j]dblur=angle={ang}:radius={r:.0f}:enable='between(t,{cut - d * .8:.3f},{cut + d * .8:.3f})'[v]"
def silhouette(a, v): # needs a matte: subject goes black, the background glows
    return v["base"] + f"[1:v]{v['fit']},format=gray,gblur=1.2,negate[k];color=white:s={v['w']}x{v['h']}:r={v['fps']},vignette=angle=PI/4.2[bg];[b]eq=contrast=1.4:brightness=-.75:saturation=0[dark];[bg]format=gbrp[bg2];[dark]format=gbrp[d2];[k]format=gbrp[k2];[d2][bg2][k2]maskedmerge[v]"
def flash(a, v):
    beat = .5 - .16 * a.amount; q = f"mod(T-{v['t0']},{beat:.3f})"; on = f"between(T,{v['t0']},{v['t1']})"
    return v["base"] + f"[b]geq=lum='clip(lum(X,Y)*(1+{on}*(3.2*exp(-{q}*16)-.75*(1-exp(-{q}*6))))+{on}*150*exp(-{q}*30),0,255)':cb='cb(X,Y)':cr='cr(X,Y)'[v]"
def invert_shape(a, v):
    d = max(.3, min(v["t1"] - v["t0"], 1.2)); return v["base"] + f"[b]format=gbrp,split[i][j];[j]negate[n];[i][n]blend=all_expr='if(lt(hypot(X-W/2,Y-H*.42),hypot(W,H)*.62*pow(clip((T-{v['t0']})/{d},0,1),2)*(3-2*clip((T-{v['t0']})/{d},0,1))),B,A)'[v]"
def mask_overlay(a, v): # needs --second and --matte: the second clip plays inside the subject
    return v["base"] + f"[1:v]{v['fit']},format=gbrp[o];[2:v]{v['fit']},format=gray,gblur=.8,format=gbrp[k];color=white:s={v['w']}x{v['h']}:r={v['fps']},format=gbrp[w];[b]nullsink;[w][o][k]maskedmerge[v]"
def rotoscope(a, v): # needs a matte: 12 drawings a second, three tones, white cut-out edge, flat colour behind
    return v["base"] + f"[1:v]{v['fit']},tpad=stop_mode=clone:stop_duration=1,fps=12,format=gray,split[k1][k2];[b]tpad=stop_mode=clone:stop_duration=1,fps=12,hue=s=0,eq=contrast=1.35,lutyuv=y='if(lt(val,80),24,if(lt(val,150),120,235))'[t];color=0xff3a1c:s={v['w']}x{v['h']}:r=12[bg];[k1]{','.join(['dilation'] * 9)}[fat];color=white:s={v['w']}x{v['h']}:r=12[wh];[wh][fat]alphamerge[line];[t][k2]alphamerge[cut];[bg][line]overlay=shortest=1[m];[m][cut]overlay=shortest=1,fps={v['fps']}[v]"
def low_shutter_motion(a, v): # trails behind a sharp last exposure
    n = max(4, min(60, round(v["fps"] * (.15 + .5 * a.amount)))); w = " ".join(str(round(.4 + i / n, 2)) for i in range(n)); return v["base"] + f"[b]split[s][t];[t]tmix=frames={n}:weights='{w}'[u];[u][s]blend=all_mode=normal:all_opacity=.62:enable='between(t,{v['t0']},{v['t1']})'[v]"

v_w, v_h = (lambda v: v["w"]), (lambda v: v["h"])
FX = {"low-shutter": (low_shutter, ""), "invert": (invert, ""), "match-cut": (match_cut, "second"), "detail": (detail, ""), "lens": (lens, ""), "object-reveal": (object_reveal, "second"), "object-pop": (object_pop, "matte"), "directional-blur": (directional_blur, "second"),
      "silhouette": (silhouette, "matte"), "flash": (flash, ""), "invert-shape": (invert_shape, ""), "mask-overlay": (mask_overlay, "second matte"), "rotoscope": (rotoscope, "matte"), "low-shutter-motion": (low_shutter_motion, "")}

def main():
    if sys.argv[1:] == ["list"]: return print("\n".join(f"{k:20}{'needs --' + ' and --'.join(n.split()) if n else ''}" for k, (_, n) in FX.items()))
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("effect", choices=FX); p.add_argument("src"); p.add_argument("out")
    p.add_argument("--second"); p.add_argument("--matte"); p.add_argument("--at", type=float, default=0); p.add_argument("--len", type=float); p.add_argument("--amount", type=float, default=.5); p.add_argument("--dir", choices=["left", "right", "up", "down"], default="left"); a = p.parse_args()
    if not 0 <= a.amount <= 1: p.error("--amount goes from 0 to 1")
    fn, needs = FX[a.effect]; extra = []
    for n in needs.split():
        if not getattr(a, n): p.error(f"{a.effect} needs --{n}")
        extra += ["-i", getattr(a, n)]
    w, h, fps, dur = probe(a.src); fit = f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1,fps={fps}"; t0, t1 = a.at, min(dur, a.at + (a.len or dur))
    if t0 >= dur: p.error(f"--at is past the end ({dur:.2f} s)")
    base = f"[0:v]{fit},format=yuv420p[b];"; v = dict(w=w, h=h, fps=fps, dur=dur, t0=t0, t1=t1, fit=fit, base=base)
    v["part"] = lambda chain: base + f"[b]split[k][e];[e]{chain},setsar=1[f];[k][f]overlay=enable='between(t,{t0},{t1})'[v]"
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.src, *extra, "-filter_complex", fn(a, v), "-map", "[v]", "-map", "0:a?", "-t", f"{dur}", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.out])
    sys.exit(r.returncode)

if __name__ == "__main__": main()
