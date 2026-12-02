(function(){
"use strict";
var $app=document.getElementById("app");
var FB=!!window.QAED_FIREBASE;
var DEMO=/[?&]demo=1/.test(location.search)||!FB;
var DOMAIN="@qaed.app";
var PER=8;

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.display="none"},3000)}
function rnd(a,n){var s="";var b=new Uint32Array(n);crypto.getRandomValues(b);for(var i=0;i<n;i++)s+=a[b[i]%a.length];return s}
function newId(){return rnd("0123456789",6)}
function newPw(){return rnd("ABCDEFGHJKLMNPQRSTUVWXYZ23456789",8)}
function nid(){return rnd("abcdefghijklmnopqrstuvwxyz0123456789",12)}
var devId=localStorage.qaedDev||(localStorage.qaedDev=rnd("abcdef0123456789",16));
function fmt(ms){return ms?new Date(ms).toLocaleDateString("ar-EG-u-nu-latn",{day:"2-digit",month:"2-digit",year:"numeric"}):"-"}
function fmtT(ms){return ms?new Date(ms).toLocaleString("ar-EG-u-nu-latn",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"-"}
function addMonths(ms,m){var d=new Date(Math.max(ms,Date.now()));d.setMonth(d.getMonth()+m);return d.getTime()}
function active(s){return !!(s&&s.active&&s.expiresAt>Date.now())}
function pct(a,b){return b?Math.round(a*100/b):0}
function avgPct(rs){if(!rs.length)return 0;var t=0;rs.forEach(function(r){t+=r.max?r.score/r.max*100:0});return Math.round(t/rs.length)}
function dms(v){return v?new Date(v+"T12:00:00").getTime():Date.now()}
function published(l){return !l.publishAt||l.publishAt<=Date.now()}
function byOrder(a,b){return (a.order||0)-(b.order||0)}

/* ---------- Demo backend (localStorage) ---------- */
function LocalB(){
  var K="qaedDemo",D=86400000;
  function blank(){return{students:{},lessons:[],links:[],results:[],attendance:{},homework:{}}}
  function db(){var d=null;try{d=JSON.parse(localStorage[K]||"null")}catch(e){d=null}
    if(!d||!d.attendance){var n=blank();if(d&&d.students)n.students=d.students;if(d&&d.lessons)n.lessons=d.lessons;d=n;localStorage[K]=JSON.stringify(d)}
    return d}
  function save(d){localStorage[K]=JSON.stringify(d)}
  function seed(){
    var d=db();if(Object.keys(d.students).length||d.lessons.length)return;var now=Date.now();
    d.students["100001"]={id:"100001",pw:"DEMO1234",name:"طالب تجريبي",level:"الثالث الثانوي",major:"علوم",active:true,expiresAt:now+40*D,deviceId:""};
    d.students["100002"]={id:"100002",pw:"DEMO1234",name:"سارة محمد",level:"الثالث الثانوي",major:"علوم",active:true,expiresAt:now+18*D,deviceId:""};
    d.students["100003"]={id:"100003",pw:"DEMO1234",name:"محمود علي",level:"الثالث الثانوي",major:"رياضة",active:true,expiresAt:now+5*D,deviceId:""};
    d.lessons=[
      {id:"l1",title:"المحاضرة الأولى: مقدمة في الكيمياء العضوية",unit:"الباب الأول",url:"",notes:"تعريف المركبات العضوية والفرق بينها وبين غير العضوية.",order:1,publishAt:now-12*D,homework:{title:"واجب المحاضرة الأولى",desc:"حل أسئلة 1 لـ 10 من الملزمة"}},
      {id:"l2",title:"المحاضرة الثانية: الهيدروكربونات",unit:"الباب الأول",url:"",notes:"الألكانات والألكينات.",order:2,publishAt:now-9*D,homework:{title:"واجب المحاضرة الثانية",desc:"رسم المتشكلات"}},
      {id:"l3",title:"المحاضرة الثالثة: الكحولات والإيثرات",unit:"الباب الثاني",url:"",notes:"",order:3,publishAt:now-6*D},
      {id:"l4",title:"المحاضرة الرابعة: الأحماض الكربوكسيلية",unit:"الباب الثاني",url:"",notes:"",order:4,publishAt:now-3*D},
      {id:"l5",title:"المحاضرة الخامسة: تفاعلات الأسترة",unit:"الباب الثالث",url:"",notes:"",order:5,publishAt:now-1*D,homework:{title:"واجب المحاضرة الخامسة",desc:"مسائل التفاعلات"}},
      {id:"l6",title:"المحاضرة السادسة: مراجعة الباب الثالث",unit:"الباب الثالث",url:"",notes:"",order:6,publishAt:now+2*D}
    ];
    d.links=[
      {id:"k1",title:"ملزمة الباب الأول (PDF)",url:"https://example.com/unit1.pdf",note:"تحميل مباشر",order:1},
      {id:"k2",title:"جدول المحاضرات",url:"https://example.com/schedule",note:"مواعيد المجموعات",order:2},
      {id:"k3",title:"بوت الواجبات على تليجرام",url:"https://t.me/",note:"للاستفسارات",order:3}
    ];
    d.results=[
      {id:"r1",uid:"100001",studentName:"طالب تجريبي",exam:"امتحان الباب الأول",score:18,max:20,at:now-8*D},
      {id:"r2",uid:"100001",studentName:"طالب تجريبي",exam:"امتحان الباب الثاني",score:14,max:20,at:now-4*D},
      {id:"r3",uid:"100001",studentName:"طالب تجريبي",exam:"كويز المحاضرة الثالثة",score:9,max:10,at:now-2*D},
      {id:"r4",uid:"100002",studentName:"سارة محمد",exam:"امتحان الباب الأول",score:19,max:20,at:now-8*D},
      {id:"r5",uid:"100003",studentName:"محمود علي",exam:"امتحان الباب الأول",score:12,max:20,at:now-8*D},
      {id:"r6",uid:"100001",studentName:"طالب تجريبي",exam:"كويز المحاضرة الأولى",score:10,max:10,at:now-11*D},
      {id:"r7",uid:"100001",studentName:"طالب تجريبي",exam:"كويز المحاضرة الثانية",score:7,max:10,at:now-10*D},
      {id:"r8",uid:"100001",studentName:"طالب تجريبي",exam:"امتحان تجريبي شامل",score:44,max:50,at:now-6*D},
      {id:"r9",uid:"100001",studentName:"طالب تجريبي",exam:"كويز المحاضرة الرابعة",score:8,max:10,at:now-3*D},
      {id:"r10",uid:"100001",studentName:"طالب تجريبي",exam:"امتحان الباب الثالث",score:16,max:20,at:now-1*D},
      {id:"r11",uid:"100001",studentName:"طالب تجريبي",exam:"كويز المحاضرة الخامسة",score:6,max:10,at:now-12*3600000},
      {id:"r12",uid:"100001",studentName:"طالب تجريبي",exam:"اختبار تحديد المستوى",score:22,max:30,at:now-20*D}
    ];
    d.attendance={};
    [["l1",true],["l2",true],["l3",false],["l4",true],["l5",true]].forEach(function(x){
      d.attendance[x[0]+"_100001"]={id:x[0]+"_100001",uid:"100001",studentName:"طالب تجريبي",lessonId:x[0],present:x[1],at:now};
      d.attendance[x[0]+"_100002"]={id:x[0]+"_100002",uid:"100002",studentName:"سارة محمد",lessonId:x[0],present:true,at:now};
    });
    d.homework=[{id:"h1",uid:"100001",studentName:"طالب تجريبي",lessonId:"l1",lessonTitle:"المحاضرة الأولى: مقدمة في الكيمياء العضوية",text:"حليت الأسئلة 1 لـ 10، مش فاهم سؤال 7.",at:now-7*D,grade:""}];
    save(d);
  }
  seed();
  var cur=localStorage.qaedSess?JSON.parse(localStorage.qaedSess):null;
  function arr(k){return db()[k]}
  function add(k,o){var d=db();o.id=o.id||nid();d[k].push(o);save(d);return Promise.resolve(o)}
  function del(k,id){var d=db();d[k]=d[k].filter(function(x){return x.id!==id});save(d);return Promise.resolve()}
  return{
    demo:true,
    init:function(f){setTimeout(function(){f(cur)},0)},
    signIn:function(id,pw){return new Promise(function(res,rej){
      if(id==="admin"&&pw==="admin123"){cur={role:"admin",uid:"admin"}}
      else{var s=db().students[id];if(!s||s.pw!==pw)return rej(new Error("بيانات الدخول غلط"));cur={role:"student",uid:id}}
      localStorage.qaedSess=JSON.stringify(cur);res(cur)})},
    signOut:function(){cur=null;delete localStorage.qaedSess;return Promise.resolve()},
    getStudent:function(uid){var s=db().students[uid];return Promise.resolve(s?Object.assign({uid:uid},s):null)},
    claim:function(uid){var d=db();if(d.students[uid]){d.students[uid].deviceId=devId;save(d)}return Promise.resolve()},
    watch:function(){return function(){}},
    createStudent:function(name,months,extra){var d=db(),id=newId(),pw=newPw();
      d.students[id]=Object.assign({id:id,name:name,pw:pw,active:true,expiresAt:addMonths(0,months),deviceId:""},extra||{});save(d);
      return Promise.resolve({id:id,pw:pw,name:name})},
    listStudents:function(){var d=db();return Promise.resolve(Object.keys(d.students).map(function(k){var s=d.students[k];s.uid=k;return s}))},
    updateStudent:function(uid,p){var d=db();Object.assign(d.students[uid],p);save(d);return Promise.resolve()},
    listLessons:function(){return Promise.resolve(arr("lessons").slice().sort(byOrder))},
    saveLesson:function(l){var d=db();if(!l.id){l.id=nid();d.lessons.push(l)}else{d.lessons=d.lessons.map(function(x){return x.id===l.id?l:x})}save(d);return Promise.resolve(l)},
    delLesson:function(id){return del("lessons",id)},
    listLinks:function(){return Promise.resolve(arr("links").slice().sort(byOrder))},
    saveLink:function(l){return add("links",l)},
    delLink:function(id){return del("links",id)},
    listResults:function(o){o=o||{};var a=arr("results").filter(function(r){return !o.uid||r.uid===o.uid});
      return Promise.resolve(a.sort(function(x,y){return (y.at||0)-(x.at||0)}))},
    addResult:function(r){return add("results",r)},
    delResult:function(id){return del("results",id)},
    listAttendance:function(o){o=o||{};var d=db();return Promise.resolve(Object.keys(d.attendance).map(function(k){return d.attendance[k]})
      .filter(function(x){return (!o.uid||x.uid===o.uid)&&(!o.lessonId||x.lessonId===o.lessonId)}))},
    setAttendance:function(lessonId,uid,name,present){var d=db(),id=lessonId+"_"+uid;
      d.attendance[id]={id:id,uid:uid,studentName:name,lessonId:lessonId,present:!!present,at:Date.now()};save(d);return Promise.resolve()},
    listHomework:function(o){o=o||{};var a=arr("homework").filter(function(h){return (!o.uid||h.uid===o.uid)&&(!o.lessonId||h.lessonId===o.lessonId)});
      return Promise.resolve(a.sort(function(x,y){return (y.at||0)-(x.at||0)}))},
    submitHomework:function(h){return add("homework",h)},
    gradeHomework:function(id,g){var d=db();d.homework=d.homework.map(function(h){if(h.id===id)h.grade=g;return h});save(d);return Promise.resolve()},
    delHomework:function(id){return del("homework",id)}
  }
}

/* ---------- Firebase backend ---------- */
function FireB(){
  firebase.initializeApp(window.QAED_FIREBASE);
  var auth=firebase.auth(),fs=firebase.firestore(),ts=firebase.firestore.Timestamp;
  var sec=null;
  function secApp(){if(!sec)sec=firebase.initializeApp(window.QAED_FIREBASE,"sec");return sec}
  function toS(d){var x=d.data();x.uid=d.id;x.expiresAt=x.expiresAt&&x.expiresAt.toMillis?x.expiresAt.toMillis():0;return x}
  function list(col,qs){return fs.collection(col).get().then(function(q){return q.docs.map(function(d){var x=d.data();x.id=d.id;return x})})}
  function qlist(col,field,val){return fs.collection(col).where(field,"==",val).get().then(function(q){return q.docs.map(function(d){var x=d.data();x.id=d.id;return x})})}
  return{
    demo:false,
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
    createStudent:function(name,months,extra){var id=newId(),pw=newPw();
      return secApp().auth().createUserWithEmailAndPassword(id+DOMAIN,pw).then(function(c){
        var uid=c.user.uid;return secApp().auth().signOut().then(function(){
          return fs.doc("students/"+uid).set(Object.assign({id:id,name:name,active:true,expiresAt:ts.fromMillis(addMonths(0,months)),deviceId:""},extra||{}))})
      }).then(function(){return{id:id,pw:pw,name:name}})},
    listStudents:function(){return list("students")},
    updateStudent:function(uid,p){if(p.expiresAt!=null)p.expiresAt=ts.fromMillis(p.expiresAt);return fs.doc("students/"+uid).update(p)},
    listLessons:function(){return list("lessons").then(function(a){return a.sort(byOrder)})},
    saveLesson:function(l){var id=l.id;var o=Object.assign({},l);delete o.id;
      return id?fs.doc("lessons/"+id).set(o):fs.collection("lessons").add(o)},
    delLesson:function(id){return fs.doc("lessons/"+id).delete()},
    listLinks:function(){return list("links").then(function(a){return a.sort(byOrder)})},
    saveLink:function(l){var o=Object.assign({},l);delete o.id;return fs.collection("links").add(o)},
    delLink:function(id){return fs.doc("links/"+id).delete()},
    listResults:function(o){o=o||{};return (o.uid?qlist("results","uid",o.uid):list("results")).then(function(a){return a.sort(function(x,y){return (y.at||0)-(x.at||0)})})},
    addResult:function(r){var o=Object.assign({},r);delete o.id;return fs.collection("results").add(o)},
    delResult:function(id){return fs.doc("results/"+id).delete()},
    listAttendance:function(o){o=o||{};
      var p=o.uid&&o.lessonId?fs.collection("attendance").where("uid","==",o.uid).where("lessonId","==",o.lessonId).get()
        :o.uid?fs.collection("attendance").where("uid","==",o.uid).get()
        :o.lessonId?fs.collection("attendance").where("lessonId","==",o.lessonId).get()
        :fs.collection("attendance").get();
      return p.then(function(q){return q.docs.map(function(d){var x=d.data();x.id=d.id;return x})})},
    setAttendance:function(lessonId,uid,name,present){
      return fs.doc("attendance/"+lessonId+"_"+uid).set({uid:uid,studentName:name,lessonId:lessonId,present:!!present,at:ts.now()})},
    listHomework:function(o){o=o||{};
      var p=o.uid&&o.lessonId?fs.collection("homework").where("uid","==",o.uid).where("lessonId","==",o.lessonId).get()
        :o.uid?fs.collection("homework").where("uid","==",o.uid).get()
        :fs.collection("homework").get();
      return p.then(function(q){return q.docs.map(function(d){var x=d.data();x.id=d.id;return x}).sort(function(a,b){return (b.at||0)-(a.at||0)})})},
    submitHomework:function(h){var o=Object.assign({},h);delete o.id;o.at=ts.now();return fs.collection("homework").add(o)},
    gradeHomework:function(id,g){return fs.doc("homework/"+id).update({grade:g})},
    delHomework:function(id){return fs.doc("homework/"+id).delete()}
  }
}
var B=DEMO?LocalB():FireB();

/* ---------- shell ---------- */
var S={sess:null,me:null,tab:"students",unwatch:null,lessons:[],students:[],links:[],res:[],att:[],hw:[]};
function head(sub){return '<div class="top"><img class="logo sm" src="'+IMG.logo+'" alt="القائد"><div>'+(sub||"")+'</div></div>'}
function demoBar(){return DEMO?'<div class="demo">نسخة تجريبية للعرض: البيانات وهمية على الجهاز. دخول المدرس admin / admin123 - دخول الطالب 100001 / DEMO1234</div>':''}
function ico(n){var p={
 home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 res:'M4 20V10M10 20V4M16 20v-7M22 20H2',
 me:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6',
 links:'M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1'};
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+p[n]+'"/></svg>'}
function chev(){return '<span class="chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span>'}
function nav(t){
  var it=[["home","المحاضرات"],["res","النتايج"],["me","ملفي"],["links","روابط"]];
  return '<div class="snav">'+it.map(function(x){
    return '<button data-n="'+x[0]+'" class="'+(t===x[0]?"on":"")+'">'+ico(x[0])+'<span>'+x[1]+'</span></button>'}).join("")+'</div>'}
function bindNav(){
  [].forEach.call(document.querySelectorAll(".snav button"),function(b){b.onclick=function(){
    var n=b.dataset.n;
    if(n==="home")viewHome();else if(n==="res")viewResults(0);else if(n==="me")viewProfile();else viewLinks()}})}
function shell(t,html){
  document.body.classList.add("hasnav");
  $app.innerHTML=head('<button class="btn sm sec" id="out">خروج</button>')+html+nav(t);
  document.getElementById("out").onclick=logout;bindNav();
}
function logout(){if(S.unwatch){S.unwatch();S.unwatch=null}B.signOut().then(function(){S.sess=null;document.body.classList.remove("hasnav");viewLogin()})}

/* ---------- login ---------- */
function viewLogin(msg){
  document.body.classList.remove("hasnav");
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
  document.getElementById("pw").onkeydown=function(e){if(e.key==="Enter")go()};
}
function onSess(s){
  S.sess=s;if(!s){viewLogin();return}
  if(s.role==="admin"){document.body.classList.remove("hasnav");viewAdmin();return}
  B.getStudent(s.uid).then(function(me){
    if(!me){B.signOut();viewLogin("الحساب مش موجود");return}
    S.me=me;
    return B.claim(s.uid).then(function(){
      S.unwatch=B.watch(s.uid,function(x){if(x.deviceId&&x.deviceId!==devId){logout();viewLogin("تم الدخول من جهاز تاني")}});
      viewHome()})
  }).catch(function(){viewLogin("حصلت مشكلة، حاول تاني")})
}

/* ---------- student: lectures ---------- */
function viewHome(){
  var me=S.me;
  if(!active(me)){
    document.body.classList.remove("hasnav");
    $app.innerHTML=head('<button class="btn sm sec" id="out">خروج</button>')+'<div class="card"><h3 class="gold">الاشتراك منتهي</h3><p>اشتراكك '+(me.active?'انتهى يوم '+fmt(me.expiresAt):'متوقف')+'. تواصل مع المدرس للتجديد.</p></div>';
    document.getElementById("out").onclick=logout;return}
  shell("home",'<div id="body"><div class="muted">جاري التحميل...</div></div>');
  Promise.all([B.listLessons(),B.listAttendance({uid:me.uid}),B.listHomework({uid:me.uid})]).then(function(a){
    S.lessons=a[0];S.att=a[1];S.hw=a[2];
    var amap={};a[1].forEach(function(x){amap[x.lessonId]=x.present});
    var hmap={};a[2].forEach(function(x){hmap[x.lessonId]=x});
    var ls=a[0].filter(published);
    var h='<div class="hello"><div class="muted">أهلاً بيك</div><h3>'+esc(me.name)+'</h3><div class="muted">الاشتراك ساري لحد '+fmt(me.expiresAt)+'</div></div>';
    h+='<div class="sechead"><b>المحاضرات</b><span class="muted">'+ls.length+' محاضرة</span></div>';
    if(!ls.length)h+='<div class="card muted">لسه مفيش محاضرات اتنشرت.</div>';
    ls.forEach(function(l,i){
      var p=amap[l.id],done=hmap[l.id],unit=null;
      h+='<div class="lrow" data-i="'+i+'"><div class="n">'+(i+1)+'</div><div class="grow">'+
        '<div class="tt">'+esc(l.title)+'</div>'+
        '<div class="muted">'+esc(l.unit||"")+(l.publishAt?' · '+fmt(l.publishAt):'')+'</div>'+
        '<div class="chips">'+(p===true?'<span class="badge ok">حضرت</span>':p===false?'<span class="badge bad">غياب</span>':'<span class="badge warn">مش متسجل</span>')+
        (l.homework&&l.homework.title?'<span class="badge '+(done?"ok":"gold")+'">'+(done?"الواجب مسلّم":"واجب مطلوب")+'</span>':'')+'</div></div>'+
        chev()+'</div>';
    });
    document.getElementById("body").innerHTML=h;
    [].forEach.call(document.querySelectorAll(".lrow"),function(e){e.onclick=function(){viewLesson(+e.dataset.i,ls)}});
    if(S.pendingView){var pv=S.pendingView;S.pendingView=null;goView(pv)}
  }).catch(function(e){document.getElementById("body").innerHTML='<div class="card">مش قادر أحمل المحاضرات: '+esc(e.message)+'</div>'})
}

function goView(v){
  if(v==="res")return viewResults(0);
  if(v==="me")return viewProfile();
  if(v==="links")return viewLinks();
  if(/^l\d+$/.test(v))return Promise.all([B.listLessons(),B.listAttendance({uid:S.me.uid}),B.listHomework({uid:S.me.uid})])
    .then(function(a){S.lessons=a[0];S.att=a[1];S.hw=a[2];viewLesson(+v.slice(1),a[0].filter(published))});
}
function videoHtml(l){
  if(l.bunny&&l.bunny.vid)return'<iframe class="player" src="https://iframe.mediadelivery.net/embed/'+encodeURIComponent(l.bunny.lib)+'/'+encodeURIComponent(l.bunny.vid)+'?autoplay=false&preload=true" allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe>';
  var u=l.url||"";
  var m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/))([\w-]{11})/.exec(u);
  if(m)return'<iframe class="player" src="https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0&modestbranding=1" allow="accelerometer;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe>';
  if(/^https?:\/\//.test(u))return'<video class="player" controls controlsList="nodownload" playsinline src="'+esc(u)+'"></video>';
  return'<div class="player ph">الفيديو هيتضاف هنا</div>';
}
function viewLesson(i,ls){
  var l=(ls||S.lessons)[i];if(!l)return viewHome();
  var done=null;S.hw.forEach(function(x){if(x.lessonId===l.id)done=x});
  var at=null;S.att.forEach(function(x){if(x.lessonId===l.id)at=x.present});
  var h='<button class="btn sm sec" id="back">‹ رجوع للمحاضرات</button>'+
    '<h3>'+esc(l.title)+'</h3><div class="muted">'+esc(l.unit||"")+(l.publishAt?' · نشر '+fmt(l.publishAt):'')+
    ' · '+(at===true?'حضرت':at===false?'غياب':'الحضور مش متسجل')+'</div>'+
    videoHtml(l)+(l.notes?'<div class="card">'+esc(l.notes)+'</div>':"");
  if(l.homework&&l.homework.title){
    h+='<div class="card"><div class="row"><b class="gold">'+esc(l.homework.title)+'</b>'+(done?'<span class="badge ok">مسلّم</span>':'<span class="badge warn">مطلوب</span>')+'</div>'+
      (l.homework.desc?'<div class="muted">'+esc(l.homework.desc)+'</div>':'')+
      (done?'<div class="hwbox">'+esc(done.text)+(done.grade?'<div class="muted">تقدير المدرس: '+esc(done.grade)+'</div>':'<div class="muted">تم التسليم '+fmtT(done.at)+'</div>')+'</div>'
        :'<textarea id="hwt" rows="3" placeholder="اكتب حل الواجب هنا"></textarea><button class="btn" id="hws">تسليم الواجب</button>')+'</div>';
  }
  document.body.classList.add("hasnav");
  $app.innerHTML=head('')+h+nav("home");bindNav();
  document.getElementById("out")||null;
  document.getElementById("back").onclick=viewHome;
  var b=document.getElementById("hws");
  if(b)b.onclick=function(){
    var t=document.getElementById("hwt").value.trim();
    if(!t){toast("اكتب الحل الأول");return}
    b.disabled=true;
    B.submitHomework({uid:S.me.uid,studentName:S.me.name,lessonId:l.id,lessonTitle:l.title,text:t,grade:""})
     .then(function(){toast("تم تسليم الواجب");viewHome()}).catch(function(e){b.disabled=false;toast("فشل: "+e.message)})};
}

