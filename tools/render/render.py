# blender -b -P render.py -- <framesDir> <outDir> <samples> <resX> <resY> [indices comma]
# 쇼룸 lab 에서 내보낸 GLB(실제 도면 3D) + 카메라를 Cycles 로 사진처럼 렌더
import bpy, sys, json, os, math, time
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
src, out, samples, rx, ry = argv[0], argv[1], int(argv[2]), int(argv[3]), int(argv[4])
only = [int(x) for x in argv[5].split(',')] if len(argv) > 5 and argv[5] else None
os.makedirs(out, exist_ok=True)
TEX = argv[6] if len(argv) > 6 else 'D:/ARKAIN/TOOLS/Showroom/img/tex'
frames = json.load(open(os.path.join(src, 'frames.json'), encoding='utf-8'))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for dev in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = dev; prefs.get_devices()
        if any(d.type == dev for d in prefs.devices): break
    except Exception: pass
for d in prefs.devices: d.use = d.type != 'CPU'
sc.cycles.device = 'GPU'
print('DEVICE', prefs.compute_device_type, [d.name for d in prefs.devices if d.use])
sc.cycles.samples = samples; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.01
sc.cycles.use_denoising = True
try:      # 선명하게: OIDN + 색 · 방향 정보(나뭇결 · 모서리를 지우지 않음)
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; sc.cycles.denoising_prefilter = 'ACCURATE'
    sc.cycles.denoising_use_gpu = True
except Exception as e: print('DENOISE', e)
sc.cycles.filter_width = 1.0      # 픽셀 흐림 줄임 (기본 1.5)
sc.cycles.max_bounces = 8; sc.cycles.glossy_bounces = 4; sc.cycles.diffuse_bounces = 4
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = rx, ry, 100
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.2
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90

# 세상 빛: 따뜻한 흰 스튜디오
w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.92, 0.9, 0.86, 1); bg.inputs[1].default_value = 0.16
# 카메라에는 밝은 바탕으로 보이고, 빛은 약하게 (배경 없는 쪽이 회색으로 보이지 않게)
NT = w.node_tree; lp = NT.nodes.new('ShaderNodeLightPath'); bg2 = NT.nodes.new('ShaderNodeBackground'); bg2.inputs[0].default_value = (0.86, 0.83, 0.79, 1); bg2.inputs[1].default_value = 1.0
mixw = NT.nodes.new('ShaderNodeMixShader'); NT.links.new(lp.outputs['Is Camera Ray'], mixw.inputs[0]); NT.links.new(bg.outputs[0], mixw.inputs[1]); NT.links.new(bg2.outputs[0], mixw.inputs[2])
NT.links.new(mixw.outputs[0], NT.nodes['World Output'].inputs['Surface'])

def B(v):  # three(y 위) → blender(z 위)
    return Vector((v[0], -v[2], v[1]))

# 이음매 없는 배경 (three 샘플과 같은 모양)
prof = [(14, 0), (-2.2, 0)] + [(-2.2 - math.sin(i / 24 * math.pi / 2) * 2.4, 2.4 - math.cos(i / 24 * math.pi / 2) * 2.4) for i in range(1, 25)] + [(-4.6, 24)]
verts, faces = [], []
for z, y in prof: verts += [B((-40, y, z)), B((40, y, z))]
for i in range(len(prof) - 1): a = i * 2; faces.append((a, a + 1, a + 3, a + 2))
me = bpy.data.meshes.new('sweep'); me.from_pydata(verts, [], faces); me.update()
for p in me.polygons: p.use_smooth = True
sweep = bpy.data.objects.new('sweep', me); sc.collection.objects.link(sweep)
ms = bpy.data.materials.new('sweep'); ms.use_nodes = True; P = ms.node_tree.nodes['Principled BSDF']
P.inputs['Base Color'].default_value = (0.86, 0.83, 0.79, 1); P.inputs['Roughness'].default_value = 1.0
P.inputs['Emission Color'].default_value = (0.86, 0.83, 0.79, 1); P.inputs['Emission Strength'].default_value = 0.22      # 그늘진 벽도 너무 어둡지 않게
me.materials.append(ms)

def area(name, loc, size, energy, color=(1, 0.97, 0.93), target=(0, 0, 0.35), shape='RECTANGLE', sy=None):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = color; L.shape = shape; L.size = size
    if sy: L.size_y = sy
    o = bpy.data.objects.new(name, L); o.location = Vector(loc); sc.collection.objects.link(o)
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o
area('key', (-1.4, 2.2, 3.4), 1.1, 700, sy=0.8)      # 위 앞 왼쪽 큰 소프트박스 (blender y− = 앞? → three z+ 가 blender y−)
bpy.data.objects['key'].location = (-1.4, -2.2, 3.4); bpy.data.objects['key'].rotation_euler = (Vector((0, 0, 0.35)) - Vector((-1.4, -2.2, 3.4))).to_track_quat('-Z', 'Y').to_euler()
area('fill', (2.8, -2.6, 1.3), 2.0, 70, color=(0.95, 0.97, 1.0))
area('rim', (1.8, 2.0, 2.0), 1.2, 160, sy=0.6)

