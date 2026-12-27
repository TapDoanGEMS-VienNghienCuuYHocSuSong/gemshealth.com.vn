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
const SRC_DIR = path.join(__dirname, "..", "web");
const OUT_DIR = path.join(__dirname, "..", "_gh_pages");

const ANIMATED_BG_STYLE = `<style id="gems-motion-bg-css">
html{font-size:16px !important}
body{overflow-x:hidden !important;transition:zoom .15s ease}
@keyframes gemsDrift1{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(6vw,4vh,0) scale(1.12)}}
@keyframes gemsDrift2{0%,100%{transform:translate3d(0,0,0) scale(1.05)}50%{transform:translate3d(-7vw,-5vh,0) scale(0.95)}}
@keyframes gemsDrift3{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(4vw,-6vh,0) scale(1.08)}}
@keyframes gemsPulse{0%,100%{box-shadow:0 0 0 0 rgba(62,98,173,.42)}70%{box-shadow:0 0 0 12px rgba(62,98,173,0)}}
#gems-ambient-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:radial-gradient(circle at 20% 20%,rgba(224,242,254,0.55),transparent 55%),radial-gradient(circle at 80% 80%,rgba(209,250,229,0.45),transparent 55%)}
#gems-ambient-bg .gems-orb{position:absolute;border-radius:9999px;filter:blur(70px);opacity:.42;will-change:transform}
#gems-ambient-bg .orb-1{width:42vw;height:42vw;max-width:560px;max-height:560px;top:-12%;left:-8%;background:radial-gradient(circle,#38bdf8,#3e62ad);animation:gemsDrift1 18s ease-in-out infinite}
#gems-ambient-bg .orb-2{width:38vw;height:38vw;max-width:500px;max-height:500px;bottom:-14%;right:-6%;background:radial-gradient(circle,#34d399,#0ea5e9);animation:gemsDrift2 22s ease-in-out infinite}
#gems-ambient-bg .orb-3{width:28vw;height:28vw;max-width:380px;max-height:380px;top:35%;left:52%;background:radial-gradient(circle,#fde68a,#93c5fd);opacity:.30;animation:gemsDrift3 26s ease-in-out infinite}
#gems-ambient-canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.55}
body>div,main,header,nav,section,footer{position:relative;z-index:1}
button[aria-label*="Trợ lý"],button[aria-label*="chat"],button[title*="Trợ lý"]{display:none !important}
#gems-zoom-ctrl{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9992;display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border:1.5px solid #cbd5e1;border-radius:9999px;padding:4px 8px;box-shadow:0 8px 24px rgba(15,23,42,.18);font-family:system-ui,-apple-system,sans-serif}
#gems-zoom-ctrl button{border:0;background:#eff6ff;color:#1e3a8a;border-radius:9999px;height:26px;min-width:28px;padding:0 8px;font-size:12px;font-weight:800;cursor:pointer;transition:background .15s}
#gems-zoom-ctrl button:hover{background:#3e62ad;color:#fff}
#gems-zoom-pct{font-size:12px;font-weight:700;color:#0f172a;min-width:44px;text-align:center}
#gems-course-exam-hub{max-width:1120px;margin:28px auto;padding:22px;background:rgba(255,255,255,.94);border:1.5px solid #bfdbfe;border-radius:20px;box-shadow:0 14px 36px rgba(30,58,138,.12);font-family:system-ui,-apple-system,sans-serif}
#gems-course-exam-hub h2{margin:0 0 6px;font-size:20px;font-weight:800;color:#1e3a8a}
#gems-course-exam-hub p.sub{margin:0 0 16px;font-size:13.5px;color:#475569}
#gems-course-exam-hub .hub-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
#gems-course-exam-hub .hub-card{background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px}
#gems-course-exam-hub .hub-card h3{margin:0 0 8px;font-size:15px;font-weight:800;color:#0f172a}
#gems-course-exam-hub .hub-card p{margin:0 0 12px;font-size:12.5px;color:#475569;line-height:1.5}
#gems-course-exam-hub .lv-pills{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
#gems-course-exam-hub a.pill{display:block;text-align:center;text-decoration:none;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:7px 6px;color:#1e3a8a;font-size:12.5px;font-weight:700;transition:all .15s}
#gems-course-exam-hub a.pill:hover{background:#3e62ad;color:#fff;border-color:#3e62ad}
#gems-course-exam-hub a.cta{display:inline-block;text-decoration:none;background:linear-gradient(135deg,#3e62ad,#1d4ed8);color:#fff;border-radius:10px;padding:9px 14px;font-size:13px;font-weight:700}
#gems-course-exam-hub a.cta.gold{background:linear-gradient(135deg,#b45309,#d97706)}
#limes-exam-fab{position:fixed;left:16px;bottom:14px;z-index:9990;font-family:system-ui,-apple-system,sans-serif}
#limes-exam-btn{display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#3e62ad,#1d4ed8);color:#fff;border:2px solid rgba(255,255,255,.88);border-radius:9999px;padding:9px 16px;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 8px 22px rgba(30,64,175,.32);transition:transform .18s ease}
#limes-exam-btn:hover{transform:translateY(-2px)}
#limes-exam-menu{display:none;position:absolute;left:0;bottom:52px;width:310px;max-width:88vw;max-height:74vh;overflow-y:auto;background:#fff;border-radius:18px;padding:14px;box-shadow:0 18px 46px rgba(15,23,42,.24);border:1px solid #e2e8f0}
#limes-exam-menu.open{display:block}
#limes-exam-menu .sec-title{margin:10px 0 6px;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#3e62ad}
#limes-exam-menu .sec-title:first-child{margin-top:0}
#limes-exam-menu .lv-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px}
#limes-exam-menu a.lv-item{display:block;text-decoration:none;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;color:#0f172a;font-size:12.5px;font-weight:600;transition:all .15s}
#limes-exam-menu a.lv-item:hover{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8}
#limes-exam-menu a.lv-featured{display:flex;align-items:center;justify-content:space-between;text-decoration:none;background:linear-gradient(135deg,#eff6ff,#f0fdf4);border:1px solid #bfdbfe;border-radius:11px;padding:9px 12px;color:#1e3a8a;font-size:12.5px;font-weight:700;margin-bottom:7px}
#limes-exam-menu a.lv-all{display:block;text-align:center;text-decoration:none;background:#3e62ad;color:#fff;border-radius:10px;padding:8px;font-size:12.5px;font-weight:700}
#gems-eco-bot{position:fixed;right:16px;bottom:14px;z-index:9995;font-family:system-ui,-apple-system,sans-serif}
#gems-eco-trigger{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #3e62ad;border-radius:9999px;padding:5px 14px 5px 5px;cursor:pointer;box-shadow:0 10px 28px rgba(30,58,138,.28);animation:gemsPulse 2.8s infinite;transition:transform .18s ease}
#gems-eco-trigger:hover{transform:translateY(-2px)}
#gems-eco-trigger img{width:40px;height:40px;border-radius:9999px;object-fit:contain;background:#fff;border:1px solid #e2e8f0;padding:2px}
#gems-eco-trigger .lbl{display:flex;flex-direction:column;text-align:left;line-height:1.2}
#gems-eco-trigger .lbl b{font-size:12.5px;color:#1e3a8a}
#gems-eco-trigger .lbl span{font-size:10.5px;color:#16a34a;font-weight:600}
#gems-eco-panel{display:none;position:absolute;right:0;bottom:62px;width:360px;max-width:92vw;height:470px;max-height:70vh;background:#fff;border-radius:18px;box-shadow:0 20px 55px rgba(15,23,42,.26);border:1px solid #cbd5e1;overflow:hidden;flex-direction:column}
#gems-eco-panel.open{display:flex}
#gems-eco-head{display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(135deg,#1e3a8a,#3e62ad);color:#fff;padding:12px 14px}
#gems-eco-head .brand{display:flex;align-items:center;gap:10px}
#gems-eco-head img{width:36px;height:36px;border-radius:9999px;background:#fff;padding:2px;object-fit:contain}
#gems-eco-head .t1{font-size:14px;font-weight:700;line-height:1.2}
#gems-eco-head .t2{font-size:11px;opacity:.88}
#gems-eco-close{background:rgba(255,255,255,.18);border:0;color:#fff;width:28px;height:28px;border-radius:9999px;font-size:16px;cursor:pointer;line-height:1}
#gems-eco-msgs{flex:1;overflow-y:auto;padding:12px;background:#f8fafc;display:flex;flex-direction:column;gap:10px}
.ge-msg{max-width:86%;padding:9px 12px;border-radius:14px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
.ge-msg.bot{align-self:flex-start;background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-bottom-left-radius:4px}
.ge-msg.user{align-self:flex-end;background:#3e62ad;color:#fff;border-bottom-right-radius:4px}
#gems-eco-chips{display:flex;flex-wrap:wrap;gap:6px;padding:6px 12px;background:#f8fafc;border-top:1px solid #e2e8f0}
#gems-eco-chips button{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;border-radius:9999px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer}
#gems-eco-form{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e2e8f0}
#gems-eco-input{flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:13px;outline:none}
#gems-eco-input:focus{border-color:#3e62ad}
#gems-eco-send{background:#3e62ad;color:#fff;border:0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer}
#gems-eco-send:disabled{opacity:.55;cursor:not-allowed}
</style>`;

