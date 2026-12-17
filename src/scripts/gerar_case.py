"""
Gerador paramétrico da case em MDF da placa v18 (GuaraTracking).

Uma única fonte de geometria gera:
  - case-v18-corte.dxf  -> arquivo de corte a laser (camadas CORTE, GRAVACAO, MARCACAO), com kerf compensado
  - case-v18-corte.svg  -> o mesmo arquivo em SVG, para conferir ou abrir no LightBurn/Inkscape
  - case-v18-3d.html    -> visualizador 3D com as camadas (gerado a partir de visualizador.template.html)
  - relatorio-folgas.txt -> conferência de interferência entre componentes e peças

Uso:  python src/scripts/gerar_case.py [--kerf 0.16] [--mdf 3.0] [--folga 0.2]
Só usa a biblioteca padrão do Python.

Sistema de coordenadas (mm): x e y iguais aos do KiCad da v18 (y cresce para a FRENTE da case,
onde fica quem lê o LCD), z para cima. A placa ocupa x 0..96, y 0..74.
"""
import argparse, json, math, os
import fonte_ttf

# Os arquivos da case (modelo do visualizador, corte e relatório) ficam junto da documentação.
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../document/outros/3-desenvolvimento-resultados/3.4.5-prototipo-final/case-mdf-v18")

ap = argparse.ArgumentParser()
ap.add_argument("--kerf", type=float, default=0.16, help="largura total do corte do laser (mm). Meça com o gabarito de teste.")
ap.add_argument("--folga", type=float, default=0.2, help="folga total de cada encaixe (mm): espigas e dedos das quinas.")
ap.add_argument("--mdf", type=float, default=3.0, help="espessura REAL da chapa de MDF (mm). Meça com paquímetro.")
ap.add_argument("--fonte", default=None, help="fonte .ttf dos textos gravados (padrão: Liberation Sans Bold ou Arial Bold do sistema).")
args = ap.parse_args()

T = args.mdf            # espessura do MDF
K = args.kerf / 2.0     # compensação por lado
# folga dos encaixes: cada peça recua FG por lado (o contorno encolhe e os furos crescem), então a espiga fica
# FOLGA mais estreita que o rasgo e o rasgo FOLGA mais largo que a chapa. Sem ela o encaixe é de pressão e trava
# quando o MDF incha ou vem mais grosso que o nominal.
FG = args.folga / 4.0

# ---------------------------------------------------------------- dimensões gerais
IN_X0, IN_X1 = -4.0, 100.0          # interno em x (placa 0..96 + 4 mm de folga de cada lado)
IN_Y0, IN_Y1 = -4.0, 116.0          # interno em y (placa 0..74 + faixa da frente de 42 mm com LM2596, BMS e IP2326)
OUT_X0, OUT_X1 = IN_X0 - T, IN_X1 + T
OUT_Y0, OUT_Y1 = IN_Y0 - T, IN_Y1 + T
L_X = OUT_X1 - OUT_X0               # 110
L_Y = OUT_Y1 - OUT_Y0               # 126

Z_BASE_TOP = T                      # fundo: z 0..T
Z_DECK = 27.0                       # face de baixo do andar da placa (24 mm livres p/ bateria)
Z_STANDOFF = 6.0                    # espaçador M3 entre andar e placa
Z_PCB = Z_DECK + T + Z_STANDOFF     # face de baixo da placa
PCB_T = 1.6
Z_LID = 73.0                        # face de baixo da tampa
H_TOTAL = Z_LID + T                 # 76

PCB_HOLES = [(3, 3), (93, 3), (3, 71.2), (93, 71)]   # H1..H4 da v18

# ---------------------------------------------------------------- geometria 2D
def rect(x0, y0, x1, y1):
    return {"t": "rect", "x0": min(x0, x1), "y0": min(y0, y1), "x1": max(x0, x1), "y1": max(y0, y1)}

def circ(cx, cy, d):
    return {"t": "circ", "cx": cx, "cy": cy, "r": d / 2.0}

def limpa(pts):
    """remove pontos repetidos e colineares"""
    out = []
    for p in pts:
        if out and abs(out[-1][0] - p[0]) < 1e-9 and abs(out[-1][1] - p[1]) < 1e-9:
            continue
        out.append(p)
    if len(out) > 1 and abs(out[0][0] - out[-1][0]) < 1e-9 and abs(out[0][1] - out[-1][1]) < 1e-9:
        out.pop()
    mudou = True
    while mudou:
        mudou = False
        n = len(out)
        for i in range(n):
            a, b, c = out[i - 1], out[i], out[(i + 1) % n]
            cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
            if abs(cr) < 1e-9:
                out.pop(i)
                mudou = True
                break
    return out

def area(pts):
    return 0.5 * sum(pts[i - 1][0] * pts[i][1] - pts[i][0] * pts[i - 1][1] for i in range(len(pts)))

def offset(pts, d):
    """desloca um polígono simples d mm para FORA (d<0 para dentro), cantos em quina viva"""
    pts = limpa(pts)
    if area(pts) < 0:
        pts = pts[::-1]
    n = len(pts)
    linhas = []
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
        L = math.hypot(x1 - x0, y1 - y0)
        nx, ny = (y1 - y0) / L, -(x1 - x0) / L          # normal externa (polígono anti-horário)
        linhas.append(((x0 + nx * d, y0 + ny * d), (x1 + nx * d, y1 + ny * d)))
    out = []
    for i in range(n):
        (a0, a1), (b0, b1) = linhas[i - 1], linhas[i]
        dax, day = a1[0] - a0[0], a1[1] - a0[1]
        dbx, dby = b1[0] - b0[0], b1[1] - b0[1]
        den = dax * dby - day * dbx
        if abs(den) < 1e-12:
            out.append(b0)
            continue
        t = ((b0[0] - a0[0]) * dby - (b0[1] - a0[1]) * dbx) / den
        out.append((a0[0] + dax * t, a0[1] + day * t))
    return out

# ---------------------------------------------------------------- bordas com espigas / rasgos em T
TAB_W = 16.0          # largura das espigas
M3_LIVRE = 3.4        # furo passante M3
# trava por parafuso M3 em rasgo em T: o parafuso passa pela tampa (ou pelo fundo) e entra num rasgo aberto na
# borda da parede; a porca fica presa num alojamento atravessado na parede, a TS_PORCA_V da borda.
TS_PARAFUSO_L = 12.0  # parafuso M3 x 12 (cabeça panela ou cilíndrica)
TS_RASGO_W = 3.2      # largura do rasgo do parafuso
TS_RASGO_L = TS_PARAFUSO_L - T + 1.0   # profundidade do rasgo a partir da borda (1 mm além da ponta)
TS_PORCA_W = 5.8      # porca M3: 5,5 mm entre faces + folga
TS_PORCA_H = 2.6      # porca M3: 2,4 mm de altura + folga
TS_PORCA_V = 4.0      # da borda da parede até a face de baixo do alojamento da porca

def borda(u0, u1, abas, parafusos):
    """Percorre uma borda de u0 até u1 (crescente). Retorna lista de (u, s):
    s = 0 na linha da borda, s < 0 para fora (espiga), s > 0 para dentro (rasgo em T do parafuso)."""
    feats = [("aba", c) for c in abas] + [("ts", c) for c in parafusos]
    feats.sort(key=lambda f: f[1])
    p = [(u0, 0.0)]
    for kind, c in feats:
        if kind == "aba":
            a, b = c - TAB_W / 2, c + TAB_W / 2
            p += [(a, 0), (a, -T), (b, -T), (b, 0)]
        else:   # rasgo em T: rasgo do parafuso + alojamento da porca atravessado
            a, b = c - TS_RASGO_W / 2, c + TS_RASGO_W / 2
            na, nb = c - TS_PORCA_W / 2, c + TS_PORCA_W / 2
            v0, v1 = TS_PORCA_V, TS_PORCA_V + TS_PORCA_H
            p += [(a, 0), (a, v0), (na, v0), (na, v1), (a, v1), (a, TS_RASGO_L),
                  (b, TS_RASGO_L), (b, v1), (nb, v1), (nb, v0), (b, v0), (b, 0)]
    p.append((u1, 0.0))
    return p

N_DEDOS = 7                       # dedos nas quinas verticais (70 mm / 7 = 10 mm cada)
def dono(i, frente_tras):
    """frente/fundo ficam com os dedos pares; laterais com os ímpares"""
    return (i % 2 == 0) if frente_tras else (i % 2 == 1)

def contorno_parede(L, frente_tras, baixo, cima):
    """Contorno de uma parede no plano (u, v): u ao longo da parede vista de FORA, v = z."""
    v0, v1 = T, Z_LID
    h = (v1 - v0) / N_DEDOS
    def x_dir(i):
        return L if dono(i, frente_tras) else L - T
    def x_esq(i):
        return 0.0 if dono(i, frente_tras) else T
    pts = []
    # base (v = v0) da esquerda para a direita
    for u, s in borda(x_esq(0), x_dir(0), *baixo):
        pts.append((u, v0 - (-s) if s < 0 else v0 + s))
    # lateral direita subindo
    for i in range(N_DEDOS):
        pts.append((x_dir(i), v0 + i * h))
        pts.append((x_dir(i), v0 + (i + 1) * h))
    # topo (v = v1) da direita para a esquerda
    topo = borda(x_esq(N_DEDOS - 1), x_dir(N_DEDOS - 1), *cima)
    for u, s in reversed(topo):
        pts.append((u, v1 + (-s) if s < 0 else v1 - s))
    # lateral esquerda descendo
    for i in reversed(range(N_DEDOS)):
        pts.append((x_esq(i), v0 + (i + 1) * h))
        pts.append((x_esq(i), v0 + i * h))
    return limpa(pts)

# ---------------------------------------------------------------- mapeamentos parede <-> mundo
# u = posição ao longo da parede vista de fora (esquerda -> direita); v = z
PAREDES = {
    # nome: (comprimento, frente_tras, u(x,y), origem, ex, en)
    "frente":   (L_X, True,  lambda x, y: x - OUT_X0,  (OUT_X0, OUT_Y1, 0), (1, 0, 0),  (0, -1, 0)),
    "fundo":    (L_X, True,  lambda x, y: OUT_X1 - x,  (OUT_X1, OUT_Y0, 0), (-1, 0, 0), (0, 1, 0)),
    "direita":  (L_Y, False, lambda x, y: OUT_Y1 - y,  (OUT_X1, OUT_Y1, 0), (0, -1, 0), (-1, 0, 0)),
    "esquerda": (L_Y, False, lambda x, y: y - OUT_Y0,  (OUT_X0, OUT_Y0, 0), (0, 1, 0),  (1, 0, 0)),
}
# chapas horizontais: p = x - OUT_X0, q = OUT_Y1 - y  (vista de cima, frente embaixo)
def pq(x, y):
    return (x - OUT_X0, OUT_Y1 - y)

# ---------------------------------------------------------------- posições das espigas
# (espigas, parafusos M3) em u. Embaixo, parafusos só na frente e no fundo: nas laterais o motor fica a
# ~3 mm do fundo e não sobra vão para a cabeça. Posições mantidas das paredes já cortadas; três delas caem dentro
# dos canais, sob a cinta (ver o assert depois de COSTELAS_X: nenhuma cabeça pode ficar em cima de uma costela).
BORDAS = {
    "frente":   {"baixo": ([18, 92], [40, 70]), "cima": ([20, 90], [55])},
    "fundo":    {"baixo": ([38, 92], [55, 75]), "cima": ([20, 95], [60])},
    "direita":  {"baixo": ([28, 98], []), "cima": ([28, 98], [50])},
    "esquerda": {"baixo": ([28, 98], []), "cima": ([28, 98], [50])},
}
# espigas do andar da placa (deck) dentro das paredes, em coordenada de mundo
DECK_TABS_X = [20.0, 76.0]      # em frente/fundo
DECK_TABS_Y = [12.0, 70.0]      # nas laterais
DECK_FOLGA = 0.3                # folga EXTRA (total) do andar nas paredes, somada à --folga: as 8 espigas
                                # entram juntas e a borda inteira encosta nas paredes, então ficava justo demais

# ---------------------------------------------------------------- componentes (mundo)
# posições do layout interno -- todas em mm, coordenadas de mundo
ESP_USB_X = (32 + 57.4) / 2      # 44,7: centro do DevKitC
ESP_SOQUETE = 0.0               # altura do soquete fêmea sob o DevKitC: 0 = soldado direto nos pinos (montagem real;
                                # com soquete eram 8,5 mm e o USB ficava alto demais para o furo)
