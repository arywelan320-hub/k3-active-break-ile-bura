/*
 * API awal portal UPTD Puskesmas Ile Bura (belum dideploy).
 * Auth via kata sandi PBKDF2 dan JWT 8 jam, role writer/program/editor/admin.
 * Hanya konten berita dan rekap agregat CKG. Jangan kirim data pasien/keluhan medis pribadi.
 * Produksi perlu uji keamanan, rate limiting, persetujuan pengelola, dan akun individual.
 */
const encoder=new TextEncoder();
const staffRoles=['writer','program','editor','admin'];
const roles=[...staffRoles,'complaint_public','complaint_staff','oversight'];
const villages=new Set(['Riangbaring','Lewoawang','Lewotobi','Riangrita','Nurabelen','Nobo','Dulipali']);
function response(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json;charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...headers}})}
function b64(bytes){let s='';for(const b of new Uint8Array(bytes))s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function unb64(x){x=x.replace(/-/g,'+').replace(/_/g,'/');x+='='.repeat((4-x.length%4)%4);return Uint8Array.from(atob(x),c=>c.charCodeAt(0))}
function eq(a,b){if(!a||!b)return false;const x=encoder.encode(a),y=encoder.encode(b);let d=x.length^y.length;for(let i=0;i<Math.max(x.length,y.length);i++)d|=(x[i%x.length]||0)^(y[i%y.length]||0);return d===0}
async function hashPassword(pwd,salt){const key=await crypto.subtle.importKey('raw',encoder.encode(pwd),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:160000},key,256))}
async function jwt(payload,secret){const head=b64(encoder.encode(JSON.stringify({alg:'HS256',typ:'JWT'})));const body=b64(encoder.encode(JSON.stringify(payload)));const value=head+'.'+body;const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return value+'.'+b64(await crypto.subtle.sign('HMAC',key,encoder.encode(value)))}
async function auth(req,env){const token=(req.headers.get('authorization')||'').replace(/^Bearer\s+/i,'');if(!token)return null;const parts=token.split('.');if(parts.length!==3)return null;try{const key=await crypto.subtle.importKey('raw',encoder.encode(env.JWT_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify']);const valid=await crypto.subtle.verify('HMAC',key,unb64(parts[2]),encoder.encode(parts[0]+'.'+parts[1]));if(!valid)return null;const p=JSON.parse(new TextDecoder().decode(unb64(parts[1])));if(!p.id||!p.exp||p.exp<Math.floor(Date.now()/1000))return null;const row=await env.DB.prepare('SELECT id,display_name,role,active FROM users WHERE id=?').bind(p.id).first();return row?.active?row:null}catch{return null}}
function need(actor,allowed){if(!actor)return response({error:'Silakan masuk terlebih dahulu.'},401);if(!allowed.includes(actor.role))return response({error:'Tidak memiliki izin.'},403);return null}
async function body(req,limit=20000){const ct=req.headers.get('content-type')||'';if(!ct.includes('application/json'))throw new Error('Gunakan application/json.');if(Number(req.headers.get('content-length')||0)>limit)throw new Error('Isi terlalu besar.');const s=await req.text();if(s.length>limit)throw new Error('Isi terlalu besar.');return JSON.parse(s)}
async function audit(env,actor,action,type,id){await env.DB.prepare('INSERT INTO audit_log(id,actor_id,action,record_type,record_id) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),actor?.id||null,action,type,id).run()}
function safeSlug(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-').slice(0,120)}
function validateText(d,key,max=10000,min=0){const s=String(d[key]||'').trim();if(s.length<min||s.length>max)throw new Error('Panjang '+key+' tidak sesuai.');return s}
function validateCKG(x){const n=['target_count','checked_count','followup_count'].map(k=>x[k]===null||x[k]===undefined||x[k]===''?null:Number(x[k]));if(n.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>1000000)))throw new Error('Data jumlah CKG tidak valid.');if(n[0]!==null&&n[1]!==null&&n[1]>n[0])throw new Error('Peserta melebihi sasaran.');if(n[1]!==null&&n[2]!==null&&n[2]>n[1])throw new Error('Tindak lanjut melebihi peserta.');return n}
function imageMime(bytes,type){const u=new Uint8Array(bytes);if(type==='image/jpeg')return u[0]===255&&u[1]===216&&u[2]===255;if(type==='image/png')return u[0]===137&&u[1]===80&&u[2]===78&&u[3]===71;if(type==='image/webp')return String.fromCharCode(...u.slice(0,4))==='RIFF'&&String.fromCharCode(...u.slice(8,12))==='WEBP';return false}

const complaintKinds={public:new Set(['Sikap atau komunikasi petugas','Antrean dan waktu tunggu','Pelayanan dokter dan pemeriksaan umum','Pelayanan ibu, anak, dan imunisasi','Pelayanan gigi dan mulut','Pelayanan JKN/KIS','Obat dan farmasi','Pemeriksaan laboratorium','Kegiatan CKG atau Posyandu','Kebersihan, toilet, ruang tunggu, atau fasilitas','Biaya pelayanan atau dugaan pungutan','Akses bagi lansia atau penyandang disabilitas','Saran perbaikan pelayanan','Lainnya']),staff:new Set(['Pembagian tugas dan beban kerja','Jadwal kerja dan penugasan','Fasilitas dan alat kerja','Keselamatan kerja (K3)','Komunikasi atau konflik antarpegawai','Perilaku rekan kerja','Komunikasi atau kebijakan pimpinan','Dugaan perundungan atau pelecehan','Administrasi dan hak kepegawaian','Pengelolaan program dan kegiatan','Dugaan pelanggaran atau penyalahgunaan wewenang','Saran perbaikan internal','Lainnya'])};
function validateComplaint(x,kind){
 if(x.acknowledged!==true)throw Error('Persetujuan wajib diberikan.');
 const category=validateText(x,'category',140,3),description=validateText(x,'description',4000,20);
 if(!complaintKinds[kind].has(category))throw Error('Kategori tidak tersedia.');
 const village=kind==='public'?validateText(x,'village',65,3):null;
 if(kind==='public'&&!villages.has(village)&&village!=='Di luar Kecamatan Ile Bura')throw Error('Pilih desa yang sesuai.');
 const place=kind==='public'?validateText(x,'place',150):'';
 const incident=String(x.incident_date||'');
 if(incident&&!/^\d{4}-\d{2}-\d{2}$/.test(incident))throw Error('Tanggal kejadian tidak valid.');
 const anonymous=kind==='staff'||x.anonymous===true;
 const name=kind==='public'&&!anonymous?validateText(x,'reporter_name',100,2):'';
 const contact=kind==='public'&&!anonymous?validateText(x,'reporter_contact',30):'';
 const sensitive=/pimpinan|pelecehan|penyalahgunaan|pungutan/i.test(category);
 return {kind,category,description,village,place,incident,anonymous,name,contact,route:sensitive?'oversight':kind};
}
async function captchaVerified(x,req,env){
 if(!env.TURNSTILE_SECRET)throw Error('Penerimaan laporan belum aktif.');
 if(typeof x.turnstile_token!=='string'||x.turnstile_token.length<10||x.turnstile_token.length>3000)return false;
 const fd=new FormData();fd.append('secret',env.TURNSTILE_SECRET);fd.append('response',x.turnstile_token);
 const ip=req.headers.get('CF-Connecting-IP');if(ip)fd.append('remoteip',ip);
 const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:fd});
 if(!r.ok)return false;
 const verification=await r.json();return verification.success===true;
}
async function insertComplaint(env,d){
 const ticket=(d.kind==='public'?'MSY':'PGW')+'-'+b64(crypto.getRandomValues(new Uint8Array(10))).toUpperCase();
 const id=crypto.randomUUID();
 await env.DB.prepare("INSERT INTO complaints(id,ticket,kind,category,village,place,incident_date,description,anonymous_requested,reporter_name,reporter_contact,routing,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)")
 .bind(id,ticket,d.kind,d.category,d.village,d.place||null,d.incident||null,d.description,d.anonymous?1:0,d.name||null,d.contact||null,d.route,'diterima').run();
 return ticket;
}

export default {async fetch(request,env){
 const origin=request.headers.get('origin');const allowed=env.ALLOWED_ORIGIN||'';
 if(origin&&origin!==allowed)return response({error:'Origin tidak diizinkan.'},403);
 const cors=origin===allowed?{'access-control-allow-origin':allowed,'access-control-allow-methods':'GET,POST,PUT,OPTIONS','access-control-allow-headers':'authorization,content-type,x-article-id','vary':'Origin'}:{};
 const send=(data,status=200,h={})=>response(data,status,{...cors,...h});
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(!env.DB||!env.JWT_SECRET||!env.BOOTSTRAP_TOKEN)return send({error:'API belum dikonfigurasi.'},503);
 const url=new URL(request.url),path=url.pathname.replace(/\/$/,'')||'/';const method=request.method;
 try{
  if(method==='GET'&&path==='/api/status')return send({ok:true,service:'Portal Puskesmas Ile Bura',status:'ready'});
  if(method==='POST'&&path==='/api/setup'){
   const provided=request.headers.get('x-setup-token')||'';
   if(!eq(provided,env.BOOTSTRAP_TOKEN))return send({error:'Tidak diizinkan.'},403);
   const x=await body(request);const count=(await env.DB.prepare('SELECT COUNT(*) as n FROM users').first()).n;if(count)return send({error:'Admin pertama sudah ada.'},409);
   const username=validateText(x,'username',64,3).toLowerCase(),display=validateText(x,'display_name',90,3),password=String(x.password||'');if(password.length<14)return send({error:'Gunakan sandi minimal 14 karakter.'},400);
   const salt=crypto.randomUUID(),hash=await hashPassword(password,salt),id=crypto.randomUUID();
   await env.DB.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').bind(id,username,display,'admin',salt,hash).run();
   return send({ok:true,created:'admin'},201);
  }
  if(method==='POST'&&path==='/api/auth/login'){
   const x=await body(request,4000),username=String(x.username||'').trim().toLowerCase(),password=String(x.password||'');
   const user=await env.DB.prepare('SELECT * FROM users WHERE username=?').bind(username).first();
   if(!user?.active||!eq(await hashPassword(password,user.password_salt),user.password_hash))return send({error:'Identitas atau sandi salah.'},401);
   const token=await jwt({id:user.id,exp:Math.floor(Date.now()/1000)+8*3600},env.JWT_SECRET);
   return send({ok:true,token,name:user.display_name,role:user.role,expires_in_seconds:8*3600});
  }
  if(method==='GET'&&path==='/api/articles'){
   const rows=await env.DB.prepare("SELECT id,slug,title,summary,category,village,event_date,published_at FROM articles WHERE state='published' ORDER BY published_at DESC LIMIT 40").all();return send({items:rows.results});
  }
  if(method==='GET'&&path.startsWith('/api/articles/')){
   const slug=decodeURIComponent(path.split('/').at(-1));const a=await env.DB.prepare("SELECT slug,title,summary,body,category,village,event_date,published_at FROM articles WHERE state='published' AND slug=?").bind(slug).first();return a?send({article:a}):send({error:'Artikel tidak ditemukan.'},404);
  }
  if(method==='GET'&&path==='/api/ckg'){
   const rows=await env.DB.prepare("SELECT id,title,village,event_date,target_count,checked_count,followup_count,summary,published_at FROM ckg_events WHERE state='published' ORDER BY event_date DESC LIMIT 100").all();return send({items:rows.results});
  }

  if(method==='POST'&&path==='/api/complaints/public'){
   if(!env.TURNSTILE_SECRET)return send({error:'Penerimaan pengaduan belum diaktifkan.'},503);
   const x=await body(request,12000);
   if(!await captchaVerified(x,request,env))return send({error:'Verifikasi keamanan gagal.'},403);
   const data=validateComplaint(x,'public'),ticket=await insertComplaint(env,data);
   return send({ok:true,ticket},201);
  }
  const actor=await auth(request,env);

  if(method==='POST'&&path==='/api/complaints/staff'){
    const err=need(actor,staffRoles);if(err)return err;
    const x=await body(request,12000),d=validateComplaint(x,'staff');
    // Tidak menyimpan actor_id dalam pengaduan. Login/log teknis tetap bisa memungkinkan identifikasi.
    return send({ok:true,ticket:await insertComplaint(env,d)},201);
  }
  if(method==='GET'&&path==='/api/complaints/inbox'){
    const err=need(actor,['complaint_public','complaint_staff','oversight','admin']);if(err)return err;
    const route=actor.role==='oversight'?'oversight':actor.role==='complaint_public'?'public':actor.role==='complaint_staff'?'staff':null;
    const query="SELECT id,ticket,kind,category,village,place,incident_date,description,anonymous_requested,reporter_name,reporter_contact,routing,status,created_at FROM complaints WHERE "+(route?"routing=?":"routing IN ('public','staff')")+" ORDER BY created_at DESC LIMIT 100";
    const rows=await (route?env.DB.prepare(query).bind(route):env.DB.prepare(query)).all();
    return send({items:rows.results});
  }
  const updateComplaint=path.match(/^\/api\/complaints\/([a-f0-9-]{36})\/status$/);
  if(method==='POST'&&updateComplaint){
    const err=need(actor,['complaint_public','complaint_staff','oversight','admin']);if(err)return err;
    const record=await env.DB.prepare('SELECT id,routing FROM complaints WHERE id=?').bind(updateComplaint[1]).first();
    if(!record)return send({error:'Laporan tidak ditemukan.'},404);
    const access=(record.routing==='oversight'&&actor.role==='oversight')||(record.routing==='public'&&['complaint_public','admin'].includes(actor.role))||(record.routing==='staff'&&['complaint_staff','admin'].includes(actor.role));
    if(!access)return send({error:'Tidak berwenang membuka laporan.'},403);
    const x=await body(request,2000),status=String(x.status||'');
    if(!['diterima','ditinjau','ditindaklanjuti','selesai','ditutup'].includes(status))throw Error('Status tidak valid.');
    await env.DB.prepare('UPDATE complaints SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(status,record.id).run();
    await audit(env,actor,'status','complaints',record.id);return send({ok:true,status});
  }
  if(method==='GET'&&path==='/api/me'){const err=need(actor,roles);return err||send({id:actor.id,name:actor.display_name,role:actor.role})}
  if(method==='POST'&&path==='/api/users'){
   const err=need(actor,['admin']);if(err)return err;const x=await body(request,5000);const username=validateText(x,'username',64,3).toLowerCase(),display=validateText(x,'display_name',90,3),role=String(x.role||'writer'),password=String(x.password||'');if(!roles.includes(role)||password.length<14)throw new Error('Peran atau sandi tidak valid (minimal 14 karakter).');const salt=crypto.randomUUID(),hash=await hashPassword(password,salt),id=crypto.randomUUID();await env.DB.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').bind(id,username,display,role,salt,hash).run();await audit(env,actor,'create','users',id);return send({id,created:true},201)
  }
  if(method==='GET'&&path==='/api/editor/articles'){const err=need(actor,staffRoles);if(err)return err;const q=actor.role==='writer'||actor.role==='program'?env.DB.prepare('SELECT id,title,state,updated_at FROM articles WHERE author_id=? ORDER BY updated_at DESC LIMIT 60').bind(actor.id):env.DB.prepare('SELECT id,title,state,updated_at FROM articles ORDER BY updated_at DESC LIMIT 60');return send({items:(await q.all()).results})}
  if(method==='POST'&&path==='/api/editor/articles'){
   const err=need(actor,staffRoles);if(err)return err;const x=await body(request),title=validateText(x,'title',140,5),summary=validateText(x,'summary',350),text=validateText(x,'body',14000,25),id=crypto.randomUUID();const category=validateText(x,'category',65)||'Berita Puskesmas',village=String(x.village||'');if(village&&!villages.has(village))throw new Error('Nama desa tidak sesuai.');await env.DB.prepare('INSERT INTO articles(id,title,summary,body,category,village,event_date,author_id,state) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,title,summary,text,category,village||null,x.event_date||null,actor.id,'draft').run();await audit(env,actor,'create','articles',id);return send({id,state:'draft'},201)
  }
  const art=path.match(/^\/api\/editor\/articles\/([a-z0-9-]+)\/(submit|publish)$/);
  if(method==='POST'&&art){const id=art[1],op=art[2],row=await env.DB.prepare('SELECT * FROM articles WHERE id=?').bind(id).first();if(!row)return send({error:'Artikel tidak ditemukan.'},404);if(op==='submit'){const err=need(actor,staffRoles);if(err)return err;if(row.author_id!==actor.id||row.state!=='draft')return send({error:'Tidak dapat mengirim draf ini.'},403);await env.DB.prepare("UPDATE articles SET state='review',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run()}else{const err=need(actor,['editor','admin']);if(err)return err;if(row.state!=='review')return send({error:'Artikel belum dalam review.'},409);const slug=safeSlug(row.title)+'-'+id.slice(0,8);await env.DB.prepare("UPDATE articles SET state='published',slug=?,reviewer_id=?,published_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(slug,actor.id,id).run()}await audit(env,actor,op,'articles',id);return send({id,updated:true,state:op==='submit'?'review':'published'})}
  if(method==='POST'&&path==='/api/editor/ckg'){
   const err=need(actor,staffRoles);if(err)return err;const x=await body(request,12000),title=validateText(x,'title',130,5),village=validateText(x,'village',50,3),summary=validateText(x,'summary',3000),[target,checked,followup]=validateCKG(x);if(!villages.has(village))throw new Error('Nama desa tidak sesuai.');const id=crypto.randomUUID();await env.DB.prepare("INSERT INTO ckg_events(id,title,village,event_date,target_count,checked_count,followup_count,summary,created_by,state) VALUES(?,?,?,?,?,?,?,?,?,'review')").bind(id,title,village,x.event_date||null,target,checked,followup,summary,actor.id).run();await audit(env,actor,'submit','ckg',id);return send({id,state:'review'},201)
  }
  const eventPub=path.match(/^\/api\/editor\/ckg\/([a-z0-9-]+)\/publish$/);
  if(method==='POST'&&eventPub){const err=need(actor,['program','admin']);if(err)return err;const id=eventPub[1];const row=await env.DB.prepare('SELECT state FROM ckg_events WHERE id=?').bind(id).first();if(!row)return send({error:'Laporan tidak ditemukan.'},404);if(row.state!=='review')return send({error:'Laporan tidak sedang ditinjau.'},409);await env.DB.prepare("UPDATE ckg_events SET state='published',reviewed_by=?,published_at=CURRENT_TIMESTAMP WHERE id=?").bind(actor.id,id).run();await audit(env,actor,'publish','ckg',id);return send({id,state:'published'})}
  if(method==='POST'&&path==='/api/editor/media'){
   const err=need(actor,staffRoles);if(err)return err;if(!env.MEDIA)return send({error:'Penyimpanan foto belum dikonfigurasi.'},503);const articleId=request.headers.get('x-article-id')||'';const article=await env.DB.prepare('SELECT id,author_id,state FROM articles WHERE id=?').bind(articleId).first();if(!article||(article.author_id!==actor.id&&actor.role!=='admin')||article.state!=='draft')return send({error:'Artikel tidak ditemukan atau bukan draf Anda.'},403);
   const type=request.headers.get('content-type')||'',length=Number(request.headers.get('content-length')||0);if(!['image/jpeg','image/png','image/webp'].includes(type)||length>1.5*1024*1024)return send({error:'Gunakan JPG, PNG, atau WebP maks 1,5 MB. Kompres di browser dahulu.'},413);
   const file=await request.arrayBuffer();if(!file.byteLength||file.byteLength>1.5*1024*1024||!imageMime(file,type))return send({error:'Berkas gambar tidak valid.'},400);const id=crypto.randomUUID(),object_key='drafts/'+articleId+'/'+id;await env.MEDIA.put(object_key,file,{httpMetadata:{contentType:type}});await env.DB.prepare('INSERT INTO media(id,article_id,object_key,mime,bytes,created_by) VALUES(?,?,?,?,?,?)').bind(id,articleId,object_key,type,file.byteLength,actor.id).run();await audit(env,actor,'upload','media',id);return send({id,uploaded:true},201);
  }
  const photo=path.match(/^\/api\/media\/([a-z0-9-]+)$/);
  if(method==='GET'&&photo){const m=await env.DB.prepare('SELECT m.*,a.state,a.author_id FROM media m JOIN articles a ON a.id=m.article_id WHERE m.id=?').bind(photo[1]).first();if(!m)return send({error:'Foto tidak ditemukan.'},404);if(m.state!=='published'&&(!actor||(actor.id!==m.author_id&& !['editor','admin'].includes(actor.role))))return send({error:'Foto belum disetujui.'},403);const file=await env.MEDIA.get(m.object_key);if(!file)return send({error:'Foto tidak ditemukan.'},404);return new Response(file.body,{headers:{'content-type':m.mime,'x-content-type-options':'nosniff','cache-control':m.state==='published'?'public,max-age=86400':'no-store',...cors}})}
  return send({error:'Endpoint tidak ditemukan.'},404);
 }catch(e){return send({error:e instanceof SyntaxError?'Format JSON tidak valid.':String(e.message||'Terjadi kesalahan.').slice(0,230)},400)}
}};