const API_BRIDGE = `<script>(function(){var API="${API_ORIGIN}",DDKH="${DDKH_API}",BP="${BASE_PATH}",EXAM="${EXAM_ORIGIN}",SUGIA="${SUGIA_ORIGIN}",KY="${KYYEU_ORIGIN}",DD="${DDKH_ORIGIN}",LOGO=BP+"/images/logo-vien-nghien-cuu.png";
var rewriteApi=function(u){if(typeof u!=="string")return u;if(u.indexOf("/api/")===0)return API+u;if(u.indexOf(BP+"/api/")===0)return API+u.slice(BP.length);return u;};
var origFetch=window.fetch;window.fetch=function(input,init){try{var u=typeof input==="string"?input:(input&&input.url)||"";var n=rewriteApi(u);if(n!==u)input=typeof input==="string"?n:new Request(n,input);}catch(e){}return origFetch.call(this,input,init);};
var origOpen=window.open;window.open=function(url,target,feats){return origOpen.call(this,rewriteApi(url),target,feats);};
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[href]"):null;if(!a)return;var h=a.getAttribute("href")||"";if(h.indexOf("/api/")===0){ev.preventDefault();ev.stopPropagation();window.location.href=API+h;return;}if(h.indexOf("/")===0&&h.indexOf("//")!==0&&h.indexOf(BP+"/")!==0&&h!==BP){ev.preventDefault();ev.stopPropagation();window.location.href=BP+h;}},true);
var fixImg=function(el){if(!el||!el.getAttribute)return;var s=el.getAttribute("src")||"";if(s.indexOf("/")===0&&s.indexOf("//")!==0&&s.indexOf(BP+"/")!==0){el.setAttribute("src",BP+s);}};
var hideOldChat=function(){document.querySelectorAll("button").forEach(function(b){if(b.closest("#gems-eco-bot")||b.closest("#limes-exam-fab")||b.closest("#gems-zoom-ctrl"))return;var st=window.getComputedStyle(b);if(st.position==="fixed"&&parseInt(st.right||999,10)<40&&parseInt(st.bottom||999,10)<40){b.style.display="none";}});};
new MutationObserver(function(ms){hideOldChat();ms.forEach(function(m){if(m.type==="attributes"&&m.target.tagName==="IMG")fixImg(m.target);if(m.addedNodes)m.addedNodes.forEach(function(n){if(n.tagName==="IMG")fixImg(n);else if(n.querySelectorAll)n.querySelectorAll("img").forEach(fixImg);});});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
window.addEventListener("DOMContentLoaded",function(){
  hideOldChat();
  var defZoom=window.innerWidth>=1200?160:(window.innerWidth>=820?125:105);
  var curZoom=parseInt(localStorage.getItem("gems_ui_zoom")||defZoom,10);
  if(isNaN(curZoom)||curZoom<80||curZoom>240)curZoom=defZoom;
  var applyZoom=function(z){
    curZoom=Math.max(80,Math.min(240,z));
    document.body.style.zoom=(curZoom/100);
    localStorage.setItem("gems_ui_zoom",String(curZoom));
    var lbl=document.getElementById("gems-zoom-pct");
    if(lbl)lbl.textContent=curZoom+"%";
  };
  applyZoom(curZoom);
  if(!document.getElementById("gems-zoom-ctrl")){
    var zc=document.createElement("div");zc.id="gems-zoom-ctrl";
    zc.innerHTML='<button id="gz-minus" type="button" title="Thu nhỏ">A−</button><span id="gems-zoom-pct">'+curZoom+'%</span><button id="gz-plus" type="button" title="Phóng to">A+</button><button id="gz-reset" type="button" title="Mặc định">↺</button>';
    document.body.appendChild(zc);
    document.getElementById("gz-minus").addEventListener("click",function(){applyZoom(curZoom-10);});
    document.getElementById("gz-plus").addEventListener("click",function(){applyZoom(curZoom+10);});
    document.getElementById("gz-reset").addEventListener("click",function(){localStorage.removeItem("gems_ui_zoom");applyZoom(defZoom);});
  }
  if(!document.getElementById("gems-ambient-bg")){
    var bg=document.createElement("div");bg.id="gems-ambient-bg";bg.innerHTML='<div class="gems-orb orb-1"></div><div class="gems-orb orb-2"></div><div class="gems-orb orb-3"></div><canvas id="gems-ambient-canvas"></canvas>';document.body.insertBefore(bg,document.body.firstChild);
    var c=document.getElementById("gems-ambient-canvas");
    if(c){var ctx=c.getContext("2d"),W,H,pts=[];var resize=function(){W=c.width=window.innerWidth;H=c.height=window.innerHeight;};resize();window.addEventListener("resize",resize);for(var i=0;i<36;i++)pts.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3.2,vx:(Math.random()-.5)*0.45,vy:-0.15-Math.random()*0.4,a:0.25+Math.random()*0.45});var tick=function(){ctx.clearRect(0,0,W,H);for(var i=0;i<pts.length;i++){var p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.y<-10){p.y=H+10;p.x=Math.random()*W;}if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(62,98,173,"+p.a+")";ctx.fill();}requestAnimationFrame(tick);};tick();}
  }
  var pth=window.location.pathname.toLowerCase();
  if((pth.indexOf("/elearning")!==-1||pth.indexOf("/learn")!==-1)&&!document.getElementById("gems-course-exam-hub")){
    var sec=document.createElement("section");sec.id="gems-course-exam-hub";
    sec.innerHTML='<h2>🎓 Trung Tâm Thi &amp; Chứng Nhận — Hệ Sinh Thái GEMS</h2><p class="sub">Đồng bộ trực tiếp Hệ Thống Thi Tốt Nghiệp của Viện Nghiên Cứu Y Học Sự Sống (Level 1–6) và Bài Thi Cuối Khóa Sứ Giả GEMS.</p>'
      +'<div class="hub-cols">'
      +'<div class="hub-card"><h3>🏛️ Hệ Thống Thi Tốt Nghiệp Của Viện</h3><p>Dành cho học viên các cấp độ từ Level 1 đến Level 6, tự động chấm điểm và xét cấp Giấy Chứng Nhận.</p><div class="lv-pills"><a class="pill" href="'+EXAM+'/level-1/" target="_blank">Level 1</a><a class="pill" href="'+EXAM+'/level-2/" target="_blank">Level 2</a><a class="pill" href="'+EXAM+'/level-3/" target="_blank">Level 3</a><a class="pill" href="'+EXAM+'/level-4/" target="_blank">Level 4</a><a class="pill" href="'+EXAM+'/level-5/" target="_blank">Level 5</a><a class="pill" href="'+EXAM+'/level-6/" target="_blank">Level 6</a></div><a class="cta" href="'+EXAM+'/" target="_blank">Mở Cổng Thi Của Viện →</a></div>'
      +'<div class="hub-card"><h3>🌟 Bài Thi Cuối Khóa Sứ Giả GEMS</h3><p>Cổng thi chính thức dành cho Sứ Giả GEMS – Lan Tỏa Giá Trị, đối chiếu dữ liệu thời gian thực và cấp chứng nhận.</p><a class="cta gold" href="'+SUGIA+'/" target="_blank">Vào Thi Sứ Giả GEMS →</a></div>'
      +'<div class="hub-card"><h3>🥗 Khóa Học Dinh Dưỡng Khoa Học</h3><p>Học trực tuyến, tra cứu tài liệu khoa học, hỏi đáp AI 24/7 và nhận giấy chứng nhận hoàn thành khóa học.</p><a class="cta" href="'+DD+'/" target="_blank">Vào Cổng Dinh Dưỡng Khoa Học →</a></div>'
      +'</div>';
    var hostEl=document.querySelector("main")||document.body;
    hostEl.appendChild(sec);
  }
  if(!document.getElementById("limes-exam-fab")){
    var fab=document.createElement("div");fab.id="limes-exam-fab";
    fab.innerHTML='<div id="limes-exam-menu">'
      +'<div class="sec-title">🎓 Hệ Thống Thi Của Viện &amp; Sứ Giả</div>'
      +'<a class="lv-featured" href="'+SUGIA+'/" target="_blank"><span>🌟 Thi Sứ Giả GEMS</span><span>→</span></a>'
      +'<div class="lv-grid"><a class="lv-item" href="'+EXAM+'/level-1/" target="_blank">Thi Viện · Level 1</a><a class="lv-item" href="'+EXAM+'/level-2/" target="_blank">Thi Viện · Level 2</a><a class="lv-item" href="'+EXAM+'/level-3/" target="_blank">Thi Viện · Level 3</a><a class="lv-item" href="'+EXAM+'/level-4/" target="_blank">Thi Viện · Level 4</a><a class="lv-item" href="'+EXAM+'/level-5/" target="_blank">Thi Viện · Level 5</a><a class="lv-item" href="'+EXAM+'/level-6/" target="_blank">Thi Viện · Level 6</a></div>'
      +'<a class="lv-all" href="'+EXAM+'/" target="_blank">Mở Cổng Thi Viện Đầy Đủ →</a>'
      +'<div class="sec-title">📖 Sách Kỷ Yếu 3D GEMS</div>'
      +'<a class="lv-featured" href="'+KY+'/" target="_blank"><span>Mở Sách Kỷ Yếu 3D</span><span>→</span></a>'
      +'<div class="lv-grid"><a class="lv-item" href="'+KY+'/hoc-vien/" target="_blank">Cổng Học Viên</a><a class="lv-item" href="'+KY+'/tu-cap-nhat.html" target="_blank">Cập Nhật Hồ Sơ</a><a class="lv-item" href="'+KY+'/HocVien/K01/" target="_blank">Khóa K01</a><a class="lv-item" href="'+KY+'/HocVien/K02/" target="_blank">Khóa K02</a></div>'
      +'<div class="sec-title">🥗 Dinh Dưỡng Khoa Học</div>'
      +'<a class="lv-featured" href="'+DD+'/" target="_blank"><span>Vào Khóa Học Dinh Dưỡng</span><span>→</span></a>'
      +'</div><button id="limes-exam-btn" type="button">✨ Thi &amp; Kỷ Yếu GEMS</button>';
    document.body.appendChild(fab);
    document.getElementById("limes-exam-btn").addEventListener("click",function(){document.getElementById("limes-exam-menu").classList.toggle("open");});
  }
  if(!document.getElementById("gems-eco-bot")){
    var bot=document.createElement("div");bot.id="gems-eco-bot";
    bot.innerHTML='<div id="gems-eco-panel"><div id="gems-eco-head"><div class="brand"><img src="'+LOGO+'" alt="Viện Nghiên Cứu"/><div><div class="t1">Trợ Lý Hệ Sinh Thái GEMS</div><div class="t2">Viện Nghiên Cứu Y Học Sự Sống</div></div></div><button id="gems-eco-close" type="button">×</button></div><div id="gems-eco-msgs"><div class="ge-msg bot">Xin chào! Tôi là <b>Trợ Lý Hệ Sinh Thái GEMS</b> (tích hợp tri thức Khóa học Dinh Dưỡng Khoa Học). Bạn cần hỗ trợ nội dung nào ạ?</div></div><div id="gems-eco-chips"><button type="button" data-q="Nước sạch quan trọng thế nào với sức khỏe tế bào?">Nước sạch & tế bào</button><button type="button" data-q="Nội dung chính của khóa học Dinh Dưỡng Khoa Học là gì?">Khóa Dinh Dưỡng</button><button type="button" data-q="Cách tham gia thi tốt nghiệp và nhận chứng nhận?">Thi & Chứng nhận</button></div><form id="gems-eco-form"><input id="gems-eco-input" type="text" placeholder="Nhập câu hỏi của bạn..." autocomplete="off"/><button id="gems-eco-send" type="submit">Gửi</button></form></div><button id="gems-eco-trigger" type="button"><img src="'+LOGO+'" alt="Logo Viện"/><span class="lbl"><b>Trợ Lý Hệ Sinh Thái GEMS</b><span>● Đang trực tuyến</span></span></button>';
    document.body.appendChild(bot);
    var panel=document.getElementById("gems-eco-panel"),msgs=document.getElementById("gems-eco-msgs"),inp=document.getElementById("gems-eco-input"),sendBtn=document.getElementById("gems-eco-send");
    var addMsg=function(txt,cls){var d=document.createElement("div");d.className="ge-msg "+cls;d.textContent=txt;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;};
    var ask=function(q){q=String(q||"").trim();if(!q)return;addMsg(q,"user");inp.value="";sendBtn.disabled=true;var wait=addMsg("Đang tra cứu dữ liệu khoa học...","bot");origFetch(DDKH,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"askBot",question:q})}).then(function(r){return r.json();}).then(function(d){wait.textContent=(d&&(d.answer||d.message))||"Xin lỗi, trợ lý đang bận. Bạn vui lòng thử lại sau ít giây.";}).catch(function(){wait.textContent="Không thể kết nối máy chủ trợ lý lúc này. Bạn vui lòng thử lại sau.";}).finally(function(){sendBtn.disabled=false;msgs.scrollTop=msgs.scrollHeight;});};
    document.getElementById("gems-eco-trigger").addEventListener("click",function(){panel.classList.toggle("open");if(panel.classList.contains("open"))inp.focus();});
    document.getElementById("gems-eco-close").addEventListener("click",function(){panel.classList.remove("open");});
    document.getElementById("gems-eco-form").addEventListener("submit",function(e){e.preventDefault();ask(inp.value);});
    document.querySelectorAll("#gems-eco-chips button").forEach(function(b){b.addEventListener("click",function(){ask(b.getAttribute("data-q"));});});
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
    html = html.replace("<head>", `<head>${ANIMATED_BG_STYLE}${API_BRIDGE}`);
  }
  fs.writeFileSync(filePath, html, "utf8");
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "thi") continue;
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
console.log("Prepared _gh_pages/ with Course Exam Hub (Vien + Su Gia) + Interactive Zoom OK");
