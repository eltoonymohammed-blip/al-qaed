(function(){
"use strict";
var $app=document.getElementById("app");
var FB=!!window.QAED_FIREBASE;
var DOMAIN="@qaed.app";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.display="none"},3000)}
function rnd(a,n){var s="";var b=new Uint32Array(n);crypto.getRandomValues(b);for(var i=0;i<n;i++)s+=a[b[i]%a.length];return s}
function newId(){return rnd("0123456789",6)}
function newPw(){return rnd("ABCDEFGHJKLMNPQRSTUVWXYZ23456789",8)}
var devId=localStorage.qaedDev||(localStorage.qaedDev=rnd("abcdef0123456789",16));
function fmt(ms){return ms?new Date(ms).toLocaleDateString("ar-EG"):"-"}
function addMonths(ms,m){var d=new Date(Math.max(ms,Date.now()));d.setMonth(d.getMonth()+m);return d.getTime()}
function active(s){return s&&s.active&&s.expiresAt>Date.now()}

/* ---------- Demo backend (localStorage) ---------- */
function LocalB(){
  var K="qaedDemo";
  function db(){var d=JSON.parse(localStorage[K]||"null");if(!d){d={students:{},lessons:[]};localStorage[K]=JSON.stringify(d)}return d}
  function save(d){localStorage[K]=JSON.stringify(d)}
  var cb=null,cur=localStorage.qaedSess?JSON.parse(localStorage.qaedSess):null;
  return{
    init:function(f){cb=f;setTimeout(function(){f(cur)},0)},
    signIn:function(id,pw){return new Promise(function(res,rej){
      if(id==="admin"&&pw==="admin123"){cur={role:"admin",uid:"admin"}}
      else{var s=db().students[id];if(!s||s.pw!==pw)return rej(new Error("بيانات الدخول غلط"));cur={role:"student",uid:id}}
      localStorage.qaedSess=JSON.stringify(cur);res(cur)})},
    signOut:function(){cur=null;delete localStorage.qaedSess;cb&&cb(null);return Promise.resolve()},
    getStudent:function(uid){var s=db().students[uid];return Promise.resolve(s?Object.assign({uid:uid},s):null)},
    claim:function(uid){var d=db();if(d.students[uid]){d.students[uid].deviceId=devId;save(d)}return Promise.resolve()},
    watch:function(){return function(){}},
    createStudent:function(name,months){var d=db(),id=newId(),pw=newPw();
      d.students[id]={id:id,name:name,pw:pw,active:true,expiresAt:addMonths(0,months),deviceId:""};save(d);return Promise.resolve({id:id,pw:pw,name:name})},
    listStudents:function(){var d=db();return Promise.resolve(Object.keys(d.students).map(function(k){var s=d.students[k];s.uid=k;return s}))},
    updateStudent:function(uid,p){var d=db();Object.assign(d.students[uid],p);save(d);return Promise.resolve()},
    listLessons:function(){return Promise.resolve(db().lessons.slice().sort(function(a,b){return a.order-b.order}))},
    saveLesson:function(l){var d=db();if(!l.id){l.id=rnd("abcdef0123456789",10);d.lessons.push(l)}else{d.lessons=d.lessons.map(function(x){return x.id===l.id?l:x})}save(d);return Promise.resolve()},
    delLesson:function(id){var d=db();d.lessons=d.lessons.filter(function(x){return x.id!==id});save(d);return Promise.resolve()}
  }
}

