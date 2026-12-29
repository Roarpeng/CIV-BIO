#!/usr/bin/env python3
"""
Deterministic glTF 2.0 binary (.glb) stylized Low-Poly asset factory for CIV-BIO.
Zero external dependencies (Python 3 stdlib only).
Produces flat-shaded, Y-up, y=0 grounded PBR multi-material .glb files in godot-native/assets/models/.
"""

import json
import math
import os
import struct
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "models"


def v_sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def v_add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def v_cross(a, b):
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def v_norm(a):
    length = math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
    if length < 1e-8:
        return (0.0, 1.0, 0.0)
    return (a[0] / length, a[1] / length, a[2] / length)


def srgb_to_linear(c):
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(h, alpha=1.0):
    h = h.lstrip("#")
    return [
        round(srgb_to_linear(int(h[0:2], 16) / 255.0), 4),
        round(srgb_to_linear(int(h[2:4], 16) / 255.0), 4),
        round(srgb_to_linear(int(h[4:6], 16) / 255.0), 4),
        round(float(alpha), 4),
    ]


def hex_rgb(h):
    return hex_rgba(h)[:3]


def rot_y(pt, rad):
    c, s = math.cos(rad), math.sin(rad)
    return (pt[0] * c + pt[2] * s, pt[1], -pt[0] * s + pt[2] * c)


def rot_x(pt, rad):
    c, s = math.cos(rad), math.sin(rad)
    return (pt[0], pt[1] * c - pt[2] * s, pt[1] * s + pt[2] * c)


def rot_z(pt, rad):
    c, s = math.cos(rad), math.sin(rad)
    return (pt[0] * c - pt[1] * s, pt[0] * s + pt[1] * c, pt[2])


