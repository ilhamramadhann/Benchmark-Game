const $=id=>document.getElementById(id);
const geser=[['cpu','Pemakaian CPU','%',50,100],['gpu','Pemakaian GPU','%',98,100],['ram','Pemakaian RAM','%',70,100],['suhu','Suhu tertinggi','°C',88,120]];
$('geser').innerHTML=geser.map(([id,n,s,v,m])=>`<label>${n}<output id="o_${id}">${v}${s}</output><input type="range" id="${id}" min="0" max="${m}" value="${v}"></label>`).join('');
const segarkan=()=>geser.forEach(([id,,s])=>$('o_'+id).textContent=$(id).value+s);
$('geser').oninput=segarkan;
const nama={fps_rendah:'FPS di bawah target',cpu_tinggi:'CPU ≥ 90%',cpu_longgar:'CPU < 70%',gpu_tinggi:'GPU ≥ 95%',gpu_longgar:'GPU < 70%',ram_penuh:'RAM ≥ 90%',panas:'suhu ≥ 85 °C',stutter:'stutter',turun:'FPS turun setelah beberapa menit',loading:'loading lama',hdd:'game di HDD',
b_gpu:'Bottleneck GPU',b_cpu:'Bottleneck CPU',ram:'RAM tidak mencukupi',throttle:'Thermal throttling',disk:'Penyimpanan lambat',dingin:'Pendinginan perlu diperbaiki',berat:'Game terlalu berat untuk perangkat',swap:'RAM meluap ke HDD'};
const saran={b_gpu:'Turunkan resolusi dan bayangan, aktifkan DLSS/FSR, perbarui driver.',b_cpu:'Tutup aplikasi latar belakang, turunkan jarak pandang.',ram:'Tutup aplikasi lain atau tambah RAM.',throttle:'Kinerja diturunkan otomatis karena panas.',disk:'Pindahkan game ke SSD.',dingin:'Bersihkan debu, cek kipas dan thermal paste.',berat:'Turunkan preset grafis atau pertimbangkan upgrade.',swap:'Tambah RAM dan pindahkan sistem serta game ke SSD.'};
const aturan=[['R1',['fps_rendah','gpu_tinggi','cpu_longgar'],'b_gpu'],['R2',['fps_rendah','cpu_tinggi','gpu_longgar'],'b_cpu'],['R3',['stutter','ram_penuh'],'ram'],['R4',['turun','panas'],'throttle'],['R5',['loading','hdd'],'disk'],['R6',['throttle'],'dingin'],['R7',['fps_rendah','cpu_tinggi','gpu_tinggi'],'berat'],['R8',['ram','hdd'],'swap']];
const tulis=([k,p,h])=>`${k}: JIKA ${p.map(x=>nama[x]).join(' DAN ')} MAKA ${nama[h]}`;
$('aturan').innerHTML=aturan.map(a=>`<li>${tulis(a)}</li>`).join('');
let riwayat=[];
try{riwayat=JSON.parse(localStorage.getItem('riwayat'))||[]}catch(e){}
function tampilRiwayat(){
  $('riwayat').innerHTML=riwayat.map(r=>`<li>${r}</li>`).join('')||'<li>Belum ada pengujian.</li>';
  try{localStorage.setItem('riwayat',JSON.stringify(riwayat))}catch(e){}
}
$('hapus').onclick=()=>{riwayat=[];tampilRiwayat()};
$('f').onsubmit=e=>{
  e.preventDefault();
  const n=id=>Number($(id).value),f=new Set();
  const uji={fps_rendah:n('fps')<n('target'),cpu_tinggi:n('cpu')>=90,cpu_longgar:n('cpu')<70,gpu_tinggi:n('gpu')>=95,gpu_longgar:n('gpu')<70,ram_penuh:n('ram')>=90,panas:n('suhu')>=85};
  for(const k in uji)if(uji[k])f.add(k);
  for(const k of ['stutter','turun','loading','hdd'])if($(k).checked)f.add(k);
  const jejak=[];let baru=true;
  while(baru){baru=false;
    for(const a of aturan){const [,p,h]=a;if(!f.has(h)&&p.every(x=>f.has(x))){f.add(h);jejak.push(a);baru=true}}}
  const skor=Math.min(100,Math.round(n('fps')/n('target')*100));
  $('skor').style.setProperty('--n',skor);
  $('angka').textContent=skor;
  $('status').textContent=`Skor FPS terhadap target. ${jejak.length} diagnosis ditemukan.`;
  $('hasil').innerHTML=jejak.map(([k,,h])=>`<div class="kartu"><h3>${nama[h]}</h3><p>${saran[h]}</p></div>`).join('')+(jejak.length?`<details><summary>Jejak penalaran</summary>${jejak.map(a=>`<p>${tulis(a)}</p>`).join('')}</details>`:'<p>Tidak ada aturan yang cocok dengan data ini.</p>');
  riwayat.unshift(`${n('fps')}/${n('target')} FPS, skor ${skor}: ${jejak.map(a=>nama[a[2]]).join(', ')||'tanpa diagnosis'}`);
  riwayat=riwayat.slice(0,5);tampilRiwayat();
};
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{
  const v=b.dataset.c.split(',');
  ['fps','target','cpu','gpu','ram','suhu'].forEach((id,i)=>$(id).value=v[i]);
  ['stutter','turun','loading','hdd'].forEach(id=>$(id).checked=false);
  segarkan();$('f').requestSubmit();
});
tampilRiwayat();