# 재질
def img(path, ext='REPEAT'):
    i = bpy.data.images.load(path, check_existing=True); return i
def mat_hpl_white():
    m = bpy.data.materials.new('R_HPL_white'); m.use_nodes = True; P = m.node_tree.nodes['Principled BSDF']
    P.inputs['Base Color'].default_value = (0.86, 0.85, 0.82, 1); P.inputs['Roughness'].default_value = 0.42
    P.inputs['Coat Weight'].default_value = 0.15; P.inputs['Coat Roughness'].default_value = 0.3
    return m
def tex_mat(name, path, scale, loc=(0, 0), tone=None, rough=0.55, coat=0.1, ext='MIRROR', bump=0.0, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; Lk = m.node_tree.links; P = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.vector_type = 'POINT'
    mp.inputs['Scale'].default_value = (scale[0], scale[1], 1); mp.inputs['Location'].default_value = (loc[0], loc[1], 0)
    it = N.new('ShaderNodeTexImage'); it.image = img(path); it.extension = ext; it.interpolation = 'Cubic'
    Lk.new(tc.outputs['UV'], mp.inputs['Vector']); Lk.new(mp.outputs['Vector'], it.inputs['Vector'])
    col = it.outputs['Color']
    if tone:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        Lk.new(col, mx.inputs[6]); mx.inputs[7].default_value = (*tone, 1); col = mx.outputs[2]
    Lk.new(col, P.inputs['Base Color']); P.inputs['Roughness'].default_value = rough; P.inputs['Coat Weight'].default_value = coat; P.inputs['Coat Roughness'].default_value = 0.4
    P.inputs['Specular IOR Level'].default_value = spec
    if bump:
        bm = N.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = bump; bm.inputs['Distance'].default_value = 0.0004
        Lk.new(it.outputs['Color'], bm.inputs['Height']); Lk.new(bm.outputs['Normal'], P.inputs['Normal'])
    return m
T = 16.2
MAT = {
    'HPL_white': mat_hpl_white(),
    'WOOD_merbau': tex_mat('R_WOOD_merbau', TEX + '/merbau.jpg', (1 / 600, 1 / 600), tone=(0.78, 0.64, 0.56), rough=0.6, coat=0.08, bump=0.1, spec=0.4),
    'WOOD_rubber': tex_mat('R_WOOD_rubber', TEX + '/rubber.jpg', (1 / 600, 1 / 600), tone=(0.93, 0.88, 0.82), rough=0.6, coat=0.08, bump=0.1, spec=0.4),
    'HPL_walnut': tex_mat('R_HPL_walnut', TEX + '/walnut.jpg', (1 / 600, 1 / 600), tone=(0.097, 0.151, 0.266), rough=0.55, coat=0.0, bump=0.15, spec=0.06),
    'PLY_white': tex_mat('R_PLY_white', os.path.join(src, 'ply_white.png'), (1 / 60, 1 / T), (0, -(1 - T) / T), rough=0.8, coat=0, ext='REPEAT'),
    'PLY_walnut': tex_mat('R_PLY_walnut', os.path.join(src, 'ply_walnut.png'), (1 / 60, 1 / T), (0, -(1 - T) / T), tone=(0.06, 0.035, 0.022), rough=0.7, coat=0, ext='REPEAT'),
}

cam_d = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.sensor_fit = 'VERTICAL'; cam_d.clip_start = 0.05; cam_d.clip_end = 60

todo = [f for f in frames if only is None or f['i'] in only]
for f in todo:
    t0 = time.time()
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src, f['file']))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type == 'MESH':
            for s in o.material_slots:
                if s.material:
                    k = s.material.name.split('.')[0]
                    if k in MAT: s.material = MAT[k]
    c = f['cam']; cam.location = B(c['pos']); cam.rotation_euler = B(c['dir']).to_track_quat('-Z', 'Y').to_euler()
    cam_d.angle_y = math.radians(c['fov'])
    sc.render.filepath = os.path.join(out, '%04d.jpg' % f['i'])
    bpy.ops.render.render(write_still=True)
    for o in new: bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        if m.users == 0: bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials):
        if m.users == 0 and not m.name.startswith('R_') and m.name != 'sweep': bpy.data.materials.remove(m)
    for i in list(bpy.data.images):
        if i.users == 0: bpy.data.images.remove(i)
    print('FRAME', f['i'], 'p=%.3f' % f['p'], '%.1fs' % (time.time() - t0), flush=True)
