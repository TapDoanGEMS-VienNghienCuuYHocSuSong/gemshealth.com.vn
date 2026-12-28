const fs = require("fs");
const path = require("path");

const BASE_PATH = "/gemshealth.com.vn";
const API_ORIGIN = "https://gemshealth-platform-112829855860.asia-southeast1.run.app";
const DDKH_API = "https://gems-ddkh-api-112829855860.asia-southeast1.run.app/";
const ORG_PAGES = "https://tapdoangems-viennghiencuuyhocsusong.github.io";
const EXAM_ORIGIN = ORG_PAGES + "/HeThongThi";
const SUGIA_ORIGIN = ORG_PAGES + "/ThiSuGiaGEMS";
const KYYEU_ORIGIN = ORG_PAGES + "/KyYeu";
const DDKH_ORIGIN = ORG_PAGES + "/DinhDuongKhoaHoc";
const HB1_ORIGIN = ORG_PAGES + "/HocBongYSiYHocCoTruyen";
const HB2_ORIGIN = ORG_PAGES + "/HocBongToanPhanYSiYHCT";
const VOICE_ORIGIN = ORG_PAGES + "/LopHocLuyenGiongNoi";
const YEP_ORIGIN = ORG_PAGES + "/YEP";
const SRC_DIR = path.join(__dirname, "..", "web");
const OUT_DIR = path.join(__dirname, "..", "_gh_pages");

