const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
if(!scripts.length) throw new Error('no script');
const el=()=>({value:'',textContent:'',innerHTML:'',style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},querySelectorAll:()=>[],appendChild(){},setAttribute(){}});
const sandbox={console,window:{},document:{querySelector:()=>el(),querySelectorAll:()=>[],getElementById:()=>el(),addEventListener(){},createElement:()=>el()},navigator:{},localStorage:{getItem:()=>null,setItem(){}}};
sandbox.window=sandbox; vm.createContext(sandbox);
for(const s of scripts){ try{ vm.runInContext(s,sandbox); }catch(e){ if(!sandbox.EmbeddedCalc) console.log('script note:',e.message); } }
const C=sandbox.EmbeddedCalc||sandbox.window.EmbeddedCalc;
if(!C) throw new Error('EmbeddedCalc missing');
let pass=0,fail=0; const ok=(n,c,d)=>{console.log((c?'PASS':'FAIL'),n,d??'');c?pass++:fail++;};
// UART: 72MHz/115200 oversampling16 -> USARTDIV=39.0625 BRR=0x271 actual ~115200
let u=C.uart({clockMHz:72,baud:115200,oversampling:16}); console.log('uart',u);
ok('uart brr', (u.brr===0x271||u.BRR===0x271), JSON.stringify(u));
let act=u.actualBaud??u.actual??u.baudActual; ok('uart actual', Math.abs(act-115200)/115200<0.001, act);
// Timer: 72MHz -> 1kHz exact e.g. PSC=71 ARR=999
let t=C.timer({clockMHz:72,targetFrequency:1000}); console.log('timer',t);
let tf=t.actualFrequency??t.actualFreq??t.actual; ok('timer freq', Math.abs(tf-1000)<0.01, tf);
let psc=t.psc??t.PSC, arr=t.arr??t.ARR; ok('timer regs in range', psc>=0&&psc<=65535&&arr>=0&&arr<=65535, psc+'/'+arr);
ok('timer formula', Math.abs(72e6/((psc+1)*(arr+1))-tf)<1e-6);
// ADC: 3.3V 12bit code 2048 -> ~1.6504V, LSB~0.806mV
let a=C.adc(3.3,12,2048); console.log('adc',a);
let v=a.voltage??a.vout??a.volts; ok('adc voltage', Math.abs(v-3.3*2048/4095)<0.01||Math.abs(v-3.3*2048/4096)<0.01, v);
// Divider: 5V 10k/10k -> 2.5V
let d=C.divider(5,10000,10000); console.log('divider',d);
let dv=d.vout??d.voltage??d.out; ok('divider vout', Math.abs(dv-2.5)<1e-9, dv);
console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail?1:0);