/* ---------- Firebase backend ---------- */
function FireB(){
  firebase.initializeApp(window.QAED_FIREBASE);
  var auth=firebase.auth(),fs=firebase.firestore(),ts=firebase.firestore.Timestamp;
  var sec=null;
  function secApp(){if(!sec)sec=firebase.initializeApp(window.QAED_FIREBASE,"sec");return sec}
  function toS(d){var x=d.data();x.uid=d.id;x.expiresAt=x.expiresAt&&x.expiresAt.toMillis?x.expiresAt.toMillis():0;return x}
  return{
    init:function(f){auth.onAuthStateChanged(function(u){
      if(!u)return f(null);
      fs.doc("admins/"+u.uid).get().then(function(a){f({role:a.exists?"admin":"student",uid:u.uid})}).catch(function(){f({role:"student",uid:u.uid})})})},
    signIn:function(id,pw){var em=id.indexOf("@")>0?id:id+DOMAIN;
      return auth.signInWithEmailAndPassword(em,pw).catch(function(){throw new Error("بيانات الدخول غلط")}).then(function(c){
        return fs.doc("admins/"+c.user.uid).get().then(function(a){return{role:a.exists?"admin":"student",uid:c.user.uid}})})},
    signOut:function(){return auth.signOut()},
    getStudent:function(uid){return fs.doc("students/"+uid).get().then(function(d){return d.exists?toS(d):null})},
    claim:function(uid){return fs.doc("students/"+uid).update({deviceId:devId})},
    watch:function(uid,f){return fs.doc("students/"+uid).onSnapshot(function(d){if(d.exists)f(toS(d))})},
    createStudent:function(name,months){var id=newId(),pw=newPw();
      return secApp().auth().createUserWithEmailAndPassword(id+DOMAIN,pw).then(function(c){
        var uid=c.user.uid;return secApp().auth().signOut().then(function(){
          return fs.doc("students/"+uid).set({id:id,name:name,active:true,expiresAt:ts.fromMillis(addMonths(0,months)),deviceId:""})})
      }).then(function(){return{id:id,pw:pw,name:name}})},
    listStudents:function(){return fs.collection("students").get().then(function(q){return q.docs.map(toS)})},
    updateStudent:function(uid,p){if(p.expiresAt!=null)p.expiresAt=ts.fromMillis(p.expiresAt);return fs.doc("students/"+uid).update(p)},
    listLessons:function(){return fs.collection("lessons").get().then(function(q){return q.docs.map(function(d){var x=d.data();x.id=d.id;return x}).sort(function(a,b){return(a.order||0)-(b.order||0)})})},
    saveLesson:function(l){var id=l.id;delete l.id;return id?fs.doc("lessons/"+id).set(l):fs.collection("lessons").add(l)},
    delLesson:function(id){return fs.doc("lessons/"+id).delete()}
  }
}
var B=FB?FireB():LocalB();

(function(){var m={name:"القائد",short_name:"القائد",lang:"ar",dir:"rtl",start_url:location.pathname,scope:location.pathname,display:"standalone",background_color:"#000000",theme_color:"#000000",icons:[{src:IMG.icon,sizes:"192x192",type:"image/png"},{src:IMG.icon,sizes:"512x512",type:"image/png"}]};
var l=document.createElement("link");l.rel="manifest";l.href=URL.createObjectURL(new Blob([JSON.stringify(m)],{type:"application/manifest+json"}));document.head.appendChild(l);
var i=document.createElement("link");i.rel="apple-touch-icon";i.href=IMG.icon;document.head.appendChild(i);
var f=document.createElement("link");f.rel="icon";f.href=IMG.icon;document.head.appendChild(f)})();
/* ---------- Views ---------- */
var S={sess:null,me:null,tab:"students",unwatch:null,lessons:[],students:[]};
function head(sub){return '<div class="top"><img class="logo sm" src="'+IMG.logo+'" alt="القائد"><div>'+(sub||"")+'</div></div>'}
function demoBar(){return FB?"":'<div class="demo">نسخة تجريبية: البيانات محفوظة على هذا الجهاز بس. دخول المدرس: admin / admin123</div>'}

function viewLogin(msg){
  $app.innerHTML=demoBar()+'<img class="logo" src="'+IMG.logo+'" alt="القائد">'+
  '<div class="card"><h3 class="gold">تسجيل الدخول</h3>'+
  '<input id="id" inputmode="numeric" autocomplete="username" placeholder="رقم الطالب (من الكارت)">'+
  '<button class="btn sec" id="scanb">مسح الباركود بالكاميرا</button><video id="scan" playsinline muted style="display:none"></video>'+
  '<input id="pw" type="password" autocomplete="current-password" placeholder="الباسوورد (من الكارت)">'+
  '<button class="btn" id="go">دخول</button><div class="muted" id="msg">'+esc(msg||"")+'</div></div>';
  var stream=null,stop=false;
  function stopScan(){stop=true;if(stream)stream.getTracks().forEach(function(t){t.stop()});document.getElementById("scan").style.display="none"}
  document.getElementById("scanb").onclick=function(){
    if(!("BarcodeDetector" in window)){toast("الكاميرا مش مدعومة هنا، اكتب الرقم");return}
    var v=document.getElementById("scan"),det=new BarcodeDetector({formats:["qr_code"]});
    navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){stream=s;stop=false;v.srcObject=s;v.style.display="block";v.play();
      (function loop(){if(stop)return;det.detect(v).then(function(r){
        if(r.length){var m=/^QAED:(\d+)$/.exec(r[0].rawValue);if(m){document.getElementById("id").value=m[1];stopScan();document.getElementById("pw").focus();return}}
        setTimeout(loop,250)}).catch(function(){setTimeout(loop,400)})})()
    }).catch(function(){toast("مفيش صلاحية للكاميرا")})};
  function go(){var id=document.getElementById("id").value.trim(),pw=document.getElementById("pw").value;
    if(!id||!pw)return;var b=document.getElementById("go");b.disabled=true;
    B.signIn(id,pw).then(function(s){stopScan();onSess(s)}).catch(function(e){b.disabled=false;document.getElementById("msg").textContent=e.message})}
  document.getElementById("go").onclick=go;
  document.getElementById("pw").onkeydown=function(e){if(e.key==="Enter")go()}
}