const BRAND_STYLE = `<style id="gems-motion-bg-css">
:root{--gems-navy:#0f295c;--gems-blue:#3e62ad;--gems-sky:#0ea5e9;--gems-gold:#c89b2b;--gems-gold-soft:#dab455;--gems-leaf:#16a34a}
html{font-size:16px !important}
body{overflow-x:hidden !important;transition:zoom .15s ease}
@keyframes gemsDrift1{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(6vw,4vh,0) scale(1.12)}}
@keyframes gemsDrift2{0%,100%{transform:translate3d(0,0,0) scale(1.05)}50%{transform:translate3d(-7vw,-5vh,0) scale(0.95)}}
@keyframes gemsDrift3{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(4vw,-6vh,0) scale(1.08)}}
@keyframes gemsPulse{0%,100%{box-shadow:0 0 0 0 rgba(62,98,173,.42)}70%{box-shadow:0 0 0 12px rgba(62,98,173,0)}}
#gems-ambient-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:linear-gradient(180deg,rgba(224,242,254,.55) 0%,rgba(240,253,250,.48) 55%,rgba(254,252,232,.35) 100%)}
#gems-ambient-bg .gems-orb{position:absolute;border-radius:9999px;filter:blur(72px);opacity:.40;will-change:transform}
#gems-ambient-bg .orb-1{width:44vw;height:44vw;max-width:580px;max-height:580px;top:-12%;left:-8%;background:radial-gradient(circle,#38bdf8,#3e62ad);animation:gemsDrift1 18s ease-in-out infinite}
#gems-ambient-bg .orb-2{width:40vw;height:40vw;max-width:520px;max-height:520px;bottom:-14%;right:-6%;background:radial-gradient(circle,#34d399,#0ea5e9);animation:gemsDrift2 22s ease-in-out infinite}
#gems-ambient-bg .orb-3{width:30vw;height:30vw;max-width:400px;max-height:400px;top:35%;left:52%;background:radial-gradient(circle,#fde68a,#dab455);opacity:.26;animation:gemsDrift3 26s ease-in-out infinite}
#gems-ambient-canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.55}
body>div,main,header,nav,section,footer{position:relative;z-index:1}
button[aria-label*="Trợ lý"],button[aria-label*="chat"],button[title*="Trợ lý"]{display:none !important}
/* Dai nhan dien dong thuong hieu GEMS x LIMES chuan 3 Banner */
#gems-brand-ribbon{position:relative;z-index:50;background:linear-gradient(90deg,#0f295c 0%,#1e40af 45%,#0369a1 78%,#15803d 100%);color:#fff;padding:7px 18px;border-bottom:2.5px solid #dab455;box-shadow:0 4px 16px rgba(15,41,92,.18);font-family:system-ui,-apple-system,sans-serif}
#gems-brand-ribbon .rb-in{max-width:1260px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#gems-brand-ribbon .rb-logo{display:flex;align-items:center;gap:8px;text-decoration:none;color:#fff;font-weight:800;font-size:12.5px;letter-spacing:.3px}
#gems-brand-ribbon .rb-logo img{width:30px;height:30px;border-radius:9999px;background:#fff;padding:2px;object-fit:contain;border:1.5px solid #dab455}
#gems-brand-ribbon .rb-slogan{text-align:center;font-size:12px;line-height:1.35;color:#f8fafc}
#gems-brand-ribbon .rb-slogan b{color:#fde047;font-weight:800}
/* Khoi tich hop chuyen nghiep theo tung muc (Banner-aligned glass cards) */
.gems-sync-section{max-width:1160px;margin:26px auto;padding:24px;background:rgba(255,255,255,.93);backdrop-filter:blur(10px);border:1.5px solid #bfdbfe;border-top:4px solid #3e62ad;border-radius:22px;box-shadow:0 16px 40px rgba(15,41,92,.11);font-family:system-ui,-apple-system,sans-serif}
.gems-sync-section.gold-theme{border-top-color:#c89b2b;background:linear-gradient(135deg,rgba(255,255,255,.96),rgba(254,252,232,.92))}
.gems-sync-section.water-theme{border-top-color:#0284c7;background:linear-gradient(135deg,rgba(240,249,255,.95),rgba(240,253,244,.93))}
.gems-sync-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid #e2e8f0}
.gems-sync-head .h-brand{display:flex;align-items:center;gap:12px}
.gems-sync-head .h-brand img{width:42px;height:42px;border-radius:9999px;background:#fff;padding:3px;border:1.5px solid #dab455;object-fit:contain}
.gems-sync-head h2{margin:0;font-size:19px;font-weight:800;color:#0f295c;line-height:1.25}
.gems-sync-head p{margin:3px 0 0;font-size:13px;color:#475569}
.gems-sync-badge{background:linear-gradient(135deg,#0f295c,#3e62ad);color:#fde047;font-size:11.5px;font-weight:800;padding:5px 12px;border-radius:9999px;border:1px solid #dab455}
.gems-sync-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:16px}
.gems-sync-card{background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 6px 18px rgba(15,41,92,.05);transition:all .18s ease}
.gems-sync-card:hover{transform:translateY(-3px);border-color:#3e62ad;box-shadow:0 14px 28px rgba(15,41,92,.13)}
.gems-sync-card h3{margin:0 0 8px;font-size:15.5px;font-weight:800;color:#0f295c;display:flex;align-items:center;gap:8px}
.gems-sync-card p{margin:0 0 14px;font-size:13px;color:#475569;line-height:1.55}
.gems-pill-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:12px}
.gems-pill-grid a{display:block;text-align:center;text-decoration:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:7px 6px;color:#0f295c;font-size:12.5px;font-weight:700;transition:all .15s}
.gems-pill-grid a:hover{background:#3e62ad;color:#fff;border-color:#3e62ad}
.gems-cta{display:inline-flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;background:linear-gradient(135deg,#0f295c,#3e62ad);color:#fff;border-radius:11px;padding:10px 16px;font-size:13px;font-weight:700;transition:opacity .15s}
.gems-cta:hover{opacity:.92}
.gems-cta.gold{background:linear-gradient(135deg,#a16207,#ca8a04)}
.gems-cta.leaf{background:linear-gradient(135deg,#15803d,#0d9488)}
/* Thanh dieu chinh phong to / thu nho */
#gems-zoom-ctrl{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9992;display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.95);backdrop-filter:blur(8px);border:1.5px solid #cbd5e1;border-radius:9999px;padding:4px 8px;box-shadow:0 8px 24px rgba(15,23,42,.18);font-family:system-ui,sans-serif}
#gems-zoom-ctrl button{border:0;background:#eff6ff;color:#0f295c;border-radius:9999px;height:26px;min-width:28px;padding:0 8px;font-size:12px;font-weight:800;cursor:pointer}
#gems-zoom-ctrl button:hover{background:#3e62ad;color:#fff}
#gems-zoom-pct{font-size:12px;font-weight:700;color:#0f295c;min-width:44px;text-align:center}
/* Nut dieu huong nhanh He Sinh Thai goc trai duoi */
#limes-exam-fab{position:fixed;left:16px;bottom:14px;z-index:9990;font-family:system-ui,sans-serif}
#limes-exam-btn{display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#0f295c,#3e62ad);color:#fff;border:2px solid #dab455;border-radius:9999px;padding:8px 16px 8px 8px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(15,41,92,.32);transition:transform .18s ease}
#limes-exam-btn:hover{transform:translateY(-2px)}
#limes-exam-btn img{width:26px;height:26px;border-radius:9999px;background:#fff;padding:2px;object-fit:contain}
#limes-exam-menu{display:none;position:absolute;left:0;bottom:54px;width:325px;max-width:90vw;max-height:76vh;overflow-y:auto;background:#fff;border-radius:18px;padding:14px;box-shadow:0 20px 50px rgba(15,23,42,.26);border:1.5px solid #bfdbfe}
#limes-exam-menu.open{display:block}
#limes-exam-menu .sec-title{margin:10px 0 6px;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:#0f295c;border-left:3px solid #dab455;padding-left:7px}
#limes-exam-menu .sec-title:first-child{margin-top:0}
#limes-exam-menu .lv-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
#limes-exam-menu a.lv-item{display:block;text-decoration:none;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:7px 9px;color:#0f172a;font-size:12px;font-weight:600;transition:all .15s}
#limes-exam-menu a.lv-item:hover{background:#eff6ff;border-color:#3e62ad;color:#0f295c}
#limes-exam-menu a.lv-featured{display:flex;align-items:center;justify-content:space-between;text-decoration:none;background:linear-gradient(135deg,#eff6ff,#f0fdf4);border:1px solid #bfdbfe;border-radius:11px;padding:8px 11px;color:#0f295c;font-size:12.5px;font-weight:700;margin-bottom:6px}
/* Tro Ly He Sinh Thai GEMS goc phai duoi */
#gems-eco-bot{position:fixed;right:16px;bottom:14px;z-index:9995;font-family:system-ui,sans-serif}
#gems-eco-trigger{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #3e62ad;border-radius:9999px;padding:5px 14px 5px 5px;cursor:pointer;box-shadow:0 10px 28px rgba(15,41,92,.28);animation:gemsPulse 2.8s infinite;transition:transform .18s ease}
#gems-eco-trigger:hover{transform:translateY(-2px)}
#gems-eco-trigger img{width:40px;height:40px;border-radius:9999px;object-fit:contain;background:#fff;border:1.5px solid #dab455;padding:2px}
#gems-eco-trigger .lbl{display:flex;flex-direction:column;text-align:left;line-height:1.2}
#gems-eco-trigger .lbl b{font-size:12.5px;color:#0f295c}
#gems-eco-trigger .lbl span{font-size:10.5px;color:#16a34a;font-weight:600}
#gems-eco-panel{display:none;position:absolute;right:0;bottom:62px;width:360px;max-width:92vw;height:475px;max-height:70vh;background:#fff;border-radius:18px;box-shadow:0 20px 55px rgba(15,23,42,.26);border:1.5px solid #cbd5e1;overflow:hidden;flex-direction:column}
#gems-eco-panel.open{display:flex}
#gems-eco-head{display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(135deg,#0f295c,#3e62ad);color:#fff;padding:12px 14px;border-bottom:2px solid #dab455}
#gems-eco-head .brand{display:flex;align-items:center;gap:10px}
#gems-eco-head img{width:36px;height:36px;border-radius:9999px;background:#fff;padding:2px;object-fit:contain;border:1px solid #dab455}
#gems-eco-head .t1{font-size:14px;font-weight:700;line-height:1.2}
#gems-eco-head .t2{font-size:11px;color:#fde047}
#gems-eco-close{background:rgba(255,255,255,.18);border:0;color:#fff;width:28px;height:28px;border-radius:9999px;font-size:16px;cursor:pointer;line-height:1}
#gems-eco-msgs{flex:1;overflow-y:auto;padding:12px;background:#f8fafc;display:flex;flex-direction:column;gap:10px}
.ge-msg{max-width:86%;padding:9px 12px;border-radius:14px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
.ge-msg.bot{align-self:flex-start;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-bottom-left-radius:4px}
.ge-msg.user{align-self:flex-end;background:#3e62ad;color:#fff;border-bottom-right-radius:4px}
#gems-eco-chips{display:flex;flex-wrap:wrap;gap:6px;padding:6px 12px;background:#f8fafc;border-top:1px solid #e2e8f0}
#gems-eco-chips button{background:#eff6ff;border:1px solid #bfdbfe;color:#0f295c;border-radius:9999px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer}
#gems-eco-form{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e2e8f0}
#gems-eco-input{flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:13px;outline:none}
#gems-eco-input:focus{border-color:#3e62ad}
#gems-eco-send{background:#0f295c;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer}
#gems-eco-send:disabled{opacity:.55;cursor:not-allowed}
</style>`;

