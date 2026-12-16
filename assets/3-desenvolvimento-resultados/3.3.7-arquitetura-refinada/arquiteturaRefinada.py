# Figura 3.3.7-1 desenhada à mão em SVG: blocos numerados, ligações rotuladas e o caminho da mensagem (1 a 8) em vermelho.
import html
W,H=1800,1060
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
    if sub: text(x+14,y+42,sub,12,GR,400,mono=True)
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
group(30,150,640,850,'MÓDULO IoT','placa final v18 (KiCad) · case MDF')
group(720,150,300,540,'REDE')
group(1070,150,420,850,'APLICAÇÃO (PAINEL)')
group(1540,150,240,850,'DADOS')
# usuários
block('pessoa',90,40,280,70,'U','PESSOA NA BANCADA','Usa botões e LCD',['sem computador'])
block('oper',1100,40,300,70,'U','OPERADOR','Navegador web',['PCM, Fiscal, Logística'])
# módulo IoT
block('gps',60,200,280,84,'01 · 02','SENSOR · GNSS','ATGM336H-5N + antena',['latitude, longitude, fix','UART2 9.600 bps'])
block('lacre',60,300,280,84,'14','SENSOR · LACRE','Anel de fio no J7',['GPIO27 · pull-up','1 kΩ + 100 nF'])
block('bat',60,400,280,100,'15','ENERGIA · TENSÃO','2 × 18650 · BMS 2S',['LM2596 → 5,0 V','divisor 100 k / 33 k','lido no GPIO34 (ADC1)'])
block('btn',60,520,280,66,'03','ENTRADA','Três botões',['GPIO25, 4 e 19 · pull-up'])
block('esp',380,200,260,386,'04','MICROCONTROLADOR','ESP32 DevKitC V4',['firmware Arduino','posição, ciclo, lacre,','bateria e comandos','coleta GNSS a cada 30 s','','src/firmware/main.cpp'],emph=True)
block('lcd',60,630,280,84,'06','DISPLAY','LCD 16×2 · I²C 0x27',['7 telas: NF, prazo, posição,','bateria, lacre, conexão, nome'])
block('buz',60,740,280,66,'07','ATUADOR','Buzzer · PWM GPIO13',['violação ou alarme, até 30 s'])
block('nvs',420,630,220,66,'05','MEMÓRIA','Flash NVS',['contexto, posição, fila'])
block('v18',380,860,260,110,'08 · 20','PLACA FINAL','Placa do grupo v18',['divisor R2, R3, C3 e J12','sem o J5 · solda em','conclusão no case MDF'])
block('v19',60,860,280,84,'21','VARIANTE','Placa v19',['usinada; não será usada','(J7 com furos afastados)'],dashed=True)
# rede
block('ap',750,250,240,70,'10','REDE','Ponto de acesso Wi-Fi',['2,4 GHz · TCP/IP'])
block('mq',750,450,240,84,'11','BROKER MQTT','EMQX Cloud',['guaratracking/<id>/status','cmd · cmd/resposta · evento'],emph=True)
# aplicação
block('pn',1100,200,360,96,'12','INTERFACE DO USUÁRIO','Painel GuaráTracking',['React + TypeScript · MQTT.js','src/frontend/src/services/mqtt.ts'],emph=True)
block('cerca',1100,340,360,84,'16','REGRA DE NEGÓCIO','Cerca virtual',['geofence.ts · 20 m e leituras','seguidas decidem a etapa (RN23)'])
block('av',1100,450,360,66,'17','AVISOS','Central de avisos',['por persona: PCM, Fiscal, Logística'])
block('gest',1100,540,360,84,'22','GESTÃO','Gestão do ativo',['ficha, oficinas, Minha localização,','encerrar à força (RN25)'])
block('outro',1100,660,360,66,'12′','OUTRO COMPUTADOR','Mesmo painel, outra persona',['recebe pelo broker e Realtime'])
block('mqx',1100,770,360,66,'13','DIAGNÓSTICO','MQTT Explorer',['inspeção de tópicos (CT71)'],dashed=True)
# dados
block('db',1560,300,200,120,'18','BANCO DE DADOS','Supabase',['PostgreSQL + Realtime','ativos · cercas','avisos · oficinas'],emph=True)
block('login',1560,820,200,84,'19','PREVISTO','Login e perfis',['serviço de aplicação','não implementado'],dashed=True)
# ----- ligações do módulo IoT (com fio)
edge([pt('gps','r'),(380,242)],'UART2 · NMEA',(344,222),red=True,num=1,npos=(360,262))
edge([pt('lacre','r'),(380,342)],'GPIO27',(360,334))
edge([pt('bat','r'),(380,450)],'ADC1 · GPIO34',(360,442))
edge([pt('btn','r'),(380,553)],'GPIO',(360,545))
edge([(400,586),(400,672),pt('lcd','r')],'I²C 50 kHz',(370,690),lanchor='end')
edge([(440,586),(440,612),(410,612),(410,773),pt('buz','r')],'PWM',(372,790),lanchor='end',red=True)
edge([(530,586),pt('nvs','t',0.5)],'grava e lê',(575,608))
edge([pt('pessoa','l',0.6),(44,82),(44,553),pt('btn','l')],arrow=True)
edge([(44,553),(44,672),pt('lcd','l')],arrow=True)
edge([pt('v19','r'),pt('v18','l')],'variante',(360,906),dashed=True)
# rede
edge([pt('esp','r',0.15),(700,258),(700,285),pt('ap','l')],'Wi-Fi sem fio',(700,248),dashed=True,red=True,num=2,npos=(720,285))
edge([pt('ap','b'),pt('mq','t')],'internet · MQTT/TLS 8883',(870,388),dashed=True,red=True,num=3,npos=(870,412))
edge([pt('mq','r',0.25),(1045,471),(1045,248),pt('pn','l')],'WSS 8084|status ↓  cmd ↑',(1038,330),dashed=True,red=True,both=True,num=4,npos=(1045,410),lanchor='end')
edge([pt('pn','b',0.3),pt('cerca','t',0.3)],'posição',(1170,322),red=True,num=5,npos=(1235,318))
edge([pt('cerca','b',0.3),pt('av','t',0.3)],'etapa e aviso',(1260,440))
edge([pt('pn','r',0.4),(1510,238),(1510,340),pt('db','l',0.33)],'HTTPS + Realtime',(1510,196),dashed=True,red=True,both=True,num=6,npos=(1510,300))
edge([pt('db','b',0.3),(1620,693),pt('outro','r')],'Realtime',(1620,560),dashed=True,red=True,num=7,npos=(1620,620))
edge([pt('mq','r',0.8),(1030,517),(1030,693),pt('outro','l')],'',None,dashed=True)
edge([pt('mqx','l'),(1015,803),(1015,534),(990,534)],'MQTT/TLS 8883',(1010,856),dashed=True,lanchor='end')
edge([pt('pn','r',0.85),(1530,282),(1530,780),(1530,862),pt('login','l')],'previsto',(1530,950),dashed=True)
edge([pt('oper','b'),pt('pn','t')],'lê e age',(1250,160))
# caminho de volta: alarme (painel → broker → ESP32 → buzzer)
edge([(1100,285),(1060,285),(1060,510),pt('mq','r',0.7)],'cmd · alarme',(1056,560),red=True,num=8,npos=(1060,470),lanchor='end')
edge([pt('mq','l',0.7),(700,509),(700,470),pt('esp','r',0.7)],'',None,red=True)
# legenda
lx,ly=730,720
out.append(f'<rect x="{lx}" y="{ly}" width="280" height="250" rx="6" fill="{PAP}" stroke="{LINE}"/>')
text(lx+14,ly+24,'LEGENDA',12,GR,500,mono=True,ls=2)
rows=[('solid',INK,'ligação com fio ou interna'),('dash',INK,'sem fio ou pela internet'),('solid',RED,'caminho da mensagem'),('box',INK,'implementado'),('dbox',GR,'previsto ou não usado')]
for i,(k,c,l) in enumerate(rows):
    yy=ly+52+i*36
    if k in('solid','dash'):
        out.append(f'<line x1="{lx+14}" y1="{yy}" x2="{lx+64}" y2="{yy}" stroke="{c}" stroke-width="{2.8 if c==RED else 1.6}"{" stroke-dasharray=\"8 6\"" if k=="dash" else ""}/>')
    else:
        out.append(f'<rect x="{lx+14}" y="{yy-10}" width="50" height="20" rx="3" fill="#fbfaf7" stroke="{c}"{" stroke-dasharray=\"6 4\"" if k=="dbox" else ""}/>')
    text(lx+76,yy+5,l,14,INK)
out.append(f'<circle cx="{lx+38}" cy="{ly+232}" r="11" fill="{RED}"/>')
text(lx+38,ly+236,'1',12,'#fff',600,'middle'); text(lx+76,ly+237,'ordem do caminho (1 a 8)',14,INK)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-labelledby="t d">
<title id="t">GuaráTracking — arquitetura refinada da solução (Sprint 5)</title>
<desc id="d">Blocos numerados em quatro grupos (módulo IoT, rede, aplicação e dados), com as ligações rotuladas e o caminho da mensagem numerado de 1 a 8: GPS ao ESP32 pela UART, Wi-Fi até o ponto de acesso, MQTT/TLS até o EMQX, WSS até o painel, cerca virtual, Supabase por HTTPS e Realtime, outros computadores pelo Realtime e o comando alarme de volta até o buzzer.</desc>
<defs>
<marker id="ai" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker>
<marker id="ais" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="{INK}"/></marker>
<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{RED}"/></marker>
<marker id="ars" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="{RED}"/></marker>
</defs>
<rect width="{W}" height="{H}" fill="{PAP}"/>
{chr(10).join(out)}
</svg>'''
open('arquiteturaRefinada.svg','w',encoding='utf-8').write(svg)
