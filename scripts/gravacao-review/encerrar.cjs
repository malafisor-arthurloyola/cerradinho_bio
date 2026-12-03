const fs=require('fs');const FR=require('path').resolve(__dirname,'../../src/frontend');
const env={};fs.readFileSync(FR+'/.env.local','utf8').split(/\r?\n/).forEach(l=>{const m=l.match(/^([A-Z_]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^["']|["']$/g,'')});
const mqtt=require(FR+'/node_modules/mqtt');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=mqtt.connect(env.VITE_MQTT_URL,{username:env.VITE_MQTT_USERNAME,password:env.VITE_MQTT_PASSWORD,clientId:'encerrar-'+Math.random().toString(16).slice(2,8)});
const id=env.VITE_MQTT_DEVICE_ID,T=`guaratracking/${id}`;let last=null,resp={};
c.on('connect',()=>c.subscribe([`${T}/status`,`${T}/cmd/resposta`]));
c.on('message',(t,p)=>{let j={};try{j=JSON.parse(p.toString())}catch{}
 if(t.endsWith('/status'))last=j; else resp[j.id]=j;});
const wait=async(k)=>{for(let i=0;i<40;i++){if(resp[k])return resp[k];await sleep(250)}return null};
(async()=>{
 await sleep(2500);
 console.log('antes: lacre',last?.lacre,'| ciclo_ativo',last?.ciclo_ativo,'| nf',last?.nf);
 if(last?.lacre!=='integro'){console.log('ABORTA: lacre não está íntegro');process.exit(2)}
 for(const [k,acao] of [['enc-nfr','nf_retorno'],['enc-fim','ciclo_encerrar']]){
  c.publish(`${T}/cmd`,JSON.stringify({id:k,acao}),{qos:0,retain:false});
  const r=await wait(k);console.log(acao,'->',r?JSON.stringify({ok:r.ok,erro:r.erro,motivo:r.motivo}):'sem resposta em 10 s');
  if(!r||r.ok===false&&acao==='nf_retorno'&&!/ja_|já/.test(String(r.erro))){ if(!r||r.ok===false){console.log('para aqui');break} }
  await sleep(1500);
 }
 await sleep(4000);console.log('depois: ciclo_ativo',last?.ciclo_ativo,'| nf',last?.nf,'| lacre',last?.lacre);
 c.end();process.exit(0);
})();