/* ---------- student: results ---------- */
function viewResults(page){
  shell("res",'<div id="body"><div class="muted">جاري التحميل...</div></div>');
  B.listResults({uid:S.me.uid}).then(function(rs){
    S.res=rs;
    var body=document.getElementById("body");
    if(!rs.length){body.innerHTML='<div class="sechead"><b>نتايج الامتحانات</b></div><div class="card muted">لسه مفيش نتايج.</div>';return}
    var pages=Math.max(1,Math.ceil(rs.length/PER));page=Math.min(Math.max(0,page||0),pages-1);
    var slice=rs.slice(page*PER,page*PER+PER);
    var h='<div class="sechead"><b>نتايج الامتحانات</b><span class="muted">'+rs.length+' نتيجة · متوسط <bdi>'+avgPct(rs)+'%</bdi></span></div>';
    slice.forEach(function(r){
      var p=pct(r.score,r.max),cl=p>=85?"ok":p>=60?"warn":"bad";
      h+='<div class="lrow"><div class="score '+cl+'">'+p+'%</div><div class="grow"><div class="tt">'+esc(r.exam)+'</div>'+
        '<div class="muted">'+fmt(r.at)+' · الدرجة '+esc(r.score)+' من '+esc(r.max)+'</div></div></div>';
    });
    if(pages>1){
      h+='<div class="pg"><button class="btn sm sec" data-p="'+(page-1)+'"'+(page===0?" disabled":"")+'>السابق</button>'+
      '<span class="muted">صفحة '+(page+1)+' من '+pages+'</span>'+
      '<button class="btn sm sec" data-p="'+(page+1)+'"'+(page===pages-1?" disabled":"")+'>التالي</button></div>';
    }
    body.innerHTML=h;
    [].forEach.call(document.querySelectorAll(".pg button"),function(b){b.onclick=function(){if(!b.disabled)viewResults(+b.dataset.p)}});
  }).catch(function(e){document.getElementById("body").innerHTML='<div class="card">مش قادر أحمل النتايج: '+esc(e.message)+'</div>'})
}

