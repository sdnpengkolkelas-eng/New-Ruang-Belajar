/* app.js — tampilan & alur aplikasi. Semua data lewat db.js (objek DB). */
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),uid=()=>Math.random().toString(36).slice(2,9);
const ic=(n,s='')=>`<svg class="ic" ${s}><use href="#${n}"/></svg>`,fi=(n,st,d)=>`<svg class="ic f" style="${st};animation-delay:${d}s"><use href="#${n}"/></svg>`;
let S={students:[],tasks:[],results:[]},me=null,pw='',tab='siswa',cbt=null,timer=null,ed=null;
const typ=q=>q.t||'pg',res=(s,t)=>S.results.find(r=>r.sid==s&&r.tid==t),ttl=id=>S.tasks.find(t=>t.id==id)?.judul||S.results.find(r=>r.tid==id)?.judul||'Tugas',nm=id=>S.students.find(s=>s.id==id)?.nama||'-';
const avg=a=>{a=a.filter(r=>r.skor!=null);return a.length?Math.round(a.reduce((x,y)=>x+y.skor,0)/a.length):'-'},mine=()=>S.results.filter(r=>r.sid==me);
const nl=r=>r.status=='koreksi'?`Menunggu koreksi (PG ${r.benar}/${r.total})`:'Nilai '+r.skor;
const appIdentity=()=>({
namaSekolah:window.APP_IDENTITY?.namaSekolah||'SD NEGERI PENGKO',
namaKelas:window.APP_IDENTITY?.namaKelas||'KELAS V',
tahunPelajaran:window.APP_IDENTITY?.tahunPelajaran||'2026/2027'
});
async function load(){try{S=await DB.loadPublic()}catch(e){toast('Gagal memuat data. Periksa koneksi.')}S.guru=S.guru||{nama:'',nip:'',jabatan:'',tahunPelajaran:'',namaKelas:'',namaSekolah:''};const i=appIdentity();document.title=`Ruang Belajar ${i.namaKelas} ${i.namaSekolah}`}
const loadGuru=async()=>{const d=await DB.loadAll();Object.assign(S,d);lastG=Date.now();if(d.migrated)setTimeout(()=>toast('Data lama dirapikan ('+d.migrated+' item)'),300)};
const sync=p=>Promise.resolve(p).then(()=>toast('Tersimpan')).catch(()=>toast('Gagal menyimpan. Periksa koneksi.'));
function toast(t){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2400)}
function routeTransition(title,subtitle,done){
document.querySelector('.route-transition')?.remove();
const d=document.createElement('div');
d.className='route-transition';
d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(238,243,252,.98);display:grid;place-items:center;padding:24px;text-align:center';
d.innerHTML=`<div class="route-transition-card" role="status"><div class="route-spinner" aria-hidden="true"></div><h2>Menyiapkan ${subtitle}</h2><p>Mohon tunggu sebentar...</p></div>`;
document.body.append(d);
setTimeout(()=>{
d.innerHTML=`<div class="route-transition-card route-welcome"><div class="route-welcome-icon">✓</div><small>Selamat datang</small><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div>`;
setTimeout(()=>{d.remove();done()},1100);
},900);
}
function go(h,wide,na,full){
const b=document.body.classList;b.toggle('wide',!!wide);b.toggle('nb',!!na);b.toggle('full',!!full);
const a=$('#app');if(!a)return;
a.innerHTML=h;
if(!na)scrollTo({top:0,behavior:'auto'});
}
function sheet(t,h){const d=document.createElement('div');d.className='sh';d.innerHTML=`<div><div class="row" style="margin-bottom:12px"><h2 style="margin:0">${t}</h2><button class="btn g s" onclick="this.closest('.sh').remove()">Tutup</button></div>${h}</div>`;d.onclick=e=>{if(e.target==d)d.remove()};document.body.append(d)}
const donut=(p,sz=128,c='#22c55e',t='#a3adc4')=>`<div class="dn" style="width:${sz}px;height:${sz}px"><svg width="${sz}" height="${sz}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="${t}" stroke-width="4.2"/><circle cx="18" cy="18" r="15" fill="none" stroke="${c}" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="${p*.942} 100" style="transition:stroke-dasharray .8s"/></svg><b style="font-size:${sz/4.4}px">${p}%</b></div>`;
const LG=()=>`<div class="logo im"><img src="icons/logo.png" alt="Ruang Belajar"></div>`;
const MP=['Matematika','Bahasa Indonesia','Bahasa Jawa','IPAS','Pendidikan Pancasila','Seni Budaya','KKA'];
let ktid='',rmp='all',KC=null,lastG=0,mulai=0;
const mt=t=>t.mapel||'Lainnya',mpOf=id=>{const t=S.tasks.find(x=>x.id==id);return t?mt(t):(S.results.find(r=>r.tid==id)?.mapel||'Lainnya')},MS=()=>[...MP,...(S.tasks.some(t=>!t.mapel)?['Lainnya']:[])];
const eye=(id,ph,kd)=>`<div class="fld">${ic('lock')}<input class="pe" id="${id}" type="password" placeholder="${ph}" ${kd?`onkeydown="${kd}"`:''}><button type="button" class="eye" onclick="tgp(this)" aria-label="Lihat atau sembunyikan password">${ic('eye')}</button></div>`;
const tgp=b=>{const i=b.parentNode.querySelector('input'),h=i.type=='password';i.type=h?'text':'password';b.innerHTML=ic(h?'eyeoff':'eye')};
function popup(icn,t,m,ok,fn){const d=document.createElement('div');d.className='mdl';d.innerHTML=`<div role="dialog" aria-modal="true"><div class="mi">${ic(icn)}</div><h3>${t}</h3><p class="mu">${m}</p><div class="row"><button class="btn g" data-x>Batal</button><button class="btn" data-y>${ok}</button></div></div>`;d.onclick=e=>{if(e.target==d)d.remove()};d.querySelector('[data-x]').onclick=()=>d.remove();d.querySelector('[data-y]').onclick=()=>{d.remove();fn()};document.body.append(d)}
function askOut(r){
const d=document.createElement('div');d.className='mdl';
const message=r==='login'?'Keluar akan kembali ke layar awal.':'Keluar akun akan kembali ke halaman masuk.';
d.innerHTML=`<div role="dialog" aria-modal="true" aria-labelledby="exit-title"><div class="mi">${ic('out')}</div><h3 id="exit-title">Keluar atau tutup aplikasi?</h3><p class="mu">${message} Tutup aplikasi akan mencoba menutup jendela ini.</p><div class="exit-actions"><div class="row"><button class="btn r" data-logout>Keluar akun</button><button class="btn" data-close>Tutup aplikasi</button></div><button class="btn g" data-cancel>Batal</button></div></div>`;
const dismiss=()=>d.remove();
d.onclick=e=>{if(e.target===d)dismiss()};
d.querySelector('[data-cancel]').onclick=dismiss;
d.querySelector('[data-logout]').onclick=()=>{dismiss();if(r==='login')loginOut();else if(r==='guru')out();else login('siswa')};
d.querySelector('[data-close]').onclick=()=>{dismiss();closeApplication()};
document.body.append(d);
d.querySelector('[data-cancel]').focus();
}
function closeApplication(){
let blocked=false;
try{window.close()}catch(e){blocked=true}
setTimeout(()=>{if(blocked||!window.closed)popup('out','Tutup aplikasi secara manual','Browser tidak mengizinkan aplikasi menutup jendela otomatis. Silakan tutup tab atau jendela browser ini.','Mengerti',()=>{})},150);
}
/* ---------- Pembuka & login ---------- */
function splash(){const i=appIdentity();return Promise.resolve(go(`<div class="spl"><div class="spt">${fi('cup','left:14%;top:18%',0)}${fi('doc','right:15%;top:14%',.7)}${fi('cal','left:11%;bottom:16%',1.4)}${fi('chat','right:12%;bottom:20%',2)}${LG()}</div>
<div class="spb"><h1>Ruang Belajar</h1><p>${esc(i.namaSekolah)} · ${esc(i.namaKelas)} · ${esc(i.tahunPelajaran)}</p><div class="lb swipe" id="swipeStart" role="button" tabindex="0" aria-label="Geser untuk mulai belajar"><span>Geser untuk Mulai Belajar</span><i id="swipeKnob">${ic('arr','style="width:28px;height:28px"')}</i></div><button id="inst" class="btn g" style="display:${window.ip?'block':'none'};margin:16px auto 0" onclick="instal()">📲 Pasang aplikasi di HP</button></div></div>`,0,0,1)).then(setupSwipe)}
function setupSwipe(){
const el=$('#swipeStart');if(!el)return;const knob=$('#swipeKnob');let start=0,x=0,drag=false;
const limit=()=>el.clientWidth-knob.offsetWidth-12;
const move=p=>{x=Math.max(0,Math.min(limit(),p));knob.style.transform=`translateX(${x}px)`;el.classList.toggle('ready',x>=limit()*.72)};
const reset=()=>{drag=false;x=0;el.classList.remove('ready','dragging');knob.style.transform='';el.style.setProperty('--swipe-progress','0')};
const activate=()=>{drag=false;el.classList.add('ready');x=limit();knob.style.transform=`translateX(${x}px)`;setTimeout(()=>login(),180)};
const down=e=>{drag=true;start=(e.touches?e.touches[0].clientX:e.clientX)-x;el.classList.add('dragging')};
const mm=e=>{if(!drag)return;const cx=e.touches?e.touches[0].clientX:e.clientX;move(cx-start)};
const up=()=>{if(!drag)return;if(x>=limit()*.82)activate();else reset()};
knob.addEventListener('pointerdown',e=>{e.preventDefault();down(e)});
window.addEventListener('pointermove',mm,{passive:true});window.addEventListener('pointerup',up,{passive:true});window.addEventListener('pointercancel',reset,{passive:true});
el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}});
}
let lgm='siswa';
function lform(){if(lgm=='guru')return`<h2 style="margin-left:0">Masuk guru</h2><p class="mu" style="margin-bottom:16px">Masukkan ${DB.live?'email dan ':''}kata sandi untuk mengelola kelas.</p>${DB.live?`<div class="fld">${ic('me')}<input id="em" type="email" autocomplete="username" placeholder="Email guru" value="${esc(localStorage.getItem('rb_em')||'')}"></div>`:''}${eye('pw','Kata sandi guru',"if(event.key=='Enter')guruIn()")}<button class="btn login-submit w" onclick="guruIn()">Masuk Dasbor Guru</button>`;
const st=[...S.students].sort((a,b)=>a.nama.localeCompare(b.nama)),sv=localStorage.getItem('rb_sid');return`<h2 style="margin-left:0">Halo, siapa kamu?</h2><p class="mu" style="margin-bottom:16px">Pilih namamu dan masukkan password dari guru.</p><div class="fld">${ic('me')}<select id="sel"><option value="">Pilih namamu…</option>${st.map(s=>`<option value="${s.id}" ${s.id==sv?'selected':''}>${esc(s.nama)}</option>`).join('')}</select></div>${eye('spw','Password siswa',"if(event.key=='Enter')siswaIn()")}<button class="btn login-submit w" onclick="siswaIn()">Masuk &amp; Belajar</button>`}
function login(m){clearInterval(timer);cbt=null;if(m)lgm=m;const i=appIdentity();go(`<div class="lg"><div class="lgl">${fi('cup','left:8%;top:14%',0)}${fi('doc','right:9%;top:12%',.8)}${fi('cal','left:7%;bottom:26%',1.5)}${fi('chat','right:8%;bottom:24%',2.2)}${LG()}<h1>Ruang Belajar</h1><p>${esc(i.namaSekolah)} · ${esc(i.namaKelas)} · ${esc(i.tahunPelajaran)}</p></div>
<div class="lgr"><div class="card lgc"><div class="seg ${lgm=='guru'?'g':''}"><button class="${lgm=='siswa'?'on':''}" onclick="lsw('siswa')">Siswa</button><button class="${lgm=='guru'?'on':''}" onclick="lsw('guru')">Guru</button></div><div id="lf">${lform()}</div><div class="login-divider"><span>atau</span></div><button class="login-out w" onclick="askOut('login')">${ic('out')}<span>Keluar / Logout</span></button></div><p class="mu" style="text-align:center;margin-top:14px">© ${esc(i.namaSekolah)}</p></div></div>`,0,0,1)}
function lsw(m){lgm=m;const e=$('.seg');e.classList.toggle('g',m=='guru');[...e.children].forEach((b,i)=>b.classList.toggle('on',(i==1)==(m=='guru')));$('#lf').innerHTML=lform()}
async function loginOut(){try{await DB.logout()}catch(e){return toast('Gagal keluar. Coba lagi.')}me=null;try{localStorage.removeItem('rb_sid')}catch(e){}splash()}
async function siswaIn(){const v=$('#sel')?.value||'',p=$('#spw')?.value||'';if(!v)return toast('Pilih namamu dulu');if(!p)return toast('Masukkan password siswa');if(!await DB.siswaLogin(v,p))return toast('Nama atau password siswa salah');try{const[r,t]=await Promise.all([DB.hasilSiswa(v),DB.tasksAktif()]);S.results=r;S.tasks=t}catch(e){return toast('Gagal memuat data. Periksa koneksi.')}localStorage.setItem('rb_sid',v);me=v;DB.flush();const s=S.students.find(x=>x.id==v);routeTransition(s?s.nama:'Siswa', 'halaman belajar', home)}
async function guruIn(){const p=$('#pw').value,em=$('#em')?.value.trim()||'';if(!p||(DB.live&&!em))return toast(DB.live?'Isi email dan kata sandi':'Isi kata sandi');const r=await DB.guruLogin(em,p);if(r!==true)return toast(r=='bukan-guru'?'Akun ini bukan akun guru':'Email atau kata sandi salah');if(em)localStorage.setItem('rb_em',em);try{await loadGuru()}catch(e){return toast('Gagal memuat data guru')}tab='';ed=null;const g=S.guru||{};routeTransition(g.nama||'Bapak/Ibu Guru','dasbor guru',()=>{guru();const o=oldAct();if(o.length)setTimeout(()=>toast(o.length+' tugas aktif sudah lebih dari 7 hari (menu Kelola Tugas)'),1200)})}
async function out(){try{await DB.logout()}catch(e){return toast('Gagal keluar. Coba lagi.')}me=null;await load();login('siswa')}
/* ---------- Siswa ---------- */
function tl(a){return a.map(t=>{const r=res(me,t.id);return`<div class="li"><div><b>${esc(t.judul)}</b><div class="mu">${t.mapel?esc(t.mapel)+' · ':''}${t.n} soal · ${t.durasi} menit</div></div>${r?`<span class="mu">${r.status=='koreksi'?'Menunggu koreksi':'Selesai · '+r.skor}</span>`:`<button class="btn s" onclick="document.querySelector('.sh').remove();start('${t.id}')">Kerjakan</button>`}</div>`}).join('')||'<p class="mu">Tidak ada tugas.</p>'}
function home(){clearInterval(timer);cbt=null;const s=S.students.find(x=>x.id==me);if(!s)return login();const act=S.tasks.filter(t=>t.aktif),fin=t=>res(me,t.id)?.status=='selesai',done=act.filter(fin).length,sub=act.filter(t=>!res(me,t.id)).length,unf=act.length-done,wait=unf-sub,p=act.length?Math.round(done/act.length*100):0;
const T=(i,n,l,x,c)=>`<button class="tl ${c||''}" onclick="${x}">${ic(i)}${l}${n}</button>`;
const i=appIdentity();
go(`<div class="hd"><div class="row"><div class="row" style="gap:12px"><div class="av im"><img src="icons/logo.png" alt=""></div><div><h1>Halo, ${esc(s.nama.split(' ')[0])},</h1><small>Siswa ${esc(i.namaKelas)} · ${esc(i.namaSekolah)}</small></div></div><div class="bell" onclick="progres()">${ic('bell')}${unf?'<u></u>':''}</div></div></div>
<div class="main"><div class="sec" id="tugas" style="margin-top:-112px;color:#fff;position:relative"><h2>Tugas Aktif</h2><a style="color:#fff" onclick="semua()">Lihat Semua</a></div>
<div class="hs">${act.map((t,i)=>{const r=res(me,t.id);return`<div class="tc ${i%2?'bl':''}" onclick="${r?`toast('Tugas ini sudah dikerjakan')`:`start('${t.id}')`}"><h4>${esc(t.judul)}</h4><small>*${t.n} Soal · ${t.durasi} menit</small><div class="ln"><div><i style="width:${r?r.skor||0:0}%"></i></div>${r?`<span>${r.status=='koreksi'?'Menunggu koreksi':'Selesai · '+r.skor}</span>`:`<span>Kerjakan</span>${ic('lock')}`}</div></div>`}).join('')||'<div class="card mu" style="width:100%">Belum ada tugas aktif dari guru.</div>'}</div>
<h2>Menu Utama</h2><div class="mn">
${T('book','','Tugas<br>Aktif',"$('#tugas').scrollIntoView({behavior:'smooth',block:'center'})",'d')}
${T('doc',sub?'<span class="bd n">NEW</span>':'','Kerjakan<br>Tugas','nextT()')}
${T('chat',unf?`<span class="bd">${unf}</span>`:'','Belum<br>Selesai','belum()')}
${T('clip','','Tugas<br>Selesai','selesai()')}
${T('cup','','Nilaiku','nilai()')}
${T('fold','','Progres<br>Belajar','progres()')}
${T('cal','','Riwayat<br>Tugas','riwayat()')}
${T('grid','','Petunjuk','lain()')}</div>
<div class="dots"><i></i><i></i><i></i></div>
<h2>Progres Belajar</h2><div class="pc" onclick="progres()" style="margin:0 0 16px;padding-bottom:22px;cursor:pointer">${donut(p)}<div><h3>Progres Belajar Kamu</h3><p><em>${done}</em> dari ${act.length} Tugas <span>Selesai</span></p><div class="bar"><i style="width:${p}%"></i></div>${wait?`<small style="opacity:.75;display:block;margin-top:8px">${wait} tugas menunggu koreksi guru</small>`:''}${unf?'<small style="display:inline-block;margin-top:10px;background:rgba(255,255,255,.15);padding:6px 12px;border-radius:99px;font-weight:500">Ketuk untuk melihat tugas yang belum selesai ›</small>':'<small style="display:block;margin-top:8px;opacity:.8">Semua tugas sudah dikoreksi 🎉</small>'}</div></div></div>
<div style="height:100px"></div>
<div class="nav"><button class="on" onclick="home()">${ic('home')}</button><button onclick="cari()">${ic('srch')}</button><button onclick="nilai()">${ic('heart')}</button><button onclick="askOut('siswa')" title="Keluar">${ic('out')}</button></div>`)}
function nextT(){const n=S.tasks.find(t=>t.aktif&&!res(me,t.id));n?start(n.id):toast('Semua tugas sudah selesai 🎉')}
const lst=a=>a.map(([x,y])=>`<div class="li"><b>${esc(x)}</b><span class="mu">${esc(y)}</span></div>`).join('')||'<p class="mu">Belum ada data.</p>';
function progres(){const a=S.tasks.filter(t=>t.aktif),b=a.filter(t=>res(me,t.id)?.status!='selesai'),p=a.length?Math.round((a.length-b.length)/a.length*100):0;sheet('Progres belajar',`<div style="display:flex;justify-content:center;margin-bottom:10px">${donut(p,130,'#22c55e','#dbe7ff')}</div><p class="mu" style="text-align:center;margin-bottom:10px">Dihitung dari tugas yang sudah dikoreksi guru</p>`+(b.length?`<p style="text-align:center;margin-bottom:8px"><b>${b.length} tugas belum selesai</b></p>${tl(b)}`:'<p style="text-align:center"><b>Hebat! Semua tugas sudah selesai 🎉</b></p>')+`<p style="text-align:center;margin-top:14px;font-weight:600;color:#1d4fb8">Semangat belajar! Terus berusaha, setiap langkahmu membawa kemajuan. 🌱</p>`)}
function belum(){sheet('Belum selesai',tl(S.tasks.filter(t=>t.aktif&&res(me,t.id)?.status!='selesai')))}
function semua(){sheet('Semua tugas aktif',tl(S.tasks.filter(t=>t.aktif)))}
function cari(){sheet('Cari tugas',`<input id="q" placeholder="Ketik nama tugas…" oninput="cr()"><div id="cl"></div>`);cr()}
function cr(){const v=($('#q').value||'').toLowerCase();$('#cl').innerHTML=tl(S.tasks.filter(t=>t.aktif&&t.judul.toLowerCase().includes(v)))}
function nilai(){const v=mine();if(!v.length)return sheet('Nilaiku','<p class="mu">Belum ada nilai.</p>');const g={};v.forEach(r=>{(g[mpOf(r.tid)]=g[mpOf(r.tid)]||[]).push(r)});
sheet('Nilaiku',[...MP,'Lainnya'].filter(m=>g[m]).map(m=>`<div style="margin-top:14px;font-weight:600;color:#1d4fb8"><span>${esc(m)}</span></div>${lst(g[m].map(r=>[ttl(r.tid),nl(r)]))}`).join(''))}
function selesai(){sheet('Tugas selesai',lst(mine().map(r=>[ttl(r.tid),nl(r)])))}
function riwayat(){sheet('Riwayat tugas',lst(mine().map(r=>[ttl(r.tid),r.waktu])))}
function lain(){sheet('Petunjuk',`<p style="line-height:1.7">Jawab setiap soal lalu tekan <b>Kumpulkan</b>. Nomor hijau berarti sudah dijawab. Soal pilihan ganda dinilai otomatis, sedangkan isian singkat dan uraian dikoreksi guru. Tugas hanya bisa dikerjakan sekali.</p>`)}
function profil(){const v=mine(),i=appIdentity();sheet('Profilku',`<div style="text-align:center;margin-bottom:14px"><div class="av im" style="margin:0 auto 10px;width:80px;height:80px"><img src="icons/logo.png" alt=""></div><b style="font-size:18px">${esc(nm(me))}</b><div class="mu">Siswa ${esc(i.namaKelas)} · ${esc(i.namaSekolah)}</div></div>${lst([['Tugas selesai',v.length]])}<button class="btn r w" style="margin-top:14px" onclick="document.querySelector('.sh').remove();askOut('siswa')">Keluar</button>`)}
async function start(id){
if(mulai)return;const t=S.tasks.find(x=>x.id==id);if(!t)return;mulai=1;toast('Memuat soal…');
const dk='rb_d:'+me+':'+id;let d=null;try{d=JSON.parse(localStorage.getItem(dk)||'null')}catch(e){}
let soal=null;try{soal=await DB.soalAktif(id)}catch(e){}
if(!soal||!soal.length)soal=d&&d.soal;mulai=0;
if(!soal||!soal.length)return toast('Gagal memuat soal. Periksa koneksi lalu coba lagi.');
cbt={t:{...t,soal},i:0,a:soal.map(q=>typ(q)=='pg'?-1:''),end:Date.now()+t.durasi*60000};
if(d&&Array.isArray(d.a)&&d.a.length==soal.length){cbt.a=d.a;cbt.i=d.i||0;cbt.end=d.end}
sv();qv();clearInterval(timer);timer=setInterval(tick,1000)}
function tick(){if(!cbt)return;const l=Math.max(0,cbt.end-Date.now()),e=$('#tm');if(e)e.textContent=Math.floor(l/60000)+':'+String(Math.floor(l%60000/1000)).padStart(2,'0');if(!l)finish()}
function back(){if(confirm('Kembali ke dasbor? Jawabanmu tetap tersimpan, tetapi waktu terus berjalan.'))home()}
function qv(na){const{t,i,a}=cbt,q=t.soal[i],ty=typ(q),dn=v=>v!==-1&&v!=='';
const inp=ty=='pg'?q.o.map((o,k)=>`<div class="opt ${a[i]==k?'on':''}" onclick="pick(${k})"><i>${'ABCD'[k]}</i>${esc(o)}</div>`).join(''):ty=='is'?`<input type="text" value="${esc(a[i])}" placeholder="Ketik jawabanmu…" oninput="cbt.a[cbt.i]=this.value;sv()">`:`<textarea placeholder="Tulis jawabanmu…" oninput="cbt.a[cbt.i]=this.value;sv()">${esc(a[i])}</textarea>`;
go(`<div class="hd" style="padding-bottom:90px"><button class="btn g s" onclick="back()" style="margin-bottom:14px">← Kembali ke Dasbor</button><div class="row"><div><small>${esc(t.judul)}</small><h1>Soal ${i+1} dari ${t.soal.length}</h1></div><div style="background:#eef4ff;color:#1d4fb8;border-radius:16px;padding:10px 16px;font-weight:700">⏱ <span id="tm"></span></div></div></div>
<div class="main"><div class="cb"><div class="card" style="margin-top:-70px"><span class="mu">${{pg:'Pilihan ganda',is:'Isian singkat',ur:'Uraian'}[ty]}</span><p style="font-weight:600;font-size:17px;line-height:1.5;margin:4px 0 16px">${esc(q.q)}</p>${inp}</div>
<div class="row"><button class="btn g" ${i?'':'disabled'} onclick="nav(${i-1})">Sebelumnya</button>${i<t.soal.length-1?`<button class="btn" onclick="nav(${i+1})">Lanjut</button>`:`<button class="btn" style="background:linear-gradient(90deg,#16a34a,#22c55e)" onclick="if(cbt.a.some(v=>v===-1||v==='')&&!confirm('Masih ada soal belum dijawab. Kumpulkan?'))return;finish()">Kumpulkan</button>`}</div>
<div class="nums">${t.soal.map((_,n)=>`<button class="${n==i?'c':dn(a[n])?'d':''}" onclick="nav(${n})">${n+1}</button>`).join('')}</div></div></div>`,0,na);tick()}
const sv=()=>{if(cbt)try{localStorage.setItem('rb_d:'+me+':'+cbt.t.id,JSON.stringify({a:cbt.a,i:cbt.i,end:cbt.end,soal:cbt.t.soal}))}catch(e){}};
const pick=k=>{cbt.a[cbt.i]=k;sv();qv(1)},nav=i=>{cbt.i=i;sv();qv(1)};
function finish(){if(!cbt)return;clearInterval(timer);const{t,a}=cbt,N=t.soal.length,pg=t.soal.filter(q=>typ(q)=='pg'),ok=t.soal.filter((q,i)=>typ(q)=='pg'&&a[i]==q.k).length,man=N-pg.length;cbt=null;
const r={sid:me,tid:t.id,judul:t.judul,mapel:t.mapel||'',skor:man?null:Math.round(ok/N*100),benar:ok,total:pg.length,waktu:new Date().toLocaleString('id-ID'),status:man?'koreksi':'selesai'};S.results.push(r);localStorage.removeItem('rb_d:'+me+':'+t.id);DB.submit(r,a).then(ok=>{if(!ok)toast('Jawaban tersimpan di HP dan akan terkirim saat online')});
go(`<div class="splash"><div class="logo">${ic(man?'clip':r.skor>=75?'cup':'ok')}</div><h1 style="font-size:${man?30:72}px">${man?'Terkumpul!':r.skor}</h1><p>${man?`Pilihan ganda: ${ok} dari ${pg.length} benar.<br>Isian singkat dan uraian akan dikoreksi guru.`:`${ok} dari ${N} soal benar`}</p><button class="lb" style="padding-left:30px" onclick="home()">Kembali ke dasbor<i>${ic('arr','style="width:28px;height:28px"')}</i></button></div>`,0,0,1)}
/* ---------- Template & import ---------- */
const lib=u=>lib.c[u]||(lib.c[u]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)}));lib.c={};
const XU='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',MU='https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
const PU='https://cdnjs.cloudflare.com/ajax/libs/pizzip/3.1.7/pizzip.min.js';
const dl=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()};
const xmlesc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
async function tpl(k,name,title,note,aoa,w){if(k=='x'){try{await lib(XU)}catch(e){return toast('Gagal memuat pustaka Excel')}const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=w.map(x=>({wch:x}));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Data');XLSX.writeFile(wb,name+'.xlsx')}else{try{await lib(PU)}catch(e){return toast('Gagal memuat pustaka Word')}const zip=new PizZip(),p=t=>`<w:p><w:r><w:t xml:space="preserve">${xmlesc(t)}</w:t></w:r></w:p>`,cell=(t,bold=false)=>`<w:tc><w:p><w:r>${bold?'<w:rPr><w:b/></w:rPr>':''}<w:t xml:space="preserve">${xmlesc(t)}</w:t></w:r></w:p></w:tc>`,rows=aoa.map((r,i)=>`<w:tr>${r.map(c=>cell(c,i===0)).join('')}</w:tr>`).join('');
zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
zip.folder('_rels').file('.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
zip.folder('word').file('document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${p(title)}${p(note)}<w:tbl><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/><w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/><w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr>${rows}</w:tbl><w:sectPr/></w:body></w:document>`);
dl(new Blob([zip.generate({type:'uint8array'})],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),name+'.docx')}}
const SH=['No','Tipe (PG/ISIAN/URAIAN)','Pertanyaan','Pilihan A','Pilihan B','Pilihan C','Pilihan D','Kunci / Pedoman'];
const tplSoal=k=>tpl(k,'Template-Soal','Template Soal Ruang Belajar','Isi tabel ini lalu simpan sebagai .docx dan unggah di aplikasi. Tipe: PG, ISIAN, atau URAIAN. Kunci PG diisi huruf A–D. Hapus baris contoh sebelum diunggah.',[SH,[1,'PG','Ibu kota Indonesia adalah…','Bandung','Jakarta','Surabaya','Medan','B'],[2,'ISIAN','Hasil 7 x 8 = …','','','','','56'],[3,'URAIAN','Jelaskan proses terjadinya hujan!','','','','','Penguapan, kondensasi, presipitasi']],[5,22,45,16,16,16,16,30]);
const tplSiswa=k=>tpl(k,'Template-Siswa','Template Data Siswa','Isi nama dan password siswa, lalu simpan sebagai .docx dan unggah di aplikasi.',[['No','Nama Siswa','Password'],[1,'Contoh Nama Siswa','siswa123'],[2,'',''],[3,'','']],[6,35,18]);
async function rd(f){const b=await f.arrayBuffer(),n=f.name.toLowerCase();if(/\.xlsx?$/.test(n)){await lib(XU);const w=XLSX.read(b);return XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1,defval:''}).map(r=>r.map(c=>String(c).trim()))}if(n.endsWith('.docx')){await lib(MU);const d=new DOMParser().parseFromString((await mammoth.convertToHtml({arrayBuffer:b})).value,'text/html');return[...d.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>c.textContent.trim()))}throw 0}
async function imp(k,inp){const f=inp.files[0];if(!f)return;try{const rows=await rd(f);
if(k=='siswa'){const ex=new Set(S.students.map(s=>s.nama.toLowerCase()));let n=0;const add=[];rows.forEach(r=>{const a=/^\d+$/.test(r[0]),x=(a?r[1]:r[0])||'',p=((a?r[2]:r[1])||'').trim();if(!x||/^(no|nama.*)$/i.test(x)||/^\d+$/.test(x)||/^contoh/i.test(x)||ex.has(x.toLowerCase()))return;ex.add(x.toLowerCase());const o={id:uid(),nama:x,pw:p||'siswa123'};S.students.push(o);add.push(o);n++});if(!n)throw 0;sync(DB.saveStudents(add));guru(1);setTimeout(()=>toast(n+' siswa ditambahkan'),50)}
else{const q=[];rows.forEach(r=>{const t=({PG:'pg',ISIAN:'is',URAIAN:'ur'})[(r[1]||'').toUpperCase().split(' ')[0]];if(!t||!r[2])return;const o={t,q:r[2]};if(t=='pg'){o.o=r.slice(3,7);o.k='ABCD'.indexOf((r[7]||'').toUpperCase());if(o.k<0||o.o.some(x=>!x))return}else o.k=r[7]||'';q.push(o)});if(!q.length)throw 0;if(ed.soal.length==1&&!ed.soal[0].q)ed.soal=[];ed.soal.push(...q);guru(1);toast(q.length+' soal berhasil diimpor')}}catch(e){toast('File tidak terbaca. Gunakan template yang disediakan.')}inp.value=''}
const upz=k=>`<div class="up"><p class="mu" style="margin-bottom:10px">Unduh template, isi, lalu unggah kembali (Excel .xlsx atau Word .docx).</p><div class="sp" style="justify-content:center;margin-bottom:12px"><button class="btn g s" onclick="tpl${k=='siswa'?'Siswa':'Soal'}('x')">⬇ Template Excel</button><button class="btn g s" onclick="tpl${k=='siswa'?'Siswa':'Soal'}('w')">⬇ Template Word</button></div><label class="btn s" style="display:inline-block">⬆ Unggah file<input type="file" accept=".xlsx,.xls,.docx" hidden onchange="imp('${k}',this)"></label></div>`;
/* ---------- Guru ---------- */
const bq=()=>({t:'pg',q:'',o:['','','',''],k:0}),cnt=t=>`${t.n} soal (${t.npg} PG)`,oldAct=()=>S.tasks.filter(t=>t.aktif&&t.at&&Date.now()-t.at>6048e5),oldBox=()=>{const o=oldAct();return o.length?`<div class="card" style="background:#fff7e0"><b>${o.length} tugas aktif sudah lebih dari 7 hari</b><p class="mu" style="margin:6px 0 10px">Tugas aktif yang menumpuk membuat daftar siswa panjang dan memperlambat aplikasi. Nonaktifkan yang sudah selesai dibahas (nilai tetap aman).</p><button class="btn s" onclick="nonaktifLama()">Nonaktifkan semuanya</button></div>`:''};
function nonaktifLama(){const o=oldAct();if(!o.length)return;if(!confirm('Nonaktifkan '+o.length+' tugas lama? Nilai siswa tidak terhapus.'))return;o.forEach(t=>t.aktif=false);sync(DB.nonaktifkan(o.map(t=>t.id)));guru(1)}
function guru(na,overlay){
if(!overlay&&tab&&document.querySelector('.sh'))overlay=true;
const g=S.guru||{};const act=S.tasks.filter(t=>t.aktif),n=S.students.length,kc=S.results.filter(r=>r.status=='koreksi').length;let tot=0,dn=0;
const rows=act.map(t=>{const d=S.results.filter(r=>r.tid==t.id).length;tot+=n;dn+=d;return`<div style="margin-top:12px"><div class="row" style="font-size:13px"><b>${esc(t.judul)}</b><span style="opacity:.8">${d}/${n} siswa</span></div><div class="bar" style="width:100%;margin-top:6px"><i style="width:${n?d/n*100:0}%"></i></div></div>`}).join('')||'<p style="opacity:.8;margin-top:6px;font-size:14px">Belum ada tugas yang diaktifkan.</p>';
const p=tot?Math.round(dn/tot*100):0;let b='';
if(tab=='siswa')b=`<div class="card"><h2 style="margin-left:0">Tambah siswa</h2><div class="orow" style="flex-wrap:wrap"><input id="ns" type="text" placeholder="Nama siswa" style="margin:0;flex:1 1 180px" onkeydown="if(event.key=='Enter')addS()"><input id="ns_pw" type="text" placeholder="Password siswa" style="margin:0;flex:1 1 150px"><button class="btn" onclick="addS()">Tambah</button></div></div><div class="card"><h2 style="margin-left:0">Import data siswa</h2>${upz('siswa')}</div><div class="card"><h2 style="margin-left:0">${n} siswa</h2><p class="mu" style="margin-bottom:8px">Password dapat dilihat dan diubah oleh guru.</p>${[...S.students].sort((a,b)=>a.nama.localeCompare(b.nama)).map(s=>`<div class="li" style="align-items:flex-end;flex-wrap:wrap"><span style="flex:1 1 140px">${esc(s.nama)}</span><input id="sp_${s.id}" type="text" value="${esc(s.pw||'')}" placeholder="Password" style="width:130px;margin:0"><button class="btn s" onclick="setSP('${s.id}')">Simpan</button><button class="btn r s" onclick="delS('${s.id}')">Hapus</button></div>`).join('')||'<p class="mu">Belum ada siswa.</p>'}</div>`;
if(tab=='identitas')b=`<div class="card"><h2 style="margin-left:0">Identitas guru</h2><p class="mu" style="margin-bottom:12px">Nama sekolah, nama kelas, dan tahun pelajaran diatur dari HTML aplikasi.</p><label class="mu">Nama lengkap</label><input id="gn" type="text" value="${esc(g.nama)}" placeholder="Contoh: Siti Aminah, S.Pd."><label class="mu">NIP</label><input id="gp" type="text" inputmode="numeric" value="${esc(g.nip)}" placeholder="NIP"><label class="mu">Jabatan</label><input id="gj" type="text" value="${esc(g.jabatan)}" placeholder="Contoh: Guru Kelas V"><button class="btn w" onclick="saveG()">Simpan identitas</button></div><div class="card"><h2 style="margin-left:0">Ganti password</h2><p class="mu" style="margin-bottom:12px">Password dipakai untuk masuk ke dasbor guru.</p><label class="mu">Password lama</label>${eye('gpo','Password lama')}<label class="mu">Password baru</label>${eye('gpn','Password baru (minimal 6 karakter)')}<label class="mu">Ulangi password baru</label>${eye('gpc','Ulangi password baru',"if(event.key=='Enter')gantiPw()")}<button class="btn w" onclick="gantiPw()">Ganti password</button></div><div class="card"><h2 style="margin-left:0">Koneksi data</h2><p class="mu" style="margin-bottom:12px">${DB.live?'Terhubung ke Firebase.':'Mode demo: data hanya tersimpan di browser ini. Isi firebase-config.js untuk memakai Firebase.'}</p><button class="btn g w" onclick="tesKon()">Tes koneksi</button></div>`;
if(tab=='tugas')b=ed?bld():`<button class="btn w" style="margin-bottom:14px" onclick="ed={judul:'',mapel:'',durasi:15,soal:[bq()]};guru()">+ Buat Tugas Baru</button>${oldBox()}<div class="card"><h2 style="margin-left:0">Daftar tugas</h2>${S.tasks.map(t=>`<div class="li"><div><b>${esc(t.judul)}</b><div class="mu">${esc(t.mapel||'Tanpa mapel')} · ${cnt(t)} · ${t.durasi} menit</div></div><div class="sp"><button class="btn s ${t.aktif?'':'g'}" onclick="tog('${t.id}')">${t.aktif?'Aktif':'Nonaktif'}</button><button class="btn g s" onclick="editT('${t.id}')">Edit</button><button class="btn r s" onclick="delT('${t.id}')">Hapus</button></div></div>`).join('')||'<p class="mu">Belum ada tugas.</p>'}</div>`;
if(tab=='koreksi'){const man=S.tasks.filter(t=>t.n>t.npg),pc=t=>S.results.filter(r=>r.tid==t.id&&r.status=='koreksi').length,sl=man.find(t=>t.id==ktid),rr=sl?S.results.filter(r=>r.tid==sl.id):[],pd=rr.filter(r=>r.status=='koreksi'),dd=rr.filter(r=>r.status!='koreksi');
b=`<div class="card"><h2 style="margin-left:0">Koreksi jawaban</h2><p class="mu" style="margin-bottom:10px">Pilih tugas terlebih dahulu agar jawaban tidak tercampur dengan tugas lain. Pilihan ganda dinilai otomatis; isian singkat dan uraian dinilai di sini.</p><select onchange="ktid=this.value;guru(1)"><option value="">Pilih tugas…</option>${man.map(t=>`<option value="${t.id}" ${t.id==ktid?'selected':''}>${esc(t.judul)}${t.mapel?' · '+esc(t.mapel):''} (${pc(t)} perlu koreksi)</option>`).join('')}</select>`+(sl?`<div class="mu" style="margin:4px 0 6px;font-weight:600">Perlu dikoreksi (${pd.length})</div>`+(pd.map(r=>`<div class="li"><div><b>${esc(nm(r.sid))}</b><div class="mu">PG ${r.benar}/${r.total}</div></div><button class="btn s" onclick="kor('${r.sid}','${r.tid}')">Koreksi</button></div>`).join('')||'<p class="mu">Semua jawaban pada tugas ini sudah dikoreksi 🎉</p>')+(dd.length?`<div class="mu" style="margin:14px 0 6px;font-weight:600">Sudah dikoreksi (${dd.length})</div>`+dd.map(r=>`<div class="li"><div><b>${esc(nm(r.sid))}</b><div class="mu">Nilai ${r.skor}</div></div><button class="btn g s" onclick="kor('${r.sid}','${r.tid}')">Ubah</button></div>`).join(''):''):'<p class="mu" style="margin-top:4px">Belum ada tugas dipilih.</p>')+'</div>'}
if(tab=='rekap'){const rm=['all',...MS()].includes(rmp)?rmp:'all';b=`<div class="rekap-toolbar"><button class="btn s" onclick="cetak()">🖨 Pusat Cetak</button><button class="btn r s" onclick="resetAll()">Reset semua tugas</button></div><div class="rekap-filter"><label class="mu" for="mapelRekap">Mata pelajaran</label><select id="mapelRekap" onchange="rmp=this.value;guru(1,true)"><option value="all" ${rm=='all'?'selected':''}>Semua Mapel</option>${MS().map(m=>`<option value="${esc(m)}" ${rm==m?'selected':''}>${esc(m)}</option>`).join('')}</select></div>${rm!='all'&&!S.tasks.some(t=>mt(t)==rm)?'<p class="mu" style="margin-bottom:10px">Belum ada tugas pada mata pelajaran ini.</p>':''}<div class="tw"><table>${rtbl(rm,1)}</table></div>`}
const TB=(k,i,l,bd)=>`<button class="tl ${tab==k?'d':''}" style="aspect-ratio:auto;padding:14px 4px" onclick="openGuruMenu('${k}')">${ic(i)}${l}${bd?`<span class="bd">${bd}</span>`:''}</button>`;
const activeTaskDesktop=act.slice(0,4).map(t=>{
const submitted=S.results.filter(r=>r.tid==t.id).length,progress=n?Math.min(100,Math.round(submitted/n*100)):0;
return`<button class="gd-task" onclick="openGuruMenu('tugas')"><span class="gd-task-main"><b>${esc(t.judul)}</b><small>${esc(t.mapel||'Tanpa mapel')} · ${submitted}/${n} siswa</small></span><span class="gd-task-progress"><i style="width:${progress}%"></i></span><strong>${progress}%</strong></button>`;
}).join('')||'<div class="gd-empty"><span>Belum ada tugas aktif</span><small>Buat atau aktifkan tugas dari menu Kelola Tugas.</small></div>';
const desktopGuruHome=`
<section class="gd-home" aria-label="Ringkasan dasbor guru">
  <div class="gd-heading"><div><small>Ringkasan hari ini</small><h2>Aktivitas Kelas</h2></div><button class="gd-link" onclick="openGuruMenu('tugas')">Kelola tugas →</button></div>
  <div class="gd-layout">
    <div class="gd-stats">
      <button class="gd-stat" onclick="openGuruMenu('siswa')"><span class="gd-stat-icon">👥</span><span><small>Jumlah Siswa</small><b>${n}</b></span></button>
      <button class="gd-stat" onclick="openGuruMenu('tugas')"><span class="gd-stat-icon">📋</span><span><small>Tugas Aktif</small><b>${act.length}</b></span></button>
      <button class="gd-stat" onclick="openGuruMenu('koreksi')"><span class="gd-stat-icon">✍️</span><span><small>Perlu Koreksi</small><b>${kc}</b></span></button>
    </div>
    <div class="gd-active">
      <div class="gd-active-title"><h3>Tugas Aktif</h3><span>${act.length} tugas</span></div>
      <div class="gd-task-list">${activeTaskDesktop}</div>
    </div>
  </div>
</section>`;
const i=appIdentity();
go(`<div class="hd"><div class="row"><div class="row" style="gap:12px"><div class="av im"><img src="icons/logo.png" alt=""></div><div><h1>${esc(g.nama||'Bapak/Ibu Guru')}</h1><small>${g.nip?'NIP '+esc(g.nip):'NIP belum diisi'} · ${esc(g.jabatan||'Jabatan belum diisi')}</small><br><small style="opacity:.65">Dashboard Ruang Belajar ${esc(i.namaSekolah)} · ${esc(i.namaKelas)} · ${esc(i.tahunPelajaran)}</small></div></div><div class="sp" style="flex-wrap:nowrap"><button class="btn g s" onclick="reloadG()" title="Muat ulang data">⟳</button><button class="btn g s" onclick="askOut('guru')">Keluar</button></div></div></div>
<div class="main"><div class="pc" style="margin-bottom:22px">${donut(p,112)}<div style="flex:1"><h3 style="font-size:17px">Progres Tugas Hari Ini</h3>${rows}</div></div>
<h2>Menu Guru</h2><div class="mn c6" style="margin-bottom:18px">${TB('siswa','usr','Database<br>Siswa')}${TB('tugas','doc','Kelola<br>Tugas')}${TB('koreksi','clip','Koreksi<br>Jawaban',kc)}${TB('rekap','fold','Rekap<br>Nilai')}${TB('identitas','idc','Identitas<br>Guru')}<button class="tl" style="aspect-ratio:auto;padding:14px 4px" onclick="cetak()">${ic('grid')}Pusat<br>Cetak</button></div>${desktopGuruHome}${overlay?'':b}</div>`,true,na)
if(overlay){document.querySelector('.sh')?.remove();const titles={siswa:'Database Siswa',tugas:'Kelola Tugas',koreksi:'Koreksi Jawaban',rekap:'Rekap Nilai',identitas:'Identitas Guru'};sheet(titles[tab]||'Menu Guru',b)}
}
function openGuruMenu(k){tab=k;ed=null;guru(1,true)}
function bld(){return`<div class="card"><h2 style="margin-left:0">${ed.id?'Edit':'Buat'} tugas</h2><label class="mu">Judul tugas</label><input type="text" placeholder="Contoh: Latihan IPAS Bab 1" value="${esc(ed.judul)}" oninput="ed.judul=this.value"><label class="mu">Mata pelajaran</label><select onchange="ed.mapel=this.value"><option value="">Pilih mata pelajaran…</option>${MP.map(m=>`<option ${ed.mapel==m?'selected':''}>${m}</option>`).join('')}</select><label class="mu">Durasi pengerjaan (menit)</label><input type="number" min="1" value="${ed.durasi}" oninput="ed.durasi=+this.value"></div><div class="card"><h2 style="margin-left:0">Import soal dari Excel / Word</h2>${upz('soal')}</div>${ed.soal.map(qb).join('')}<div class="sp" style="margin-bottom:14px"><button class="btn g" onclick="ed.soal.push(bq());guru(1)">+ Tambah soal</button><button class="btn" onclick="saveT()">Simpan tugas</button><button class="btn r" onclick="ed=null;guru()">Batal</button></div>`}
function qb(q,i){const ty=typ(q);return`<div class="qb"><div class="qh"><b>Soal ${i+1}</b><div class="sp"><select onchange="setTy(${i},this.value)">${[['pg','Pilihan Ganda'],['is','Isian Singkat'],['ur','Uraian']].map(([v,l])=>`<option value="${v}" ${ty==v?'selected':''}>${l}</option>`).join('')}</select><button class="btn r s" onclick="ed.soal.splice(${i},1);if(!ed.soal.length)ed.soal=[bq()];guru(1)">Hapus</button></div></div><textarea style="min-height:70px" placeholder="Tulis pertanyaan…" oninput="ed.soal[${i}].q=this.value">${esc(q.q)}</textarea>`+(ty=='pg'?q.o.map((o,k)=>`<div class="orow"><input type="radio" name="k${i}" ${q.k===k?'checked':''} onchange="ed.soal[${i}].k=${k}"><input type="text" placeholder="Pilihan ${'ABCD'[k]}" value="${esc(o)}" oninput="ed.soal[${i}].o[${k}]=this.value"></div>`).join('')+'<p class="mu">Pilih bulatan di samping jawaban yang benar.</p>':`<input type="text" placeholder="${ty=='is'?'Kunci jawaban':'Pedoman penilaian (opsional)'}" value="${esc(q.k)}" oninput="ed.soal[${i}].k=this.value"><p class="mu">Soal ini dikoreksi guru di menu Koreksi Jawaban.</p>`)+'</div>'}
function setTy(i,v){const q=ed.soal[i];q.t=v;if(v=='pg'){q.o=['','','',''];q.k=0}else{delete q.o;q.k=''}guru(1)}
function saveT(){if(!ed.judul.trim())return toast('Isi judul tugas');if(!ed.mapel)return toast('Pilih mata pelajaran');for(const[i,q]of ed.soal.entries()){if(!q.q.trim())return toast(`Soal ${i+1}: pertanyaan masih kosong`);if(typ(q)=='pg'&&q.o.some(x=>!x.trim()))return toast(`Soal ${i+1}: semua pilihan harus diisi`);if(typ(q)=='is'&&!String(q.k).trim())return toast(`Soal ${i+1}: isi kunci jawaban`)}
ed.durasi=ed.durasi>0?ed.durasi:15;const{soal,...rest}=ed,old=ed.id&&S.tasks.find(t=>t.id==ed.id),nt={...rest,id:ed.id||uid(),aktif:old?old.aktif:false,ts:old?old.ts:Date.now(),at:old?old.at:0,n:soal.length,npg:soal.filter(q=>typ(q)=='pg').length};S.tasks=old?S.tasks.map(t=>t.id==nt.id?nt:t):[...S.tasks,nt];sync(DB.saveTask(nt,soal));ed=null;guru()}
async function editT(id){const t=S.tasks.find(x=>x.id==id);if(!t)return;let soal;try{soal=await DB.soalGuru(id,true)}catch(e){return toast('Gagal memuat soal. Periksa koneksi.')}ed={...JSON.parse(JSON.stringify(t)),soal:JSON.parse(JSON.stringify(soal.length?soal:[bq()]))};guru()}
async function kor(sid,tid){const t=S.tasks.find(x=>x.id==tid),r=res(sid,tid);if(!t||!r)return;toast('Memuat jawaban…');
let soal,jaw;try{[soal,jaw]=await Promise.all([DB.soalGuru(tid),DB.jawaban(sid,tid)])}catch(e){return toast('Gagal memuat jawaban. Periksa koneksi.')}
KC={sid,tid,soal,jw:jaw.jw,kor:jaw.kor};
sheet('Koreksi: '+esc(nm(sid)),soal.map((q,i)=>typ(q)=='pg'?'':`<div class="qb"><b>Soal ${i+1}</b> <span class="mu">${typ(q)=='is'?'Isian singkat':'Uraian'}</span><p style="margin:6px 0">${esc(q.q)}</p><p class="mu">Kunci/pedoman: ${esc(q.k||'-')}</p><p style="margin:6px 0">Jawaban siswa: <b>${esc(KC.jw[i])||'(kosong)'}</b></p><label class="mu">Skor soal ini (0–100)</label><input type="number" min="0" max="100" id="p${i}" value="${KC.kor[i]!=null?KC.kor[i]:typ(q)=='is'&&String(KC.jw[i]??'').trim().toLowerCase()==String(q.k).trim().toLowerCase()?100:0}"></div>`).join('')+`<button class="btn w" onclick="saveK('${sid}','${tid}')">Simpan nilai</button>`)}
function saveK(sid,tid){const r=res(sid,tid);if(!r||!KC||KC.sid!=sid||KC.tid!=tid)return toast('Buka ulang jendela koreksi');const{soal,jw}=KC;let sum=0;const kor={};soal.forEach((q,i)=>{if(typ(q)=='pg')sum+=jw[i]==q.k?100:0;else{const v=Math.max(0,Math.min(100,+$('#p'+i).value||0));kor[i]=v;sum+=v}});r.skor=Math.round(sum/soal.length);r.status='selesai';sync(DB.saveHasil(r,jw,kor));$('.sh').remove();guru(1)}
function addS(){const x=$('#ns').value.trim(),pw=$('#ns_pw').value.trim();if(!x)return toast('Isi nama siswa');if(!pw)return toast('Isi password siswa');const o={id:uid(),nama:x,pw};S.students.push(o);sync(DB.saveStudent(o));guru(1)}
function setSP(id){const pw=$('#sp_'+id)?.value.trim(),s=S.students.find(x=>x.id==id);if(!s)return;if(!pw)return toast('Password tidak boleh kosong');s.pw=pw;sync(DB.saveStudent(s));toast('Password siswa tersimpan')}
async function gantiPw(){const o=$('#gpo').value,n=$('#gpn').value,c=$('#gpc').value;if(!o||!n||!c)return toast('Lengkapi semua kolom');if(n.length<6)return toast('Password baru minimal 6 karakter');if(n!==c)return toast('Konfirmasi password tidak sama');if(!await DB.gantiPw(o,n))return toast('Password lama salah atau gagal menyimpan');['gpo','gpn','gpc'].forEach(i=>{$('#'+i).value=''});toast('Password berhasil diganti')}
async function reloadG(){try{await loadGuru();toast('Data diperbarui');guru(1)}catch(e){toast('Gagal memuat ulang')}}
async function tesKon(){toast('Menguji…');const r=await DB.test();toast(r.ok?(DB.live?`Terhubung ke Firebase (${r.ms} ms)`:'Mode demo aktif (tanpa Firebase)'):'Gagal: '+r.err)}
function saveG(){S.guru={...S.guru,nama:$('#gn').value.trim(),nip:$('#gp').value.trim(),jabatan:$('#gj').value.trim()};sync(DB.saveGuru(S.guru));const i=appIdentity();document.title=`Ruang Belajar ${i.namaKelas} ${i.namaSekolah}`;guru(1)}
function delS(id){if(!confirm('Hapus siswa ini beserta nilainya?'))return;S.students=S.students.filter(s=>s.id!=id);S.results=S.results.filter(r=>r.sid!=id);sync(DB.deleteStudent(id));guru(1)}
function tog(id){const t=S.tasks.find(x=>x.id==id);t.aktif=!t.aktif;if(t.aktif)t.at=Date.now();const p=DB.setAktif(t,t.aktif);p.catch(()=>{t.aktif=!t.aktif;guru(1)});sync(p);guru(1)}
function delT(id){if(!confirm('Hapus tugas ini?'))return;const sids=S.results.filter(r=>r.tid==id).map(r=>r.sid);S.tasks=S.tasks.filter(t=>t.id!=id);S.results=S.results.filter(r=>r.tid!=id);sync(DB.deleteTask(id,sids));guru(1)}
function clrT(id){if(!confirm('Hapus semua nilai pada tugas ini?'))return;const sids=S.results.filter(r=>r.tid==id).map(r=>r.sid);S.results=S.results.filter(r=>r.tid!=id);sync(DB.clearTask(id,sids));guru(1)}
function resetAll(){if(!confirm('Reset SEMUA nilai tugas? Tindakan ini tidak bisa dibatalkan.'))return;sync(DB.resetAll(S.tasks.map(t=>t.id)));S.results=[];S.tasks.forEach(t=>t.aktif=false);guru(1)}
function rtbl(m,x){const c=r=>r?r.status=='koreksi'?(x?'<span class="mu">koreksi</span>':'Menunggu koreksi'):r.skor:(x?'-':'');
if(m=='all'){const ms=MS();return`<tr><th>Nama</th>${ms.map(k=>`<th>${esc(k)}</th>`).join('')}<th>Rata-rata</th></tr>`+S.students.map(s=>`<tr><td>${esc(s.nama)}</td>${ms.map(k=>`<td>${avg(S.results.filter(r=>r.sid==s.id&&mpOf(r.tid)==k))}</td>`).join('')}<td><b>${avg(S.results.filter(r=>r.sid==s.id))}</b></td></tr>`).join('')}
const ts=S.tasks.filter(t=>mt(t)==m);return`<tr><th>Nama</th>${ts.map(t=>`<th>${esc(t.judul)}${x?`<br><button class="btn r s" style="padding:3px 8px;margin-top:4px" onclick="clrT('${t.id}')">Hapus nilai</button>`:''}</th>`).join('')}<th>Rata-rata</th></tr>`+S.students.map(s=>{const rs=ts.map(t=>res(s.id,t.id));return`<tr><td>${esc(s.nama)}</td>${rs.map(r=>`<td>${c(r)}</td>`).join('')}<td><b>${avg(rs.filter(Boolean))}</b></td></tr>`}).join('')}
const rdoc=m=>{const i=appIdentity(),t=k=>`<h3>${k=='all'?'Rekap Nilai Semua Mapel':'Rekap Nilai '+esc(k)} · ${esc(i.namaKelas)} · ${esc(i.namaSekolah)}</h3><table border="1" cellpadding="6" style="border-collapse:collapse">${rtbl(k,0)}</table>`;return m=='all'?t('all')+MS().filter(k=>S.tasks.some(x=>mt(x)==k)).map(k=>'<br>'+t(k)).join(''):t(m)},fnm=m=>m=='all'?'Semua-Mapel':m.replace(/\s+/g,'-'),noT=m=>m!='all'&&!S.tasks.some(t=>mt(t)==m);
function cetak(){sheet('Pusat Cetak',`<p class="mu" style="margin-bottom:8px">Unduh rekap nilai ke Excel atau cetak langsung, per mata pelajaran.</p>`+['all',...MS()].map(m=>{const n=S.tasks.filter(t=>mt(t)==m).length;return`<div class="li"><div><b>${m=='all'?'Semua Mapel':esc(m)}</b><div class="mu">${m=='all'?'Ringkasan + rincian tiap mapel':n+' tugas'}</div></div><div class="sp"><button class="btn s" onclick="xls('${m}')">Excel</button><button class="btn g s" onclick="prn('${m}')">Cetak</button></div></div>`}).join(''))}
function xls(m='all'){if(noT(m))return toast('Belum ada tugas pada mapel ini');dl(new Blob(['\ufeff<meta charset="utf-8">'+rdoc(m)],{type:'application/vnd.ms-excel'}),'Rekap-Nilai-'+fnm(m)+'.xls')}
function prn(m='all'){if(noT(m))return toast('Belum ada tugas pada mapel ini');const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.append(f);const d=f.contentWindow.document;d.open();d.write(`<html><head><meta charset="utf-8"><title>Rekap Nilai ${esc(fnm(m))}</title><style>body{font-family:Arial,sans-serif;padding:16px}table{border-collapse:collapse;font-size:12px;width:100%}th,td{border:1px solid #555;padding:5px 8px;text-align:center}td:first-child{text-align:left}th{background:#e8eefc}h3{margin:14px 0 6px}</style></head><body>${rdoc(m)}</body></html>`);d.close();setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),2000)},300)}
/* ---------- PWA & sinkronisasi ---------- */
const instal=async()=>{const e=window.ip;if(!e)return;e.prompt();await e.userChoice;window.ip=null;$('#inst')&&($('#inst').style.display='none')};
const APP_VERSION_KEY='rb_app_version';
let appUpdateCheck=null,lastAppUpdateCheck=0;
async function deployedAppVersion(){
const files=['index.html','app.js','app.css','db.js','firebase-config.js','manifest.json','sw.js'];
const source=(await Promise.all(files.map(async file=>{
const response=await fetch(new URL(file,location.href),{cache:'no-store'});
if(!response.ok)throw new Error(`Gagal memeriksa ${file}: ${response.status}`);
return`${file}\n${await response.text()}`;
}))).join('\n');
if(window.crypto&&window.crypto.subtle){
const digest=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
}
let hash=2166136261;
for(let i=0;i<source.length;i++)hash=Math.imul(hash^source.charCodeAt(i),16777619);
return(hash>>>0).toString(16);
}
function checkAppUpdate(){
if(!navigator.onLine||Date.now()-lastAppUpdateCheck<60000||appUpdateCheck)return appUpdateCheck;
lastAppUpdateCheck=Date.now();
appUpdateCheck=(async()=>{
try{const registration=await navigator.serviceWorker?.getRegistration();if(registration)await registration.update()}catch(e){console.warn('Pemeriksaan service worker gagal.',e)}
try{
const version=await deployedAppVersion(),current=localStorage.getItem(APP_VERSION_KEY);
if(!current){localStorage.setItem(APP_VERSION_KEY,version);return}
if(version===current||$('.mdl'))return;
popup('cup','Pembaruan aplikasi tersedia','Versi terbaru sudah siap. Tekan tombol untuk memuat perubahan.','Perbarui sekarang',()=>{localStorage.setItem(APP_VERSION_KEY,version);location.reload()});
}catch(e){console.warn('Pemeriksaan pembaruan aplikasi gagal.',e)}
})().finally(()=>{appUpdateCheck=null});
return appUpdateCheck;
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.ip=e;const b=$('#inst');if(b)b.style.display='block'});
addEventListener('online',()=>{DB.flush();checkAppUpdate()});
document.addEventListener('visibilitychange',async()=>{if(document.hidden||cbt||ed||$('.sh')||$('.mdl'))return;try{
 checkAppUpdate();
 if(me&&$('.nav')){const[r,t]=await Promise.all([DB.hasilSiswa(me),DB.tasksAktif()]);S.results=r;S.tasks=t;home()}
 else if(DB.isGuru()&&$('.mn.c6')&&tab!='identitas'&&Date.now()-lastG>3e5){await loadGuru();guru(1)}}catch(e){}});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
try{localStorage.removeItem('rb_draft')}catch(e){}
load().then(splash).then(()=>{DB.flush();checkAppUpdate()});
