# Figura 3.3.7-2 desenhada à mão em SVG: blocos numerados, ligações rotuladas e o caminho da mensagem (1 a 8) em vermelho.
import html, os
SAIDA=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/arquiteturaRefinada.svg")
W,H=2100,1300
INK='#161414';GR='#6b6460';PAP='#f7f4f1';RED='#c8232c';LINE='#8a8580'
out=[]
def esc(s): return html.escape(s)
def text(x,y,s,size=15,fill=INK,weight=400,anchor='start',mono=False,ls=0):
    fam="'IBM Plex Mono',Consolas,monospace" if mono else "'IBM Plex Sans',Arial,sans-serif"
    out.append(f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" letter-spacing="{ls}">{esc(s)}</text>')
B={}
def block(key,x,y,w,h,num,cat,title,lines,dashed=False,emph=False):
    B[key]=(x,y,w,h)
    da=' stroke-dasharray="7 5"' if dashed else ''
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="{"#fbfaf7" if not dashed else PAP}" stroke="{GR if dashed else INK}" stroke-width="{2.2 if emph else 1.6}"{da}/>')
    text(x+12,y+20,f'{num} · {cat}',12,RED if emph else GR,500,mono=True,ls=1.2)
    text(x+12,y+42,title,17,GR if dashed else INK,600)
    for i,l in enumerate(lines): text(x+12,y+62+i*18,l,13,GR,400,mono=True)
def group(x,y,w,h,label,sub=''):
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="none" stroke="{LINE}" stroke-width="1.2" stroke-dasharray="2 4"/>')
    text(x+14,y+24,label,14,INK,600,ls=1.5)
    if sub: text(x+14+len(label)*10.5+16,y+24,sub,12,GR,400,mono=True)
def pt(key,side,f=0.5):
    x,y,w,h=B[key]
    return {'l':(x,y+h*f),'r':(x+w,y+h*f),'t':(x+w*f,y),'b':(x+w*f,y+h)}[side]
def edge(pts,label='',lpos=None,dashed=False,red=False,arrow=True,both=False,num=None,npos=None,lanchor='middle'):
    col=RED if red else INK
    d='M'+' L'.join(f'{x},{y}' for x,y in pts)
    da=' stroke-dasharray="8 6"' if dashed else ''
    me=f' marker-end="url(#{"ar" if red else "ai"})"' if arrow else ''
    ms=f' marker-start="url(#{"ars" if red else "ais"})"' if both else ''
    out.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{2.8 if red else 1.5}"{da}{me}{ms}/>')
    if label:
        lx,ly=lpos
        for i,l in enumerate(label.split('|')):
            w=len(l)*7.2+10
            ax={'middle':lx-w/2,'start':lx-5,'end':lx-w+5}[lanchor]
            out.append(f'<rect x="{ax}" y="{ly-13+i*17}" width="{w}" height="17" fill="{PAP}"/>')
            text(lx,ly+i*17,l,12.5,col if red else GR,500 if red else 400,lanchor,mono=True)
    if num is not None:
        nx,ny=npos
        out.append(f'<circle cx="{nx}" cy="{ny}" r="14" fill="{RED}"/>')
        text(nx,ny+5,str(num),15,'#fff',600,'middle')
# ----- grupos
group(30,170,680,840,'MÓDULO IoT','arquitetura projetada para a placa v19')
group(760,170,340,840,'REDE')
group(1160,170,480,840,'APLICAÇÃO (PAINEL)')
group(1690,170,380,840,'DADOS')
block('pessoa',90,40,300,70,'U','PESSOA NA BANCADA','Usa botões e LCD',['sem computador'])
block('oper',1260,40,300,70,'U','OPERADOR','Navegador web',['PCM, Fiscal, Logística'])
# módulo IoT
block('gps',60,210,290,84,'01 · 02','SENSOR · GNSS','ATGM336H-5N + antena',['latitude, longitude, fix','UART2 · 9.600 bps'])
block('lacre',60,320,290,84,'14','SENSOR · LACRE','Anel de fio no J7',['GPIO27 · pull-up','1 kΩ + 100 nF'])
block('bat',60,430,290,100,'15','ENERGIA · TENSÃO','2 × 18650 · BMS 2S',['LM2596 → 5,0 V em J10'])
block('btn',60,556,290,66,'03','ENTRADA','Três botões',['GPIO25, 4 e 19 · pull-up'])
block('esp',420,210,260,412,'04','MICROCONTROLADOR','ESP32 DevKitC V4',['firmware Arduino','','GPS a cada 30 s na bancada','monta o status em JSON','guarda contexto e fila','executa os comandos','','src/firmware/main.cpp'],emph=True)
block('lcd',60,660,290,84,'06','DISPLAY','LCD 16×2 · I²C 0x27',['7 telas: NF, prazo, posição,','bateria, lacre, conexão, nome'])
block('buz',60,770,290,66,'07','ATUADOR','Buzzer · PWM GPIO13',['violação ou alarme, até 30 s'])
block('nvs',490,660,190,66,'05','MEMÓRIA','Flash NVS',['contexto, posição, fila'])
block('v19',60,880,290,120,'20 · 21','EVOLUÇÃO FUTURA','Projeto da placa v19',['divisor da v18 → GPIO34','J7 com furos afastados','usinada; montagem pendente'],dashed=True)
block('v17',420,880,260,110,'08','PROTÓTIPO','Placa do grupo v17',['soldada e conferida,','montada no case MDF'])
# rede
block('ap',790,210,280,70,'10','REDE','Ponto de acesso Wi-Fi',['2,4 GHz · TCP/IP'])
block('mq',790,380,280,90,'11','BROKER MQTT','EMQX Cloud',['guaratracking/<id>/status','cmd · cmd/resposta · evento'],emph=True)
# aplicação
block('pn',1200,210,400,112,'12','INTERFACE DO USUÁRIO','Painel GuaráTracking',['React + TypeScript · MQTT.js','src/frontend/src/services/mqtt.ts','evidências no IndexedDB local'],emph=True)
block('cerca',1200,350,400,84,'16','REGRA DE NEGÓCIO','Cerca virtual',['20 m e posição com fix atual (RN23)','3 leituras; 2 em dados reais'])
block('av',1200,462,400,66,'17','AVISOS','Central de avisos',['por persona: PCM, Fiscal e Logística'])
block('gest',1200,556,400,84,'22','GESTÃO','Gestão do ativo',['ficha, oficinas, Minha localização,','encerrar à força (RN25)'])
block('outro',1200,680,400,66,'12′','OUTRO COMPUTADOR','Mesmo painel, outra persona',['recebe pelo broker e pelo Realtime'])
block('mqx',1200,800,400,66,'13','DIAGNÓSTICO','MQTT Explorer',['inspeção de tópicos (CT71)'],dashed=True)
# dados
block('db',1730,300,310,120,'18','BANCO DE DADOS','Supabase',['PostgreSQL + Realtime','tabelas: ativos, cercas,','avisos e oficinas'],emph=True)
block('login',1790,520,250,84,'19','ACESSO','Login e perfis',['Supabase Auth','PCM, Fiscal, Logística'])
# ----- ligações do módulo IoT (com fio; o protocolo está no próprio bloco)
edge([pt('gps','r'),(420,252)],red=True,num=1,npos=(385,252))
edge([pt('lacre','r'),(420,362)])
edge([pt('bat','r'),(420,480)])
edge([pt('btn','r'),(420,589)])
edge([(430,622),(430,702),pt('lcd','r')])
edge([(455,622),(455,803),pt('buz','r')],red=True)
edge([(620,622),pt('nvs','t',0.68)])
edge([pt('pessoa','l',0.6),(44,82),(44,589),pt('btn','l')])
edge([(44,589),(44,702),pt('lcd','l')])
edge([pt('v17','l'),pt('v19','r')],dashed=True)
# rede
edge([(680,245),pt('ap','l')],'Wi-Fi 2,4 GHz',(735,226),dashed=True,red=True,num=2,npos=(735,245))
edge([pt('ap','b'),pt('mq','t')],'MQTT/TLS · 8883',(940,335),dashed=True,red=True,num=3,npos=(930,315),lanchor='start')
edge([pt('mq','l',0.78),(740,450),(740,560),(680,560)],red=True)
# broker ↔ painel
edge([pt('mq','r',0.3),(1150,407),(1150,250),pt('pn','l',0.42)],'WSS 8084',(1150,234),dashed=True,red=True,both=True,num=4,npos=(1150,330))
edge([pt('pn','l',0.85),(1110,292),(1110,445),pt('mq','r',0.72)],'',None,red=True,num=8,npos=(1110,420))
edge([pt('pn','b',0.3),pt('cerca','t',0.3)],red=True,num=5,npos=(1360,336))
edge([pt('cerca','b',0.3),pt('av','t',0.3)])
edge([(1000,470),(1000,713),pt('outro','l')],dashed=True)
edge([pt('mqx','l'),(1040,833),(1040,470)],'MQTT/TLS',(1040,770),dashed=True)
# painel ↔ dados
edge([pt('pn','r',0.4),(1670,248),(1670,360),pt('db','l')],'HTTPS',(1670,232),dashed=True,red=True,both=True,num=6,npos=(1670,300))
edge([(1750,420),(1750,713),pt('outro','r')],'Realtime',(1750,600),dashed=True,red=True,num=7,npos=(1750,520))
# o painel pede usuário e senha ao Supabase Auth
edge([pt('pn','r',0.75),(1655,294),(1655,630),(1855,630),(1855,604)],'HTTPS: usuário e senha',(1945,654),dashed=True)
edge([pt('oper','b',0.5),pt('pn','t',0.525)],'lê e age',(1450,160),lanchor='start')
# ----- quadro com o caminho da mensagem (o que cada número quer dizer)
px,py=30,1040
out.append(f'<rect x="{px}" y="{py}" width="2040" height="240" rx="8" fill="#fbfaf7" stroke="{INK}" stroke-width="1.2"/>')
text(px+20,py+30,'O CAMINHO DA MENSAGEM (NÚMEROS EM VERMELHO)',13,RED,500,mono=True,ls=2)
STEPS=[('GPS → ESP32','frases NMEA pela UART2 (9.600 bps);','na bancada, tenta fix a cada 30 s'),
('Wi-Fi','o status em JSON sai pela antena','do case até o ponto de acesso'),
('EMQX Cloud','MQTT sobre TLS, porta 8883, no','tópico guaratracking/<id>/status'),
('Painel','assina o status por WSS 8084','e publica os comandos em cmd'),
('Cerca virtual','decide a etapa pela posição (RN23)','e gera os avisos por persona'),
('Supabase','grava ativos, cercas, avisos e','oficinas por HTTPS'),
('Outro computador','recebe a mesma mudança pelo','broker e pelo Realtime'),
('Alarme','painel → broker → ESP32 → buzzer;','a placa confirma em cmd/resposta')]
for i,(t,a,b) in enumerate(STEPS):
    col,row=i%4,i//4
    x=px+24+col*505; y=py+72+row*90
    out.append(f'<circle cx="{x+14}" cy="{y-6}" r="14" fill="{RED}"/>')
    text(x+14,y-1,str(i+1),15,'#fff',600,'middle')
    text(x+40,y,t,18,INK,600)
    text(x+40,y+22,a,13,GR,400,mono=True); text(x+40,y+40,b,13,GR,400,mono=True)
# legenda (coluna de dados, embaixo)
lx,ly=1720,770
out.append(f'<rect x="{lx}" y="{ly}" width="330" height="220" rx="6" fill="{PAP}" stroke="{LINE}"/>')
text(lx+14,ly+24,'LEGENDA',12,GR,500,mono=True,ls=2)
rows=[('solid',INK,'com fio ou interna'),('dash',INK,'sem fio ou pela internet'),('solid',RED,'caminho da mensagem'),('box',INK,'implementado'),('dbox',GR,'previsto ou não usado')]
for i,(k,c,l) in enumerate(rows):
    yy=ly+52+i*32
    if k in('solid','dash'):
        out.append(f'<line x1="{lx+14}" y1="{yy}" x2="{lx+64}" y2="{yy}" stroke="{c}" stroke-width="{2.8 if c==RED else 1.6}"{" stroke-dasharray=\"8 6\"" if k=="dash" else ""}/>')
    else:
        out.append(f'<rect x="{lx+14}" y="{yy-10}" width="50" height="20" rx="3" fill="#fbfaf7" stroke="{c}"{" stroke-dasharray=\"6 4\"" if k=="dbox" else ""}/>')
    text(lx+76,yy+5,l,14,INK)
text(lx+14,ly+212,'nº do bloco = Tabelas 3.3.6-1 e 3.3.7-1',12,GR,400,mono=True)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-labelledby="t d">
<title id="t">GuaráTracking — arquitetura refinada da solução (Sprint 5)</title>
<desc id="d">Blocos numerados em quatro grupos (módulo IoT, rede, aplicação e dados), com a arquitetura projetada para a v19, a indicação da v17 usada no protótipo e o caminho numerado de 1 a 8: GPS ao ESP32 pela UART, Wi-Fi até o ponto de acesso, MQTT/TLS até o EMQX, WSS até o painel, que pede usuário e senha ao login, cerca virtual, Supabase por HTTPS e Realtime, outros computadores pelo Realtime e o comando alarme de volta até o buzzer.</desc>
<defs>
<marker id="ai" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker>
<marker id="ais" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="{INK}"/></marker>
<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{RED}"/></marker>
<marker id="ars" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="{RED}"/></marker>
</defs>
<rect width="{W}" height="{H}" fill="{PAP}"/>
{chr(10).join(out)}
</svg>'''
open(SAIDA,'w',encoding='utf-8').write(svg)
