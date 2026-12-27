const fs = require("fs");
const path = require("path");

const BASE_PATH = "/gemshealth.com.vn";
const API_ORIGIN = "https://gemshealth-platform-112829855860.asia-southeast1.run.app";
const EXAM_ORIGIN = "https://tapdoangems-viennghiencuuyhocsusong.github.io/HeThongThi";
const SRC_DIR = path.join(__dirname, "..", "web");
const OUT_DIR = path.join(__dirname, "..", "_gh_pages");

const ANIMATED_BG_STYLE = `<style id="gems-motion-bg-css">
html{font-size:clamp(28px,2.6vw,48px) !important}
body{line-height:1.45 !important;overflow-x:hidden !important}
header,nav,header a,nav a,header button,nav button{height:auto !important;min-height:unset !important;white-space:normal !important;word-break:break-word}
@keyframes gemsDrift1{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(6vw,4vh,0) scale(1.12)}}
@keyframes gemsDrift2{0%,100%{transform:translate3d(0,0,0) scale(1.05)}50%{transform:translate3d(-7vw,-5vh,0) scale(0.95)}}
@keyframes gemsDrift3{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(4vw,-6vh,0) scale(1.08)}}
#gems-ambient-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:radial-gradient(circle at 20% 20%,rgba(224,242,254,0.55),transparent 55%),radial-gradient(circle at 80% 80%,rgba(209,250,229,0.45),transparent 55%)}
#gems-ambient-bg .gems-orb{position:absolute;border-radius:9999px;filter:blur(70px);opacity:.42;will-change:transform}
#gems-ambient-bg .orb-1{width:42vw;height:42vw;max-width:560px;max-height:560px;top:-12%;left:-8%;background:radial-gradient(circle,#38bdf8,#3e62ad);animation:gemsDrift1 18s ease-in-out infinite}
#gems-ambient-bg .orb-2{width:38vw;height:38vw;max-width:500px;max-height:500px;bottom:-14%;right:-6%;background:radial-gradient(circle,#34d399,#0ea5e9);animation:gemsDrift2 22s ease-in-out infinite}
#gems-ambient-bg .orb-3{width:28vw;height:28vw;max-width:380px;max-height:380px;top:35%;left:52%;background:radial-gradient(circle,#fde68a,#93c5fd);opacity:.30;animation:gemsDrift3 26s ease-in-out infinite}
#gems-ambient-canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.55}
body>div,main,header,nav,section,footer{position:relative;z-index:1}
#limes-exam-fab{position:fixed;left:20px;bottom:20px;z-index:9990;font-family:system-ui,-apple-system,sans-serif}
#limes-exam-btn{display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,#3e62ad,#1d4ed8);color:#fff;border:2px solid rgba(255,255,255,.85);border-radius:9999px;padding:14px 24px;font-size:22px;font-weight:700;cursor:pointer;box-shadow:0 10px 25px rgba(30,64,175,.35);transition:transform .18s ease,box-shadow .18s ease}
#limes-exam-btn:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(30,64,175,.45)}
#limes-exam-menu{display:none;position:absolute;left:0;bottom:72px;width:360px;max-width:90vw;background:#fff;border-radius:18px;padding:18px;box-shadow:0 18px 45px rgba(15,23,42,.22);border:1px solid #e2e8f0}
#limes-exam-menu.open{display:block}
#limes-exam-menu h4{margin:0 0 12px;font-size:20px;color:#1e3a8a}
#limes-exam-menu .lv-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
#limes-exam-menu a.lv-item{display:block;text-decoration:none;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;color:#0f172a;font-size:17px;font-weight:600;transition:all .15s}
#limes-exam-menu a.lv-item:hover{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8}
#limes-exam-menu a.lv-all{display:block;text-align:center;text-decoration:none;background:#3e62ad;color:#fff;border-radius:12px;padding:12px;font-size:18px;font-weight:700}
</style>`;