Z_ESP_PCB = Z_PCB + PCB_T + ESP_SOQUETE + 2.5   # placa do DevKitC sobre o plástico do pino macho
Z_ESP_USB = Z_ESP_PCB + PCB_T + 1.6       # centro do conector USB
IP2326 = (74.5, 95.5, 25.0, 20.0)  # carregador no andar da placa, canto da frente à direita (x0, y0, comprimento, largura)
IP_FITA = 1.0                    # fita dupla face fina sob o IP2326: o USB-C fica rente ao andar da placa
IP_USB = (IP2326[1] + IP2326[3] / 2, Z_DECK + T + IP_FITA + 1.6 + 1.6)   # centro do USB-C (y, z), na parede DIREITA
ESP_USB_FURO = (13.0, 12.0)      # recorte do USB do ESP32 (largura, altura): o plugue do cabo tem ~10 mm de altura
SW4 = (76.0, 63.0)               # centro da chave KCD11-101 soldada na placa (pads em x 73,2 e 78,8; y 63)
# BMS 2S e LM2596 no MESMO andar da placa v18, na faixa da frente (x0, y0, largura, profundidade)
LM2596 = (-3.5, 76.0, 43.0, 21.0)     # colado com fita dupla face sobre 2 espaçadores (sem furo: ficaria rente à borda)
BMS = (41.2, 77.0, 45.0, 18.0)
# rasgo ABERTO na borda da frente do andar: os fios das células já vêm soldados nas duas pontas, então entram
# pela lateral do rasgo ao montar o andar, sem dessoldar. Vai até 2 mm da espiga da frente em x = 76 (68..84).
PASSAGEM = (30.0, 101.0, 66.0, IN_Y1)  # x0, y0, x1, y1 (y1 = borda da frente do andar)
# antena Wi-Fi externa na parede esquerda (lado oposto à antena GNSS). MEDIDA da antena recebida (já com 1 mm de margem):
# 118,22 = comprimento reto (do conector SMA à ponta); 9,33 = Ø do conector/base; 39,07 = da ponta do conector até a face
# externa da haste dobrada a 90°. Dobrada em L, a haste sobe 118,22 - (39,07 - 9,33) = ~88,5 mm
WIFI_EXT = {"y": 35.0, "z": 52.0,          # centro do furo na parede esquerda (y, z)
            "furo": 6.5,                   # furo passante do conector (SMA de painel: rosca 1/4", ~6,4 mm)
            "base_d": 8.0, "base_l": 8.0,  # parte do conector SMA de painel fora da parede
            "d": 9.33, "comp": 118.22,     # diâmetro e comprimento da antena reta
            "saida": 39.07}                # quanto a antena dobrada sai da parede (com o conector)
# botões da tampa (nome, pad, x, y)
# só VOLTAR e AVANÇAR vão na tampa; o ON/OFF (SW1) fica dentro da caixa, soldado na placa
BOTOES = [("VOLTAR", "SW3", 14.0, 58.0), ("AVANÇAR", "SW2", 35.0, 58.0)]   # longe do canto; 21 mm entre centros p/ os furos de 16
# push button de painel (vermelho, com anel de borracha e porca): anel MEDIDO com paquímetro = 14,40 mm.
# O furo foi definido no teste de montagem: 16 mm (com 12,3 e 13,2 o botão não passava).
BOTAO_ANEL = 14.40
BOTAO_FURO = 16.0                # Ø do furo do botão (definido na montagem)
BOTAO_R = max(BOTAO_ANEL, BOTAO_FURO) / 2   # raio a partir do qual vão o anel gravado, o nome e a seta
BUZZER = (86.0, 79.0)
# ponta do módulo ESP32, oposta ao USB: onde fica o conector IPEX no WROOM-32U (x0, x1, y0, y1)
WIFI_ANT = (35.7, 53.7, 50.0, 56.5)
ANTENA = (86.0, 58.0)             # centro da antena GNSS (cabo IPEX 1.3)
ANT_DIM = (20.17, 6.06, 6.13)      # MEDIDA (com 1 mm de margem): comprimento (x), largura (y), altura
ANT_H = ANT_DIM[2]
GNSS_MOD = (60.0, 10.0, 16.13, 13.24)  # ATGM336H-5N em placa: x0, y0, largura, profundidade (MEDIDA, com 1 mm de margem)
GNSS_H = 5.55                          # altura total da plaquinha com os componentes (MEDIDA)
LCD_C = (56.0, 22.0)             # centro do LCD 16x2 (placa 80 x 36); à direita para o I2C não ficar sobre o J6
# trapézio branco do LED do backlight, na ponta DIREITA da moldura (lado oposto aos pinos/I2C). MEDIDO:
# 15,38 mm de base (junto à moldura) e 4,63 mm para fora da moldura. O topo não foi medido: o recorte usa 10 mm,
# mais largo que um trapézio de 45° (6,1 mm), para caber com folga.
LCD_MOLDURA = (71.2, 24.2)
LCD_TRAP = {"base": 15.38, "sai": 4.63, "topo": 10.0, "folga": 0.5}
FIO_MIN = 10.0                   # espaço mínimo acima de um conector dupont para o fio dobrar
# --- fixação no equipamento (proposta A da 3.4.3): base em sela com dois canais para a cinta
SELA_H = 14.0                    # altura das costelas abaixo do fundo
SELA_R = 80.0                    # raio do arco da sela (casa com um tubo/carcaça de ~Ø160); ajuste à peça real
SELA_PE = 22.0                   # trecho reto em cada ponta da costela (deixa a flecha do arco menor que SELA_H)
CINTA_W = 25.0                   # largura da cinta (medida: 2,5 cm)
CANAL = CINTA_W + 1.0            # largura do canal entre duas costelas (0,5 mm de folga de cada lado da cinta)
SELA_X = [26.0, 70.0]            # centro de cada canal, simétricos: os parafusos de baixo ficam sob a cinta ou entre os canais, nunca numa costela
SELA_TABS = [28.0, 98.0]         # espigas da costela no fundo (posição ao longo da costela)
SELA_FOLGA = 0.2                 # folga EXTRA (total) nos rasgos das costelas, somada à --folga: a costela é colada e a cola preenche o vão
LACRE_Y = [62.0, 72.0]           # furos do lacre (parede esquerda)
LACRE_FURO = 6.0                 # Ø dos furos do lacre (4 mm + 2 mm de folga para o cabo passar fácil)
Z_LACRE = 46.0

# ---------------------------------------------------------------- peças
pecas = []

def peca(id_, nome, grupo, contorno, furos, grav=None, marc=None, place=None, explode=(0, 0, 0), cor="#c8a27a", gpoly=None):
    pecas.append({"id": id_, "nome": nome, "grupo": grupo, "contorno": contorno, "furos": furos,
                  "grav": grav or [], "marc": marc or [], "gpoly": gpoly or [], "place": place, "explode": explode, "cor": cor})

def place_chapa(z_top):
    return {"o": (OUT_X0, OUT_Y1, z_top), "ex": (1, 0, 0), "ey": (0, -1, 0), "en": (0, 0, -1)}

def place_parede(nome):
    L, ft, ufn, o, ex, en = PAREDES[nome]
    return {"o": o, "ex": ex, "ey": (0, 0, 1), "en": en}

def furos_chapa(lado):
    furos = []
    for nome, (L, ft, ufn, o, ex, en) in PAREDES.items():
        abas, tss = BORDAS[nome][lado]
        for u, largura, tipo in [(c, TAB_W, "aba") for c in abas] + [(c, 0, "ts") for c in tss]:
            # ponto de mundo no meio da espessura da parede
            px, py = o[0] + ex[0] * u + en[0] * T / 2, o[1] + ex[1] * u + en[1] * T / 2
            p, q = pq(px, py)
            if tipo == "ts":
                furos.append(circ(p, q, M3_LIVRE))
            else:
                ax = abs(ex[0]) > 0.5
                hw, ht = largura / 2, T / 2
                furos.append(rect(p - hw, q - ht, p + hw, q + ht) if ax else rect(p - ht, q - hw, p + ht, q + hw))
    return furos

def ret_chapa():
    return [(0, 0), (L_X, 0), (L_X, L_Y), (0, L_Y)]

# --- FUNDO (base removível: dá acesso ao andar da bateria)
marc_fundo = []
def contorno_marc(x0, y0, x1, y1):
    a, b = pq(x0, y0), pq(x1, y1)
    return [(a[0], a[1]), (b[0], a[1]), (b[0], b[1]), (a[0], b[1])]
marc_fundo += [contorno_marc(-1, 1, 76, 42), contorno_marc(77, -3, 97, 22)]
furos_fundo = furos_chapa("baixo")
COSTELAS_X = [cx + s * (CANAL / 2 + T / 2) for cx in SELA_X for s in (-1, 1)]   # plano médio de cada costela
# os rasgos das costelas não podem encostar nos rasgos das paredes laterais, e a cabeça dos parafusos de baixo
# (Ø5,5) não pode ficar em cima de uma costela (0,5 mm de sobra). Dentro do canal pode: a cinta passa por cima.
assert min(COSTELAS_X) - T / 2 >= IN_X0 + 1.5 and max(COSTELAS_X) + T / 2 <= IN_X1 - 1.5, "costela em cima do rasgo da lateral"
for _nome in ("frente", "fundo"):
    for _u in BORDAS[_nome]["baixo"][1]:
        _x = PAREDES[_nome][3][0] + PAREDES[_nome][4][0] * _u
        assert all(abs(_x - xc) >= T / 2 + 3.25 for xc in COSTELAS_X), f"parafuso de baixo em u={_u} ({_nome}) em cima de uma costela"
for xc in COSTELAS_X:
    for ut in SELA_TABS:
        yt = OUT_Y0 + ut
        e = SELA_FOLGA / 2
        furos_fundo.append(rect(*pq(xc - T / 2 - e, yt - TAB_W / 2 - e), *pq(xc + T / 2 + e, yt + TAB_W / 2 + e)))
# pés de borracha adesivos não precisam de furo; 4 furos de 3,4 p/ fixar o suporte da bateria (ajustar ao suporte real)
grav_fundo = [
    {"txt": "SUPORTE 2x18650", "p": pq(37.5, 21.5), "h": 4},
]
peca("fundo", "Fundo (fica preso no equipamento)", "MDF", ret_chapa(), furos_fundo, grav=grav_fundo, marc=marc_fundo,
     place=place_chapa(T), explode=(0, 0, -40), cor="#b98f63")

# --- ANDAR DA PLACA (deck)
# o rasgo precisa caber inteiro entre duas espigas da frente
RASGO_DEPOIS_DE = min(c for c in DECK_TABS_X if c - TAB_W / 2 >= PASSAGEM[2])
assert all(c + TAB_W / 2 <= PASSAGEM[0] or c - TAB_W / 2 >= PASSAGEM[2] for c in DECK_TABS_X), "rasgo dos fios bate numa espiga"

def contorno_deck():
    e = DECK_FOLGA / 2
    x0, x1, y0, y1 = IN_X0 + e, IN_X1 - e, IN_Y0 + e, IN_Y1 - e   # borda recua das paredes
    hw = TAB_W / 2 - e                                              # espigas mais estreitas
    pts = []
    # anda no sentido anti-horário em coordenada de mundo e converte para (p, q) no fim
    # borda do fundo (y = y0), x crescente, espigas para y0 - T
    pts.append((x0, y0))
    for c in DECK_TABS_X:
        pts += [(c - hw, y0), (c - hw, IN_Y0 - T), (c + hw, IN_Y0 - T), (c + hw, y0)]
    pts.append((x1, y0))
    for c in DECK_TABS_Y:
        pts += [(x1, c - hw), (IN_X1 + T, c - hw), (IN_X1 + T, c + hw), (x1, c + hw)]
    pts.append((x1, y1))
    for c in reversed(DECK_TABS_X):
        pts += [(c + hw, y1), (c + hw, IN_Y1 + T), (c - hw, IN_Y1 + T), (c - hw, y1)]
        if c == RASGO_DEPOIS_DE:   # rasgo aberto dos fios das células, logo depois desta espiga
            pts += [(PASSAGEM[2], y1), (PASSAGEM[2], PASSAGEM[1]), (PASSAGEM[0], PASSAGEM[1]), (PASSAGEM[0], y1)]
    pts.append((x0, y1))
    for c in reversed(DECK_TABS_Y):
        pts += [(x0, c + hw), (IN_X0 - T, c + hw), (IN_X0 - T, c - hw), (x0, c - hw)]
    return limpa([pq(x, y) for x, y in pts])