/* ---------- student: profile ---------- */
function viewProfile(){
  shell("me",'<div id="body"><div class="muted">جاري التحميل...</div></div>');
  Promise.all([B.listLessons(),B.listAttendance({uid:S.me.uid}),B.listResults({uid:S.me.uid})]).then(function(a){
    var ls=a[0].filter(published),at=a[1],rs=a[2];
    S.lessons=a[0];S.att=at;S.res=rs;
    var present=at.filter(function(x){return x.present}).length;
    var attPct=at.length?pct(present,at.length):0;
    var me=S.me;
    var h='<div class="prof"><div class="avatar">'+ico("me")+'</div><h3>'+esc(me.name)+'</h3>'+
      '<div class="muted">'+esc([me.level,me.major].filter(Boolean).join(" - ")||"طالب")+'</div>'+
      '<div class="muted">رقم الطالب: '+esc(me.id||"")+'</div></div>'+
      '<div class="stats">'+
      '<div class="stat"><div class="k">نسبة الحضور</div><div class="v g"><bdi>'+attPct+'%</bdi></div></div>'+
      '<div class="stat"><div class="k">متوسط الدرجات</div><div class="v r"><bdi>'+avgPct(rs)+'%</bdi></div></div>'+
      '</div>'+
      '<div class="stat wide"><div class="k">محاضرات مكتملة</div><div class="v">'+present+' محاضرة</div><div class="muted">من '+ls.length+' محاضرة متاحة</div></div>'+
      '<div class="rowlink" data-go="home"><span class="tt">محاضرات الطالب</span>'+chev()+'</div>'+
      '<div class="rowlink" data-go="res"><span class="tt">امتحانات الطالب</span>'+chev()+'</div>'+
      '<div class="rowlink" data-go="links"><span class="tt">روابط مهمة</span>'+chev()+'</div>'+
      '<div class="muted" style="text-align:center;margin-top:14px">الاشتراك ساري لحد '+fmt(me.expiresAt)+'</div>';
    document.getElementById("body").innerHTML=h;
    [].forEach.call(document.querySelectorAll(".rowlink"),function(e){e.onclick=function(){
      var g=e.dataset.go;if(g==="home")viewHome();else if(g==="res")viewResults(0);else viewLinks()}});
  }).catch(function(e){document.getElementById("body").innerHTML='<div class="card">مش قادر أحمل الملف: '+esc(e.message)+'</div>'})
}