const API_BRIDGE = `<script>(function(){
var API="${API_ORIGIN}",DDKH="${DDKH_API}",BP="${BASE_PATH}",EXAM="${EXAM_ORIGIN}",SUGIA="${SUGIA_ORIGIN}",KY="${KYYEU_ORIGIN}",DD="${DDKH_ORIGIN}",HB1="${HB1_ORIGIN}",HB2="${HB2_ORIGIN}",VOICE="${VOICE_ORIGIN}",YEP="${YEP_ORIGIN}";
var LOGO_GEMS=BP+"/logo.png",LOGO_VIEN=BP+"/images/logo-vien-nghien-cuu.png";
var rewriteApi=function(u){if(typeof u!=="string")return u;if(u.indexOf("/api/")===0)return API+u;if(u.indexOf(BP+"/api/")===0)return API+u.slice(BP.length);return u;};
var origFetch=window.fetch;window.fetch=function(input,init){try{var u=typeof input==="string"?input:(input&&input.url)||"";var n=rewriteApi(u);if(n!==u)input=typeof input==="string"?n:new Request(n,input);}catch(e){}return origFetch.call(this,input,init);};
var origOpen=window.open;window.open=function(url,target,feats){return origOpen.call(this,rewriteApi(url),target,feats);};
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[href]"):null;if(!a)return;var h=a.getAttribute("href")||"";if(h.indexOf("/api/")===0){ev.preventDefault();ev.stopPropagation();window.location.href=API+h;return;}if(h.indexOf("/")===0&&h.indexOf("//")!==0&&h.indexOf(BP+"/")!==0&&h!==BP){ev.preventDefault();ev.stopPropagation();window.location.href=BP+h;}},true);
var fixImg=function(el){if(!el||!el.getAttribute)return;var s=el.getAttribute("src")||"";if(s.indexOf("/")===0&&s.indexOf("//")!==0&&s.indexOf(BP+"/")!==0){el.setAttribute("src",BP+s);}};
var hideOldChat=function(){document.querySelectorAll("button").forEach(function(b){if(b.closest("#gems-eco-bot")||b.closest("#limes-exam-fab")||b.closest("#gems-zoom-ctrl"))return;var st=window.getComputedStyle(b);if(st.position==="fixed"&&parseInt(st.right||999,10)<40&&parseInt(st.bottom||999,10)<40){b.style.display="none";}});};
new MutationObserver(function(ms){hideOldChat();ms.forEach(function(m){if(m.type==="attributes"&&m.target.tagName==="IMG")fixImg(m.target);if(m.addedNodes)m.addedNodes.forEach(function(n){if(n.tagName==="IMG")fixImg(n);else if(n.querySelectorAll)n.querySelectorAll("img").forEach(fixImg);});});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
window.addEventListener("DOMContentLoaded",function(){
  hideOldChat();
  // 1. Dai nhan dien dong thuong hieu GEMS x LIMES o dinh trang
  if(!document.getElementById("gems-brand-ribbon")){
    var rb=document.createElement("div");rb.id="gems-brand-ribbon";
    rb.innerHTML='<div class="rb-in"><a class="rb-logo" href="'+BP+'/"><img src="'+LOGO_GEMS+'" alt="GEM ECO SYSTEM"/><span>GEM ECO SYSTEM</span></a><div class="rb-slogan"><b>VIỆN NGHIÊN CỨU Y HỌC SỰ SỐNG (LIMES)</b> · “Thảo dược đến từ thảo mộc — Thuỷ dược đến từ nước Ion Kiềm”</div><a class="rb-logo" href="'+BP+'/research"><span>LIMES</span><img src="'+LOGO_VIEN+'" alt="LIMES"/></a></div>';
    document.body.insertBefore(rb,document.body.firstChild);
  }
  // 2. Dieu chinh do hien thi phong to / thu nho
  var defZoom=window.innerWidth>=1200?155:(window.innerWidth>=820?120:100);
  var curZoom=parseInt(localStorage.getItem("gems_ui_zoom")||defZoom,10);
  if(isNaN(curZoom)||curZoom<80||curZoom>240)curZoom=defZoom;
  var applyZoom=function(z){curZoom=Math.max(80,Math.min(240,z));document.body.style.zoom=(curZoom/100);localStorage.setItem("gems_ui_zoom",String(curZoom));var l=document.getElementById("gems-zoom-pct");if(l)l.textContent=curZoom+"%";};
  applyZoom(curZoom);
  if(!document.getElementById("gems-zoom-ctrl")){
    var zc=document.createElement("div");zc.id="gems-zoom-ctrl";
    zc.innerHTML='<button id="gz-minus" type="button" title="Thu nhỏ">A−</button><span id="gems-zoom-pct">'+curZoom+'%</span><button id="gz-plus" type="button" title="Phóng to">A+</button><button id="gz-reset" type="button" title="Mặc định">↺</button>';
    document.body.appendChild(zc);
    document.getElementById("gz-minus").onclick=function(){applyZoom(curZoom-10);};
    document.getElementById("gz-plus").onclick=function(){applyZoom(curZoom+10);};
    document.getElementById("gz-reset").onclick=function(){localStorage.removeItem("gems_ui_zoom");applyZoom(defZoom);};
  }
  // 3. Nen chuyen dong chuan mau Banner (nuoc xanh + mam song + anh vang kim)
  if(!document.getElementById("gems-ambient-bg")){
    var bg=document.createElement("div");bg.id="gems-ambient-bg";bg.innerHTML='<div class="gems-orb orb-1"></div><div class="gems-orb orb-2"></div><div class="gems-orb orb-3"></div><canvas id="gems-ambient-canvas"></canvas>';document.body.insertBefore(bg,document.body.firstChild);
    var c=document.getElementById("gems-ambient-canvas");
    if(c){var ctx=c.getContext("2d"),W,H,pts=[];var resize=function(){W=c.width=window.innerWidth;H=c.height=window.innerHeight;};resize();window.addEventListener("resize",resize);for(var i=0;i<36;i++)pts.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3.2,vx:(Math.random()-.5)*0.42,vy:-0.15-Math.random()*0.38,a:0.22+Math.random()*0.42});var tick=function(){ctx.clearRect(0,0,W,H);for(var i=0;i<pts.length;i++){var p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.y<-10){p.y=H+10;p.x=Math.random()*W;}if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(62,98,173,"+p.a+")";ctx.fill();}requestAnimationFrame(tick);};tick();}
  }
  // 4. Dong bo tung he thong vao DUNG MUC CO SAN tren website
  var pth=window.location.pathname.toLowerCase();
  var hostEl=document.querySelector("main")||document.body;
  var mountSection=function(id,cls,html){if(document.getElementById(id))return;var s=document.createElement("section");s.id=id;s.className="gems-sync-section "+cls;s.innerHTML=html;hostEl.appendChild(s);};

  // MUC THU VIEN (/ebooks, /library) -> Dong bo Sach Ky Yeu 3D GEMS (Banner 3: Tri thuc & Sen vang)
  if(pth.indexOf("/ebooks")!==-1||pth.indexOf("/library")!==-1){
    mountSection("gems-sync-library","gold-theme",
      '<div class="gems-sync-head"><div class="h-brand"><img src="'+LOGO_GEMS+'" alt="GEMS"/><div><h2>📖 Thư Viện Tri Thức &amp; Sách Kỷ Yếu 3D GEMS</h2><p>Lưu giữ hành trình gieo duyên &amp; đồng bộ trực tiếp dữ liệu học viên đa niên K01–K03</p></div></div><span class="gems-sync-badge">GEM ECO SYSTEM × LIMES</span></div>'
      +'<div class="gems-sync-grid">'
      +'<div class="gems-sync-card"><div><h3>📚 Sách Kỷ Yếu 3D Đa Niên</h3><p>Lật trang 3D sắc nét, tự động cập nhật hồ sơ &amp; ảnh hoạt động trực tuyến của toàn thể học viên.</p></div><a class="gems-cta gold" href="'+KY+'/" target="_blank">Mở Sách Kỷ Yếu 3D →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🎓 Cổng Học Viên Kỷ Yếu (K01–K03)</h3><p>Tra cứu hồ sơ theo từng khóa học và xem trang vinh danh cá nhân.</p><div class="gems-pill-grid"><a href="'+KY+'/HocVien/K01/" target="_blank">Khóa K01</a><a href="'+KY+'/HocVien/K02/" target="_blank">Khóa K02</a><a href="'+KY+'/HocVien/K03/" target="_blank">Khóa K03</a></div></div><a class="gems-cta" href="'+KY+'/hoc-vien/" target="_blank">Vào Cổng Học Viên →</a></div>'
      +'<div class="gems-sync-card"><div><h3>✏️ Tự Cập Nhật Hồ Sơ Kỷ Yếu</h3><p>Học viên chủ động bổ sung thông tin, cảm nhận và hình ảnh chân dung trực tiếp vào sách kỷ yếu.</p></div><a class="gems-cta leaf" href="'+KY+'/tu-cap-nhat.html" target="_blank">Cập Nhật Hồ Sơ Ngay →</a></div>'
      +'</div>');
  }

  // MUC KHOA HOC (/elearning, /learn) -> Dong bo Dinh Duong Khoa Hoc + Luyen Giong Noi + Thi Vien (L1-L6) + Thi Su Gia
  if(pth.indexOf("/elearning")!==-1||pth.indexOf("/learn")!==-1){
    mountSection("gems-sync-courses","",
      '<div class="gems-sync-head"><div class="h-brand"><img src="'+LOGO_VIEN+'" alt="LIMES"/><div><h2>🎓 Đào Tạo &amp; Trung Tâm Thi Chứng Nhận GEMS × LIMES</h2><p>Đồng bộ đầy đủ các chương trình đào tạo chuyên sâu, Hệ Thống Thi Của Viện (Level 1–6) và Thi Sứ Giả GEMS</p></div></div><span class="gems-sync-badge">ĐÀO TẠO &amp; KHẢO THÍ</span></div>'
      +'<div class="gems-sync-grid">'
      +'<div class="gems-sync-card"><div><h3>📺 Lớp Học Video YouTube AI (Tự Động)</h3><p>Xem lại toàn bộ video bài giảng YouTube của Viện, đọc tóm tắt AI, làm bài tập ôn tập từng buổi và mở khóa bài thi kết thúc khóa học.</p></div><a class="gems-cta gold" href="'+BP+'/lms-youtube/">Vào Học Video YouTube AI →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🏛️ Hệ Thống Thi Tốt Nghiệp Của Viện</h3><p>Chấm điểm tự động &amp; xét cấp Giấy Chứng Nhận chính thức từ Level 1 đến Level 6.</p><div class="gems-pill-grid"><a href="'+EXAM+'/level-1/" target="_blank">Level 1</a><a href="'+EXAM+'/level-2/" target="_blank">Level 2</a><a href="'+EXAM+'/level-3/" target="_blank">Level 3</a><a href="'+EXAM+'/level-4/" target="_blank">Level 4</a><a href="'+EXAM+'/level-5/" target="_blank">Level 5</a><a href="'+EXAM+'/level-6/" target="_blank">Level 6</a></div></div><a class="gems-cta" href="'+EXAM+'/" target="_blank">Mở Cổng Thi Của Viện →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🌟 Bài Thi Cuối Khóa Sứ Giả GEMS</h3><p>Cổng thi chính thức chương trình Sứ Giả GEMS – Lan Tỏa Giá Trị, cấp chứng nhận trực tuyến.</p></div><a class="gems-cta gold" href="'+SUGIA+'/" target="_blank">Vào Thi Sứ Giả GEMS →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🥗 Khóa Học Dinh Dưỡng Khoa Học</h3><p>Giáo trình dinh dưỡng chuẩn khoa học, trợ lý AI 24/7 và cấp chứng nhận hoàn thành khóa học.</p></div><a class="gems-cta leaf" href="'+DD+'/" target="_blank">Vào Khóa Dinh Dưỡng →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🎙️ Lớp Học Luyện Giọng Nói</h3><p>Chương trình rèn luyện giọng nói truyền cảm, tự tin thuyết trình và lan tỏa giá trị cộng đồng.</p></div><a class="gems-cta" href="'+VOICE+'/" target="_blank">Vào Lớp Luyện Giọng Nói →</a></div>'
      +'</div>');
  }

  // MUC VIEN NGHIEN CUU (/research) -> Dong bo Hoc Bong Y Si YHCT + Hoc Bong Toan Phan + YEP & Dai Su (Banner 1)
  if(pth.indexOf("/research")!==-1){
    mountSection("gems-sync-research","water-theme",
      '<div class="gems-sync-head"><div class="h-brand"><img src="'+LOGO_VIEN+'" alt="LIMES"/><div><h2>🏛️ Học Bổng &amp; Chương Trình Phụng Sự — Viện Nghiên Cứu Y Học Sự Sống</h2><p>Kết nối trực tiếp các chương trình học bổng Y Sĩ YHCT và Cộng đồng Đại Sứ GEMS</p></div></div><span class="gems-sync-badge">VIỆN LIMES</span></div>'
      +'<div class="gems-sync-grid">'
      +'<div class="gems-sync-card"><div><h3>🏥 Học Bổng Y Sĩ Y Học Cổ Truyền</h3><p>Thông tin chương trình đào tạo Y Sĩ Y Học Cổ Truyền và cổng đăng ký xét duyệt học bổng.</p></div><a class="gems-cta leaf" href="'+HB1+'/" target="_blank">Xem Học Bổng Y Sĩ YHCT →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🏅 Học Bổng Toàn Phần Y Sĩ YHCT</h3><p>Chương trình học bổng toàn phần dành cho học viên xuất sắc đồng hành cùng Viện Nghiên Cứu.</p></div><a class="gems-cta gold" href="'+HB2+'/" target="_blank">Xem Học Bổng Toàn Phần →</a></div>'
      +'<div class="gems-sync-card"><div><h3>🎉 Year End Party &amp; Cổng Đại Sứ</h3><p>Vinh danh Đại Sứ lan tỏa giá trị sức khỏe và chuỗi sự kiện thường niên Tập Đoàn GEMS.</p></div><a class="gems-cta" href="'+YEP+'/DaiSu/" target="_blank">Mở Cổng Đại Sứ GEMS →</a></div>'
      +'</div>');
  }

  // MUC CHAM SOC SUC KHOE & SIEU THI (/healthcare, /market, /shop) -> Banner 2 (Thao duoc - Thuy duoc Ion Kiem)
  if(pth.indexOf("/healthcare")!==-1||pth.indexOf("/market")!==-1||pth.indexOf("/shop")!==-1){
    mountSection("gems-sync-water","water-theme",
      '<div class="gems-sync-head"><div class="h-brand"><img src="'+LOGO_GEMS+'" alt="GEMS"/><div><h2>💧 Thảo Dược Từ Thảo Mộc — Thuỷ Dược Từ Nước Ion Kiềm</h2><p>Hệ sinh thái giải pháp nước sạch, dinh dưỡng tự nhiên &amp; chăm sóc sức khỏe chủ động GEM ECO SYSTEM</p></div></div><span class="gems-sync-badge">GEM ECO SYSTEM</span></div>'
      +'<div class="gems-sync-grid">'
      +'<div class="gems-sync-card"><div><h3>🥗 Tư Vấn Dinh Dưỡng &amp; Nước Tốt</h3><p>Hỏi đáp trực tiếp cùng Trợ Lý Hệ Sinh Thái GEMS ở góc dưới bên phải hoặc tham gia Khóa Dinh Dưỡng Khoa Học.</p></div><a class="gems-cta leaf" href="'+DD+'/" target="_blank">Khám Phá Dinh Dưỡng Khoa Học →</a></div>'
      +'<div class="gems-sync-card"><div><h3>📖 Câu Chuyện Cộng Đồng &amp; Kỷ Yếu</h3><p>Lắng nghe chia sẻ thực tế từ các học viên, chuyên gia và Đại Sứ trên toàn quốc.</p></div><a class="gems-cta" href="'+KY+'/" target="_blank">Xem Kỷ Yếu Cộng Đồng →</a></div>'
      +'</div>');
  }

  // 5. Nut He Sinh Thai GEMS goc trai duoi (gom tron 4 nhom chuan muc)
  if(!document.getElementById("limes-exam-fab")){
    var fab=document.createElement("div");fab.id="limes-exam-fab";
    fab.innerHTML='<div id="limes-exam-menu">'
      +'<div class="sec-title">🎓 Khóa Học &amp; Hệ Thống Thi</div>'
      +'<a class="lv-featured" href="'+DD+'/" target="_blank"><span>🥗 Khóa Học Dinh Dưỡng Khoa Học</span><span>→</span></a>'
      +'<a class="lv-featured" href="'+VOICE+'/" target="_blank"><span>🎙️ Lớp Học Luyện Giọng Nói</span><span>→</span></a>'
      +'<a class="lv-featured" href="'+SUGIA+'/" target="_blank"><span>🌟 Bài Thi Sứ Giả GEMS</span><span>→</span></a>'
      +'<div class="lv-grid"><a class="lv-item" href="'+EXAM+'/level-1/" target="_blank">Thi Viện · L1</a><a class="lv-item" href="'+EXAM+'/level-2/" target="_blank">Thi Viện · L2</a><a class="lv-item" href="'+EXAM+'/level-3/" target="_blank">Thi Viện · L3</a><a class="lv-item" href="'+EXAM+'/level-4/" target="_blank">Thi Viện · L4</a><a class="lv-item" href="'+EXAM+'/level-5/" target="_blank">Thi Viện · L5</a><a class="lv-item" href="'+EXAM+'/level-6/" target="_blank">Thi Viện · L6</a></div>'
      +'<div class="sec-title">📖 Thư Viện &amp; Kỷ Yếu 3D</div>'
      +'<a class="lv-featured" href="'+KY+'/" target="_blank"><span>📖 Sách Kỷ Yếu 3D GEMS</span><span>→</span></a>'
      +'<div class="lv-grid"><a class="lv-item" href="'+KY+'/hoc-vien/" target="_blank">Cổng Học Viên</a><a class="lv-item" href="'+KY+'/tu-cap-nhat.html" target="_blank">Cập Nhật Hồ Sơ</a></div>'
      +'<div class="sec-title">🏛️ Viện LIMES · Học Bổng &amp; Đại Sứ</div>'
      +'<div class="lv-grid"><a class="lv-item" href="'+HB1+'/" target="_blank">Học Bổng YHCT</a><a class="lv-item" href="'+HB2+'/" target="_blank">Học Bổng Toàn Phần</a><a class="lv-item" href="'+YEP+'/DaiSu/" target="_blank">Cổng Đại Sứ</a><a class="lv-item" href="'+YEP+'/" target="_blank">Sự Kiện YEP</a></div>'
      +'</div><button id="limes-exam-btn" type="button"><img src="'+LOGO_GEMS+'" alt="GEMS"/><span>Hệ Sinh Thái GEMS</span></button>';
    document.body.appendChild(fab);
    document.getElementById("limes-exam-btn").onclick=function(){document.getElementById("limes-exam-menu").classList.toggle("open");};
  }

  // 6. Tro Ly He Sinh Thai GEMS (Logo Vien LIMES + AI Dinh Duong Khoa Hoc)
  if(!document.getElementById("gems-eco-bot")){
    var bot=document.createElement("div");bot.id="gems-eco-bot";
    bot.innerHTML='<div id="gems-eco-panel"><div id="gems-eco-head"><div class="brand"><img src="'+LOGO_VIEN+'" alt="LIMES"/><div><div class="t1">Trợ Lý Hệ Sinh Thái GEMS</div><div class="t2">Viện Nghiên Cứu Y Học Sự Sống</div></div></div><button id="gems-eco-close" type="button">×</button></div><div id="gems-eco-msgs"><div class="ge-msg bot">Xin chào! Tôi là <b>Trợ Lý Hệ Sinh Thái GEMS</b> (tích hợp tri thức Khóa học Dinh Dưỡng Khoa Học &amp; Viện LIMES). Bạn cần hỗ trợ nội dung nào ạ?</div></div><div id="gems-eco-chips"><button type="button" data-q="Nước sạch và nước Ion Kiềm quan trọng thế nào với tế bào?">Thuỷ dược Ion Kiềm</button><button type="button" data-q="Nội dung chính của khóa học Dinh Dưỡng Khoa Học là gì?">Khóa Dinh Dưỡng</button><button type="button" data-q="Cách tham gia thi tốt nghiệp và nhận chứng nhận?">Thi &amp; Chứng nhận</button></div><form id="gems-eco-form"><input id="gems-eco-input" type="text" placeholder="Nhập câu hỏi của bạn..." autocomplete="off"/><button id="gems-eco-send" type="submit">Gửi</button></form></div><button id="gems-eco-trigger" type="button"><img src="'+LOGO_VIEN+'" alt="Logo Viện LIMES"/><span class="lbl"><b>Trợ Lý Hệ Sinh Thái GEMS</b><span>● Đang trực tuyến</span></span></button>';
    document.body.appendChild(bot);
    var panel=document.getElementById("gems-eco-panel"),msgs=document.getElementById("gems-eco-msgs"),inp=document.getElementById("gems-eco-input"),sendBtn=document.getElementById("gems-eco-send");
    var addMsg=function(txt,cls){var d=document.createElement("div");d.className="ge-msg "+cls;d.textContent=txt;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;};
    var ask=function(q){q=String(q||"").trim();if(!q)return;addMsg(q,"user");inp.value="";sendBtn.disabled=true;var wait=addMsg("Đang tra cứu dữ liệu khoa học...","bot");origFetch(DDKH,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"askBot",question:q})}).then(function(r){return r.json();}).then(function(d){wait.textContent=(d&&(d.answer||d.message))||"Xin lỗi, trợ lý đang bận. Bạn vui lòng thử lại sau ít giây.";}).catch(function(){wait.textContent="Không thể kết nối máy chủ trợ lý lúc này. Bạn vui lòng thử lại sau.";}).finally(function(){sendBtn.disabled=false;msgs.scrollTop=msgs.scrollHeight;});};
    document.getElementById("gems-eco-trigger").onclick=function(){panel.classList.toggle("open");if(panel.classList.contains("open"))inp.focus();};
    document.getElementById("gems-eco-close").onclick=function(){panel.classList.remove("open");};
    document.getElementById("gems-eco-form").onsubmit=function(e){e.preventDefault();ask(inp.value);};
    document.querySelectorAll("#gems-eco-chips button").forEach(function(b){b.onclick=function(){ask(b.getAttribute("data-q"));};});
  }
});
})();</script>`;

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === "CNAME" || entry.name === "clone_report.json") continue;
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function patchCss(filePath) {
  let css = fs.readFileSync(filePath, "utf8");
  css = css.replace(/url\((["']?)(\/(?:_next|images|uploads|fonts)[^)"']*)\1\)/g, `url($1${BASE_PATH}$2$1)`);
  fs.writeFileSync(filePath, css, "utf8");
}

function patchJs(filePath) {
  let js = fs.readFileSync(filePath, "utf8");
  js = js.replace(/"\/_next\//g, `"${BASE_PATH}/_next/`);
  js = js.replace(/"\/images\//g, `"${BASE_PATH}/images/`);
  js = js.replace(/"\/logo\.png"/g, `"${BASE_PATH}/logo.png"`);
  js = js.replace(/"\/favicon\.ico"/g, `"${BASE_PATH}/favicon.ico"`);
  fs.writeFileSync(filePath, js, "utf8");
}

function patchHtml(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  html = html.replace(/(href|src|poster)="(\/(?:_next|images|uploads|logo\.png|favicon\.ico|manifest\.json)[^"]*)"/g, `$1="${BASE_PATH}$2"`);
  html = html.replace(/href="(\/(?!gemshealth\.com\.vn\/|api\/|\/)[^"]*)"/g, (_m, p1) => {
    if (p1 === "/") return `href="${BASE_PATH}/"`;
    return `href="${BASE_PATH}${p1}"`;
  });
  html = html.replace(/\/_next\/image\?url=([^&"']+)/g, (_m, p1) => {
    try {
      const dec = decodeURIComponent(p1);
      return dec.startsWith("/") ? `${BASE_PATH}${dec}` : dec;
    } catch (_) {
      return `${BASE_PATH}/logo.png`;
    }
  });
  if (!html.includes("gems-motion-bg-css") && html.includes("<head>")) {
    html = html.replace("<head>", `<head>${BRAND_STYLE}${API_BRIDGE}`);
  }
  fs.writeFileSync(filePath, html, "utf8");
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "thi" || entry.name === "lms-youtube") continue;
      walk(full);
    } else if (entry.name.endsWith(".html")) patchHtml(full);
    else if (entry.name.endsWith(".css")) patchCss(full);
    else if (entry.name.endsWith(".js")) patchJs(full);
  }
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
copyDir(SRC_DIR, OUT_DIR);
fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "", "utf8");
walk(OUT_DIR);
fs.copyFileSync(path.join(OUT_DIR, "index.html"), path.join(OUT_DIR, "404.html"));
console.log("Prepared _gh_pages/ with full GEMS x LIMES Banner Identity & 9-system section sync OK");