furos_deck = [circ(*pq(x, y), M3_LIVRE) for x, y in PCB_HOLES]
peca("deck", "Andar da placa (placa v18, BMS e LM2596)", "MDF", contorno_deck(), furos_deck,
     grav=[{"txt": "PLACA v18 - USB DO ESP32 PARA ESTE LADO", "p": pq(48, 9), "h": 3},
           {"txt": "LM2596", "p": pq(LM2596[0] + LM2596[2] / 2, LM2596[1] + LM2596[3] / 2), "h": 3.5},
           {"txt": "BMS 2S", "p": pq(BMS[0] + BMS[2] / 2, BMS[1] + BMS[3] / 2), "h": 3.5},
           {"txt": "FIOS", "p": pq(PASSAGEM[0] - 12, PASSAGEM[1] + 7), "h": 2.4},
           {"txt": "IP2326", "p": pq(IP2326[0] + IP2326[2] / 2 - 2, IP2326[1] + IP2326[3] / 2), "h": 3}],
     marc=[contorno_marc(LM2596[0], LM2596[1], LM2596[0] + LM2596[2], LM2596[1] + LM2596[3]),
           contorno_marc(BMS[0], BMS[1], BMS[0] + BMS[2], BMS[1] + BMS[3]),
           contorno_marc(IP2326[0], IP2326[1], IP2326[0] + IP2326[2], IP2326[1] + IP2326[3])],
     place=place_chapa(Z_DECK + T), explode=(0, 0, 0), cor="#c49a6c")

# --- TAMPA
lcd_x0, lcd_y0 = LCD_C[0] - 40, LCD_C[1] - 18
furos_tampa = furos_chapa("cima")
def janela_lcd():
    """janela 72 x 25 da moldura + trapézio do backlight na ponta direita, num furo só"""
    xw0, xw1, hw = LCD_C[0] - 36.0, LCD_C[0] + 36.0, 12.5
    xm = LCD_C[0] + LCD_MOLDURA[0] / 2                   # borda direita da moldura
    f = LCD_TRAP["folga"]
    xt = xm + LCD_TRAP["sai"] + f                        # ponta do trapézio
    hb, ht = LCD_TRAP["base"] / 2 + f, LCD_TRAP["topo"] / 2 + f
    yc = LCD_C[1]
    pts = [(xw0, yc - hw), (xw1, yc - hw), (xw1, yc - hb), (xt, yc - ht), (xt, yc + ht), (xw1, yc + hb), (xw1, yc + hw), (xw0, yc + hw)]
    return {"t": "poly", "pts": [pq(x, y) for x, y in pts]}
furos_tampa.append(janela_lcd())
for dx in (-37.5, 37.5):
    for dy in (-15.5, 15.5):
        furos_tampa.append(circ(*pq(LCD_C[0] + dx, LCD_C[1] + dy), M3_LIVRE))
for _, _, bx, by in BOTOES:
    furos_tampa.append(circ(*pq(bx, by), BOTAO_FURO))
furos_tampa.append(circ(*pq(*BUZZER), 2.0))
for k in range(6):
    a = k * math.pi / 3
    furos_tampa.append(circ(*pq(BUZZER[0] + 3.6 * math.cos(a), BUZZER[1] + 3.6 * math.sin(a)), 2.0))
grav_tampa = [{"txt": nome, "p": pq(bx, by + BOTAO_R + 4.3), "h": 2.4} for nome, _, bx, by in BOTOES]
grav_tampa += [{"txt": "GuaraTracking", "p": pq(44, 104.0), "h": 4.0},
               {"txt": "ANTENA GNSS", "p": pq(ANTENA[0], ANTENA[1] - ANT_DIM[1] / 2 - 4.0), "h": 2.6}]
marc_tampa = [contorno_marc(ANTENA[0] - ANT_DIM[0] / 2, ANTENA[1] - ANT_DIM[1] / 2, ANTENA[0] + ANT_DIM[0] / 2, ANTENA[1] + ANT_DIM[1] / 2)]
# setas gravadas (preenchidas) que identificam os botões: ◀ VOLTAR e ▶ AVANÇAR
def seta(cx, cy, para_direita, w=5.0, h=5.0):
    a, b = (cx - w / 2, cx + w / 2) if para_direita else (cx + w / 2, cx - w / 2)
    return [pq(b, cy), pq(a, cy - h / 2), pq(a, cy + h / 2)]
gpoly_tampa = []
for nome, sw, bx, by in BOTOES:
    gpoly_tampa.append([seta(bx, by + BOTAO_R + 9.3, nome != "VOLTAR")])
    # anel gravado em volta do furo, para destacar o botão
    gpoly_tampa.append([[pq(bx + r * math.cos(k * math.pi / 18), by + r * math.sin(k * math.pi / 18)) for k in range(36)]
                        for r in (BOTAO_R + 1.4, BOTAO_R + 0.6)])   # anel gravado fora do furo e do anel de borracha (par-ímpar)
peca("tampa", "Tampa (LCD e botões)", "MDF", ret_chapa(), furos_tampa, grav=grav_tampa, marc=marc_tampa, gpoly=gpoly_tampa,
     place=place_chapa(H_TOTAL), explode=(0, 0, 55), cor="#d4ae84")

# --- PAREDES
def furos_parede(nome):
    L, ft, ufn, o, ex, en = PAREDES[nome]
    f = []
    # rasgos das espigas do deck
    for c in (DECK_TABS_X if ft else DECK_TABS_Y):
        u = ufn(c, c)
        e = DECK_FOLGA / 2
        f.append(rect(u - TAB_W / 2 - e, Z_DECK - e, u + TAB_W / 2 + e, Z_DECK + T + e))
    return f

gr = {k: [] for k in PAREDES}
fp = {k: furos_parede(k) for k in PAREDES}
# fundo: USB do ESP32 (gravar o firmware sem abrir)
u = PAREDES["fundo"][2](ESP_USB_X, 0)
fp["fundo"].append(rect(u - ESP_USB_FURO[0] / 2, Z_ESP_USB - ESP_USB_FURO[1] / 2, u + ESP_USB_FURO[0] / 2, Z_ESP_USB + ESP_USB_FURO[1] / 2))
gr["fundo"].append({"txt": "USB ESP32", "p": (u, Z_ESP_USB + ESP_USB_FURO[1] / 2 + 3), "h": 3.2})
# direita: USB-C de carga do IP2326, que agora fica no andar da placa
u = PAREDES["direita"][2](0, IP_USB[0])
fp["direita"].append(rect(u - 6.25, IP_USB[1] - 3.5, u + 6.25, IP_USB[1] + 3.5))
gr["direita"].append({"txt": "CARGA", "p": (u, IP_USB[1] + 6), "h": 3.2})
# direita: só ventilação alta (a chave da bateria foi para dentro, no andar da placa)
# esquerda: furo da antena Wi-Fi externa
u = PAREDES["esquerda"][2](0, WIFI_EXT["y"])
fp["esquerda"].append(circ(u, WIFI_EXT["z"], WIFI_EXT["furo"]))
gr["esquerda"].append({"txt": "WI-FI", "p": (u, WIFI_EXT["z"] + 8), "h": 3.2})
for i in range(5):                      # direita: na altura do ESP32
    uu = PAREDES["direita"][2](0, 14 + i * 7)
    fp["direita"].append(rect(uu - 3, 44, uu, 60))
# esquerda: lacre + ventilação do LM2596 (agora no andar da placa, na frente)
for y in LACRE_Y:
    fp["esquerda"].append(circ(PAREDES["esquerda"][2](0, y), Z_LACRE, LACRE_FURO))
gr["esquerda"].append({"txt": "LACRE", "p": (PAREDES["esquerda"][2](0, sum(LACRE_Y) / 2), Z_LACRE + 6), "h": 3.2})
for i in range(4):
    uu = PAREDES["esquerda"][2](0, 80) + i * 5
    fp["esquerda"].append(rect(uu, 34, uu + 3, 46))
# frente: grade de ventilação baixa (bateria), com as fendas desviando dos rasgos em T dos parafusos de baixo
for uu in (26, 31, 47, 51, 55, 59, 77, 82):
    fp["frente"].append(rect(uu, 9, uu + 3, 21))

nomes_par = {"frente": "Parede da frente (guará e caranguejo)", "fundo": "Parede do fundo (USB do ESP32)",
             "direita": "Parede direita (carga e ventilação)", "esquerda": "Parede esquerda (lacre e Wi-Fi)"}
