"""Far out-of-focus colour field of the tool shot: coarse colour grids measured at a few frames, smoothed and blended over time."""
import bpy
import numpy as np
from parts import metal_shot as S

# frame -> 13 rows of 21 display colours, evenly spread over the whole picture
GRIDS = {
    286: ('01002a02001a0f001130000d5c071289332aa46e5bab978ca3a9ac8aaebf4aa5c90a86cc084ccb0313be0200aa01008201005701003103001e1700142f0011',
          '01002e03001d0e00132d000e58000b8a0f13af4f33c08967c0a693b3afae98a9b66797b72274b6083fb30313a702019101006e02004802002c0700191a0012',
          '06002713001b22001335000f55000c850510b13b25cd835ad8b193d9c6bad0cccfc0c8d2a1b9c9679ebf1e71af073a9b03118001026102004102002905001c',
          '11001929001443001059020f6f12158d211dad3e2bc9754edaa784e0c7b1ded4d3dbdadfd1d8e3bcd2de91c2d93da5cc0a70b90634a0040e7d010154020035',
          '1400112f000d55000c7a070e9a2d1eae5738bc7350ca8a66d6a582ddc1a6e0d1c9dfdadddcdde3d4dee8c3dae49bd0e149bedd0e92d30853c4031eaa03048a',
          '10000a2b000a55000881030ba93521c27147ce9970d4ae8fd9baa3dbc5b0ded0c5ddd8d9dcdce1d9dee6d0dfe8bfdce596d4e541c5e40e9fdd0a63d5072dc7',
          '0b0008220008490006770008a52819c56c41d5a076dbbda1dccbb9dcd0cddbd4d3d9d7d9d9dadfd6dce5d1dee7c9dde7b4dae788d4e82dc5e40e9ee10a6bdc',
          '0500071700073d00076a00079a1712be5937d4956bdcbb9edfcebdded5d5dcd9dcd9daded4dae2cddae3c8dae4c1dbe5b7d9e59fd6e86dcfe816bee20e9ce2',
          '0200090f00072f00085800078a080db34126cd8354dbaf8cdfc9b3ded4d3dddadedadce0d4dde5ccdbe5bfdbe3b2d8e5a5d6e596d3e77acee63cc6e310b2e3',
          '01000c070007200007450006740108a22617c2683cd59d72dbbea3ddcabddcdadddbdde3d8dee6d1dfe8c4dee6b0dbe996d8e87ad2e860cae933c2e60eb4e2',
          '01000d03000a1500093400085d00078b0d0db24626cc8555dab08bd9b18edfdee1e0e0e4dfe1e7dae3ecd4e4ecc4e3eba9e0ed7adaed36ceeb12bce80ca7e4',
          '01000d07000b1600082500074700057301099e2417bf6238d19a6bd29c71e3e0e1e4e2e5e6e6e9e5eaeee2ecf1dcebf3cdeaf2ade7f369e0f235c1ea0c94e3',
          '01000e02000b0900081c00083a00055f0009880b0cab3d23c77a4ccc8a5ce6e1e1e7e4e5eae9eaecedf0ebf0f3e8f1f6dff0f7ceeef6a2eaf32ad6f0119fe5'),
    295: ('0200250300151600103e06106c2a24976654ad9a92b3b3bca8bec983bcd324add80c7cd60836cf0404bc01009f01006f0200450100260a001728001342000f',
          '00002e02001d0e00112e000e5b020e88201da65c45b18c77aca29d97a8b269a1bf2089c30a56c50520be0302ab02008902006001003903002012001730000f',
          '02002d08001e1300132b000f55000a890711b5442ccb8861cfae97cabbb8b9bac59aadbf6193b91d67b00732a4040c9301017301005101003303001f110017',
          '0c00231c001a3000154200115c0211850914ae3324cc7b51dcae8edec9b8dad2d5d3d3ddbeccd997bbd04e9cc30d67af062f96040b76020150020033020021',
          '1300142d00114d000f6a0510831d1a9a3729b25038c97851d9a37fe0c4ade0d4d3dddbdfd9dce5cadae4aad0e069bddb1396cf0a57bc05219f030576030050',
          '12000d2e000c55000980050ea43221b96440c6865fce9978d8ab8fdec0a9e0d0c7dfdadddddde2d6dee8cadce7add6e76cc9e412abde0c70d30833c2040ca6',
          '0d00092700095000077e020baa2f1fc57045d39e75dab59adcc2adddc5b3ded0c7ddd8dbdcdce0d9dde6d2dee8c5dce7a4d7e85fcce811afe30d79dc0841d1',
          '0600081e0008440006730009a22118c4653ed69d73ddbca1decdbbdecbbadcd3d0d9d9ded7dae0d3dce5d0dde7c8dce6b8dae794d5ea44c9e80fabe40c7cdf',
          '020009140008380007650007941011bc5030d48f63ddb798e0ccbbe0ccbbd9dae0d8dbe2d4dbe4ccdae4c6dbe4bedbe5b4d9e6a0d5e777cfe821c2e60fa4e4',
          '01000c0c000729000853000783040bad3620cc784bd8a985dfc5afdfc5b0dadce1d9dde3d5dee6cddde7c0dce6aed9e7a1d6e790d2e877cde83ec5e60eb5e2',
          '01000d0700091c00083f00086c00089a1c15bd5b34d39469dcb99cdcba9edddde1dddee4dadfe7d4e0e9cbdfeab6ddec97d9eb74d2e951c9ec29bfe810afe5',
          '01000e0a000a1d00092e000856000883070cac3821c8794bd8a982d8ab87e1dfe2e1e1e5e1e3e7dee5edd7e6efcbe5eeb0e1ef7edaef30cfec26bde90f9ee6',
          '01000e02000c0b00072200094400056e0009991b14ba5833d19365d49e75e3e0e1e4e2e5e7e7eae7eaefe3ebf3deebf5ceeaf3aae5f45adef214bbed0d8de0'),
    308: ('02002009001325020e5519198b5242ac9384bbb7babec7d4adccd77cc3db13acdb0b6dd70725cd0401b601009201006201003a02002210001531000f4e000e',
          '00002c02001a10001130010d5c0c1286392ea27361ab9a94a3acb289afc345a7cd0c84ce0847cc0410c00300a702007e02005001002e06001c1d00133d0010',
          '01002f03001e0e00132b000f56000a880d13b04c32c18867c2a594b6aeb09baab76998b92273b7083fb30411a702019001006b02004701002a07001b1c0014',
          '05002612001b20001534001054000c82040fb13726ce8157d8b092d9c7bad0ccd1c0c7d4a0b8c8649bbe196dae07349a030e7e02015e02003f01002705001b',
          '1100192500144000105701116e10158b1e1ead3b2ac8744ddba784e1c7b3dfd4d6dbdadfd1d8e3b9d0de8bbfd6309fcb0a65b6072b9a030a7402004c020032',
          '12000f2e000d54000a78050f982a20ae5135bb6e4cca8662d7a481ddbea8dfd4d1dddbe0dcdde3d2dee8bfd9e593cee339b8dd0d86d10846c00515a203017d',
          '0e00092a000a52000980030ca93220c16e44cd966dd4aa8dd8b79fdab9a1ded7d8dddadedcdde1d8dee7d0dee9bbdbe78fd2e72dc1e40e94dd0a54d40622c0',
          '070008210009480007780009a6271ac46c42d59f74dbbb9fdec9b6ddc7b5dad8dcd9d9ded9dbe0d6dde6d1dee7c9dde6b0dae87ed1e81cc0e50f93e10a5dd9',
          '04000a1800083d00076a00079b1814c05a37d4976bddba9edecdbcdfcdbcd8dadfd8dae0d3dae3cfdbe5cbdbe6c5dce5b8dbe79ed6e762cde812b8e50d91e1',
          '02000c0f00083000085c00078b090eb54327cd8556dbb08ddfc9b3dfc9b5d9dbe1d8dce3d4dde5cbdce5bfdbe4b7d9e7abd8e79bd5e77acee630c5e710ade3',
          '01000d090008230008490007780109a4291ac56a3fd59f76dcc0a5ddc0a6dbdde1dadee3d7dee6cfdee7c2dde7aedbe897d7e881d1e968cae939c2e60fb3e4',
          '02000d0d000a2300093600086000088f1010b54a2acd885adab28fdab493dedee1dee0e4dde1e7d8e2eccfe1ebbbdfec9bdbec6dd4ea38c9ea31bde711a7e6',
          '01000e03000c0f00082800074d000778020ba32b1cc36d40d6a077d8a984e0dfe1e1e1e4e3e4e8e1e5eedae6efcfe6efb5e4f182ddf029ceec0faee70d94e2'),
    325: ('06001b14010e400b0f7e3d2eae876fc5b6b1cbccd2c5d4dfacd0df62c3de0f9fdc0a55d60413c70300ac01008302005301002f04001e1a001340000e60000e',
          '00002702001717000f3b070d6d2a24986859ae9b95b0b5bda6becb7dbcd424abd60d79d60835cf0404bb02009c01006e0200430200260c00162a00104c000f',
          '00002f02001d0f00132d000e59010b881c19a9573db48b74afa19a9aa7b16fa0bb2189c20a5ac10622bb0302a902008a02006102003b0200210f00162d0010',
          '02002b09001d1500142c000f55000c870611b4412acb875ed1af95b5adac92a7b984a5bf6094b91966af0730a2040a8e02007201005101003201001e0e0016',
          '0b00201d001831001243000f5c0310810a14ad3325cb784edbae8ed6ae94b6bfcac5ced9bbccd991b9ce4798c10b61ad06299203097002004e01003201001e',
          '1200122c000f4c000d68030f821b19973628b04e38c87650d8a380d9a886dad9dedadbe1d6dde6c6d9e4a3cedd60b9da0e90cb094db605199604036b010049',
          '0f000b2b000b5500097e040da1301fb75f3bc38359cd9876d6a98ad8ae90dddadddddce0dcdee3d5dfe8c7dce6a4d5e65fc6e310a4db0c63cf0629bd0309a0',
          '0d00092400094f00087d010aa62d1dc46d44d19b70d7b497dbc0aadbbfaadbd9dbdbdadddbdce1d7dee6d1dee8c0dce69dd6e750c9e70fa6e10b6bdb0833cc',
          '0600081c0008450007720008a11f17c3653cd49a70dbbb9fddccbaddcab9d9d8dcd8d9ded6dae2d3dde5cfdee8c7dee6b4dae989d4e931c7e80fa1e40b6ddc',
          '020009120008380008640007931010bb502fd08e60dbb696deccb9deccb9d8dadfd7dbe1d2dbe4cbdae5c7dbe4c0dbe5b5dae79cd6e86dd0e714bde50d9be1',
          '01000c0b00092a000852000783040bae3820c9784ad8a881dec5addec6afd9dce0d8dde2d4dde5cbdce5bfdbe4b0d9e7a3d6e792d3e977cee733c4e60fb0e2',
          '02000d10000a2a00083f00076d00079a1e14bf5e35d19567dbba9cdbbc9fdcdde1dcdee3d8dfe7d0dfe8c3dfe7addbe992d6e974d0e959c8e83dbfe612aee4',
          '01000e03000b14000830000857000686090dae4024c97e51d8ac87d9b492dedee1dedfe4dde1e7d9e3eccfe1e9bce1eb99dcec63d3eb26c6e710b0e60ea0e3'),
}
FINER = 6            # points added between two measured colours


