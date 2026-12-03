const fs=require('fs');const FR=require('path').resolve(__dirname,'../../src/frontend');
const env={};fs.readFileSync(FR+'/.env.local','utf8').split(/\r?\n/).forEach(l=>{const m=l.match(/^([A-Z_]+)=(.*)$/);if(m)env[m[1]]=m[2].replace(/^["']|["']$/g,'')});
const mqtt=require(FR+'/node_modules/mqtt');
const c=mqtt.connect(env.VITE_MQTT_URL,{username:env.VITE_MQTT_USERNAME,password:env.VITE_MQTT_PASSWORD,clientId:'leitura-'+Math.random().toString(16).slice(2,8)});
const id=env.VITE_MQTT_DEVICE_ID;
c.on('connect',()=>c.subscribe(`guaratracking/${id}/#`,{qos:0}));
c.on('message',(t,p,pk)=>{const s=t.split('/').slice(2).join('/');if(/^(status|online|state)/.test(s)||s==='status'){let j;try{j=JSON.parse(p.toString())}catch{console.log(s,p.toString().slice(0,60),pk.retain?'(retido)':'');return}
const keys=['gnss_fix','gnss_idade_s','lat','lon','lacre','seal','sealed','bateria','online','ciclo','etapa','ts'];const o={};keys.forEach(k=>{if(k in j)o[k]=j[k]});console.log(s,pk.retain?'(retido)':'(novo)',JSON.stringify(o))}});
c.on('error',e=>{console.log('erro',e.message.slice(0,80));process.exit(1)});
setTimeout(()=>{c.end();process.exit(0)},20000);