exp_par = {"frente": (0, 45, 0), "fundo": (0, -45, 0), "direita": (45, 0, 0), "esquerda": (-45, 0, 0)}
# ---------------------------------------------------------------- desenhos gravados na parede da frente
# Guará (mascote do logo do projeto, src/frontend/public/logo-guaratracking.svg) e um caranguejo, lado a lado.
# Gravação preenchida (camada GRAVACAO). As áreas NÃO se sobrepõem: o laser preenche em par-ímpar e
# sobreposição viraria buraco. Detalhes claros (olhos, sorriso) são furos dentro da área queimada.
def _bezier(p0, p1, p2, p3, n=10):
    return [tuple((1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t * t * p2[i] + t ** 3 * p3[i] for i in (0, 1))
            for t in (k / n for k in range(1, n + 1))]

def _svg_path(d):
    """M/L/C/Z absolutos (o que o logo usa) -> lista de pontos."""
    import re as _re
    tk = _re.findall(r"[MLCZ]|-?[\d.]+", d)
    pts, i, cmd, cur = [], 0, None, (0.0, 0.0)
    while i < len(tk):
        if tk[i] in "MLCZ":
            cmd = tk[i]; i += 1
            if cmd == "Z":
                continue
        if cmd in ("M", "L"):
            cur = (float(tk[i]), float(tk[i + 1])); pts.append(cur); i += 2
        elif cmd == "C":
            c = [float(v) for v in tk[i:i + 6]]; i += 6
            pts += _bezier(cur, (c[0], c[1]), (c[2], c[3]), (c[4], c[5])); cur = (c[4], c[5])
    return pts

def _circulo(cx, cy, r, n=24, rev=False):
    pts = [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    return pts[::-1] if rev else pts

def _grosso(linha, w):
    """polilinha -> contorno de largura w (junta em meia-esquadria)"""
    esq, dirt = [], []
    for i, (x, y) in enumerate(linha):
        if i == 0:
            dx, dy = linha[1][0] - x, linha[1][1] - y
        elif i == len(linha) - 1:
            dx, dy = x - linha[i - 1][0], y - linha[i - 1][1]
        else:
            d1 = (x - linha[i - 1][0], y - linha[i - 1][1]); d2 = (linha[i + 1][0] - x, linha[i + 1][1] - y)
            n1, n2 = math.hypot(*d1), math.hypot(*d2)
            dx, dy = d1[0] / n1 + d2[0] / n2, d1[1] / n1 + d2[1] / n2
        n = math.hypot(dx, dy); nx, ny = -dy / n, dx / n
        f = 1.0
        if 0 < i < len(linha) - 1:
            d1 = (x - linha[i - 1][0], y - linha[i - 1][1]); n1 = math.hypot(*d1)
            f = 1 / max(0.35, abs(nx * (-d1[1] / n1) + ny * (d1[0] / n1)))
        esq.append((x + nx * w / 2 * f, y + ny * w / 2 * f)); dirt.append((x - nx * w / 2 * f, y - ny * w / 2 * f))
    return esq + dirt[::-1]

def _corta_x(poly, xmin):
    """recorta o polígono no semiplano x >= xmin (Sutherland-Hodgman)"""
    out = []
    for i in range(len(poly)):
        a, b = poly[i - 1], poly[i]
        ia, ib = a[0] >= xmin, b[0] >= xmin
        if ia != ib:
            t = (xmin - a[0]) / (b[0] - a[0]); out.append((xmin, a[1] + t * (b[1] - a[1])))
        if ib:
            out.append(b)
    return out

def desenho_guara(u0, v0, altura):
    """mascote do logo: corpo, base, bico, pernas e olhos (furos). (u0, v0) = canto de baixo à esquerda."""
    s = altura / (74.4 + 1.5 - 3.9)
    T_ = lambda pts: [(u0 + (x - 3.46) * s, v0 + (74.4 + 1.5 - y) * s) for x, y in pts]
    corpo = _svg_path("M7.04 47.70L7.04 19.44C7.04 18.42 7.14 17.41 7.34 16.41C7.54 15.41 7.83 14.44 8.22 13.49C8.61 12.55 9.09 11.66 9.66 10.81"
                      "C10.22 9.96 10.87 9.18 11.59 8.45C12.31 7.73 13.09 7.09 13.94 6.52C14.79 5.96 15.69 5.48 16.63 5.09C17.57 4.70 18.54 4.40 19.54 4.20"
                      "C20.54 4.00 21.55 3.90 22.57 3.90C23.59 3.90 24.60 4.00 25.60 4.20C26.60 4.40 27.57 4.70 28.52 5.09C29.46 5.48 30.35 5.96 31.20 6.52"
                      "C32.05 7.09 32.83 7.73 33.55 8.45C34.28 9.18 34.92 9.96 35.49 10.81C36.05 11.66 36.53 12.55 36.92 13.49C37.31 14.44 37.61 15.41 37.81 16.41"
                      "C38.00 17.41 38.10 18.42 38.10 19.44L38.10 47.70Z")
    base = _svg_path("M5.84 48.11L39.30 48.11C40.62 48.11 41.69 49.18 41.69 50.50L41.69 52.29C41.69 53.61 40.62 54.68 39.30 54.68L5.84 54.68"
                     "C4.52 54.68 3.46 53.61 3.46 52.29L3.46 50.50C3.46 49.18 4.52 48.11 5.84 48.11Z")
    bico = _corta_x(_svg_path("M34.52 15.85C47.66 16.45 55.43 30.19 54.83 49.31C51.84 33.77 45.87 26.01 35.71 24.81L34.52 15.85Z"), 38.6)
    olhos = [_circulo(18.39, 15.85, 2.6, rev=True), _circulo(27.95, 15.85, 2.6, rev=True)]
    pernas = [_grosso([(16.60, 55.2), (16.60, 74.40)], 2.99), _grosso([(28.55, 55.2), (28.55, 61.25), (33.32, 66.03), (33.32, 74.40)], 2.99)]
    g = [[T_(corpo)] + [T_(o) for o in olhos], [T_(base)], [T_(bico)]] + [[T_(p)] for p in pernas]
    return g, (55.0 - 3.46) * s

def desenho_caranguejo(cx, cy, esc=1.0):
    """caranguejo original: carapaça com olhos e sorriso vazados, 2 garras (1º par) e 4 pares de patas de andar."""
    P = lambda pts: [(cx + x * esc, cy + y * esc) for x, y in pts]
    rx, ry = 10.0, 6.5
    corpo = [(rx * math.cos(2 * math.pi * k / 40), ry * math.sin(2 * math.pi * k / 40)) for k in range(40)]
    olhos = [_circulo(-3.6, 1.6, 1.5, 16, rev=True), _circulo(3.6, 1.6, 1.5, 16, rev=True)]
    pupilas = [[_circulo(-3.3, 1.9, 0.65, 12)], [_circulo(3.9, 1.9, 0.65, 12)]]
    a0, a1 = math.radians(205), math.radians(335)
    sorriso = [(3.6 * math.cos(a0 + (a1 - a0) * k / 12), 0.2 + 3.6 * math.sin(a0 + (a1 - a0) * k / 12)) for k in range(13)]
    sorriso += [(2.7 * math.cos(a1 - (a1 - a0) * k / 12), 0.2 + 2.7 * math.sin(a1 - (a1 - a0) * k / 12)) for k in range(13)]
    g = [[P(corpo)] + [P(o) for o in olhos] + [P(sorriso[::-1])]] + [[P(p[0])] for p in pupilas]
    borda = lambda ang, folga=0.6: ((rx + folga) * math.cos(ang), (ry + folga) * math.sin(ang))
    for lado in (-1, 1):
        # patas: 4 pares de pernas de andar (decápode: 5 pares contando as garras)
        for k, ang in enumerate((2, -20, -42, -64)):
            a = math.radians(ang if lado > 0 else 180 - ang)
            x0, y0 = borda(a)
            joelho = (x0 + lado * (3.6 - k * 0.7), y0 + 1.3 - k * 0.45)
            pe = (joelho[0] + lado * (2.4 - k * 0.45), joelho[1] - 4.0 + k * 0.55)
            g.append([P(_grosso([(x0, y0), joelho, pe], 1.05))])
        # braço e garra
        a = math.radians(30 if lado > 0 else 150)
        x0, y0 = borda(a)
        gc = (lado * 13.2, 9.4)
        rg = 3.4
        dirc = (gc[0] - x0, gc[1] - y0); nd = math.hypot(*dirc)
        fim = (gc[0] - dirc[0] / nd * (rg + 1.4), gc[1] - dirc[1] / nd * (rg + 1.4))
        g.append([P(_grosso([(x0, y0), fim], 1.6))])
        # garra: círculo com a "boca" aberta para cima e para fora
        abre = math.radians(62 if lado > 0 else 118)
        meio = math.radians(28)
        garra = [gc]
        for k in range(31):
            t = abre + meio + (2 * math.pi - 2 * meio) * k / 30
            garra.append((gc[0] + rg * math.cos(t), gc[1] + rg * math.sin(t)))
        g.append([P(garra)])
    return g

gp_par = {k: [] for k in PAREDES}
_g_guara, _w_guara = desenho_guara(22.0, 33.5, 27.0)
gp_par["frente"] += _g_guara
gp_par["frente"] += desenho_caranguejo(76.0, 44.0, 1.0)

for nome, (L, ft, ufn, o, ex, en) in PAREDES.items():
    b = BORDAS[nome]
    peca(nome, nomes_par[nome], "MDF", contorno_parede(L, ft, b["baixo"], b["cima"]), fp[nome],
         grav=gr[nome], gpoly=gp_par[nome], place=place_parede(nome), explode=exp_par[nome], cor="#c9a073")

# --- costelas da sela: 4 peças iguais, de pé sob o fundo, formando 2 canais para a cinta
def contorno_costela():
    L = L_Y
    pts = [(0.0, -SELA_H), (SELA_PE, -SELA_H)]
    meia = L / 2 - SELA_PE
    base = math.sqrt(SELA_R ** 2 - meia ** 2)
    n = 24
    for k in range(1, n):
        u = SELA_PE + 2 * meia * k / n
        pts.append((u, -SELA_H + math.sqrt(SELA_R ** 2 - (u - L / 2) ** 2) - base))
    pts += [(L - SELA_PE, -SELA_H), (L, -SELA_H), (L, 0.0)]
    for ut in reversed(SELA_TABS):
        pts += [(ut + TAB_W / 2, 0.0), (ut + TAB_W / 2, T), (ut - TAB_W / 2, T), (ut - TAB_W / 2, 0.0)]
    pts.append((0.0, 0.0))
    return limpa(pts)
SELA_FLECHA = (SELA_R - math.sqrt(SELA_R ** 2 - (L_Y / 2 - SELA_PE) ** 2))
for i, xc in enumerate(COSTELAS_X):
    peca(f"costela{i + 1}", f"Costela da sela {i + 1}", "MDF", contorno_costela(), [],
         grav=[{"txt": "SELA", "p": (L_Y / 2, -SELA_H + SELA_FLECHA + 4.5), "h": 2.4}] if i == 0 else [],
         place={"o": (xc - T / 2, OUT_Y0, 0), "ex": (0, 1, 0), "ey": (0, 0, 1), "en": (1, 0, 0)},
         explode=(0, 0, -60), cor="#b48656")

# --- parafusos M3 dos rasgos em T (posição no mundo: meio da espessura da parede)
PARAFUSOS_TS = []
for lado in ("cima", "baixo"):
    for nome, (L, ft, ufn, o, ex, en) in PAREDES.items():
        for c in BORDAS[nome][lado][1]:
            PARAFUSOS_TS.append((lado, nome, o[0] + ex[0] * c + en[0] * T / 2, o[1] + ex[1] * c + en[1] * T / 2))

# --- gabarito de teste de kerf/espessura (só no DXF)
gab_w, gab_h = 80.0, 22.0
gab_furos, gab_grav = [], []
larg = [T - 0.2, T - 0.1, T, T + 0.1, T + 0.2, T + 0.3]
for i, w in enumerate(larg):
    cx = 8 + i * 12.8
    gab_furos.append(rect(cx - w / 2, 4, cx + w / 2, 14))
    gab_grav.append({"txt": f"{w:.1f}", "p": (cx, 16.5), "h": 2.6})
gabarito = {"id": "gabarito", "nome": "Gabarito de encaixe", "contorno": [(0, 0), (gab_w, 0), (gab_w, gab_h), (0, gab_h)],
            "furos": gab_furos, "grav": gab_grav, "marc": []}
lingueta = {"id": "lingueta", "nome": "Lingueta de teste", "contorno": [(0, 0), (40, 0), (40, 10), (0, 10)],
            "furos": [], "grav": [{"txt": "TESTE", "p": (20, 3.5), "h": 3}], "marc": []}

# ---------------------------------------------------------------- componentes (só 3D)
comps = []
def caixa(nome, grupo, x0, y0, z0, sx, sy, sz, cor, info="", est=False):
    comps.append({"nome": nome, "grupo": grupo, "k": "box", "c": [x0 + sx / 2, y0 + sy / 2, z0 + sz / 2],
                  "s": [sx, sy, sz], "cor": cor, "info": info, "est": est})
def cil(nome, grupo, cx, cy, cz, d, h, eixo, cor, info="", est=False):
    comps.append({"nome": nome, "grupo": grupo, "k": "cyl", "c": [cx, cy, cz], "d": d, "h": h, "eixo": eixo,
                  "cor": cor, "info": info, "est": est})

G_ENE = "BMS, regulador e chave (andar da placa)"
G_BAT, G_PCB, G_TAMPA, G_FIX, G_WIFI, G_FIO, G_EQ = "Andar da bateria", "Placa v18", "Tampa", "Fixação", "Antena Wi-Fi", "Fiação", "Motobomba e fixação"
zb = Z_BASE_TOP
# andar da bateria
caixa("Suporte 2x18650", G_BAT, -1, 1, zb, 77, 41, 2, "#1e1e22", "77 x 41 x 21 mm (conferir no suporte real)", True)
for yc in (11.25, 31.75):
    cil("Célula 18650 Samsung 22P", G_BAT, 37.5, yc, zb + 2 + 9.25, 18.5, 65, "x", "#2f6fd0", "Ø18,5 x 65 mm")
for xe in (-1, 74):
    caixa("Suporte 2x18650", G_BAT, xe, 1, zb, 3, 41, 21, "#1e1e22", "")
zd = Z_DECK + T
# energia no MESMO andar da placa v18: BMS 2S, LM2596 e IP2326, na faixa da frente
lx, ly, lw, ld = LM2596
z_lm = zd + 4                                   # fita dupla face espumada de 4 mm (os pinos soldados ficam no ar)
for fx in (lx + 4, lx + lw - 10):
    caixa("Fita espumada 4 mm (LM2596)", G_ENE, fx, ly + 2, zd, 6, ld - 4, 4, "#e8e4d8", "fita dupla face espumada: isola os pinos de solda do MDF")
caixa("Regulador LM2596 (HW-411)", G_ENE, lx, ly, z_lm, lw, ld, 1.6, "#1d4fa8",
      "43 x 21 mm, no andar da placa ao lado da v18: fios curtos até J9 (entrada) e J10 (saída 5 V)")
caixa("Indutor LM2596", G_ENE, lx + 17, ly + 3, z_lm + 1.6, 12, 12, 7, "#3a3a3a", "")
cil("Capacitor LM2596", G_ENE, lx + 7, ly + 11, z_lm + 1.6 + 5.5, 8, 11, "z", "#222", "")
cil("Potenciômetro de ajuste", G_ENE, lx + 36, ly + 5, z_lm + 1.6 + 4, 7, 8, "z", "#2a63c7", "dá para ajustar os 5,0 V só tirando a tampa")
bx_, by_, bw_, bd_ = BMS
caixa("Proteção BMS 2S", G_ENE, bx_, by_, zd + 1, bw_, bd_, 3.5, "#2b6a3a",
      "45 x 18 x 3,5 mm (estimado: medir o módulo comprado), colado com fita dupla face no andar da placa; fios curtos até o J8", True)
ix, iy, il, iw = IP2326
for fx in (ix + 3, ix + il - 13):
    caixa("Fita dupla face %.0f mm (IP2326)" % IP_FITA, G_ENE, fx, iy + 2, zd, 6, iw - 4, IP_FITA, "#e8e4d8", "")
caixa("Carregador IP2326", G_ENE, ix, iy, zd + IP_FITA, il, iw, 1.6, "#2b2b6a",
      "25 x 20 mm (estimado), no andar da placa com o USB-C encostado no recorte CARGA da parede direita", True)
caixa("USB-C do IP2326", G_ENE, IN_X1 - 7.5, IP_USB[0] - 4.5, IP_USB[1] - 1.6, 7.4, 9, 3.2, "#bfc3c9", "")
# fios de potência: sobem do andar da bateria pelo rasgo da frente do andar até o BMS
for cor, x_ in (("#d42a2a", 44.0), ("#1a1a1a", 50.0), ("#3a7bd5", 56.0)):
    comps.append({"nome": "Fios das células até o BMS", "grupo": G_FIO, "k": "tubo", "d": 1.6, "cor": cor,
                  "pts": [[x_, 44, zb + 12], [x_, 95, zb + 14], [x_, 104, zd - 4], [x_, 104.2, zd + 3], [x_, by_ + bd_ - 2, zd + 4.6]],
                  "info": "B-, B+ e o ponto médio (BM) do pack sobem pelo rasgo aberto na frente do andar até o BMS (entram pela lateral, já soldados)"})
for cor, dy in (("#d42a2a", 0.0), ("#1a1a1a", 3.0)):
    comps.append({"nome": "Fios do IP2326 até o BMS", "grupo": G_FIO, "k": "tubo", "d": 1.4, "cor": cor,
                  "pts": [[ix + 2, iy + 8 + dy, zd + 6.2], [ix - 4, iy + 2 + dy, zd + 7], [bx_ + bw_ - 4, by_ + bd_ - 3 - dy, zd + 4.8]],
                  "info": "saída do carregador até o BMS, no mesmo andar"})
# antena Wi-Fi externa na parede esquerda (medida real, dobrada em L)
we = WIFI_EXT
xw = OUT_X0
cil("Antena Wi-Fi: conector SMA de painel", G_WIFI, xw - we["base_l"] / 2, we["y"], we["z"], we["base_d"], we["base_l"], "x", "#c9ccd1",
    "furo de %.1f mm na parede esquerda" % we["furo"])
cil("Antena Wi-Fi: base e articulação", G_WIFI, xw - we["base_l"] - (we["saida"] - we["base_l"] - we["d"]) / 2, we["y"], we["z"], we["d"],
    we["saida"] - we["base_l"] - we["d"], "x", "#1b1b1f", "parte da antena que rosqueia no SMA até a dobra")
cil("Antena Wi-Fi: porca interna", G_WIFI, IN_X0 + 1, we["y"], we["z"], we["base_d"] + 1, 2, "x", "#a0a4aa", "")
h_haste = we["comp"] - (we["saida"] - we["d"])        # parte que sobe depois da dobra
cil("Antena Wi-Fi externa", G_WIFI, xw - we["saida"] + we["d"] / 2, we["y"], we["z"] - we["d"] / 2 + h_haste / 2, we["d"], h_haste, "z", "#1b1b1f",
    "antena 2,4 GHz dobrada em L: sai %.1f mm da parede e sobe %.1f mm (reta: %.2f mm, Ø%.2f)" % (we["saida"], h_haste, we["comp"], we["d"]))
comps.append({"nome": "Antena Wi-Fi: cabo IPEX até o ESP32", "grupo": G_WIFI, "k": "tubo", "d": 1.4, "cor": "#202020",
              "pts": [[IN_X0 + 2, we["y"], we["z"]], [8, we["y"] + 2, we["z"] + 2], [26, 44, 55.0], [WIFI_ANT[0] + 6, WIFI_ANT[2] - 2, Z_ESP_PCB + PCB_T + 3.3]],
              "info": "cabo IPEX/u.FL para SMA: exige um ESP32 com conector de antena (ex.: WROOM-32U)"})
# placa
zp = Z_PCB
caixa("Placa v18", G_PCB, 0, 0, zp, 96, 74, PCB_T, "#c07a3a", "96 x 74 x 1,6 mm, face única")
zt = zp + PCB_T
for nome, x in (("J1 (ESP32)", 32), ("J2 (ESP32)", 57.4)):
    # pinos do DevKitC: plástico de 2,5 mm (mais o soquete fêmea, se houver) entre a placa v18 e o DevKitC
    caixa(nome, G_PCB, x - 1.27, 9 - 1.27, zt, 2.54, 19 * 2.54, ESP_SOQUETE + 2.5, "#151515",
          "barra fêmea 1x19 + pinos do DevKitC" if ESP_SOQUETE else "pinos do DevKitC soldados direto na placa, sem soquete")
caixa("ESP32 DevKitC 38 pinos", G_PCB, ESP_USB_X - 14, 2, Z_ESP_PCB, 28, 55, PCB_T, "#16161a", "55 x 28 mm, USB para a parede do fundo")
caixa("Módulo ESP32-WROOM", G_PCB, ESP_USB_X - 9, 31, Z_ESP_PCB + PCB_T, 18, 25.5, 3.1, "#b8bcc2", "")
caixa("USB do ESP32", G_PCB, ESP_USB_X - 4, 1, Z_ESP_PCB + PCB_T, 8, 6, 3, "#c9ccd1", "")
def header(nome, x, y, n, rot=False, dupont=True):
    sx, sy = (n * 2.54, 2.54) if rot else (2.54, n * 2.54)
    x0 = x - 1.27
    y0 = y - 1.27
    caixa(nome, G_PCB, x0, y0, zt, sx, sy, 8.5, "#1a1a1a", f"{n} pinos macho + conector dupont")
    if dupont:
        caixa(nome + " (dupont)", G_PCB, x0, y0, zt + 8.5 - 6, sx, sy, 14, "#3b3b3b", "conector do fio: ~14 mm acima da barra")
header("J3 LCD I2C", 84, 41, 4)
header("J4 GNSS", 8, 67, 4, rot=True)
header("J6 buzzer", 8, 19, 2)
header("J7 lacre", 53, 63, 2)
# J8 e J9 ficam colados na KCD11 (o corpo de 13 mm invade ~0,8 mm a barra de pinos de cada um):
# sem barra de pinos; os fios são soldados direto nos pads, pelo lado do cobre (embaixo da placa)
for nome_j, xj in (("J8 bateria", 69.0), ("J9 regulador", 83.0)):
    for k in range(2):
        cil(f"{nome_j} (pad com fio soldado)", G_PCB, xj, 63 + 2.54 * k, Z_PCB - 0.3, 2.4, 0.6, "z", "#c9ccd1",
            "sem barra de pinos: a KCD11 ocupa o lugar dela. Solde o fio direto no pad, por baixo da placa")
header("J10 5 V", 89, 27, 2)
# SW4: chave de balancim KCD11-101 soldada direto na placa (2 terminais a 5,6 mm), acesso tirando a tampa
caixa("Chave da bateria KCD11-101 (corpo)", G_PCB, SW4[0] - 6.5, SW4[1] - 4.35, zt, 13, 8.7, 11.5, "#111",
      "soldada no SW4 da placa; liga e desliga a bateria entre J8 e J9. Fica dentro da caixa: tire a tampa para ligar")
caixa("Chave da bateria KCD11-101 (moldura)", G_PCB, SW4[0] - 7.5, SW4[1] - 5.25, zt + 11.5, 15, 10.5, 2, "#111", "")
caixa("Chave da bateria KCD11-101 (tecla)", G_PCB, SW4[0] - 5, SW4[1] - 3.25, zt + 13.5, 10, 6.5, 4, "#c42a22", "")
# fios do J8 (BMS) e do J9 (entrada do LM2596): saem por baixo da placa e correm no vão de 6 mm até a faixa da frente
zf = Z_PCB - 1.2
for k, cor in enumerate(("#d42a2a", "#1a1a1a")):
    comps.append({"nome": "Fios do J8 até o BMS (por baixo da placa)", "grupo": G_FIO, "k": "tubo", "d": 1.4, "cor": cor,
                  "pts": [[69.0, 63 + 2.54 * k, Z_PCB], [69.0 - 2 * k, 66 + 2.54 * k, zf], [68.0 - 2 * k, 75.5, zf], [70.0 - 2 * k, 79, Z_DECK + T + 4.6]],
                  "info": "soldados no pad do J8 pelo lado do cobre"})
    comps.append({"nome": "Fios do J9 até o LM2596 (por baixo da placa)", "grupo": G_FIO, "k": "tubo", "d": 1.4, "cor": cor,
                  "pts": [[83.0, 63 + 2.54 * k, Z_PCB], [80.0, 68 + 2.54 * k, zf], [40.0, 72 + 1.5 * k, zf], [37.0 - 2 * k, 79, Z_DECK + T + 4 + 2.2]],
                  "info": "soldados no pad do J9 pelo lado do cobre; entrada (IN+, IN-) do LM2596"})
header("J12 divisor", 11, 40, 1, dupont=False)
# SW2 e SW3: botões táteis 6x6 da própria placa (footprint SW_PUSH_6mm do KiCad); os push buttons da tampa vão em paralelo
for nome_sw, cx_, cy_ in (("SW2 AVANÇAR (botão tátil 6x6)", 13.25, 29.25), ("SW3 VOLTAR (botão tátil 6x6)", 75.25, 21.25)):
    caixa(nome_sw, G_PCB, cx_ - 3, cy_ - 3, zt, 6, 6, 3.5, "#2a2a2a",
          "botão tátil da placa (posição do KiCad v18); o botão da tampa é ligado em paralelo nos mesmos pads")
    cil(nome_sw, G_PCB, cx_, cy_, zt + 3.5 + 0.75, 3.5, 1.5, "z", "#3a3a3a", "")
# reservados ao módulo 4G opcional: ficam VAZIOS na montagem (manual, 2.x); o volume serve para conferir o espaço
comps.append({"nome": "C2 1000 µF 16 V (reservado ao 4G, fica vazio)", "grupo": G_PCB, "k": "cyl", "c": [60.0, 65.6, zt + 10],
              "d": 10, "h": 20, "eixo": "z", "cor": "#2a3f8f", "alpha": 0.35,
              "info": "eletrolítico Ø10 x 20 mm, só se o módulo 4G for montado; na montagem padrão fica vazio"})
comps.append({"nome": "J11 módulo 4G A7670SA (reservado, fica vazio)", "grupo": G_PCB, "k": "box",
              "c": [18.9 + 7.62, 68.4, zt + 4.25], "s": [7 * 2.54, 2.54, 8.5], "cor": "#1a1a1a", "alpha": 0.35,
              "info": "barra de 7 pinos do 4G opcional; na montagem padrão fica vazia"})
# SW1 (ON/OFF): botão tátil 6x6 soldado na placa, dentro da caixa (acesso abrindo a tampa)
caixa("SW1 ON/OFF (botão tátil 6x6)", G_PCB, 72.25, 30.25, zt, 6, 6, 3.5, "#2a2a2a",
      "fica dentro da caixa: tire a tampa para apertar")
cil("SW1 ON/OFF (botão tátil 6x6)", G_PCB, 75.25, 33.25, zt + 3.5 + 0.75, 3.5, 1.5, "z", "#3a3a3a", "")
# R e C estão girados 180° no KiCad: o pad 2 fica à DIREITA do ponto de origem
for nome, x0, y in (("R2 100k", 16.0, 40), ("R3 33k", 16.0, 46), ("R1 1k", 38.5, 63)):
    cil(nome, G_PCB, x0 + 5.08, y, zt + 1.3, 2.5, 6.3, "x", "#d6b98a", "resistor axial, passo 10,16 mm")
for nome, x0, y in (("C3 100n", 21.16, 52), ("C1 100n", 38.5, 67)):
    caixa(nome, G_PCB, x0 + 1, y - 1.25, zt, 3, 2.5, 5, "#e0a030", "capacitor cerâmico, passo 5 mm")
# tampa
zl = Z_LID
caixa("LCD 16x2 (placa)", G_TAMPA, LCD_C[0] - 40, LCD_C[1] - 18, zl - 4 - PCB_T, 80, 36, PCB_T, "#1f6b3a", "80 x 36 mm, espaçadores de 4 mm")
caixa("LCD 16x2 (moldura)", G_TAMPA, LCD_C[0] - 35.6, LCD_C[1] - 12.1, zl - 4, 71.2, 24.2, 7, "#111", "moldura 71,2 x 24,2 x 7 mm: fica rente à tampa")
caixa("LCD 16x2 (vidro)", G_TAMPA, LCD_C[0] - 32.3, LCD_C[1] - 8.2, zl + 2.95, 64.6, 16.4, 0.1, "#7fc84a", "área visível 64,6 x 16,4 mm")
caixa("Módulo I2C PCF8574", G_TAMPA, LCD_C[0] - 40, LCD_C[1] - 18, zl - 4 - PCB_T - 11.5, 42, 19, 11.5, "#1d4fa8", "atrás do LCD, 11,5 mm com a barra")
# barra de 4 pinos do I2C sai pela ponta esquerda, na horizontal; os fios são soldados direto nela (sem dupont)
z_i2c_pinos = zl - 4 - PCB_T - 11.5 + 2.5
caixa("Pinos do I2C (GND, VCC, SDA, SCL)", G_TAMPA, LCD_C[0] - 40 - 6, LCD_C[1] - 18 + 4.5, z_i2c_pinos - 1.25, 6, 10.2, 2.5, "#d8a93c",
      "barra de 4 pinos na horizontal: solde os fios direto nela; dupont reto (14 mm) não cabe até a parede")
caixa("Fios do I2C soldados", G_FIO, LCD_C[0] - 40 - 6 - 8, LCD_C[1] - 18 + 4.5, z_i2c_pinos - 1.25, 8, 10.2, 2.5, "#e0362c",
      "8 mm para solda e curva do fio até a parede")
for nome, sw, bx, by in BOTOES:
    cil(f"Botão {nome} push button ({sw})", G_TAMPA, bx, by, zl - 2 - 7.5, 12, 15, "z", "#151515",
        f"rosca de 12 mm abaixo da tampa (comprimento estimado); fios até os pads do {sw}")
    cil(f"Botão {nome} (anel de borracha)", G_TAMPA, bx, by, H_TOTAL + 1, BOTAO_ANEL, 2, "z", "#151515",
        "anel medido: 14,40 mm")
    cil(f"Botão {nome} (capa)", G_TAMPA, bx, by, H_TOTAL + 4, 9.5, 4, "z", "#d23a2a", "")
    cil(f"Botão {nome} (porca)", G_TAMPA, bx, by, zl - 1, 15, 2, "z", "#a0a4aa", "")
# conector IPEX do ESP32 com antena externa (WROOM-32U), na ponta do módulo
ax0, ax1, ay0, ay1 = WIFI_ANT
caixa("Antena Wi-Fi: conector IPEX no ESP32", G_WIFI, ax0 + 4.5, ay0 - 3.5, Z_ESP_PCB + PCB_T + 3.1, 3, 3, 1.2, "#d8c070",
      "conector u.FL/IPEX do ESP32-WROOM-32U (posição aproximada)")
cil("Buzzer", G_TAMPA, BUZZER[0], BUZZER[1], zl - 4.75, 12, 9.5, "z", "#141414", "Ø12 x 9,5 mm, colado sob a grade")
aL, aW, aH = ANT_DIM
caixa("Antena GNSS", G_TAMPA, ANTENA[0] - aL / 2, ANTENA[1] - aW / 2, zl - aH, aL, aW, aH - 1.0, "#d9c48a",
      "plaquinha com chip cerâmico, medida %.2f x %.2f x %.2f mm (com 1 mm de margem; a altura é a maior medida, com folga); chip virado para a tampa, fita dupla face no retângulo marcado; o cabo sai pela ponta" % (aL, aW, aH))
caixa("Antena GNSS (cerâmica)", G_TAMPA, ANTENA[0] - aL / 2 + 1, ANTENA[1] - aW / 2 + 0.75, zl - 1.0, aL - 2, aW - 1.5, 1.0, "#efe6cf", "")
gx0, gy0, gw, gd = GNSS_MOD
z_mod_top = zl - 4 - PCB_T                     # colado atrás da placa do LCD, fora do módulo I2C
caixa("Módulo GNSS ATGM336H-5N (placa)", G_TAMPA, gx0, gy0, z_mod_top - 1.6, gw, gd, 1.6, "#2a5a9a",
      "plaquinha medida: %.2f x %.2f x %.2f mm (com 1 mm de margem); colada atrás do LCD com fita dupla face" % (gw, gd, GNSS_H))
caixa("Módulo GNSS ATGM336H-5N (chip)", G_TAMPA, gx0 + 1.5, gy0 + 1.8, z_mod_top - GNSS_H, 10.1, 9.7, GNSS_H - 1.6, "#c9ccd1", "")
caixa("Módulo GNSS ATGM336H-5N (IPEX)", G_TAMPA, gx0 + gw - 4, gy0 + gd - 4, z_mod_top - 1.6 - 1.2, 3, 3, 1.2, "#d8c070", "")
# cabo IPEX 1.3 da antena até o módulo
comps.append({"nome": "Cabo IPEX da antena", "grupo": G_TAMPA, "k": "tubo", "d": 1.4, "cor": "#202020",
              "pts": [[gx0 + gw - 2.5, gy0 + gd - 2.5, z_mod_top - 3.2], [gx0 + gw + 2, gy0 + gd + 6, z_mod_top - 6],
                      [ANTENA[0] - ANT_DIM[0] / 2 - 8, ANTENA[1] - 2, zl - 7], [ANTENA[0] - ANT_DIM[0] / 2 + 0.5, ANTENA[1], zl - 3]],
              "info": "IPEX 1.3; conferir o comprimento do cabo (~70 mm de trajeto)"})
# fixação
for x, y in PCB_HOLES:
    cil("Espaçador M3 x 6 (nylon)", G_FIX, x, y, Z_DECK + T + 3, 5.5, 6, "z", "#e8e4d8", "")
    cil("Parafuso M3 (placa)", G_FIX, x, y, Z_DECK - 2, 5.5, 2, "z", "#9aa0a6", "")
for dx in (-37.5, 37.5):
    for dy in (-15.5, 15.5):
        cil("Espaçador M3 x 4 (LCD)", G_FIX, LCD_C[0] + dx, LCD_C[1] + dy, zl - 2, 5.5, 4, "z", "#e8e4d8", "")
        cil("Parafuso M3 x 12 (LCD)", G_FIX, LCD_C[0] + dx, LCD_C[1] + dy, H_TOTAL + 1, 5.5, 2, "z", "#9aa0a6", "")
# parafusos M3 x 12 dos rasgos em T: cabeça na face de fora da tampa / do fundo, porca presa na parede
for lado, nome, xs_, ys_ in PARAFUSOS_TS:
    cima = lado == "cima"
    face = H_TOTAL if cima else 0.0
    sinal = -1 if cima else 1                       # para onde a haste entra
    onde = "tampa" if cima else "fundo"
    da = "da tampa" if cima else "do fundo"
    cil(f"Parafuso M3 x 12 Allen (T-slot {da}, parede {nome})", G_FIX, xs_, ys_, face - sinal * 1.5, 5.5, 3.0, "z", "#9aa0a6",
        f"passa {'pela' if cima else 'pelo'} {onde} e entra no rasgo em T da parede {nome}")
    cil(f"Haste M3 (T-slot {da})", G_FIX, xs_, ys_, face + sinal * TS_PARAFUSO_L / 2, 3.0, TS_PARAFUSO_L, "z", "#b8bcc2", "")
    z_porca = (Z_LID - TS_PORCA_V - TS_PORCA_H / 2) if cima else (T + TS_PORCA_V + TS_PORCA_H / 2)
    cil(f"Porca M3 (T-slot {da})", G_FIX, xs_, ys_, z_porca, 6.3, 2.4, "z", "#8a8f96", "presa no alojamento da parede")
# ---------------------------------------------------------------- motobomba (medidas ESTIMADAS)
# Motobomba centrífuga monobloco de ~2 cv. A carcaça do motor tem Ø2*SELA_R, então a sela assenta nela.
# Tudo aqui é parametrizado em BOMBA: troque pelas medidas da bomba real.
BOMBA = {"x0": -80.0, "x1": 150.0,          # carcaça do motor (eixo em x)
         "aleta_h": 5.0, "aleta_ang": (105, 255, 10),   # aletas só na metade de baixo (a sela fica em cima, lisa)
         "vent_l": 55.0, "vent_d": 150.0,     # tampa do ventilador
         "lant_l": 30.0, "lant_d": 130.0,     # lanterna (motor -> bomba)
         "vol_l": 70.0, "vol_d": 210.0,       # caracol (voluta)
         "suc_d": 65.0, "suc_l": 44.0, "fl_suc": 125.0,     # sucção axial
         "rec_d": 55.0, "rec_h": 90.0, "fl_rec": 115.0,     # recalque para cima
         "anel_x": -40.0, "anel_r": 14.0, "anel_fio": 6.0,  # olhal de içamento (anel do lacre)
         "base_z": -192.0, "base_t": 10.0}
B = BOMBA
z_tubo = -SELA_H + SELA_FLECHA - SELA_R      # eixo do motor
yc_tubo = OUT_Y0 + L_Y / 2
R_M = SELA_R
z_topo_motor = z_tubo + R_M
EST = "medida estimada: conferir na motobomba real"
xm = (B["x0"] + B["x1"]) / 2
cil("Motobomba: carcaça do motor", G_EQ, xm, yc_tubo, z_tubo, 2 * R_M, B["x1"] - B["x0"], "x", "#3c6f9e",
    "motor elétrico Ø%.0f x %.0f mm; a sela da caixa assenta aqui (raio %.0f mm). %s" % (2 * R_M, B["x1"] - B["x0"], SELA_R, EST), True)
a0, a1, da = B["aleta_ang"]
for ang in range(a0, a1 + 1, da):
    a_ = math.radians(ang)
    ra = R_M + B["aleta_h"] / 2
    yy, zz = yc_tubo + ra * math.sin(a_), z_tubo + ra * math.cos(a_)
    comps.append({"nome": "Motobomba: aletas de refrigeração", "grupo": G_EQ, "k": "tubo", "d": B["aleta_h"], "cor": "#36668f",
                  "pts": [[B["x0"] + 4, yy, zz], [B["x1"] - 4, yy, zz]], "info": "aletas só embaixo e nos lados; o topo fica liso para a sela"})
cil("Motobomba: tampa traseira", G_EQ, B["x0"] - 4, yc_tubo, z_tubo, 2 * R_M + 6, 8, "x", "#335f88", "")
cil("Motobomba: tampa do ventilador", G_EQ, B["x0"] - 8 - B["vent_l"] / 2, yc_tubo, z_tubo, B["vent_d"], B["vent_l"], "x", "#2b2f36",
    "capa do ventilador de refrigeração; não tape a entrada de ar", True)
cil("Motobomba: grade do ventilador", G_EQ, B["x0"] - 8 - B["vent_l"] - 0.5, yc_tubo, z_tubo, B["vent_d"] - 14, 1, "x", "#555b63", "")
cil("Motobomba: tampa dianteira", G_EQ, B["x1"] + 4, yc_tubo, z_tubo, 2 * R_M + 6, 8, "x", "#335f88", "")
xl = B["x1"] + 8
cil("Motobomba: lanterna", G_EQ, xl + B["lant_l"] / 2, yc_tubo, z_tubo, B["lant_d"], B["lant_l"], "x", "#4a5560", "", True)
xv = xl + B["lant_l"]
cil("Motobomba: caracol (voluta)", G_EQ, xv + B["vol_l"] / 2, yc_tubo, z_tubo, B["vol_d"], B["vol_l"], "x", "#56606b",
    "corpo da bomba em ferro fundido, Ø%.0f x %.0f mm. %s" % (B["vol_d"], B["vol_l"], EST), True)
xs = xv + B["vol_l"]
cil("Motobomba: sucção", G_EQ, xs + B["suc_l"] / 2, yc_tubo, z_tubo, B["suc_d"], B["suc_l"], "x", "#56606b", "entrada axial", True)
cil("Motobomba: flange de sucção", G_EQ, xs + B["suc_l"] + 7, yc_tubo, z_tubo, B["fl_suc"], 14, "x", "#4a5560", "")
xr, yr = xv + B["vol_l"] / 2, yc_tubo + B["vol_d"] / 2 - B["rec_d"] / 2 - 6
cil("Motobomba: recalque", G_EQ, xr, yr, z_tubo + B["rec_h"] / 2 + 40, B["rec_d"], B["rec_h"], "z", "#56606b", "saída tangencial para cima", True)
cil("Motobomba: flange de recalque", G_EQ, xr, yr, z_tubo + B["rec_h"] + 40 + 7, B["fl_rec"], 14, "z", "#4a5560", "")
cil("Motobomba: bujão de escorva", G_EQ, xr, yc_tubo - 40, z_tubo + B["vol_d"] / 2 - 2, 18, 12, "z", "#9aa0a6", "")
# caixa de ligação na lateral (o topo fica livre para a caixa do rastreador)
caixa("Motobomba: caixa de ligação", G_EQ, 25, yc_tubo + R_M - 12, z_tubo - 32, 56, 44, 64, "#335f88",
      "caixa de ligação na lateral do motor (no topo ficaria embaixo da sela)", True)
cil("Motobomba: prensa-cabo", G_EQ, 53, yc_tubo + R_M + 32 + 6, z_tubo - 10, 16, 12, "y", "#1b1b1f", "")
cil("Motobomba: cabo de força", G_EQ, 53, yc_tubo + R_M + 32 + 30, z_tubo - 10, 10, 36, "y", "#1b1b1f", "")
caixa("Motobomba: plaqueta de identificação", G_EQ, 38, yc_tubo - R_M - B["aleta_h"] - 1, z_tubo - 12, 44, 1, 24, "#d0d3d8", "")
# pés e base
zb0 = B["base_z"]
for xp in (B["x0"] + 25, B["x1"] - 25):
    caixa("Motobomba: pé do motor", G_EQ, xp - 15, yc_tubo - 70, zb0, 30, 140, z_tubo - R_M * 0.55 - zb0, "#335f88", "")
caixa("Motobomba: pé da bomba", G_EQ, xv + 10, yc_tubo - 50, zb0, B["vol_l"] - 20, 100, z_tubo - B["vol_d"] / 2 * 0.8 - zb0, "#4a5560", "")
caixa("Motobomba: base metálica", G_EQ, B["x0"] - 75, yc_tubo - 105, zb0 - B["base_t"], xs + B["suc_l"] + 20 - (B["x0"] - 75), 210, B["base_t"],
      "#6d747c", "base de aço onde a motobomba é chumbada. %s" % EST, True)
for xp in (B["x0"] - 55, xs + B["suc_l"] - 5):
    for dy in (-85, 85):
        cil("Motobomba: chumbador", G_EQ, xp, yc_tubo + dy, zb0 + 4, 14, 8, "z", "#9aa0a6", "")
# olhal de içamento no topo do motor: é o "anel" por onde passa o cabo do lacre
xa, ra, fa = B["anel_x"], B["anel_r"], B["anel_fio"]
cil("Anel (olhal de içamento): ressalto", G_EQ, xa, yc_tubo, z_topo_motor + 1, 28, 6, "z", "#3c6f9e", "")
cil("Anel (olhal de içamento): colar", G_EQ, xa, yc_tubo, z_topo_motor + 6, 24, 4, "z", "#b0b5bb", "")
z_anel = z_topo_motor + 8 + ra + fa / 2
comps.append({"nome": "Anel (olhal de içamento M10)", "grupo": G_EQ, "k": "tubo", "fechado": True, "d": fa, "cor": "#b0b5bb",
              "pts": [[xa, yc_tubo + ra * math.cos(math.radians(k * 30)), z_anel + ra * math.sin(math.radians(k * 30))] for k in range(12)],
              "info": "olhal do motor (Ø interno ~%.0f mm). O cabo do lacre passa por dentro dele: tirar a caixa sem cortar o cabo abre o lacre (J7). %s"
                      % (2 * ra - fa, EST), "est": True})
# cabo do lacre: J7 -> furo 1 -> por dentro do anel -> furo 2 -> J7
j7 = [53.0, 63.0, Z_PCB + PCB_T + 8.5 + 7]
pa, pb = LACRE_Y
comps.append({"nome": "Cabo do lacre (aço revestido Ø1,5)", "grupo": G_EQ, "k": "tubo", "d": 1.5, "cor": "#e8c440",
              "pts": [j7, [30, pa, Z_LACRE + 6], [IN_X0 + 2, pa, Z_LACRE], [OUT_X0 - 6, pa, Z_LACRE - 1],
                      [xa + 12, yc_tubo + 8, z_anel + 4], [xa + 4, yc_tubo + 2, z_anel], [xa - 6, yc_tubo, z_anel],
                      [xa - 7, yc_tubo, z_anel + ra + fa / 2 + 4], [xa + 6, yc_tubo, z_anel + ra + fa / 2 + 4],
                      [xa + 14, yc_tubo + 14, z_anel + 8], [OUT_X0 - 6, pb, Z_LACRE + 1], [IN_X0 + 2, pb, Z_LACRE],
                      [30, pb, Z_LACRE + 6], [j7[0] + 2.5, j7[1], j7[2]]],
              "info": "sai pelo furo LACRE da parede esquerda, passa por dentro do anel do motor e volta pelo outro furo até o J7"})
caixa("Selo do lacre (numerado)", G_EQ, xa + 9, yc_tubo + 8, z_anel + 1, 8, 5, 10, "#d62f2f",
      "selo numerado prende as duas pontas do cabo; rompê-lo também abre o lacre")
# cinta: em cima passa sobre o topo liso, embaixo sobre as aletas (desenhada como 3 fios: as bordas e o meio)
for xc in SELA_X:
    for dx in (-(CINTA_W / 2 - 0.8), 0.0, CINTA_W / 2 - 0.8):
        pts = [[xc + dx, OUT_Y1 + 1, -0.8]]
        for ang in (55, 90, 125, 160, 180, 200, 235, 270, 305):
            rr = R_M + 0.8 + (B["aleta_h"] if a0 - 5 <= ang <= a1 + 5 else 0)
            a_ = math.radians(ang)
            pts.append([xc + dx, yc_tubo + rr * math.sin(a_), z_tubo + rr * math.cos(a_)])
        pts.append([xc + dx, OUT_Y0 - 1, -0.8])
        comps.append({"nome": "Cinta de %.0f mm" % CINTA_W, "grupo": G_EQ, "k": "tubo", "fechado": True, "d": 1.6,
                      "cor": "#2f5d8a", "pts": pts,
                      "info": "a volta no motor tem ~%.0f mm. Passa entre o fundo e o motor, no canal de %.0f mm entre duas costelas"
                              % (2 * math.pi * (R_M + B["aleta_h"]) + 20, CANAL)})
    rr = R_M + 0.8 + B["aleta_h"]
    comps.append({"nome": "Fivela da cinta", "grupo": G_EQ, "k": "box", "c": [xc, yc_tubo + rr * 0.98, z_tubo - rr * 0.2 - 4],
                  "s": [CINTA_W + 6, 6, 12], "cor": "#3a3f45", "info": "fica na lateral do motor, longe da caixa"})
# borracha (EVA) colada no arco das costelas
for xc in COSTELAS_X:
    comps.append({"nome": "Borracha EVA 2 mm (sob a sela)", "grupo": G_EQ, "k": "tubo", "d": 2.0, "cor": "#2b2b2b",
                  "pts": [[xc, OUT_Y0 + SELA_PE + (L_Y - 2 * SELA_PE) * k / 12,
                           -SELA_H - 1 + math.sqrt(SELA_R ** 2 - ((L_Y - 2 * SELA_PE) * k / 12 - (L_Y / 2 - SELA_PE)) ** 2) - math.sqrt(SELA_R ** 2 - (L_Y / 2 - SELA_PE) ** 2)]
                          for k in range(13)], "info": "tira de EVA de 2 mm colada no arco: protege a pintura e evita escorregar"})

# deslocamento de cada componente na vista explodida (acompanha a chapa em que está preso)
for c in comps:
    n, z = c["nome"], c.get("c", [0, 0, 70])[2]
    if c["grupo"] == G_BAT:
        c["exp"] = [0, 0, -40]
    elif c["grupo"] == G_ENE:
        c["exp"] = [0, 0, 0]
    elif c["grupo"] == G_PCB:
        c["exp"] = [0, 0, 14]
    elif c["grupo"] == G_EQ:
        c["exp"] = [0, 0, -30] if ("lacre" in n.lower()) else [0, 0, -60]
    elif c["grupo"] == G_FIO:
        c["exp"] = [0, 0, 55] if "I2C" in n else [0, 0, 14]
    elif c["grupo"] == G_WIFI:
        c["exp"] = [-45, 0, 0] if (n.startswith("Antena Wi-Fi:") or n == "Antena Wi-Fi externa") and "cabo" not in n else [0, 0, 14]
    elif c["grupo"] == G_TAMPA:
        c["exp"] = [0, 0, 55]
    elif "LCD" in n:
        c["exp"] = [0, 0, 55]
    elif "placa" in n or "x 6" in n:
        c["exp"] = [0, 0, 14] if "Espaçador" in n else [0, 0, 0]
    elif "T-slot" in n or "Haste" in n:
        c["exp"] = [0, 0, 0] if "Porca" in n else ([0, 0, -40] if z < 38 else [0, 0, 55])
    else:
        c["exp"] = [0, 0, 0]

# ---------------------------------------------------------------- conferência de folgas (caixas alinhadas)
def bbox(c):
    if c["k"] == "box":
        return [(c["c"][i] - c["s"][i] / 2, c["c"][i] + c["s"][i] / 2) for i in range(3)]
    d, h, e = c["d"], c["h"], c["eixo"]
    ext = {"x": (h, d, d), "y": (d, h, d), "z": (d, d, h)}[e]
    return [(c["c"][i] - ext[i] / 2, c["c"][i] + ext[i] / 2) for i in range(3)]

def sobrepoe(a, b, tol=0.05):
    return all(a[i][0] < b[i][1] - tol and b[i][0] < a[i][1] - tol for i in range(3))

volumes_mdf = {
    "fundo": [(OUT_X0, OUT_X1), (OUT_Y0, OUT_Y1), (0, T)],
    "andar da placa": [(IN_X0, IN_X1), (IN_Y0, IN_Y1), (Z_DECK, Z_DECK + T)],
    "tampa": [(OUT_X0, OUT_X1), (OUT_Y0, OUT_Y1), (Z_LID, H_TOTAL)],
    "parede esquerda": [(OUT_X0, IN_X0), (OUT_Y0, OUT_Y1), (0, H_TOTAL)],
    "parede direita": [(IN_X1, OUT_X1), (OUT_Y0, OUT_Y1), (0, H_TOTAL)],
    "parede do fundo": [(OUT_X0, OUT_X1), (OUT_Y0, IN_Y0), (0, H_TOTAL)],
    "parede da frente": [(OUT_X0, OUT_X1), (IN_Y1, OUT_Y1), (0, H_TOTAL)],
}
# peças que atravessam a chapa de propósito
atravessa = {"LCD 16x2 (moldura)": "tampa", "LCD 16x2 (vidro)": "tampa",
             "Antena Wi-Fi: conector SMA de painel": "parede esquerda"}
rel = []
inter = [c for c in comps if c["k"] != "tubo" and c["grupo"] not in (G_FIX, G_WIFI, G_EQ) and "(capa)" not in c["nome"] and "(porca)" not in c["nome"]]
for i, a in enumerate(inter):
    for b in inter[i + 1:]:
        if a["nome"].split(" (")[0] == b["nome"].split(" (")[0]:
            continue
        if sobrepoe(bbox(a), bbox(b)):
            rel.append(f"INTERFERÊNCIA: {a['nome']}  x  {b['nome']}")
for c in inter:
    for nome, vol in volumes_mdf.items():
        if atravessa.get(c["nome"]) == nome:
            continue
        if sobrepoe(bbox(c), vol):
            rel.append(f"INTERFERÊNCIA COM MDF: {c['nome']}  x  {nome}")
# fiação: espaço livre acima de cada conector dupont, até a primeira peça ou a tampa
saidas = []
cand = [c for c in comps if c["k"] != "tubo" and not c.get("zona") and c["grupo"] not in (G_WIFI, G_FIO)]
for d in [c for c in comps if c["nome"].endswith("(dupont)")]:
    b = bbox(d); topo = b[2][1]; livre, quem = Z_LID - topo, "tampa"
    for o in cand:
        if o is d:
            continue
        ob = bbox(o)
        if ob[0][0] < b[0][1] and b[0][0] < ob[0][1] and ob[1][0] < b[1][1] and b[1][0] < ob[1][1] and ob[2][0] >= topo - 0.01:
            if ob[2][0] - topo < livre:
                livre, quem = ob[2][0] - topo, o["nome"]
    saidas.append((d["nome"].replace(" (dupont)", ""), livre, quem))
    if livre < FIO_MIN:
        rel.append(f"FIAÇÃO SEM ESPAÇO: {d['nome']} tem {livre:.1f} mm acima (embaixo de {quem}); precisa de {FIO_MIN:.0f} mm")
    # volume de saída do fio, para o 3D
    comps.append({"nome": "Saída do fio " + d["nome"].replace(" (dupont)", ""), "grupo": G_FIO, "k": "box",
                  "c": [d["c"][0], d["c"][1], topo + FIO_MIN / 2], "s": [d["s"][0] + 1, d["s"][1] + 1, FIO_MIN],
                  "cor": "#e0362c", "alpha": 0.35, "exp": [0, 0, 14], "info": f"{livre:.1f} mm livres acima do conector (limite: {quem})"})
# parede esquerda x fios do I2C
x_fio_i2c = LCD_C[0] - 40 - 6 - 8
if x_fio_i2c < IN_X0:
    rel.append("FIAÇÃO SEM ESPAÇO: fios do I2C batem na parede esquerda")
# folga vertical crítica: LCD/I2C x ESP32
z_esp_topo = Z_ESP_PCB + PCB_T + 3.1
z_i2c_base = Z_LID - 4 - PCB_T - 11.5
z_dupont = Z_PCB + PCB_T + 8.5 + 8
folgas = [
    ("Módulo I2C do LCD acima do ESP32", z_i2c_base - z_esp_topo),
    ("Andar da placa acima das células", Z_DECK - (Z_BASE_TOP + 2 + 18.5)),
    ("Menor espaço acima de um conector dupont (" + min(saidas, key=lambda t: t[1])[0] + ")", min(t[1] for t in saidas)),
    ("Fios soldados do I2C até a parede esquerda", x_fio_i2c - IN_X0),
]

# ---------------------------------------------------------------- arranjo na chapa
def bbox2(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)

GAP, MARG = 4.0, 6.0
pecas_dxf = []
yc = MARG
todas = {p["id"]: p for p in pecas}
linhas = [["fundo", "tampa", "deck"], ["frente", "fundo#", "gabarito"], ["direita", "esquerda", "lingueta", "costela4"],
          ["costela1", "costela2", "costela3"]]
todas["gabarito"] = gabarito
todas["lingueta"] = lingueta
# a parede do fundo tem id "fundo" igual ao da chapa; separa
parede_fundo = [p for p in pecas if p["id"] == "fundo" and p["grupo"] == "MDF" and p["nome"].startswith("Parede")][0]
chapa_fundo = [p for p in pecas if p["id"] == "fundo" and p["nome"].startswith("Fundo")][0]
parede_fundo["id"] = "parede_fundo"
todas["fundo"] = chapa_fundo
todas["fundo#"] = parede_fundo
largura_folha = 0
for linha in linhas:
    xc, alt = MARG, 0
    for pid in linha:
        p = todas[pid]
        x0, y0, x1, y1 = bbox2(p["contorno"])
        pecas_dxf.append((p, xc - x0, yc - y0))
        xc += (x1 - x0) + GAP
        alt = max(alt, y1 - y0)
    largura_folha = max(largura_folha, xc - GAP + MARG)
    yc += alt + GAP
altura_folha = yc - GAP + MARG

# ---------------------------------------------------------------- saída DXF (R12, só LINE/POLYLINE/CIRCLE/TEXT)
CAMADAS = [("CORTE", 1), ("GRAVACAO", 5), ("MARCACAO", 3), ("FOLHA", 8)]

def poly_furo(f, k=K):
    """furo compensado (encolhe k) -> ('poly', pts) ou ('circ', cx, cy, r)"""
    if f["t"] == "circ":
        return ("circ", f["cx"], f["cy"], max(f["r"] - k, 0.05))
    if f["t"] == "poly":
        return ("poly", offset(f["pts"], -k))
    return ("poly", [(f["x0"] + k, f["y0"] + k), (f["x1"] - k, f["y0"] + k), (f["x1"] - k, f["y1"] - k), (f["x0"] + k, f["y1"] - k)])

dxf = []
def g(code, val):
    dxf.append(f"{code}\n{val}")
def ent_poly(pts, camada, fechado=True):
    g(0, "POLYLINE"); g(8, camada); g(66, 1); g(70, 1 if fechado else 0)
    for x, y in pts:
        g(0, "VERTEX"); g(8, camada); g(10, f"{x:.4f}"); g(20, f"{y:.4f}")
    g(0, "SEQEND"); g(8, camada)
def ent_circ(cx, cy, r, camada):
    g(0, "CIRCLE"); g(8, camada); g(10, f"{cx:.4f}"); g(20, f"{cy:.4f}"); g(40, f"{r:.4f}")
_ttf = fonte_ttf.acha_fonte(args.fonte)
FONTE = fonte_ttf.carrega(_ttf) if _ttf else None
if FONTE is None:
    print("AVISO: nenhuma fonte .ttf encontrada; os textos saem como TEXT (muitos lasers ignoram). Use --fonte.")

def ent_txt(x, y, h, txt, camada):
    """texto gravado: contorno fechado das letras (preenchido como as setas); TEXT só se não houver fonte"""
    if FONTE:
        conts = fonte_ttf.texto(FONTE, txt, x, y, h)
        for c in conts:
            ent_poly(c, camada)
        d_ = "".join("M" + " L".join(f"{px:.2f},{-py:.2f}" for px, py in c) + " Z " for c in conts)
        return f'<path d="{d_}" fill="#1f4fe0" fill-rule="evenodd" stroke="none"/>'
    g(0, "TEXT"); g(8, camada); g(10, f"{x:.4f}"); g(20, f"{y:.4f}"); g(40, f"{h:.3f}"); g(1, txt)
    g(72, 1); g(73, 2); g(11, f"{x:.4f}"); g(21, f"{y:.4f}")
    return (f'<text x="{x:.2f}" y="{-y:.2f}" font-size="{h*1.3:.2f}" fill="#1f4fe0" text-anchor="middle" '
            f'dominant-baseline="middle" font-family="Arial">{txt}</text>')

g(0, "SECTION"); g(2, "HEADER"); g(9, "$ACADVER"); g(1, "AC1009"); g(9, "$DWGCODEPAGE"); g(3, "ANSI_1252")
g(9, "$INSUNITS"); g(70, 4); g(9, "$EXTMIN"); g(10, 0); g(20, 0); g(9, "$EXTMAX"); g(10, f"{largura_folha:.2f}"); g(20, f"{altura_folha:.2f}")
g(0, "ENDSEC")
g(0, "SECTION"); g(2, "TABLES"); g(0, "TABLE"); g(2, "LAYER"); g(70, len(CAMADAS))
for nome, cor in CAMADAS:
    g(0, "LAYER"); g(2, nome); g(70, 0); g(62, cor); g(6, "CONTINUOUS")
g(0, "ENDTAB"); g(0, "ENDSEC")
g(0, "SECTION"); g(2, "ENTITIES")

svg_el = []
comprimento_corte = 0.0
def perim(pts):
    return sum(math.dist(pts[i - 1], pts[i]) for i in range(len(pts)))

# ordem: gravação -> marcação -> furos internos -> contornos (corte de dentro para fora)
for fase in ("grav", "marc", "furos", "contorno"):
    for p, dx, dy in pecas_dxf:
        kp = K if p["id"] == "gabarito" else K - FG   # o gabarito mede o kerf puro, sem folga
        if fase == "grav":
            for g_ in p.get("gpoly", []):
                d_ = ""
                for loop in g_:
                    pts = [(x + dx, y + dy) for x, y in loop]
                    ent_poly(pts, "GRAVACAO")
                    d_ += "M" + " L".join(f"{x:.2f},{-y:.2f}" for x, y in pts) + " Z "
                svg_el.append(f'<path d="{d_}" fill="#1f4fe0" fill-rule="evenodd" stroke="none"/>')
            for t in p["grav"]:
                svg_el.append(ent_txt(t["p"][0] + dx, t["p"][1] + dy, t["h"], t["txt"], "GRAVACAO"))
        elif fase == "marc":
            for m in p["marc"]:
                pts = [(x + dx, y + dy) for x, y in m]
                ent_poly(pts, "MARCACAO")
                svg_el.append('<polygon points="' + " ".join(f"{x:.2f},{-y:.2f}" for x, y in pts) + '" fill="none" stroke="#11a04a" stroke-width="0.3" stroke-dasharray="1.5 1"/>')
        elif fase == "furos":
            for f in p["furos"]:
                pf = poly_furo(f, kp)
                if pf[0] == "circ":
                    ent_circ(pf[1] + dx, pf[2] + dy, pf[3], "CORTE")
                    comprimento_corte += 2 * math.pi * pf[3]
                    svg_el.append(f'<circle cx="{pf[1]+dx:.3f}" cy="{-(pf[2]+dy):.3f}" r="{pf[3]:.3f}" fill="none" stroke="#e02020" stroke-width="0.2"/>')
                else:
                    pts = [(x + dx, y + dy) for x, y in pf[1]]
                    ent_poly(pts, "CORTE")
                    comprimento_corte += perim(pts)
                    svg_el.append('<polygon points="' + " ".join(f"{x:.3f},{-y:.3f}" for x, y in pts) + '" fill="none" stroke="#e02020" stroke-width="0.2"/>')
        else:
            pts = [(x + dx, y + dy) for x, y in offset(p["contorno"], kp)]
            ent_poly(pts, "CORTE")
            comprimento_corte += perim(pts)
            svg_el.append('<polygon points="' + " ".join(f"{x:.3f},{-y:.3f}" for x, y in pts) + '" fill="none" stroke="#e02020" stroke-width="0.2"/>')
ent_poly([(0, 0), (largura_folha, 0), (largura_folha, altura_folha), (0, altura_folha)], "FOLHA")
g(0, "ENDSEC"); g(0, "EOF")

with open(os.path.join(AQUI, "case-v18-corte.dxf"), "w", encoding="cp1252", newline="\r\n") as fh:
    fh.write("\n".join(dxf) + "\n")

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{largura_folha:.1f}mm" height="{altura_folha:.1f}mm" '
       f'viewBox="0 {-altura_folha:.2f} {largura_folha:.2f} {altura_folha:.2f}">'
       f'<rect x="0" y="{-altura_folha:.2f}" width="{largura_folha:.2f}" height="{altura_folha:.2f}" fill="#f3e6d3" stroke="#999" stroke-width="0.3"/>'
       + "".join(svg_el) + "</svg>")
with open(os.path.join(AQUI, "case-v18-corte.svg"), "w", encoding="utf-8") as fh:
    fh.write(svg)

# ---------------------------------------------------------------- modelo para o 3D (geometria nominal)
modelo = {
    "param": {"mdf": T, "kerf": args.kerf, "folga": args.folga, "externo": [L_X, L_Y, round(H_TOTAL + SELA_H)],
              "interno": [IN_X1 - IN_X0, IN_Y1 - IN_Y0, Z_LID - T], "folha": [round(largura_folha, 1), round(altura_folha, 1)],
              "corte_m": round(comprimento_corte / 1000, 2)},
    "pecas": [{k: p[k] for k in ("id", "nome", "grupo", "contorno", "furos", "place", "explode", "cor", "grav", "gpoly", "marc")} for p in pecas],
    "comps": comps,
    # serigrafia da v18: posição de cada identificador, tirada da prévia do cobre (placa-v18.png)
    "rotulos_pcb": [[t, x, y] for t, x, y in [
        ("J1", 31.8, 3.6), ("J2", 57.6, 3.6), ("J6", 8.0, 15.1), ("SW3", 74.9, 14.4), ("J10", 88.9, 23.0),
        ("SW2", 13.5, 35.6), ("SW1", 66.9, 35.4), ("J3", 85.1, 36.4), ("J12", 11.4, 43.4), ("R2", 21.0, 43.2),
        ("C3", 13.1, 48.9), ("R3", 21.0, 48.9), ("J11", 21.6, 58.9), ("J4", 11.9, 62.2), ("J7", 53.8, 59.7),
        ("R1", 43.6, 60.6), ("C1", 41.0, 70.6), ("C2", 62.7, 58.7), ("J8", 69.0, 59.7), ("SW4", 75.8, 59.7),
        ("J9", 82.8, 59.7)]],
    "z_pcb_topo": Z_PCB + PCB_T,
    "folgas": [[n, round(v, 1)] for n, v in folgas],
    "interferencias": rel,
}
with open(os.path.join(AQUI, "modelo-case-v18.json"), "w", encoding="utf-8") as fh:
    json.dump(modelo, fh, ensure_ascii=False, separators=(",", ":"))

tpl = os.path.join(AQUI, "visualizador.template.html")
if os.path.exists(tpl):
    with open(tpl, encoding="utf-8") as fh:
        def js(v):
            return json.dumps(v, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        html = fh.read()
        html = html.replace("/*MODELO*/null", js(modelo)).replace('/*DXF*/""', js("\n".join(dxf) + "\n"))
        html = html.replace('/*SVG*/""', js(svg))
    with open(os.path.join(AQUI, "case-v18-3d.html"), "w", encoding="utf-8") as fh:
        fh.write(html)

with open(os.path.join(AQUI, "relatorio-folgas.txt"), "w", encoding="utf-8") as fh:
    fh.write(f"MDF {T} mm, kerf {args.kerf} mm, folga dos encaixes {args.folga} mm\n")
    fh.write(f"Externo: {L_X:.0f} x {L_Y:.0f} x {H_TOTAL + SELA_H:.0f} mm (caixa {H_TOTAL:.0f} + sela {SELA_H:.0f})\n")
    fh.write(f"Folha usada: {largura_folha:.1f} x {altura_folha:.1f} mm; corte total {comprimento_corte/1000:.2f} m\n\n")
    for n, v in folgas:
        fh.write(f"{n}: {v:.1f} mm\n")
    fh.write("\n" + ("\n".join(rel) if rel else "Nenhuma interferência entre componentes e peças de MDF.") + "\n")

print(open(os.path.join(AQUI, "relatorio-folgas.txt"), encoding="utf-8").read())