function logout(){if(S.unwatch){S.unwatch();S.unwatch=null}B.signOut().then(function(){S.sess=null;viewLogin()})}

function onSess(s){
  S.sess=s;if(!s){viewLogin();return}
  if(s.role==="admin"){viewAdmin();return}
  B.getStudent(s.uid).then(function(me){
    if(!me){B.signOut();viewLogin("الحساب مش موجود");return}
    S.me=me;
    return B.claim(s.uid).then(function(){
      S.unwatch=B.watch(s.uid,function(x){if(x.deviceId&&x.deviceId!==devId){logout();viewLogin("تم الدخول من جهاز تاني")}});
      viewHome()})
  }).catch(function(){viewLogin("حصلت مشكلة، حاول تاني")})
}

function viewHome(){
  var me=S.me;
  if(!active(me)){
    $app.innerHTML=head('<button class="btn sm sec" id="out">خروج</button>')+'<div class="card"><h3 class="gold">الاشتراك منتهي</h3><p>اشتراكك '+(me.active?'انتهى يوم '+fmt(me.expiresAt):'متوقف')+'. تواصل مع المدرس للتجديد.</p></div>';
    document.getElementById("out").onclick=logout;return}
  $app.innerHTML=head('<button class="btn sm sec" id="out">خروج</button>')+'<h3>أهلاً '+esc(me.name)+'</h3><div class="muted">اشتراكك ساري لحد '+fmt(me.expiresAt)+'</div><div id="ls" class="muted">جاري التحميل...</div>';
  document.getElementById("out").onclick=logout;
  B.listLessons().then(function(ls){S.lessons=ls;
    var box=document.getElementById("ls");
    if(!ls.length){box.textContent="لسه مفيش دروس اترفعت";return}
    var h="",unit=null;
    ls.forEach(function(l,i){if(l.unit!==unit){unit=l.unit;h+='<h3 class="gold">'+esc(unit||"دروس")+'</h3>'}
      h+='<div class="lesson" data-i="'+i+'"><div class="n">'+(i+1)+'</div><div>'+esc(l.title)+'</div></div>'});
    box.outerHTML='<div id="ls">'+h+'</div>';
    [].forEach.call(document.querySelectorAll(".lesson"),function(e){e.onclick=function(){viewLesson(+e.dataset.i)}})
  }).catch(function(){document.getElementById("ls").textContent="مش قادر أحمل الدروس. تأكد إن اشتراكك ساري."})
}

function videoHtml(l){
  if(l.bunny&&l.bunny.vid)return'<iframe class="player" src="https://iframe.mediadelivery.net/embed/'+encodeURIComponent(l.bunny.lib)+'/'+encodeURIComponent(l.bunny.vid)+'?autoplay=false&preload=true" allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe>';
  var u=l.url;
  var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/))([\w-]{11})/.exec(u||"");
  if(m)return'<iframe class="player" src="https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0&modestbranding=1" allow="accelerometer;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe>';
  return'<video class="player" controls controlsList="nodownload" playsinline src="'+esc(u)+'"></video>'
}
function viewLesson(i){
  var l=S.lessons[i];
  $app.innerHTML=head('<button class="btn sm sec" id="back">رجوع</button>')+'<h3>'+esc(l.title)+'</h3>'+videoHtml(l)+(l.notes?'<div class="card">'+esc(l.notes)+'</div>':"");
  document.getElementById("back").onclick=viewHome
}