/* ---------- student: links ---------- */
function viewLinks(){
  shell("links",'<div id="body"><div class="muted">جاري التحميل...</div></div>');
  B.listLinks().then(function(ls){
    var body=document.getElementById("body");
    if(!ls.length){body.innerHTML='<div class="sechead"><b>روابط مهمة</b></div><div class="card muted">لسه مفيش روابط.</div>';return}
    body.innerHTML='<div class="sechead"><b>روابط مهمة</b></div>'+ls.map(function(l){
      return '<a class="rowlink" href="'+esc(l.url)+'" target="_blank" rel="noopener"><span class="tt">'+esc(l.title)+
      (l.note?'<div class="muted">'+esc(l.note)+'</div>':'')+'</span>'+chev()+'</a>'}).join("");
  }).catch(function(e){document.getElementById("body").innerHTML='<div class="card">مش قادر أحمل الروابط: '+esc(e.message)+'</div>'})
}

/* ---------- admin ---------- */
var TABS=[["students","الطلاب"],["new","كروت"],["lessons","المحاضرات"],["att","الحضور"],["res","النتايج"],["hw","الواجب"],["links","الروابط"]];
function viewAdmin(){
  document.body.classList.remove("hasnav");
  $app.innerHTML=demoBar()+head('<button class="btn sm sec" id="out">خروج</button>')+
  '<div class="tabs">'+TABS.map(function(t){return '<button data-t="'+t[0]+'" class="'+(S.tab===t[0]?"on":"")+'">'+t[1]+'</button>'}).join("")+'</div><div id="pane"></div>';
  document.getElementById("out").onclick=logout;
  [].forEach.call(document.querySelectorAll(".tabs button"),function(b){b.onclick=function(){S.tab=b.dataset.t;viewAdmin()}});
  ({students:paneStudents,new:paneNew,lessons:paneLessons,att:paneAtt,res:paneRes,hw:paneHw,links:paneLinks})[S.tab]();
}
function paneStudents(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  B.listStudents().then(function(ss){S.students=ss;
    if(!ss.length){p.innerHTML='<div class="card muted">لسه مفيش طلاب. اعمل كروت من تاب "كروت".</div>';return}
    p.innerHTML=ss.map(function(s,i){var a=active(s);
      return'<div class="card"><div class="row"><b>'+esc(s.name)+'</b><span class="badge '+(a?"ok":"bad")+'">'+(a?"فعال":(s.active?"منتهي":"موقوف"))+'</span></div>'+
      '<div class="muted">رقم: '+esc(s.id)+' | '+esc(s.level||"-")+' | ينتهي: '+fmt(s.expiresAt)+'</div><div>'+
      '<button class="btn sm" data-a="ext" data-i="'+i+'">+ شهر</button>'+
      '<button class="btn sm sec" data-a="tog" data-i="'+i+'">'+(s.active?"إيقاف":"تفعيل")+'</button>'+
      '<button class="btn sm sec" data-a="lvl" data-i="'+i+'">المستوى</button>'+
      '<button class="btn sm sec" data-a="re" data-i="'+i+'">كارت جديد</button></div></div>'}).join("");
    [].forEach.call(p.querySelectorAll("button[data-a]"),function(b){b.onclick=function(){
      var s=S.students[+b.dataset.i],a=b.dataset.a;
      if(a==="ext")B.updateStudent(s.uid,{expiresAt:addMonths(s.expiresAt,1),active:true}).then(paneStudents);
      else if(a==="tog")B.updateStudent(s.uid,{active:!s.active}).then(paneStudents);
      else if(a==="lvl"){var v=prompt("الصف / المستوى (مثال: الثالث الثانوي - علوم)",s.level||"");
        if(v!=null)B.updateStudent(s.uid,{level:v.trim()}).then(paneStudents)}
      else if(confirm("هيتوقف الكارت القديم ويتعمل كارت جديد بنفس الاسم والمدة. متأكد؟"))
        B.updateStudent(s.uid,{active:false}).then(function(){return B.createStudent(s.name,Math.max(1,Math.ceil((s.expiresAt-Date.now())/2592000000)),{level:s.level||""})}).then(function(c){showCards([c]);}).catch(function(e){toast("فشل: "+e.message)})}})
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}
function paneNew(){
  var p=document.getElementById("pane");
  p.innerHTML='<div class="card"><h3 class="gold">إنشاء كروت طلاب</h3><div class="muted">اكتب اسم كل طالب في سطر. كل كارت بباركود وباسوورد مختلف. الباسوورد بيظهر مرة واحدة بس في الطباعة.</div>'+
  '<textarea id="names" rows="6" placeholder="أحمد محمد&#10;سارة علي"></textarea>'+
  '<input id="lvl" placeholder="الصف / المستوى (اختياري، يتطبق على كل الكروت)">'+
  '<label class="muted">مدة الاشتراك (شهور)</label><input id="mo" type="number" min="1" value="1">'+
  '<button class="btn" id="mk">إنشاء وطباعة</button></div>';
  document.getElementById("mk").onclick=function(){
    var names=document.getElementById("names").value.split("\n").map(function(x){return x.trim()}).filter(Boolean),
        mo=Math.max(1,+document.getElementById("mo").value||1),lvl=document.getElementById("lvl").value.trim();
    if(!names.length){toast("اكتب اسم واحد على الأقل");return}
    this.disabled=true;var out=[];
    names.reduce(function(pr,n){return pr.then(function(){return B.createStudent(n,mo,{level:lvl})}).then(function(c){out.push(c)})},Promise.resolve())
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
    var mx=ls.reduce(function(a,l){return Math.max(a,l.order||0)},0);
    p.innerHTML='<div class="card"><h3 class="gold">إضافة محاضرة</h3>'+
    '<input id="lt" placeholder="عنوان المحاضرة"><input id="lu" placeholder="الباب / الوحدة">'+
    '<label class="muted">تاريخ النشر (بيظهر للطالب من التاريخ ده)</label><input id="lp" type="date">'+
    '<input id="lv" dir="ltr" placeholder="رابط الفيديو (YouTube غير مدرج أو رابط mp4)">'+
    '<textarea id="ln" rows="2" placeholder="ملاحظات (اختياري)"></textarea>'+
    '<input id="lht" placeholder="واجب: عنوان (اختياري)"><input id="lhd" placeholder="واجب: تفاصيل (اختياري)">'+
    '<button class="btn" id="la">إضافة</button></div>'+
    '<div class="card"><h3 class="gold">رفع فيديو طويل على المنصة (Bunny)</h3>'+
    '<div class="muted">إعداد مرة واحدة: Library ID و API Key من حساب Bunny Stream. بيتحفظوا على جهازك بس.</div>'+
    '<input id="bl" dir="ltr" placeholder="Library ID" value="'+esc(localStorage.qaedBunnyLib||"")+'"><input id="bk" dir="ltr" type="password" placeholder="API Key (Stream library)" value="'+esc(localStorage.qaedBunnyKey||"")+'">'+
    '<input id="bt" placeholder="عنوان المحاضرة"><input id="bu" placeholder="الباب / الوحدة"><textarea id="bn" rows="2" placeholder="ملاحظات (اختياري)"></textarea>'+
    '<input id="bf" type="file" accept="video/*"><div class="muted" id="bp"></div><button class="btn" id="bgo">رفع الفيديو وإضافته كمحاضرة</button></div>'+
    ls.map(function(l,i){return'<div class="card"><div class="row"><div><b>'+esc(l.title)+'</b><div class="muted">'+esc(l.unit||"")+
      (l.publishAt?' · '+fmt(l.publishAt):'')+(l.publishAt&&l.publishAt>Date.now()?' (مجدول)':'')+
      (l.homework&&l.homework.title?' · واجب':'' )+'</div></div><button class="btn sm red" data-d="'+i+'">حذف</button></div></div>'}).join("");
    document.getElementById("la").onclick=function(){var t=document.getElementById("lt").value.trim(),u=document.getElementById("lv").value.trim();
      if(!t){toast("اكتب عنوان المحاضرة");return}
      var hv=document.getElementById("lht").value.trim();
      B.saveLesson({title:t,unit:document.getElementById("lu").value.trim(),url:u,notes:document.getElementById("ln").value.trim(),
        order:mx+1,publishAt:dms(document.getElementById("lp").value),
        homework:hv?{title:hv,desc:document.getElementById("lhd").value.trim()}:null})
        .then(paneLessons).catch(function(e){toast("فشل: "+e.message)})};
    document.getElementById("bgo").onclick=function(){
      var lib=document.getElementById("bl").value.trim(),key=document.getElementById("bk").value.trim(),t=document.getElementById("bt").value.trim(),f=document.getElementById("bf").files[0],bp=document.getElementById("bp"),btn=this;
      if(!/^\d+$/.test(lib)||!key||!t||!f){toast("اكمل Library ID و API Key والعنوان واختار فيديو");return}
      localStorage.qaedBunnyLib=lib;localStorage.qaedBunnyKey=key;btn.disabled=true;bp.textContent="جاري تجهيز الفيديو...";
      fetch("https://video.bunnycdn.com/library/"+lib+"/videos",{method:"POST",headers:{AccessKey:key,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({title:t})})
      .then(function(r){if(!r.ok)throw new Error("Bunny "+r.status+" تأكد من المفتاح");return r.json()})
      .then(function(v){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open("PUT","https://video.bunnycdn.com/library/"+lib+"/videos/"+v.guid);x.setRequestHeader("AccessKey",key);
        x.upload.onprogress=function(e){if(e.lengthComputable)bp.textContent="جاري الرفع "+Math.round(e.loaded/e.total*100)+"% ("+Math.round(e.loaded/1048576)+" MB)  لا تقفل الصفحة"};
        x.onload=function(){x.status>=200&&x.status<300?ok(v.guid):no(new Error("فشل الرفع "+x.status))};x.onerror=function(){no(new Error("انقطع الاتصال"))};x.send(f)})})
      .then(function(vid){return B.saveLesson({title:t,unit:document.getElementById("bu").value.trim(),url:"",bunny:{lib:lib,vid:vid},
        notes:document.getElementById("bn").value.trim(),order:mx+1,publishAt:Date.now()})})
      .then(function(){toast("تم الرفع. الفيديو بيتعالج في Bunny دقائق قبل ما يشتغل");paneLessons()})
      .catch(function(e){btn.disabled=false;bp.textContent="";toast("فشل: "+e.message)})};
    [].forEach.call(p.querySelectorAll("button[data-d]"),function(b){b.onclick=function(){
      if(confirm("حذف المحاضرة؟"))B.delLesson(S.lessons[+b.dataset.d].id).then(paneLessons).catch(function(e){toast("فشل: "+e.message)})}})
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}
function paneAtt(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  Promise.all([B.listLessons(),B.listStudents()]).then(function(a){
    var ls=a[0],ss=a[1];S.students=ss;
    if(!ls.length){p.innerHTML='<div class="card muted">اعمل محاضرة الأول.</div>';return}
    var cur=localStorage.qaedAttLesson||ls[0].id;
    p.innerHTML='<div class="card"><label class="muted">المحاضرة</label><select id="sl">'+
      ls.map(function(l){return '<option value="'+l.id+'"'+(l.id===cur?" selected":"")+'>'+esc(l.title)+'</option>'}).join("")+
      '</select><div class="muted">دوس حاضر أو غائب لكل طالب، بيتحفظ فورًا.</div></div><div id="al"></div>';
    function load(){
      var id=document.getElementById("sl").value;localStorage.qaedAttLesson=id;
      document.getElementById("al").innerHTML='<div class="muted">جاري التحميل...</div>';
      B.listAttendance({lessonId:id}).then(function(at){
        var m={};at.forEach(function(x){m[x.uid]=x.present});
        var box=document.getElementById("al");
        if(!ss.length){box.innerHTML='<div class="card muted">مفيش طلاب.</div>';return}
        box.innerHTML=ss.map(function(s,i){var v=m[s.uid];
          return '<div class="attrow"><div class="grow"><b>'+esc(s.name)+'</b><div class="muted">'+esc(s.id)+'</div></div>'+
          '<button class="btn sm '+(v===true?"":"sec")+'" data-v="1" data-i="'+i+'">حاضر</button>'+
          '<button class="btn sm '+(v===false?"red":"sec")+'" data-v="0" data-i="'+i+'">غائب</button></div>'}).join("");
        [].forEach.call(box.querySelectorAll("button[data-v]"),function(b){b.onclick=function(){
          var s=S.students[+b.dataset.i];
          B.setAttendance(id,s.uid,s.name,b.dataset.v==="1").then(load).catch(function(e){toast("فشل: "+e.message)})}})
      }).catch(function(e){document.getElementById("al").innerHTML='<div class="card">فشل: '+esc(e.message)+'</div>'})
    }
    document.getElementById("sl").onchange=load;load();
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}
function paneRes(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  Promise.all([B.listStudents(),B.listResults({})]).then(function(a){
    var ss=a[0],rs=a[1];S.students=ss;
    p.innerHTML='<div class="card"><h3 class="gold">إضافة نتيجة</h3>'+
      '<select id="rs">'+ss.map(function(s){return '<option value="'+s.uid+'">'+esc(s.name)+'</option>'}).join("")+'</select>'+
      '<input id="re" placeholder="اسم الامتحان (مثال: امتحان الباب الأول)">'+
      '<div class="two"><input id="rsc" type="number" placeholder="الدرجة"><input id="rmx" type="number" placeholder="من"><\/div>'+
      '<input id="rd" type="date">'+
      '<button class="btn" id="radd">إضافة</button></div>'+
      '<div class="sechead"><b>آخر النتايج</b><span class="muted">'+rs.length+'</span></div>'+
      rs.slice(0,25).map(function(r,i){return '<div class="lrow"><div class="score '+(pct(r.score,r.max)>=50?"ok":"bad")+'">'+esc(r.score)+'/'+esc(r.max)+'</div>'+
        '<div class="grow"><div class="tt">'+esc(r.exam)+'</div><div class="muted">'+esc(r.studentName||"")+' · '+fmt(r.at)+'</div></div>'+
        '<button class="btn sm red" data-d="'+i+'">حذف</button></div>'}).join("");
    document.getElementById("radd").onclick=function(){
      var uid=document.getElementById("rs").value,st=ss.filter(function(x){return x.uid===uid})[0],
          ex=document.getElementById("re").value.trim(),sc=+document.getElementById("rsc").value,mx=+document.getElementById("rmx").value;
      if(!uid||!ex||!(sc>=0)||!(mx>0)){toast("اكمل البيانات");return}
      B.addResult({uid:uid,studentName:st?st.name:"",exam:ex,score:sc,max:mx,at:dms(document.getElementById("rd").value)})
        .then(paneRes).catch(function(e){toast("فشل: "+e.message)})};
    [].forEach.call(p.querySelectorAll("button[data-d]"),function(b){b.onclick=function(){
      var r=rs[+b.dataset.d];if(confirm("حذف النتيجة؟"))B.delResult(r.id).then(paneRes)}})
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}
function paneHw(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  B.listHomework({}).then(function(hs){
    if(!hs.length){p.innerHTML='<div class="card muted">مفيش واجبات مسلّمة لحد دلوقتي.</div>';return}
    p.innerHTML='<div class="sechead"><b>الواجبات المسلّمة</b><span class="muted">'+hs.length+'</span></div>'+
      hs.map(function(h,i){return '<div class="card"><div class="row"><b>'+esc(h.studentName||"")+'</b><span class="muted">'+fmtT(h.at)+'</span></div>'+
        '<div class="muted">'+esc(h.lessonTitle||"")+'</div><div class="hwbox">'+esc(h.text)+'</div>'+
        (h.grade?'<div class="muted">التقدير: '+esc(h.grade)+'</div>':'')+
        '<div class="row"><input class="mini" id="g'+i+'" placeholder="تقدير / ملاحظة" value="'+esc(h.grade||"")+'">'+
        '<button class="btn sm" data-g="'+i+'">حفظ</button><button class="btn sm red" data-d="'+i+'">حذف</button></div></div>'}).join("");
    [].forEach.call(p.querySelectorAll("button[data-g]"),function(b){b.onclick=function(){
      var i=+b.dataset.g,g=document.getElementById("g"+i).value.trim();
      B.gradeHomework(hs[i].id,g).then(function(){toast("تم الحفظ")}).catch(function(e){toast("فشل: "+e.message)})}});
    [].forEach.call(p.querySelectorAll("button[data-d]"),function(b){b.onclick=function(){
      if(confirm("حذف التسليم؟"))B.delHomework(hs[+b.dataset.d].id).then(paneHw)}})
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}
function paneLinks(){
  var p=document.getElementById("pane");p.innerHTML='<div class="muted">جاري التحميل...</div>';
  B.listLinks().then(function(ls){
    p.innerHTML='<div class="card"><h3 class="gold">إضافة رابط</h3>'+
      '<input id="kt" placeholder="اسم الرابط"><input id="ku" dir="ltr" placeholder="https://...">'+
      '<input id="kn" placeholder="وصف قصير (اختياري)"><button class="btn" id="ka">إضافة</button></div>'+
      ls.map(function(l,i){return '<div class="card"><div class="row"><div><b>'+esc(l.title)+'</b><div class="muted" dir="ltr">'+esc(l.url)+'</div></div>'+
        '<button class="btn sm red" data-d="'+i+'">حذف</button></div></div>'}).join("");
    document.getElementById("ka").onclick=function(){
      var t=document.getElementById("kt").value.trim(),u=document.getElementById("ku").value.trim();
      if(!t||!/^https?:\/\//.test(u)){toast("اكتب الاسم ورابط صحيح");return}
      B.saveLink({title:t,url:u,note:document.getElementById("kn").value.trim(),order:ls.length+1})
        .then(paneLinks).catch(function(e){toast("فشل: "+e.message)})};
    [].forEach.call(p.querySelectorAll("button[data-d]"),function(b){b.onclick=function(){
      if(confirm("حذف الرابط؟"))B.delLink(ls[+b.dataset.d].id).then(paneLinks)}})
  }).catch(function(e){p.innerHTML='<div class="card">فشل التحميل: '+esc(e.message)+'</div>'})
}

(function(){
  if(!DEMO)return;
  var q=location.search;
  var as=/[?&]as=a/.test(q)?"a":/[?&]as=s/.test(q)?"s":"";
  var v=(/[?&]v=(\w+)/.exec(q)||[])[1]||"";
  if(v&&v!=="home")S.pendingView=v;
  if(as==="a"&&TABS.some(function(t){return t[0]===v})){S.tab=v;S.pendingView=""}
  if(!as)return;
  B.signIn(as==="a"?"admin":"100001",as==="a"?"admin123":"DEMO1234").then(function(s){S.booted=true;onSess(s)}).catch(function(){});
})();
B.init(function(s){if(S.booted&&s)return;S.booted=true;onSess(s)});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
})();