class MeshBuilder:
    """Collects flat-shaded triangles with CCW outward winding."""

    def __init__(self):
        self.positions = []
        self.normals = []

    def tri(self, a, b, c):
        n = v_norm(v_cross(v_sub(b, a), v_sub(c, a)))
        self.positions.extend([a, b, c])
        self.normals.extend([n, n, n])

    def quad(self, a, b, c, d):
        self.tri(a, b, c)
        self.tri(a, c, d)

    def box(self, cx, cy, cz, sx, sy, sz, yaw=0.0):
        hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
        pts = [
            (-hx, -hy, hz),
            (hx, -hy, hz),
            (hx, hy, hz),
            (-hx, hy, hz),
            (-hx, -hy, -hz),
            (hx, -hy, -hz),
            (hx, hy, -hz),
            (-hx, hy, -hz),
        ]
        if abs(yaw) > 1e-6:
            pts = [rot_y(p, yaw) for p in pts]
        pts = [(p[0] + cx, p[1] + cy, p[2] + cz) for p in pts]
        faces = [
            (0, 1, 2, 3),  # +Z
            (5, 4, 7, 6),  # -Z
            (1, 5, 6, 2),  # +X
            (4, 0, 3, 7),  # -X
            (3, 2, 6, 7),  # +Y
            (4, 5, 1, 0),  # -Y
        ]
        for i0, i1, i2, i3 in faces:
            self.quad(pts[i0], pts[i1], pts[i2], pts[i3])

    def tapered_box(self, cx, y0, cz, sx0, sz0, sx1, sz1, h, yaw=0.0):
        b = [
            (-sx0 * 0.5, y0, sz0 * 0.5),
            (sx0 * 0.5, y0, sz0 * 0.5),
            (sx0 * 0.5, y0, -sz0 * 0.5),
            (-sx0 * 0.5, y0, -sz0 * 0.5),
        ]
        t = [
            (-sx1 * 0.5, y0 + h, sz1 * 0.5),
            (sx1 * 0.5, y0 + h, sz1 * 0.5),
            (sx1 * 0.5, y0 + h, -sz1 * 0.5),
            (-sx1 * 0.5, y0 + h, -sz1 * 0.5),
        ]
        if abs(yaw) > 1e-6:
            b = [rot_y(p, yaw) for p in b]
            t = [rot_y(p, yaw) for p in t]
        b = [(p[0] + cx, p[1], p[2] + cz) for p in b]
        t = [(p[0] + cx, p[1], p[2] + cz) for p in t]
        for i in range(4):
            j = (i + 1) % 4
            self.quad(b[i], b[j], t[j], t[i])
        self.quad(t[0], t[1], t[2], t[3])
        self.quad(b[3], b[2], b[1], b[0])

    def frustum(self, cx, y0, cz, r0, r1, h, segs=8, yaw=0.0, cap_top=True, cap_bottom=True):
        ring0 = []
        ring1 = []
        for i in range(segs):
            ang = yaw + (i / segs) * math.tau
            ca, sa = math.cos(ang), math.sin(ang)
            ring0.append((cx + ca * r0, y0, cz + sa * r0))
            ring1.append((cx + ca * r1, y0 + h, cz + sa * r1))
        for i in range(segs):
            j = (i + 1) % segs
            # CCW outward when looking from outside (+X to -Z)
            self.quad(ring0[j], ring0[i], ring1[i], ring1[j])
        if cap_top and r1 > 1e-5:
            top_c = (cx, y0 + h, cz)
            for i in range(segs):
                j = (i + 1) % segs
                self.tri(top_c, ring1[j], ring1[i])
        if cap_bottom and r0 > 1e-5:
            bot_c = (cx, y0, cz)
            for i in range(segs):
                j = (i + 1) % segs
                self.tri(bot_c, ring0[i], ring0[j])

    def dome(self, cx, y0, cz, radius, height, segs=10, rings=5, y_scale=1.0):
        levels = []
        for r in range(rings):
            phi = (r / rings) * (math.pi * 0.5)
            rad = math.cos(phi) * radius
            yy = y0 + math.sin(phi) * height * y_scale
            ring = []
            for i in range(segs):
                ang = (i / segs) * math.tau
                ring.append((cx + math.cos(ang) * rad, yy, cz + math.sin(ang) * rad))
            levels.append(ring)
        apex = (cx, y0 + height * y_scale, cz)
        for r in range(rings - 1):
            a_ring = levels[r]
            b_ring = levels[r + 1]
            for i in range(segs):
                j = (i + 1) % segs
                self.quad(a_ring[j], a_ring[i], b_ring[i], b_ring[j])
        last_ring = levels[-1]
        for i in range(segs):
            j = (i + 1) % segs
            self.tri(last_ring[j], last_ring[i], apex)

    def beam(self, p0, p1, radius=0.04, segs=6):
        axis = v_sub(p1, p0)
        length = math.sqrt(axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2])
        if length < 1e-5:
            return
        d = v_norm(axis)
        ref = (0.0, 1.0, 0.0) if abs(d[1]) < 0.9 else (1.0, 0.0, 0.0)
        u = v_norm(v_cross(ref, d))
        w = v_norm(v_cross(d, u))
        r0 = []
        r1 = []
        for i in range(segs):
            ang = (i / segs) * math.tau
            off = (
                (u[0] * math.cos(ang) + w[0] * math.sin(ang)) * radius,
                (u[1] * math.cos(ang) + w[1] * math.sin(ang)) * radius,
                (u[2] * math.cos(ang) + w[2] * math.sin(ang)) * radius,
            )
            r0.append(v_add(p0, off))
            r1.append(v_add(p1, off))
        for i in range(segs):
            j = (i + 1) % segs
            self.quad(r0[j], r0[i], r1[i], r1[j])
        for i in range(segs):
            j = (i + 1) % segs
            self.tri(p1, r1[j], r1[i])
            self.tri(p0, r0[i], r0[j])