/* ---------- Admin ---------- */
function viewAdmin(){
  $app.innerHTML=demoBar()+head('<button class="btn sm sec" id="out">خروج</button>')+
  '<div class="tabs"><button data-t="students">الطلاب</button><button data-t="new">كروت جديدة</button><button data-t="lessons">الدروس</button></div><div id="pane"></div>';
  document.getElementById("out").onclick=logout;
  [].forEach.call(document.querySelectorAll(".tabs button"),function(b){b.onclick=function(){S.tab=b.dataset.t;viewAdmin()};if(b.dataset.t===S.tab)b.classList.add("on")});
  ({students:paneStudents,new:paneNew,lessons:paneLessons})[S.tab]()
}
function paneStudents(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  B.listStudents().then(function(ss){S.students=ss;
    if(!ss.length){p.innerHTML='<div class="card muted">لسه مفيش طلاب. اعمل كروت من تاب "كروت جديدة".</div>';return}
    p.innerHTML=ss.map(function(s,i){var a=active(s);
      return'<div class="card"><div class="row"><b>'+esc(s.name)+'</b><span class="badge '+(a?"ok":"bad")+'">'+(a?"فعال":(s.active?"منتهي":"موقوف"))+'</span></div>'+
      '<div class="muted">رقم: '+esc(s.id)+' | ينتهي: '+fmt(s.expiresAt)+'</div><div>'+
      '<button class="btn sm" data-a="ext" data-i="'+i+'">+ شهر</button>'+
      '<button class="btn sm sec" data-a="tog" data-i="'+i+'">'+(s.active?"إيقاف":"تفعيل")+'</button>'+
      '<button class="btn sm sec" data-a="re" data-i="'+i+'">كارت جديد</button></div></div>'}).join("");
    [].forEach.call(p.querySelectorAll("button[data-a]"),function(b){b.onclick=function(){
      var s=S.students[+b.dataset.i],a=b.dataset.a;
      if(a==="ext")B.updateStudent(s.uid,{expiresAt:addMonths(s.expiresAt,1),active:true}).then(paneStudents);
      else if(a==="tog")B.updateStudent(s.uid,{active:!s.active}).then(paneStudents);
      else if(confirm("هيتوقف الكارت القديم ويتعمل كارت جديد بنفس الاسم والمدة. متأكد؟"))
        B.updateStudent(s.uid,{active:false}).then(function(){return B.createStudent(s.name,Math.max(1,Math.ceil((s.expiresAt-Date.now())/2592000000)))}).then(function(c){showCards([c]);}).catch(function(e){toast("فشل: "+e.message)})}})
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}
function paneNew(){
  var p=document.getElementById("pane");
  p.innerHTML='<div class="card"><h3 class="gold">إنشاء كروت طلاب</h3><div class="muted">اكتب اسم كل طالب في سطر. كل كارت بباركود وباسوورد مختلف. الباسوورد بيظهر مرة واحدة بس في الطباعة.</div>'+
  '<textarea id="names" rows="6" placeholder="أحمد محمد&#10;سارة علي"></textarea>'+
  '<label class="muted">مدة الاشتراك (شهور)</label><input id="mo" type="number" min="1" value="1">'+
  '<button class="btn" id="mk">إنشاء وطباعة</button></div>';
  document.getElementById("mk").onclick=function(){
    var names=document.getElementById("names").value.split("\n").map(function(x){return x.trim()}).filter(Boolean),mo=Math.max(1,+document.getElementById("mo").value||1);
    if(!names.length){toast("اكتب اسم واحد على الأقل");return}
    this.disabled=true;var out=[];
    names.reduce(function(pr,n){return pr.then(function(){return B.createStudent(n,mo)}).then(function(c){out.push(c)})},Promise.resolve())
      .then(function(){showCards(out)}).catch(function(e){toast("فشل: "+e.message);if(out.length)showCards(out)})}
}
function showCards(cs){
  $app.innerHTML='<div class="noprint"><button class="btn" onclick="window.print()">طباعة / حفظ PDF</button><button class="btn sec" id="done">تم</button><div class="muted">احفظ الكروت قبل ما تقفل الصفحة. الباسوورد مش هيظهر تاني.</div></div><div class="cards" id="cc"></div>';
  document.getElementById("done").onclick=function(){S.tab="students";viewAdmin()};
  var box=document.getElementById("cc");
  cs.forEach(function(c){var d=document.createElement("div");d.className="idcard";
    d.innerHTML='<img src="'+IMG.light+'" alt="القائد"><div>'+esc(c.name)+'</div><div class="q"></div><div>رقم: <b>'+esc(c.id)+'</b></div><div>باسوورد: <b>'+esc(c.pw)+'</b></div>';
    box.appendChild(d);new QRCode(d.querySelector(".q"),{text:"QAED:"+c.id,width:120,height:120})})
}
function paneLessons(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  B.listLessons().then(function(ls){S.lessons=ls;
    p.innerHTML='<div class="card"><h3 class="gold">إضافة درس</h3>'+
    '<input id="lt" placeholder="عنوان الدرس"><input id="lu" placeholder="الباب / الوحدة (مثال: الباب الأول)">'+
    '<input id="lv" dir="ltr" placeholder="رابط الفيديو (YouTube غير مدرج أو رابط mp4)"><textarea id="ln" rows="2" placeholder="ملاحظات (اختياري)"></textarea>'+
    '<button class="btn" id="la">إضافة</button></div>'+
    '<div class="card"><h3 class="gold">رفع فيديو طويل على المنصة (Bunny)</h3>'+
    '<div class="muted">إعداد مرة واحدة: Library ID و API Key من حساب Bunny Stream. بيتحفظوا على جهازك بس.</div>'+
    '<input id="bl" dir="ltr" placeholder="Library ID" value="'+esc(localStorage.qaedBunnyLib||"")+'"><input id="bk" dir="ltr" type="password" placeholder="API Key (Stream library)" value="'+esc(localStorage.qaedBunnyKey||"")+'">'+
    '<input id="bt" placeholder="عنوان الدرس"><input id="bu" placeholder="الباب / الوحدة"><textarea id="bn" rows="2" placeholder="ملاحظات (اختياري)"></textarea>'+
    '<input id="bf" type="file" accept="video/*"><div class="muted" id="bp"></div><button class="btn" id="bgo">رفع الفيديو وإضافته كدرس</button></div>'+
    ls.map(function(l,i){return'<div class="card"><div class="row"><div><b>'+esc(l.title)+'</b><div class="muted">'+esc(l.unit||"")+'</div></div><button class="btn sm red" data-d="'+i+'">حذف</button></div></div>'}).join("");
    document.getElementById("la").onclick=function(){var t=document.getElementById("lt").value.trim(),u=document.getElementById("lv").value.trim();
      if(!t||!/^https?:\/\//.test(u)){toast("اكتب العنوان ورابط صحيح");return}
      var mx=ls.reduce(function(a,l){return Math.max(a,l.order||0)},0);
      B.saveLesson({title:t,unit:document.getElementById("lu").value.trim(),url:u,notes:document.getElementById("ln").value.trim(),order:mx+1}).then(paneLessons).catch(function(e){toast("فشل: "+e.message)})};
    document.getElementById("bgo").onclick=function(){
      var lib=document.getElementById("bl").value.trim(),key=document.getElementById("bk").value.trim(),t=document.getElementById("bt").value.trim(),f=document.getElementById("bf").files[0],bp=document.getElementById("bp"),btn=this;
      if(!/^\d+$/.test(lib)||!key||!t||!f){toast("اكمل Library ID و API Key والعنوان واختار فيديو");return}
      localStorage.qaedBunnyLib=lib;localStorage.qaedBunnyKey=key;btn.disabled=true;bp.textContent="جاري تجهيز الفيديو...";
      fetch("https://video.bunnycdn.com/library/"+lib+"/videos",{method:"POST",headers:{AccessKey:key,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({title:t})})
      .then(function(r){if(!r.ok)throw new Error("Bunny "+r.status+" تأكد من المفتاح");return r.json()})
      .then(function(v){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open("PUT","https://video.bunnycdn.com/library/"+lib+"/videos/"+v.guid);x.setRequestHeader("AccessKey",key);
        x.upload.onprogress=function(e){if(e.lengthComputable)bp.textContent="جاري الرفع "+Math.round(e.loaded/e.total*100)+"% ("+Math.round(e.loaded/1048576)+" MB)  لا تقفل الصفحة"};
        x.onload=function(){x.status>=200&&x.status<300?ok(v.guid):no(new Error("فشل الرفع "+x.status))};x.onerror=function(){no(new Error("انقطع الاتصال"))};x.send(f)})})
      .then(function(vid){var mx=ls.reduce(function(a,l){return Math.max(a,l.order||0)},0);
        return B.saveLesson({title:t,unit:document.getElementById("bu").value.trim(),url:"",bunny:{lib:lib,vid:vid},notes:document.getElementById("bn").value.trim(),order:mx+1})})
      .then(function(){toast("تم الرفع. الفيديو بيتعالج في Bunny دقائق قبل ما يشتغل");paneLessons()})
      .catch(function(e){btn.disabled=false;bp.textContent="";toast("فشل: "+e.message)})};
    [].forEach.call(p.querySelectorAll("button[data-d]"),function(b){b.onclick=function(){if(confirm("حذف الدرس؟"))B.delLesson(S.lessons[+b.dataset.d].id).then(paneLessons)}})
  })
}

B.init(function(s){if(S.booted&&s)return;S.booted=true;onSess(s)});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
})();