const API_BRIDGE = `<script>(function(){var API="${API_ORIGIN}",BP="${BASE_PATH}",EXAM="${EXAM_ORIGIN}";
var rewriteApi=function(u){if(typeof u!=="string")return u;if(u.indexOf("/api/")===0)return API+u;if(u.indexOf(BP+"/api/")===0)return API+u.slice(BP.length);return u;};
var origFetch=window.fetch;window.fetch=function(input,init){try{var u=typeof input==="string"?input:(input&&input.url)||"";var n=rewriteApi(u);if(n!==u)input=typeof input==="string"?n:new Request(n,input);}catch(e){}return origFetch.call(this,input,init);};
var origOpen=window.open;window.open=function(url,target,feats){return origOpen.call(this,rewriteApi(url),target,feats);};
document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[href]"):null;if(!a)return;var h=a.getAttribute("href")||"";if(h.indexOf("/api/")===0){ev.preventDefault();ev.stopPropagation();window.location.href=API+h;return;}if(h.indexOf("/")===0&&h.indexOf("//")!==0&&h.indexOf(BP+"/")!==0&&h!==BP){ev.preventDefault();ev.stopPropagation();window.location.href=BP+h;}},true);
var fixImg=function(el){if(!el||!el.getAttribute)return;var s=el.getAttribute("src")||"";if(s.indexOf("/")===0&&s.indexOf("//")!==0&&s.indexOf(BP+"/")!==0){el.setAttribute("src",BP+s);}};
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="attributes"&&m.target.tagName==="IMG")fixImg(m.target);if(m.addedNodes)m.addedNodes.forEach(function(n){if(n.tagName==="IMG")fixImg(n);else if(n.querySelectorAll)n.querySelectorAll("img").forEach(fixImg);});});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});
window.addEventListener("DOMContentLoaded",function(){
  if(!document.getElementById("gems-ambient-bg")){
    var bg=document.createElement("div");bg.id="gems-ambient-bg";bg.innerHTML='<div class="gems-orb orb-1"></div><div class="gems-orb orb-2"></div><div class="gems-orb orb-3"></div><canvas id="gems-ambient-canvas"></canvas>';document.body.insertBefore(bg,document.body.firstChild);
    var c=document.getElementById("gems-ambient-canvas");
    if(c){var ctx=c.getContext("2d"),W,H,pts=[];var resize=function(){W=c.width=window.innerWidth;H=c.height=window.innerHeight;};resize();window.addEventListener("resize",resize);for(var i=0;i<36;i++)pts.push({x:Math.random()*W,y:Math.random()*H,r:1.5+Math.random()*3.2,vx:(Math.random()-.5)*0.45,vy:-0.15-Math.random()*0.4,a:0.25+Math.random()*0.45});var tick=function(){ctx.clearRect(0,0,W,H);for(var i=0;i<pts.length;i++){var p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.y<-10){p.y=H+10;p.x=Math.random()*W;}if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle="rgba(62,98,173,"+p.a+")";ctx.fill();}requestAnimationFrame(tick);};tick();}
  }
  if(!document.getElementById("limes-exam-fab")){
    var fab=document.createElement("div");fab.id="limes-exam-fab";
    fab.innerHTML='<div id="limes-exam-menu"><h4>Hệ Thống Thi LIMES</h4><div class="lv-grid"><a class="lv-item" href="'+EXAM+'/level-1/" target="_blank">Level 1</a><a class="lv-item" href="'+EXAM+'/level-2/" target="_blank">Level 2</a><a class="lv-item" href="'+EXAM+'/level-3/" target="_blank">Level 3</a><a class="lv-item" href="'+EXAM+'/level-4/" target="_blank">Level 4</a><a class="lv-item" href="'+EXAM+'/level-5/" target="_blank">Level 5</a><a class="lv-item" href="'+EXAM+'/level-6/" target="_blank">Level 6</a></div><a class="lv-all" href="'+EXAM+'/" target="_blank">Mở Cổng Thi Đầy Đủ →</a></div><button id="limes-exam-btn" type="button">🎓 Thi Tốt Nghiệp</button>';
    document.body.appendChild(fab);
    document.getElementById("limes-exam-btn").addEventListener("click",function(){document.getElementById("limes-exam-menu").classList.toggle("open");});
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
console.log("Prepared _gh_pages/ with 3x typography & clean Exam button OK");
