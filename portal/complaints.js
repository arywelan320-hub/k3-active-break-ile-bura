(()=>{
"use strict";
const villages=["Riangbaring","Lewoawang","Lewotobi","Riangrita","Nurabelen","Nobo","Dulipali","Di luar Kecamatan Ile Bura"];
const publicKinds=["Sikap atau komunikasi petugas","Antrean dan waktu tunggu","Pelayanan dokter dan pemeriksaan umum","Pelayanan ibu, anak, dan imunisasi","Pelayanan gigi dan mulut","Pelayanan JKN/KIS","Obat dan farmasi","Pemeriksaan laboratorium","Kegiatan CKG atau Posyandu","Kebersihan, toilet, ruang tunggu, atau fasilitas","Biaya pelayanan atau dugaan pungutan","Akses bagi lansia atau penyandang disabilitas","Saran perbaikan pelayanan","Lainnya"];
const staffKinds=["Pembagian tugas dan beban kerja","Jadwal kerja dan penugasan","Fasilitas dan alat kerja","Keselamatan kerja (K3)","Komunikasi atau konflik antarpegawai","Perilaku rekan kerja","Komunikasi atau kebijakan pimpinan","Dugaan perundungan atau pelecehan","Administrasi dan hak kepegawaian","Pengelolaan program dan kegiatan","Dugaan pelanggaran atau penyalahgunaan wewenang","Saran perbaikan internal","Lainnya"];
const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const config=()=>window.PORTAL_COMPLAINTS_CONFIG||{};
const api=()=>String(config().apiBase||"").trim().replace(/\/$/,"");
const online=staff=>Boolean(api()&&(staff||config().turnstileSiteKey));
let token="";
const options=a=>a.map(v=>'<option value="'+e(v)+'">'+e(v)+'</option>').join("");
function form(staff){
const id=staff?"staff":"public";
return '<form id="form-aduan-'+id+'" class="aduan-form" autocomplete="off">'+
'<div class="aduan-heading"><b>01</b><div><h3>'+(staff?'Pilih masalah internal':'Lokasi dan jenis keluhan')+'</h3><p>Isi kolom di bawah dengan jelas agar masalah dapat dipahami.</p></div></div>'+
(staff?'':'<div class="aduan-fields"><label>Desa / asal keluhan <em>*</em><select name="village" required><option value="">Pilih desa</option>'+options(villages)+'</select></label><label>Lokasi kejadian (opsional)<input name="place" maxlength="150" placeholder="Contoh: Ruang tunggu"></label></div>')+
'<div class="aduan-fields"><label>Kategori masalah <em>*</em><select name="category" required><option value="">Pilih masalah</option>'+options(staff?staffKinds:publicKinds)+'</select></label><label>Tanggal kejadian (opsional)<input type="date" name="date"></label></div>'+
'<div class="aduan-heading"><b>02</b><div><h3>Ceritakan apa yang terjadi</h3><p>Jelaskan masalah dan perbaikan yang diharapkan. Hindari NIK, identitas pasien, atau data medis.</p></div></div>'+
'<label class="aduan-desc">Uraian keluhan <em>*</em><textarea name="description" rows="6" required minlength="20" maxlength="4000" placeholder="Contoh: Pada hari ... saya mengalami ... di bagian ... Saya berharap ..."></textarea><small>Minimal 20 karakter.</small></label>'+
(staff?'<div class="aduan-warning"><strong>Khusus pegawai terverifikasi.</strong> Nama tidak diwajibkan dalam isi keluhan, tetapi proses login dan log teknis dapat memungkinkan identifikasi. Karena itu, jangan menganggap sistem anonim sepenuhnya.</div>':'<div class="aduan-heading"><b>03</b><div><h3>Identitas pengirim</h3><p>Silakan memilih menggunakan nama atau tanpa nama.</p></div></div><fieldset class="aduan-identity"><legend>Pilihan identitas</legend><label><input type="radio" name="identity" value="anon" checked> Tanpa nama</label><label><input type="radio" name="identity" value="named"> Dengan nama</label></fieldset><div id="aduan-nama" class="aduan-fields" hidden><label>Nama <em>*</em><input name="name" maxlength="100" placeholder="Nama Anda"></label><label>Nomor WhatsApp (opsional)<input name="contact" maxlength="30" inputmode="tel" placeholder="Untuk klarifikasi, jika bersedia"></label></div>')+
'<label class="aduan-ack"><input type="checkbox" name="ack" required> <span>Saya memahami bahwa layanan ini bukan sarana penanganan gawat darurat dan tidak untuk menyampaikan data medis pasien.</span></label>'+
(staff?'':'<div id="aduan-captcha" hidden></div>')+
'<p class="aduan-message" role="status" aria-live="polite"></p><div class="aduan-buttons"><button class="btn btn-primary" type="submit">'+(online(staff)?'Kirim laporan':'Lihat ringkasan')+'</button><button class="btn btn-outline" type="reset">Hapus isian</button></div>'+
(online(staff)?'':'<div class="aduan-warning"><strong>Belum dapat dikirim.</strong> Ini pratinjau formulir. Data tidak masuk ke petugas atau server dan tidak disimpan otomatis.</div>')+
'<div class="aduan-result" aria-live="polite"></div></form>';
}
function publicPage(header){return header("Pengaduan Masyarakat","Pilih desa, kategori masalah, dan ceritakan keluhan Anda. Nama boleh tidak dicantumkan.","Suara masyarakat")+
'<section class="aduan-wrap wide"><div class="aduan-hero"><span>LAYANAN MASYARAKAT</span><h2>Suara Anda berarti bagi pelayanan kami.</h2><p>Formulir sederhana dengan pilihan desa, jenis keluhan, dan identitas.</p></div>'+
'<div class="aduan-layout"><div class="aduan-panel">'+form(false)+'</div><aside class="aduan-aside"><div><h3>Yang dapat dilaporkan</h3><p>Antrean, pelayanan dokter, sikap petugas, obat, JKN, CKG, kebersihan, fasilitas, atau persoalan lainnya.</p></div><div><h3>Survei kepuasan masyarakat</h3><p>Survei resmi akan dihubungkan setelah alamatnya dikonfirmasi.</p></div><div><h3>Pengaduan resmi saat ini</h3><p>Selama penerimaan melalui portal belum aktif, gunakan kanal pengaduan nasional.</p><a class="btn btn-outline" href="https://www.lapor.go.id/" target="_blank" rel="noopener noreferrer">Buka SP4N-LAPOR! ↗</a></div></aside></div></section>';}
function staffPage(header){return header("Pengaduan Internal Pegawai","Terpisah dari pengaduan masyarakat dan hanya dapat dibuka oleh pegawai yang terverifikasi.","Ruang pegawai")+
'<section class="aduan-wrap wide"><div class="aduan-hero staff"><span>KHUSUS PEGAWAI</span><h2>Ruang pengaduan lingkungan kerja.</h2><p>Warga tidak dapat membuka formulir internal tanpa akun pegawai yang sah.</p></div><div class="aduan-layout"><div class="aduan-panel"><div id="aduan-staff-gate"><h2>Verifikasi pegawai</h2><p>Gunakan akun internal yang dibuatkan oleh pengelola portal. Daftar nama publik bukan bukti identitas.</p><form id="aduan-login" class="aduan-form"><label>Nama pengguna<input name="username" required autocomplete="username"></label><label>Kata sandi<input type="password" name="password" required autocomplete="current-password"></label><p class="aduan-message" role="status"></p><button type="submit" class="btn btn-primary" '+(api()?'':'disabled')+'>Masuk sebagai pegawai</button></form>'+(api()?'':'<div class="aduan-warning">Akses pegawai belum diaktifkan. Pengaduan internal tidak menerima laporan selama backend belum siap.</div>')+'</div><div id="aduan-staff-private" hidden><div class="aduan-confirmed"><strong>Akses pegawai terverifikasi</strong><button id="aduan-keluar" type="button">Keluar</button></div>'+form(true)+'</div></div><aside class="aduan-aside"><div><h3>Masalah internal</h3><p>Beban kerja, jadwal, fasilitas K3, konflik, administrasi, hingga dugaan pelanggaran.</p></div><div><h3>Penerima khusus</h3><p>Hanya pengelola internal berwenang. Pengaduan menyangkut pimpinan memerlukan jalur pengawasan terpisah.</p></div><div><h3>Privasi</h3><p>Jangan kirim keluhan sensitif ke grup WhatsApp. Identitas tidak sepenuhnya anonim jika login digunakan.</p></div></aside></div></section>';}
function dataFrom(form,staff){
const f=new FormData(form), d={category:String(f.get("category")||""),description:String(f.get("description")||"").trim(),incident_date:String(f.get("date")||""),acknowledged:f.has("ack")};
if(!staff){d.village=String(f.get("village")||"");d.place=String(f.get("place")||"").trim();d.anonymous=f.get("identity")!=="named";d.reporter_name=d.anonymous?"":String(f.get("name")||"").trim();d.reporter_contact=d.anonymous?"":String(f.get("contact")||"").trim();}
else d.anonymous=true;
return d;
}
function summary(d,staff){return [(staff?"Pengaduan internal pegawai":"Pengaduan masyarakat"),"Kategori: "+d.category,staff?"":"Desa: "+d.village,staff||!d.place?"":"Lokasi: "+d.place,d.incident_date?"Tanggal: "+d.incident_date:"","Keluhan:\n"+d.description,staff?"":(d.anonymous?"Tanpa nama":"Nama: "+d.reporter_name+(d.reporter_contact?"\nWhatsApp: "+d.reporter_contact:""))].filter(Boolean).join("\n\n");}
function bindForm(staff){
const form=document.getElementById("form-aduan-"+(staff?"staff":"public"));if(!form)return;
const msg=form.querySelector(".aduan-message"),out=form.querySelector(".aduan-result");
if(!staff)form.querySelectorAll('[name="identity"]').forEach(r=>r.addEventListener("change",()=>{const named=form.querySelector('[name="identity"]:checked').value==="named";form.querySelector("#aduan-nama").hidden=!named;form.elements.name.required=named;if(!named){form.elements.name.value="";form.elements.contact.value="";}}));
if(!staff&&online(false)){
const cap=form.querySelector("#aduan-captcha");cap.hidden=false;
const render=()=>{if(window.turnstile&&!cap.dataset.ready){window.turnstile.render(cap,{sitekey:config().turnstileSiteKey});cap.dataset.ready="1";}};
if(window.turnstile)render();else{const s=document.createElement("script");s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";s.async=true;s.onload=render;document.head.append(s);}
}
form.addEventListener("reset",()=>{out.replaceChildren();msg.textContent="";if(!staff)setTimeout(()=>{const n=form.querySelector("#aduan-nama");if(n)n.hidden=true},0);});
form.addEventListener("submit",async ev=>{
ev.preventDefault();out.replaceChildren();msg.textContent="";
const d=dataFrom(form,staff);if(!d.category||d.description.length<20||!d.acknowledged||(!staff&&(!d.village||(!d.anonymous&&!d.reporter_name)))){msg.textContent="Lengkapi kategori, desa, uraian minimal 20 karakter, dan persetujuan.";return;}
if(!online(staff)){
const h=document.createElement("strong");h.textContent="Ringkasan pratinjau, BELUM DIKIRIM";const pre=document.createElement("pre");pre.textContent=summary(d,staff);
const copy=document.createElement("button");copy.type="button";copy.className="btn btn-outline";copy.textContent="Salin ringkasan";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(pre.textContent);msg.textContent="Ringkasan tersalin. Belum terkirim."}catch{msg.textContent="Silakan salin teks secara manual."}});
out.append(h,pre,copy);msg.textContent="Tidak dikirim dan tidak disimpan pada server.";return;
}
const button=form.querySelector('button[type="submit"]');button.disabled=true;msg.textContent="Mengirim...";
try{
if(!staff){const turnstile=window.turnstile?.getResponse?.();if(!turnstile)throw Error("Selesaikan verifikasi keamanan.");d.turnstile_token=turnstile;}else if(!token)throw Error("Verifikasi pegawai diperlukan.");
const response=await fetch(api()+(staff?"/api/complaints/staff":"/api/complaints/public"),{method:"POST",headers:{"content-type":"application/json",...(staff?{authorization:"Bearer "+token}:{})},body:JSON.stringify(d),cache:"no-store"});const j=await response.json();if(!response.ok||!j.ok)throw Error(j.error||"Pengiriman gagal.");
form.reset();const h=document.createElement("strong");h.textContent="Laporan diterima";const p=document.createElement("p");p.textContent="Nomor laporan: "+j.ticket+". Simpan nomor ini.";out.append(h,p);msg.textContent="Laporan berhasil diterima.";
}catch(err){msg.textContent="Belum terkirim: "+String(err.message||err);}finally{button.disabled=false;if(!staff)window.turnstile?.reset?.();}
});
}
function bindPublic(){bindForm(false);}
function bindStaff(){
const f=document.getElementById("aduan-login"),gate=document.getElementById("aduan-staff-gate"),priv=document.getElementById("aduan-staff-private");if(!f)return;
document.getElementById("aduan-keluar")?.addEventListener("click",()=>{token="";gate.hidden=false;priv.hidden=true;f.reset();});
if(token){gate.hidden=true;priv.hidden=false;bindForm(true);return;}
f.addEventListener("submit",async ev=>{ev.preventDefault();const msg=f.querySelector(".aduan-message");msg.textContent="Memverifikasi...";
try{const r=await fetch(api()+"/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({username:f.elements.username.value.trim(),password:f.elements.password.value}),cache:"no-store"});const a=await r.json();if(!r.ok||!a.token)throw Error(a.error||"Akses ditolak");const me=await fetch(api()+"/api/me",{headers:{authorization:"Bearer "+a.token},cache:"no-store"});if(!me.ok)throw Error("Akun tidak terverifikasi");const p=await me.json();if(!["writer","program","editor","admin"].includes(p.role))throw Error("Akun bukan pegawai yang diizinkan");token=a.token;f.reset();gate.hidden=true;priv.hidden=false;bindForm(true);}catch(err){msg.textContent="Gagal masuk: "+String(err.message||err)}});
}
window.IleBuraPengaduan={publicPage,staffPage,bindPublic,bindStaff};
})();