"""Renders shots with Blender (free, as a Python module).
Usage: <venv>/bin/python render.py <shot> <out_dir> <frames: 140 | 123-161 | 123-161:4 | 140,150> [width=640] [samples=12] [threads=0]
A shot is shots/<shot>.py with build(scene): it makes the scene and sets keyframes where Blender frame = reference frame (25 fps).
Frames go to <out_dir>/<0000>.png (RGBA if the shot sets scene.render.film_transparent). Finished frames are skipped, so a stopped render resumes."""
import importlib, os, sys, time
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def frames(spec):
    out = []
    for part in spec.split(','):
        span, _, step = part.partition(':')
        a, _, b = span.partition('-')
        out += range(int(a), int(b or a) + 1, int(step or 1))
    return out


def new_scene(width, samples, threads):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.render.fps = 25
    s.render.resolution_x, s.render.resolution_y = width, width * 9 // 16
    s.render.use_motion_blur, s.render.motion_blur_shutter = True, .5
    s.render.use_persistent_data = False  # True leaks stale data between frames (grey patches)
    s.render.image_settings.file_format, s.render.image_settings.color_mode = 'PNG', 'RGBA'
    s.unit_settings.scale_length = .001  # one unit = 1 mm
    s.view_settings.view_transform = 'Standard'  # the reference is bright and clean; AgX would grey it
    c = s.cycles
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold = samples, True, .02
    c.use_denoising, c.denoiser = True, 'OPENIMAGEDENOISE'
    c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.transparent_max_bounces = 14, 14, 6, 16
    c.caustics_refractive = c.caustics_reflective = False
    c.sample_clamp_indirect = 6
    if threads:
        s.render.threads_mode, s.render.threads = 'FIXED', threads
    return s


def main(shot, out, spec, width=640, samples=12, threads=0):
    s = new_scene(int(width), int(samples), int(threads))
    importlib.import_module('shots.' + shot).build(s)
    s.cycles.samples = max(s.cycles.samples, int(os.environ.get('MIN_SAMPLES', 0)))  # final render: lift the shots' low caps against flicker
    os.makedirs(out, exist_ok=True)
    for f in frames(spec):
        path = os.path.join(out, f'{f:04d}.png')
        if os.path.exists(path):
            continue
        t = time.time()
        s.frame_set(f)
        s.render.filepath = path + '.part.png'
        bpy.ops.render.render(write_still=True)
        os.replace(path + '.part.png', path)
        print('FRAME', f, round(time.time() - t, 1), 's', flush=True)


if __name__ == '__main__':
    main(*sys.argv[1:])
