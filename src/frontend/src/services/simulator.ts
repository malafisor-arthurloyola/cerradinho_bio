import type {Asset, Snapshot, AlertKind, AlertStatus, CommandInput, CommandRecord, CommandStatus, Scenario} from './types.ts';
import {overdue,prolonged,silent,fiscalPending,hasCycle} from './domain.ts';
export const DEFAULT_AUTHORIZATION_MINUTES = 4320;
export const commandLabels={open:'Abrir ciclo',remittance:'Registrar NF de remessa',authorize:'Autorizar retirada',return_nf:'Registrar NF de retorno',physical_return:'Confirmar retorno físico',reapply:'Reaplicar lacre',close:'Encerrar ciclo',raw:'JSON livre (teste)'} as const;
const receivedScenarios=new Set<Scenario>(['violate','open_seal','close_seal','battery19','battery21','battery26','battery_fault','no_fix','fix','overflow','late_event']);
export const commandStatuses:Record<CommandStatus,string>={created:'Criado',published:'Publicado (simulado)',received:'Recebido (simulado)',executed:'Executado (simulado)',refused:'Recusado (simulado)',timeout:'Sem resposta',expired:'Expirado'};
export const cycleId=(a:Asset)=>a.cycleId??`C-${a.id}`;
const nextId=(s:Snapshot,prefix:string)=>`${prefix}-${(s.events.length+s.alerts.length+(s.commands?.length??0)+(s.archived?.length??0)+1)}-${s.asOf}`;
export function advance(s:Snapshot,ms=1000){s.asOf=new Date(Date.parse(s.asOf)+ms).toISOString();return s.asOf;}
function addEvent(s:Snapshot,a:Asset,title:string,kind:'critical'|'info'|'success'|'warning'='info',occurredAt=s.asOf){s.events.push({id:nextId(s,'EV'),assetId:a.id,cycleId:cycleId(a),tag:a.tag,title,kind,occurredAt,receivedAt:s.asOf});}
function addAlert(s:Snapshot,a:Asset,kind:AlertKind){
  const duplicate=s.alerts.some(x=>{
    if(x.assetId!==a.id||x.kind!==kind)return false;
    if(x.status!=='resolved')return true;
    // Uma nova comunicação inicia outro episódio de silêncio, mesmo com o alerta anterior resolvido.
    if(kind==='silence')return Date.parse(x.at)>=Date.parse(a.lastContact??a.monitoringStartedAt??a.departedAt);
    return !['seal','battery'].includes(kind);
  });
  if(!duplicate)s.alerts.push({id:nextId(s,'AL'),assetId:a.id,kind,at:s.asOf,status:'open',actions:[]});
}
export function reconcile(s:Snapshot,a:Asset){if(overdue(a,s.asOf))addAlert(s,a,'overdue');if(prolonged(a,s.asOf))addAlert(s,a,'permanence');if(silent(a,s.asOf))addAlert(s,a,'silence');if(fiscalPending(a))addAlert(s,a,'fiscal');}
export function init(s:Snapshot){s.commands??=[];s.archived??=[];for(const a of s.assets){a.cycleId??=cycleId(a);a.batteryLatched??=a.battery!==null&&a.battery<20;a.gnss??=a.position?'fix':'unknown';a.positions??=a.position?[{...a.position}]:[];a.connectionAt??=a.lastContact??undefined;a.connectionReason??=a.connection==='connected'?'connected':a.connection==='disconnected'?'sleep':'unknown';a.overflow??=0;a.confirmed??=0;}for(const e of s.events){const a=s.assets.find(a=>a.id===e.assetId);if(a){e.cycleId??=cycleId(a);e.tag??=a.tag;}}return s;}
function asset(s:Snapshot,id:string){const a=s.assets.find(a=>a.id===id);if(!a)throw Error('Equipamento não encontrado.');return a;}
function validDate(v:string|undefined){return !!v&&Number.isFinite(Date.parse(v));}
function required(v:string|undefined,label:string){if(!v?.trim())throw Error(`${label} é obrigatório.`);return v.trim();}
export function registerAsset(s:Snapshot,p:Record<string,string>){const id=required(p.id,'ID').toUpperCase();if(s.assets.some(a=>a.id===id))throw Error('ID já cadastrado.');const name=required(p.name,'Nome');const tag=required(p.tag,'TAG').toUpperCase();if(s.assets.some(a=>a.tag===tag&&!a.closedAt))throw Error('TAG vinculada a ciclo ativo.');advance(s);const a:Asset={id,name,tag,supplier:'Não vinculado',owner:'Não definido',nf:'',returnNf:null,departedAt:s.asOf,dueAt:s.asOf,returnedAt:s.asOf,closedAt:s.asOf,seal:'unknown',battery:null,batteryFault:false,connection:'unknown',lastContact:null,queue:null,queueReportedAt:null,position:null,intervalDays:7,permanenceLimit:150,description:p.description??'',cycleId:'Sem ciclo',gnss:'unknown',connectionReason:'unknown'};s.assets.push(a);addEvent(s,a,'Equipamento cadastrado (simulado)','success');return a;}
export function updateAlert(s:Snapshot,id:string,status:AlertStatus,reason:string){const a=s.alerts.find(x=>x.id===id);if(!a)throw Error('Alerta não encontrado.');const allowed:Record<AlertStatus,AlertStatus[]>={open:['acknowledged'],acknowledged:['in_progress','resolved'],in_progress:['resolved'],resolved:[]};if(!allowed[a.status].includes(status))throw Error('Transição inválida.');required(reason,'Justificativa');advance(s);a.status=status;(a.actions??=[]).push({status,actor:'Operador de demonstração',reason,at:s.asOf});addEvent(s,asset(s,a.assetId),`Tratamento de alerta ${a.kind}: ${status} — ${reason}`,'info');return a;}
export function startCommand(s:Snapshot,input:CommandInput){const a=asset(s,input.assetId);if(!Object.hasOwn(commandLabels,input.type)||input.type==='raw'||!['normal','refused','timeout','expired'].includes(input.scenario))throw Error('Comando inválido.');advance(s);const c:CommandRecord={...input,id:nextId(s,'CMD'),tag:a.tag,cycleId:cycleId(a),issuedAt:s.asOf,expiresAt:new Date(Date.parse(s.asOf)+60000).toISOString(),status:'created',reason:'Aguardando resposta simulada',steps:[{status:'created',at:s.asOf}]};(s.commands??=[]).push(c);return c;}
export function step(s:Snapshot,c:CommandRecord,status:CommandStatus,reason=''){advance(s);c.status=status;c.reason=reason||commandStatuses[status];c.steps.push({status,at:s.asOf});return c;}
function apply(s:Snapshot,c:CommandRecord){const a=asset(s,c.assetId),p=c.payload;if(c.cycleId!==cycleId(a))throw Error('Ciclo mudou após envio.');if(c.type!=='open'&&a.closedAt)throw Error('Não há ciclo ativo.');if(['authorize','close','physical_return'].includes(c.type)&&p.confirm!=='true')throw Error('Confirmação explícita obrigatória.');switch(c.type){case 'open':{if(!a.closedAt)throw Error('Equipamento já possui ciclo aberto.');const tag=required(p.tag,'TAG').toUpperCase(),nf=required(p.nf,'NF de remessa'),supplier=required(p.supplier,'Fornecedor'),owner=required(p.owner,'Responsável');if(s.assets.some(b=>b.id!==a.id&&b.tag===tag&&!b.closedAt))throw Error('TAG já vinculada a ciclo ativo.');if(!validDate(p.departedAt)||!validDate(p.dueAt)||Date.parse(p.departedAt)>Date.parse(s.asOf)||Date.parse(p.dueAt)<Date.parse(p.departedAt))throw Error('Datas de remessa/prazo inválidas.');const limit=Number(p.permanenceLimit);if(!Number.isInteger(limit)||limit<1)throw Error('Limiar deve ser inteiro positivo.');if(hasCycle(a)){archive(s,a);s.alerts=s.alerts.filter(x=>x.assetId!==a.id);}Object.assign(a,{tag,nf,supplier,owner,departedAt:p.departedAt,dueAt:p.dueAt,permanenceLimit:limit,cycleId:nextId(s,'C'),closedAt:null,returnedAt:null,returnNf:null,seal:'intact',authorization:false,authorizationExpiresAt:undefined,position:null,positions:[],gnss:'unknown',gnssNoFixSince:undefined,gnssNoFixCount:undefined,gnssNoFixReason:undefined,battery:null,batteryFault:false,batteryLatched:false,connection:'unknown',connectionReason:'unknown',connectionAt:undefined,lastContact:null,monitoringStartedAt:s.asOf,queue:null,queueReportedAt:null,overflow:0,confirmed:0});break;}
case 'remittance':{const nf=required(p.nf,'NF de remessa');if(!validDate(p.departedAt)||Date.parse(p.departedAt)>Date.parse(s.asOf)||Date.parse(p.departedAt)>Date.parse(a.dueAt)||a.returnedAt)throw Error('Data de emissão inválida ou retorno já registrado.');a.nf=nf;a.departedAt=p.departedAt;break;}
case 'authorize':required(p.reason,'Justificativa');if(a.seal!=='intact'||(a.authorization&&a.authorizationExpiresAt&&Date.parse(a.authorizationExpiresAt)>Date.parse(s.asOf)))throw Error('Lacre não está íntegro ou já existe autorização.');const minutes=Number(p.validityMinutes||DEFAULT_AUTHORIZATION_MINUTES);if(!Number.isInteger(minutes)||minutes<1||minutes>4320)throw Error('Validade de 1 a 4320 minutos.');a.authorization=true;a.authorizationExpiresAt=new Date(Date.parse(s.asOf)+minutes*60000).toISOString();break;
case 'return_nf':a.returnNf=required(p.nf,'NF de retorno');break;
case 'physical_return':if(a.returnedAt)throw Error('Retorno físico já registrado.');a.returnedAt=s.asOf;break;
case 'reapply':if(a.seal!=='reapply')throw Error('Feche o lacre antes de confirmar a reaplicação.');required(p.reason,'Justificativa da reaplicação');a.seal='intact';a.authorization=false;a.authorizationExpiresAt=undefined;break;
case 'close':if(!a.returnedAt||!a.returnNf||a.seal!=='intact')throw Error('Confirme o retorno físico, registre a NF de retorno e confira o lacre íntegro.');a.closedAt=s.asOf;break;}
c.resultCycleId=cycleId(a);addEvent(s,a,`${commandLabels[c.type]} — execução simulada`,'success');reconcile(s,a);if(c.type==='close')archive(s,a);}
function archive(s:Snapshot,a:Asset){const record={cycleId:cycleId(a),asset:structuredClone(a),events:s.events.filter(e=>e.assetId===a.id&&e.cycleId===cycleId(a)).map(e=>structuredClone(e)),alerts:s.alerts.filter(x=>x.assetId===a.id).map(x=>structuredClone(x))};const i=(s.archived??=[]).findIndex(x=>x.cycleId===record.cycleId);if(i<0)s.archived.push(record);else s.archived[i]=record;}
export function completeCommand(s:Snapshot,c:CommandRecord){if(c.status!=='published'&&c.status!=='created')return c;if(c.scenario==='timeout')return step(s,c,'timeout','Nenhuma resposta simulada; nenhuma alteração aplicada.');if(c.scenario==='normal'&&['authorize','reapply','close'].includes(c.type)&&asset(s,c.assetId).connection!=='connected')return step(s,c,'timeout','TAG desconectada; simule a reconexão antes de repetir a operação.');if(c.scenario==='expired'||Date.parse(s.asOf)>=Date.parse(c.expiresAt)){if(c.scenario==='expired')advance(s,60000);return step(s,c,'expired','Validade do comando excedida.');}step(s,c,'received');try{if(c.scenario==='refused')throw Error('Recusa forçada no cenário de teste.');apply(s,c);return step(s,c,'executed','Operação aplicada somente no simulador.');}catch(e){return step(s,c,'refused',e instanceof Error?e.message:'Falha simulada');}}
export function simulate(s:Snapshot,id:string,scenario:Scenario){const a=asset(s,id);if(a.closedAt)throw Error('Selecione um ciclo aberto.');advance(s);if(receivedScenarios.has(scenario))a.lastContact=s.asOf;switch(scenario){case 'violate':case 'open_seal':if(scenario==='open_seal'&&a.authorization&&a.authorizationExpiresAt&&Date.parse(a.authorizationExpiresAt)>Date.parse(s.asOf)){a.seal='authorized';a.authorization=false;addEvent(s,a,'RETIRADA_AUTORIZADA','info');}else{a.seal='violated';a.authorization=false;addEvent(s,a,'VIOLACAO_LACRE','critical');addAlert(s,a,'seal');}break;case 'close_seal':a.seal='reapply';addEvent(s,a,'LACRE_FECHADO — aguarda reaplicação');break;
case 'battery19':case 'battery21':case 'battery26':{a.battery=Number(scenario.slice(7));a.batteryFault=false;if(a.battery>25)a.batteryLatched=false;if(a.battery<20&&!a.batteryLatched){a.batteryLatched=true;addEvent(s,a,'BATERIA_BAIXA','warning');addAlert(s,a,'battery');}else addEvent(s,a,`Bateria simulada: ${a.battery}%`);break;}
case 'battery_fault':a.battery=null;a.batteryFault=true;addEvent(s,a,'Falha de leitura da bateria','warning');break;
case 'no_fix':{
  if(a.gnss!=='no_fix'){
    a.gnssNoFixSince=s.asOf;
    a.gnssNoFixCount=0;
    a.gnssNoFixReason='fix GNSS indisponível no cenário simulado';
    addEvent(s,a,`GNSS_SEM_FIX — motivo: ${a.gnssNoFixReason}; última posição preservada`,'warning');
  }
  a.gnss='no_fix';
  a.gnssNoFixCount=(a.gnssNoFixCount??0)+1;
  break;
}
case 'fix':{
  const recovering=a.gnss==='no_fix';
  a.gnss='fix';
  a.position={label:'Ponto de teste (simulado)',lat:-21.12,lng:-48.52,at:s.asOf};
  (a.positions??=[]).push({...a.position});
  if(recovering){
    const seconds=a.gnssNoFixSince?Math.max(0,Math.floor((Date.parse(s.asOf)-Date.parse(a.gnssNoFixSince))/1000)):0;
    addEvent(s,a,`GNSS_RECUPERADO — motivo: ${a.gnssNoFixReason??'fix GNSS indisponível'}; duração: ${seconds} s; coletas sem fix: ${a.gnssNoFixCount??0}`,'success');
  }
  a.gnssNoFixSince=undefined;
  a.gnssNoFixCount=undefined;
  a.gnssNoFixReason=undefined;
  break;
}
case 'offline':case 'sleep':a.connection='disconnected';a.connectionReason=scenario==='offline'?'lwt':'sleep';a.connectionAt=s.asOf;addEvent(s,a,scenario==='offline'?'Perda de conexão LWT (simulada)':'Desconexão intencional (simulada)','warning');break;
case 'overflow':a.queue=8;a.overflow=(a.overflow??0)+3;a.queueReportedAt=s.asOf;addEvent(s,a,'Relato simulado de fila cheia e 3 excedentes','warning');break;
case 'reconnect':a.connection='connected';a.connectionReason='connected';a.connectionAt=s.asOf;a.lastContact=s.asOf;a.confirmed=(a.confirmed??0)+(a.queue??0);a.queue=0;a.queueReportedAt=s.asOf;addEvent(s,a,'Reconexão e confirmação de aplicação simuladas','success');break;
case 'expire_authorization':advance(s,Math.max(1,Date.parse(a.authorizationExpiresAt??s.asOf)-Date.parse(s.asOf)+1));a.authorization=false;addEvent(s,a,'Autorização expirada (simulada)','warning');break;case 'advance_day':advance(s,86400000);s.assets.forEach(x=>reconcile(s,x));break;case 'advance_14':advance(s,14*86400000);s.assets.forEach(x=>reconcile(s,x));break;case 'late_event':addEvent(s,a,'Evento recebido posteriormente (simulado)','info',new Date(Date.parse(s.asOf)-3*86400000).toISOString());break;}reconcile(s,a);return a;}