class GlbExporter:
    """Packs named nodes with multi-material flat-shaded meshes into a valid glTF 2.0 .glb."""

    def __init__(self):
        self.materials = []
        self.mat_map = {}
        self.nodes = []  # list of (name, [(mat_idx, MeshBuilder), ...])

    def material(self, name, color_hex, metallic=0.0, roughness=0.88, emissive_hex=None, alpha=1.0, double_sided=False):
        if name in self.mat_map:
            return self.mat_map[name]
        mat = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": hex_rgba(color_hex, alpha),
                "metallicFactor": round(float(metallic), 4),
                "roughnessFactor": round(float(roughness), 4),
            },
        }
        if emissive_hex:
            mat["emissiveFactor"] = hex_rgb(emissive_hex)
        if alpha < 0.999:
            mat["alphaMode"] = "BLEND"
        if double_sided:
            mat["doubleSided"] = True
        idx = len(self.materials)
        self.materials.append(mat)
        self.mat_map[name] = idx
        return idx

    def add_node(self, name, parts):
        # parts: list of (mat_idx, MeshBuilder)
        self.nodes.append((name, [(m, b) for m, b in parts if b.positions]))

    def save(self, filepath):
        bin_data = bytearray()
        buffer_views = []
        accessors = []
        meshes = []
        gltf_nodes = []
        root_children = []

        def align4(buf, pad_byte=b"\x00"):
            while len(buf) % 4 != 0:
                buf.extend(pad_byte)

        def push_vec3_array(vec_list, is_position=False):
            align4(bin_data)
            offset = len(bin_data)
            xs, ys, zs = [], [], []
            for vx, vy, vz in vec_list:
                bin_data.extend(struct.pack("<fff", float(vx), float(vy), float(vz)))
                xs.append(vx)
                ys.append(vy)
                zs.append(vz)
            byte_len = len(bin_data) - offset
            bv_idx = len(buffer_views)
            buffer_views.append({
                "buffer": 0,
                "byteOffset": offset,
                "byteLength": byte_len,
                "target": 34962,  # ARRAY_BUFFER
            })
            acc = {
                "bufferView": bv_idx,
                "componentType": 5126,  # FLOAT
                "count": len(vec_list),
                "type": "VEC3",
            }
            if is_position:
                acc["min"] = [float(min(xs)), float(min(ys)), float(min(zs))]
                acc["max"] = [float(max(xs)), float(max(ys)), float(max(zs))]
            acc_idx = len(accessors)
            accessors.append(acc)
            return acc_idx

        for node_name, parts in self.nodes:
            primitives = []
            for mat_idx, builder in parts:
                pos_acc = push_vec3_array(builder.positions, is_position=True)
                nor_acc = push_vec3_array(builder.normals, is_position=False)
                primitives.append({
                    "attributes": {
                        "POSITION": pos_acc,
                        "NORMAL": nor_acc,
                    },
                    "material": mat_idx,
                    "mode": 4,  # TRIANGLES
                })
            mesh_idx = len(meshes)
            meshes.append({"name": node_name, "primitives": primitives})
            node_idx = len(gltf_nodes)
            gltf_nodes.append({"name": node_name, "mesh": mesh_idx})
            root_children.append(node_idx)

        align4(bin_data, b"\x00")
        gltf = {
            "asset": {"version": "2.0", "generator": "CIV-BIO stylized low-poly factory"},
            "scene": 0,
            "scenes": [{"name": "Asset", "nodes": root_children}],
            "nodes": gltf_nodes,
            "materials": self.materials,
            "meshes": meshes,
            "accessors": accessors,
            "bufferViews": buffer_views,
            "buffers": [{"byteLength": len(bin_data)}],
        }
        json_bytes = bytearray(json.dumps(gltf, separators=(",", ":")).encode("utf-8"))
        align4(json_bytes, b" ")

        total_length = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
        with open(filepath, "wb") as f:
            f.write(struct.pack("<III", 0x46546C67, 2, total_length))  # glTF magic, v2
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))  # JSON chunk
            f.write(json_bytes)
            f.write(struct.pack("<II", len(bin_data), 0x004E4942))    # BIN chunk
            f.write(bin_data)

        tri_count = sum(len(b.positions) // 3 for _, parts in self.nodes for _, b in parts)
        return os.path.getsize(filepath), tri_count


def build_kiln(path):
    g = GlbExporter()
    m_stone = g.material("stone_base", "#3b4252", 0.05, 0.92)
    m_clay = g.material("terracotta", "#c95f30", 0.0, 0.86)
    m_dark_clay = g.material("dark_brick", "#6c3926", 0.0, 0.94)
    m_iron = g.material("iron_band", "#2a2f3a", 0.85, 0.38)
    m_fire = g.material("kiln_fire", "#fde047", 0.0, 0.35, emissive_hex="#fb923c")
    m_wood = g.material("firewood", "#854d27", 0.0, 0.92)

    base = MeshBuilder()
    base.frustum(0.0, 0.0, 0.0, 0.49, 0.46, 0.14, segs=8, yaw=math.pi / 8)
    body = MeshBuilder()
    body.frustum(0.0, 0.13, 0.0, 0.44, 0.39, 0.36, segs=10)
    body.frustum(0.0, 0.49, 0.0, 0.39, 0.25, 0.24, segs=10)
    dark = MeshBuilder()
    dark.frustum(0.14, 0.58, -0.10, 0.15, 0.11, 0.68, segs=8)
    dark.frustum(0.14, 1.24, -0.10, 0.14, 0.14, 0.08, segs=8)
    dark.box(-0.18, 0.24, 0.36, 0.28, 0.26, 0.12)
    iron = MeshBuilder()
    iron.frustum(0.0, 0.46, 0.0, 0.41, 0.41, 0.05, segs=10)
    iron.frustum(0.14, 0.92, -0.10, 0.145, 0.145, 0.04, segs=8)
    fire = MeshBuilder()
    fire.box(-0.18, 0.22, 0.41, 0.20, 0.20, 0.07)
    fire.frustum(0.14, 1.30, -0.10, 0.07, 0.03, 0.06, segs=6)
    wood = MeshBuilder()
    wood.beam((0.30, 0.17, 0.14), (0.42, 0.17, 0.36), radius=0.045, segs=6)
    wood.beam((0.36, 0.17, 0.10), (0.47, 0.17, 0.31), radius=0.042, segs=6)
    wood.beam((0.33, 0.24, 0.12), (0.44, 0.24, 0.33), radius=0.042, segs=6)

    g.add_node("KilnBody", [(m_stone, base), (m_clay, body), (m_dark_clay, dark), (m_iron, iron), (m_wood, wood)])
    g.add_node("KilnEmber", [(m_fire, fire)])
    return g.save(path)


def build_clay_vault(path):
    g = GlbExporter()
    m_plinth = g.material("plinth", "#3a404f", 0.0, 0.95)
    m_wall = g.material("vault_clay", "#a15c3d", 0.0, 0.90)
    m_roof = g.material("vault_roof", "#6f3d28", 0.0, 0.94)
    m_hole = g.material("smoke_hole", "#0b101b", 0.0, 0.95)
    m_door = g.material("warm_slit", "#f59e0b", 0.0, 0.4, emissive_hex="#b45309")

    plinth = MeshBuilder()
    plinth.tapered_box(0.0, 0.0, 0.0, 0.96, 0.96, 0.90, 0.90, 0.10)
    walls = MeshBuilder()
    walls.tapered_box(0.0, 0.10, 0.0, 0.86, 0.86, 0.78, 0.78, 0.62)
    # 4 corner buttresses for rich sculpted silhouette
    for sx in (-1, 1):
        for sz in (-1, 1):
            walls.tapered_box(sx * 0.38, 0.10, sz * 0.38, 0.20, 0.20, 0.11, 0.11, 0.56)
    roof = MeshBuilder()
    roof.tapered_box(0.0, 0.70, 0.0, 0.86, 0.86, 0.62, 0.62, 0.18)
    roof.tapered_box(0.0, 0.88, 0.0, 0.58, 0.58, 0.44, 0.44, 0.12)
    hole = MeshBuilder()
    hole.frustum(0.0, 0.98, 0.0, 0.15, 0.15, 0.04, segs=8)
    door = MeshBuilder()
    door.box(0.0, 0.26, 0.42, 0.18, 0.28, 0.05)

    g.add_node("VaultStructure", [(m_plinth, plinth), (m_wall, walls), (m_roof, roof), (m_hole, hole), (m_door, door)])
    return g.save(path)


def build_bio_leaf_dome(path):
    g = GlbExporter()
    m_base = g.material("moss_ring", "#1b4338", 0.0, 0.92)
    m_rib = g.material("organic_rib", "#0f766e", 0.25, 0.45, emissive_hex="#134e4a")
    m_shell = g.material("leaf_membrane", "#34d399", 0.0, 0.22, emissive_hex="#10b981", alpha=0.58, double_sided=True)
    m_crown = g.material("star_crown", "#99f6e4", 0.2, 0.2, emissive_hex="#5eead4")

    base = MeshBuilder()
    base.frustum(0.0, 0.0, 0.0, 0.48, 0.45, 0.12, segs=12)
    ribs = MeshBuilder()
    for i in range(6):
        ang = (i / 6.0) * math.tau
        p0 = (math.cos(ang) * 0.43, 0.11, math.sin(ang) * 0.43)
        p1 = (math.cos(ang) * 0.36, 0.56, math.sin(ang) * 0.36)
        p2 = (math.cos(ang) * 0.11, 0.94, math.sin(ang) * 0.11)
        ribs.beam(p0, p1, radius=0.036, segs=6)
        ribs.beam(p1, p2, radius=0.028, segs=6)
    crown = MeshBuilder()
    crown.frustum(0.0, 0.90, 0.0, 0.16, 0.12, 0.08, segs=6)
    crown.dome(0.0, 0.96, 0.0, 0.08, 0.10, segs=8, rings=3)

    shell = MeshBuilder()
    shell.dome(0.0, 0.11, 0.0, 0.40, 0.80, segs=12, rings=5)

    g.add_node("DomeFrame", [(m_base, base), (m_rib, ribs), (m_crown, crown)])
    g.add_node("MembraneShell", [(m_shell, shell)])
    return g.save(path)


def build_sky_corridor(path):
    g = GlbExporter()
    m_stone = g.material("pale_stone", "#cbd5e1", 0.05, 0.72)
    m_wood = g.material("cedar_beam", "#7c4a2b", 0.0, 0.88)
    m_glass = g.material("skylight", "#bae6fd", 0.1, 0.15, emissive_hex="#38bdf8", alpha=0.45, double_sided=True)
    m_lamp = g.material("lantern", "#fde68a", 0.0, 0.25, emissive_hex="#f59e0b")

    stone = MeshBuilder()
    wood = MeshBuilder()
    for sx in (-0.36, 0.36):
        for sz in (-0.36, 0.36):
            stone.box(sx, 0.06, sz, 0.18, 0.12, 0.18)
            stone.frustum(sx, 0.12, sz, 0.062, 0.052, 0.62, segs=8)
    # Cross beams
    wood.beam((-0.36, 0.74, -0.36), (0.36, 0.74, -0.36), 0.04, 6)
    wood.beam((-0.36, 0.74, 0.36), (0.36, 0.74, 0.36), 0.04, 6)
    wood.beam((-0.36, 0.74, -0.36), (-0.36, 0.74, 0.36), 0.04, 6)
    wood.beam((0.36, 0.74, -0.36), (0.36, 0.74, 0.36), 0.04, 6)
    wood.beam((-0.36, 0.74, -0.36), (0.36, 0.74, 0.36), 0.025, 6)
    wood.beam((0.36, 0.74, -0.36), (-0.36, 0.74, 0.36), 0.025, 6)

    glass = MeshBuilder()
    glass.tapered_box(0.0, 0.76, 0.0, 0.90, 0.90, 0.56, 0.56, 0.16)
    lamp = MeshBuilder()
    lamp.box(0.0, 0.62, 0.0, 0.11, 0.14, 0.11)

    g.add_node("CorridorFrame", [(m_stone, stone), (m_wood, wood), (m_glass, glass), (m_lamp, lamp)])
    return g.save(path)


def build_segregation_wall(path):
    g = GlbExporter()
    m_wall = g.material("obsidian_wall", "#182132", 0.35, 0.68)
    m_rib = g.material("steel_rib", "#334155", 0.72, 0.42)
    m_stripe = g.material("alert_stripe", "#f43f5e", 0.0, 0.3, emissive_hex="#e11d48")

    wall = MeshBuilder()
    wall.tapered_box(0.0, 0.0, 0.0, 0.98, 0.98, 0.88, 0.88, 1.38)
    # Crenellations / brutalist teeth
    for ox in (-0.30, 0.0, 0.30):
        for oz in (-0.34, 0.34):
            wall.box(ox, 1.48, oz, 0.18, 0.20, 0.18)
    ribs = MeshBuilder()
    for sx in (-0.42, 0.42):
        ribs.box(sx, 0.68, 0.0, 0.12, 1.34, 0.22)
    for sz in (-0.42, 0.42):
        ribs.box(0.0, 0.68, sz, 0.22, 1.34, 0.12)
    stripe = MeshBuilder()
    stripe.box(0.0, 1.24, 0.0, 0.96, 0.07, 0.96)

    g.add_node("WallBody", [(m_wall, wall), (m_rib, ribs)])
    g.add_node("WallStripe", [(m_stripe, stripe)])
    return g.save(path)


def build_earth0_tower(path):
    g = GlbExporter()
    m_glass = g.material("curtain_glass", "#183354", 0.88, 0.16, emissive_hex="#0c4a6e")
    m_steel = g.material("dark_steel", "#0f172a", 0.82, 0.34)
    m_led = g.material("office_led", "#dbeafe", 0.05, 0.2, emissive_hex="#93c5fd")
    m_red = g.material("aviation_red", "#ef4444", 0.0, 0.25, emissive_hex="#ef4444")

    glass = MeshBuilder()
    # Setback skyscraper silhouette (3 stacked tiers)
    glass.box(0.0, 0.95, 0.0, 0.80, 1.90, 0.80)
    glass.box(0.0, 2.50, 0.0, 0.66, 1.25, 0.66)
    glass.box(0.0, 3.55, 0.0, 0.48, 0.88, 0.48)

    led = MeshBuilder()
    for yy in (0.34, 0.72, 1.10, 1.48, 1.80):
        led.box(0.0, yy, 0.0, 0.82, 0.07, 0.82)
    for yy in (2.16, 2.52, 2.88):
        led.box(0.0, yy, 0.0, 0.68, 0.07, 0.68)
    for yy in (3.32, 3.68, 3.92):
        led.box(0.0, yy, 0.0, 0.50, 0.06, 0.50)

    steel = MeshBuilder()
    steel.box(0.0, 0.06, 0.0, 0.90, 0.12, 0.90)
    steel.box(0.0, 4.02, 0.0, 0.52, 0.09, 0.52)
    steel.frustum(0.0, 4.06, 0.0, 0.05, 0.018, 0.95, segs=6)

    red = MeshBuilder()
    red.dome(0.0, 4.98, 0.0, 0.075, 0.08, segs=8, rings=3)
    red.dome(0.0, 4.98, 0.0, 0.075, -0.08, segs=8, rings=3)

    g.add_node("TowerBody", [(m_glass, glass), (m_steel, steel), (m_led, led), (m_red, red)])
    return g.save(path)


def build_earth0_block(path):
    g = GlbExporter()
    m_steel = g.material("midrise_steel", "#223045", 0.76, 0.28)
    m_led = g.material("midrise_led", "#bfdbfe", 0.05, 0.22, emissive_hex="#60a5fa")
    m_base = g.material("concrete_pad", "#111827", 0.1, 0.85)

    base = MeshBuilder()
    base.box(0.0, 0.05, 0.0, 0.88, 0.10, 0.88)
    steel = MeshBuilder()
    steel.box(-0.18, 0.78, -0.08, 0.42, 1.38, 0.56)
    steel.box(0.22, 0.56, 0.14, 0.34, 0.94, 0.42)
    led = MeshBuilder()
    for yy in (0.42, 0.82, 1.22, 1.49):
        led.box(-0.18, yy, -0.08, 0.44, 0.055, 0.58)
    for yy in (0.36, 0.70, 1.05):
        led.box(0.22, yy, 0.14, 0.36, 0.05, 0.44)

    g.add_node("BlockBody", [(m_base, base), (m_steel, steel), (m_led, led)])
    return g.save(path)


def build_pine_cluster(path):
    g = GlbExporter()
    m_trunk = g.material("bark", "#4b3222", 0.0, 0.95)
    m_leaf = g.material("nordic_pine", "#134235", 0.0, 0.88)
    m_snow = g.material("snow_cap", "#d8e3f0", 0.0, 0.90)

    trunk = MeshBuilder()
    leaf = MeshBuilder()
    snow = MeshBuilder()

    def add_pine(ox, oz, scale, yaw):
        trunk.frustum(ox, 0.0, oz, 0.085 * scale, 0.055 * scale, 0.36 * scale, segs=6, yaw=yaw)
        leaf.frustum(ox, 0.28 * scale, oz, 0.38 * scale, 0.06 * scale, 0.46 * scale, segs=7, yaw=yaw)
        leaf.frustum(ox, 0.60 * scale, oz, 0.29 * scale, 0.04 * scale, 0.42 * scale, segs=7, yaw=yaw + 0.35)
        snow.frustum(ox, 0.88 * scale, oz, 0.20 * scale, 0.0, 0.34 * scale, segs=7, yaw=yaw + 0.7)

    add_pine(-0.16, -0.10, 1.0, 0.2)
    add_pine(0.20, 0.14, 0.72, 1.1)

    g.add_node("PineCluster", [(m_trunk, trunk), (m_leaf, leaf), (m_snow, snow)])
    return g.save(path)


def build_citizen_adult(path):
    g = GlbExporter()
    m_cloak = g.material("citizen_cloak", "#3b82f6", 0.0, 0.85)
    m_trim = g.material("fur_trim", "#e2e8f0", 0.0, 0.94)
    m_skin = g.material("skin", "#f3cda8", 0.0, 0.78)
    m_scarf = g.material("scarf", "#f59e0b", 0.0, 0.86)
    m_boots = g.material("boots", "#1e293b", 0.1, 0.88)

    boots = MeshBuilder()
    boots.frustum(0.0, 0.0, 0.0, 0.17, 0.16, 0.08, segs=8)
    cloak = MeshBuilder()
    cloak.frustum(0.0, 0.07, 0.0, 0.22, 0.12, 0.44, segs=8)
    cloak.dome(0.0, 0.48, 0.0, 0.13, 0.09, segs=8, rings=3)
    trim = MeshBuilder()
    trim.frustum(0.0, 0.06, 0.0, 0.235, 0.225, 0.055, segs=8)
    trim.frustum(0.0, 0.74, 0.0, 0.145, 0.135, 0.045, segs=8)
    scarf = MeshBuilder()
    scarf.frustum(0.0, 0.48, 0.0, 0.155, 0.145, 0.085, segs=8)
    skin = MeshBuilder()
    skin.dome(0.0, 0.65, 0.0, 0.125, 0.12, segs=8, rings=4)
    skin.dome(0.0, 0.65, 0.0, 0.125, -0.10, segs=8, rings=3)
    cap = MeshBuilder()
    cap.dome(0.0, 0.77, 0.0, 0.13, 0.11, segs=8, rings=3)

    g.add_node("CloakMesh", [(m_cloak, cloak), (m_cloak, cap)])
    g.add_node("CitizenDetails", [(m_boots, boots), (m_trim, trim), (m_scarf, scarf), (m_skin, skin)])
    return g.save(path)


def build_citizen_child(path):
    g = GlbExporter()
    m_cloak = g.material("citizen_cloak", "#34d399", 0.0, 0.85)
    m_trim = g.material("fur_trim", "#f8fafc", 0.0, 0.94)
    m_skin = g.material("skin", "#f5d3b2", 0.0, 0.78)

    cloak = MeshBuilder()
    cloak.frustum(0.0, 0.0, 0.0, 0.18, 0.11, 0.36, segs=8)
    trim = MeshBuilder()
    trim.frustum(0.0, 0.0, 0.0, 0.19, 0.185, 0.045, segs=8)
    trim.dome(0.0, 0.66, 0.0, 0.045, 0.045, segs=6, rings=2)
    skin = MeshBuilder()
    skin.dome(0.0, 0.45, 0.0, 0.115, 0.11, segs=8, rings=3)
    skin.dome(0.0, 0.45, 0.0, 0.115, -0.09, segs=8, rings=3)
    hood = MeshBuilder()
    hood.dome(0.0, 0.54, 0.0, 0.125, 0.12, segs=8, rings=3)

    g.add_node("CloakMesh", [(m_cloak, cloak), (m_cloak, hood)])
    g.add_node("CitizenDetails", [(m_trim, trim), (m_skin, skin)])
    return g.save(path)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jobs = [
        ("kiln.glb", build_kiln),
        ("clay_vault.glb", build_clay_vault),
        ("bio_leaf_dome.glb", build_bio_leaf_dome),
        ("sky_corridor.glb", build_sky_corridor),
        ("segregation_wall.glb", build_segregation_wall),
        ("earth0_tower.glb", build_earth0_tower),
        ("earth0_block.glb", build_earth0_block),
        ("pine_cluster.glb", build_pine_cluster),
        ("citizen_adult.glb", build_citizen_adult),
        ("citizen_child.glb", build_citizen_child),
    ]
    print(f"=== Exporting {len(jobs)} stylized Low-Poly .glb models to {OUT_DIR} ===")
    for fname, builder in jobs:
        out_path = OUT_DIR / fname
        size_b, tris = builder(str(out_path))
        with open(out_path, "rb") as f:
            magic = f.read(4)
        assert magic == b"glTF", f"Invalid GLB magic in {out_path}"
        print(f"  [OK] {fname:22s} | {size_b:6d} bytes | {tris:4d} tris")


if __name__ == "__main__":
    main()
