"""Lê uma fonte TrueType (.ttf) só com a biblioteca padrão e transforma texto em contornos fechados.

Os textos gravados saem no DXF como polilinhas fechadas (o contorno das letras), não como entidades TEXT:
muitos programas de corte a laser ignoram TEXT ou trocam a fonte. Fechadas, as letras são preenchidas
igual às setas e aos desenhos (preenchimento par-ímpar: o miolo do "O" e do "A" fica sem queimar).
A fonte não vai no repositório: é lida da pasta de fontes do sistema na hora de gerar.
"""
import os, struct

CANDIDATAS = [
    "C:/Windows/Fonts/LiberationSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/liberation-sans/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/Library/Fonts/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
]


def acha_fonte(caminho=None):
    for c in ([caminho] if caminho else CANDIDATAS):
        if c and os.path.isfile(c):
            return c
    return None


def carrega(ttf):
    """Retorna {"arquivo", "glifos": {char: {"av": avanço, "c": [contornos]}}}, em unidades de altura das maiúsculas."""
    d = open(ttf, "rb").read()
    num = struct.unpack(">H", d[4:6])[0]
    tab = {}
    for i in range(num):
        tag, _, off, ln = struct.unpack(">4sIII", d[12 + 16 * i: 28 + 16 * i])
        tab[tag.decode("latin-1")] = (off, ln)

    def u16(o): return struct.unpack(">H", d[o:o + 2])[0]
    def i16(o): return struct.unpack(">h", d[o:o + 2])[0]
    def u32(o): return struct.unpack(">I", d[o:o + 4])[0]

    ho = tab["head"][0]
    upm = u16(ho + 18)
    loc_fmt = i16(ho + 50)
    n_glyphs = u16(tab["maxp"][0] + 4)
    n_hm = u16(tab["hhea"][0] + 34)
    hm = tab["hmtx"][0]
    def avanco(gid):
        return u16(hm + 4 * min(gid, n_hm - 1))
    lo = tab["loca"][0]
    def loca(gid):
        return u16(lo + 2 * gid) * 2 if loc_fmt == 0 else u32(lo + 4 * gid)
    go = tab["glyf"][0]
    os2 = tab["OS/2"][0]
    cap = i16(os2 + 88) if u16(os2) >= 2 else None

    # cmap formato 4 (Windows Unicode BMP)
    co = tab["cmap"][0]
    mapa = {}
    for i in range(u16(co + 2)):
        pid, eid, off = struct.unpack(">HHI", d[co + 4 + 8 * i: co + 12 + 8 * i])
        if pid == 3 and eid == 1:
            s = co + off
            assert u16(s) == 4
            segx2 = u16(s + 6)
            ends, starts, deltas, ros = s + 14, s + 16 + segx2, s + 16 + 2 * segx2, s + 16 + 3 * segx2
            for k in range(segx2 // 2):
                e, st, de, ro = u16(ends + 2 * k), u16(starts + 2 * k), i16(deltas + 2 * k), u16(ros + 2 * k)
                for c in range(st, e + 1):
                    if c == 0xFFFF:
                        continue
                    if ro == 0:
                        gid = (c + de) & 0xFFFF
                    else:
                        gid = u16(ros + 2 * k + ro + 2 * (c - st))
                        if gid:
                            gid = (gid + de) & 0xFFFF
                    mapa[c] = gid
            break

    def glifo(gid):
        """lista de contornos; cada contorno = lista de (x, y, on_curve)"""
        a, b = loca(gid), loca(gid + 1)
        if a == b:
            return []
        o = go + a
        nc = i16(o)
        if nc >= 0:
            fim = [u16(o + 10 + 2 * k) for k in range(nc)]
            npts = fim[-1] + 1 if fim else 0
            p = o + 10 + 2 * nc
            p += 2 + u16(p)
            flags = []
            while len(flags) < npts:
                f = d[p]; p += 1
                flags.append(f)
                if f & 8:
                    r = d[p]; p += 1
                    flags += [f] * r
            xs, ys = [], []
            for eixo, curto, igual in ((xs, 2, 16), (ys, 4, 32)):
                v = 0
                for f in flags:
                    if f & curto:
                        dv = d[p]; p += 1
                        v += dv if f & igual else -dv
                    elif not f & igual:
                        v += i16(p); p += 2
                    eixo.append(v)
            conts, ini = [], 0
            for e in fim:
                conts.append([(xs[k], ys[k], bool(flags[k] & 1)) for k in range(ini, e + 1)])
                ini = e + 1
            return conts
        # composto
        conts = []
        p = o + 10
        while True:
            fl, gi = u16(p), u16(p + 2); p += 4
            if fl & 1:
                a1, a2 = i16(p), i16(p + 2); p += 4
            else:
                a1, a2 = struct.unpack(">bb", d[p:p + 2]); p += 2
            sx, s01, s10, sy = 1.0, 0.0, 0.0, 1.0
            if fl & 8:
                sx = sy = i16(p) / 16384; p += 2
            elif fl & 0x40:
                sx, sy = i16(p) / 16384, i16(p + 2) / 16384; p += 4
            elif fl & 0x80:
                sx, s01, s10, sy = (i16(p + 2 * k) / 16384 for k in range(4)); p += 8
            assert fl & 2, "composto por pontos casados não suportado"
            for c in glifo(gi):
                conts.append([(x * sx + y * s10 + a1, x * s01 + y * sy + a2, on) for x, y, on in c])
            if not fl & 0x20:
                break
        return conts

    def achata(c, n=5):
        """contorno quadrático TrueType -> polilinha fechada"""
        pts = []
        m = len(c)
        # começa num ponto on-curve (ou no meio de dois off)
        k0 = next((k for k in range(m) if c[k][2]), None)
        if k0 is None:
            a, b = c[0], c[1]
            c = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, True)] + c[1:] + [c[0]]
            k0, m = 0, len(c)
        seq = c[k0:] + c[:k0]
        cur = seq[0]
        pts.append((cur[0], cur[1]))
        i = 1
        while i <= m:
            q = seq[i % m]
            if q[2]:
                pts.append((q[0], q[1])); cur = q; i += 1
            else:
                nx = seq[(i + 1) % m]
                fim = nx if nx[2] else ((q[0] + nx[0]) / 2, (q[1] + nx[1]) / 2, True)
                for t in range(1, n + 1):
                    t /= n
                    x = (1 - t) ** 2 * cur[0] + 2 * (1 - t) * t * q[0] + t * t * fim[0]
                    y = (1 - t) ** 2 * cur[1] + 2 * (1 - t) * t * q[1] + t * t * fim[1]
                    pts.append((x, y))
                cur = fim
                i += 2 if nx[2] else 1
        if len(pts) > 1 and pts[0] == pts[-1]:
            pts.pop()
        return pts

    if cap is None:
        cap = max(y for c in glifo(mapa[ord("H")]) for _, y, _ in c)
    glifos = {}
    for cod in mapa:
        if 32 <= cod < 0x250:
            gid = mapa[cod]
            glifos[chr(cod)] = (gid, avanco(gid))
    cache = {}

    def pega(ch):
        if ch not in cache:
            gid, av = glifos.get(ch, glifos["?"])
            cache[ch] = {"av": av / cap, "c": [[(x / cap, y / cap) for x, y in achata(c)] for c in glifo(gid)]}
        return cache[ch]
    return {"arquivo": ttf, "pega": pega}


def texto(fonte, txt, x, y, h):
    """Contornos do texto centrado em (x, y), com as maiúsculas de altura h (como o TEXT do DXF com 72=1, 73=2)."""
    gl = [fonte["pega"](ch) for ch in txt]
    larg = sum(g["av"] for g in gl) * h
    cx = x - larg / 2
    by = y - h / 2
    out = []
    for g in gl:
        for c in g["c"]:
            if len(c) >= 3:
                out.append([(cx + px * h, by + py * h) for px, py in c])
        cx += g["av"] * h
    return out
