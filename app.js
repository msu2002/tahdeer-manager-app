/* غلاف أندرويد — تطبيق المدير لتحضير الطلاب */
(function(){
const C=window.Capacitor;
if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
const P=n=>{try{if(C.Plugins&&C.Plugins[n])return C.Plugins[n]}catch(e){}try{return C.registerPlugin(n)}catch(e){return null}};
const ok=async f=>{try{return await f()}catch(e){console.warn("app.js:",e&&e.message||e);return null}};
const $=id=>document.getElementById(id);
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* مظهر التطبيق: شريط الحالة + إخفاء دور المحضّر */
ok(()=>{const S=P("StatusBar");S&&S.setBackgroundColor&&S.setBackgroundColor({color:"#0b2a1c"});S&&S.setStyle&&S.setStyle({style:"DARK"})});
const st=document.createElement("style");
st.textContent="#goScan,#chRole{display:none!important}body{-webkit-tap-highlight-color:transparent}#home .choice{grid-template-columns:1fr!important}";
document.head.appendChild(st);

/* حفظ/مشاركة الملفات المصدَّرة (نسخة احتياطية CSV/JSON) */
const blobs=new Map(),cu=URL.createObjectURL.bind(URL);
URL.createObjectURL=b=>{const u=cu(b);blobs.set(u,b);return u};
const ac=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){
  if(this.download&&blobs.has(this.href)){shareBlob(this.download,blobs.get(this.href));return}
  return ac.call(this)};
async function shareBlob(name,blob){
  const data=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(",")[1]);fr.readAsDataURL(blob)});
  const FS=P("Filesystem"),SH=P("Share");
  const w=await ok(()=>FS.writeFile({path:name,data,directory:"CACHE"}));
  if(w)await ok(()=>SH.share({title:name,url:w.uri,dialogTitle:"حفظ أو إرسال الملف"}));
}

/* بصمة الإصبع: تتفعّل بعد أول دخول ناجح بكلمة السر */
const NB=P("NativeBiometric");
async function bioAvail(){const r=await ok(()=>NB.isAvailable());return !!(r&&r.isAvailable)}
function wrapAuth(){
  const orig=window.needAuth;if(!orig||orig.__w)return;
  const w=async function(f){
    if(sessionStorage.getItem("fs_att_auth")==="1")return f();
    if(LSg("fs_app_bio")==="1"&&await bioAvail()){
      const r=await ok(()=>NB.verifyIdentity({reason:"الدخول إلى شاشة المدير",title:"تحضير الطلاب",subtitle:"أكّد هويتك",description:"استخدم بصمة الإصبع أو قفل الجهاز"}));
      if(r!==null){sessionStorage.setItem("fs_att_auth","1");return f()}
    }
    return orig(async()=>{if(await bioAvail())LSs("fs_app_bio","1");f()});
  };
  w.__w=1;window.needAuth=w;
}

/* إشعارات: اتصال محضّر، وتنبيهات الغياب */
const LN=P("LocalNotifications");let nid=1;
async function notify(title,body){
  if(!LN)return;
  const p=await ok(()=>LN.checkPermissions());
  if(!p||p.display!=="granted"){const q=await ok(()=>LN.requestPermissions());if(!q||q.display!=="granted")return}
  ok(()=>LN.schedule({notifications:[{id:nid++,title,body,schedule:{at:new Date(Date.now()+300)}}]}));
}
window.fsNotify=notify;
function watch(){
  const cn=$("conn");
  if(cn){let last=cn.textContent;new MutationObserver(()=>{const t=cn.textContent;if(t!==last){if(!/لا أحد/.test(t)&&/لا أحد/.test(last))notify("اتصل محضّر","اتصل جهاز محضّر بشاشة المدير");last=t}}).observe(cn,{childList:true,characterData:true,subtree:true})}
  const al=$("alerts");
  if(al){let was=!al.classList.contains("hide");new MutationObserver(()=>{const now=!al.classList.contains("hide");if(now&&!was)notify("تنبيه حضور",(al.textContent||"").trim().slice(0,120));was=now}).observe(al,{attributes:true,attributeFilter:["class"]})}
}

/* زر الرجوع في أندرويد */
ok(()=>{const A=P("App");A&&A.addListener("backButton",()=>{
  const m=$("modal");if(m&&!m.classList.contains("hide")){m.classList.add("hide");return}
  const g=$("pwGate");if(g&&g.style.display!=="none"&&g.style.display!==""){g.style.display="none";return}
  A.minimizeApp&&A.minimizeApp()})});

/* فتح شاشة المدير مباشرة */
function boot(){wrapAuth();watch();setTimeout(()=>{const b=$("goDash");if(b&&!$("home").classList.contains("hide"))b.click()},350);
  ok(()=>{const S=P("SplashScreen");S&&S.hide&&S.hide()})}
if(document.readyState==="complete")boot();else window.addEventListener("load",boot);
})();