def linear_grid(rows):
    v = np.array([[int(r[i:i + 2], 16) for i in range(0, len(r), 2)] for r in rows], float).reshape(len(rows), -1, 3) / 255
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)


def refine(grid):
    """Smooth (Catmull-Rom) interpolation along the first axis."""
    p = np.concatenate([2 * grid[:1] - grid[1:2], grid, 2 * grid[-1:] - grid[-2:-1]])
    at = np.arange((len(grid) - 1) * FINER + 1) / FINER
    i = np.minimum(at.astype(int), len(grid) - 2)
    t = (at - i)[:, None, None]
    a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))


def smooth_field(rows):
    fine = refine(refine(linear_grid(rows)).transpose(1, 0, 2)).transpose(1, 0, 2)
    return np.pad(np.clip(fine, 0, None), ((1, 1), (1, 1), (0, 0)), 'edge')


def spread(count):
    """Even positions -.5 .. .5 with one extra step well outside the picture at both ends (the lens blurs the card's edge)."""
    return [-.7, *(i / (count - 3) - .5 for i in range(count - 2)), .7]


def field_card(scene, cam, distance, focal, first, last):
    """Card filling the picture; one colour layer per measured frame, blended by a keyed weight."""
    fields = {f: smooth_field(rows) for f, rows in GRIDS.items()}
    ny, nx, _ = next(iter(fields.values())).shape
    k = focal / distance
    me = bpy.data.meshes.new('field')
    me.from_pydata([(x * 1280 / k, -y * 720 / k, 0) for y in spread(ny) for x in spread(nx)], [],
                   [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)])
    m, n, out = S.material('field')
    me.materials.append(m)
    frames, colour = sorted(fields), None
    for f in frames:
        layer = me.color_attributes.new('at_%d' % f, 'FLOAT_COLOR', 'POINT')
        layer.data.foreach_set('color', np.concatenate([fields[f], np.ones((ny, nx, 1))], 2).astype('f').ravel())
        here = n.new('VertexColor', layer_name=layer.name).outputs[0]
        if colour is None:
            colour = here
            continue
        weight = n.new('Value').outputs[0]
        before = frames[frames.index(f) - 1]
        S.key_each(weight, 'default_value', lambda t: min(1, max(0, (t - before) / (f - before))), first, last)
        colour = n.mix(weight, colour, here)
    n.put(out, n.emission(colour))
    ob = bpy.data.objects.new('field', me)
    scene.collection.objects.link(ob)
    ob.parent, ob.location = cam, (0, 0, -distance)
    ob.visible_glossy = ob.visible_diffuse = ob.visible_shadow = False
    return ob
