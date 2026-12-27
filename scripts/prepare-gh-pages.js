const fs = require("fs");
const path = require("path");

const BASE_PATH = "/gemshealth.com.vn";
const API_ORIGIN = "https://gemshealth-platform-112829855860.asia-southeast1.run.app";
const SRC_DIR = path.join(__dirname, "..", "web");
const OUT_DIR = path.join(__dirname, "..", "_gh_pages");

const API_BRIDGE = `<script>(function(){var API="${API_ORIGIN}",BP="${BASE_PATH}";var origFetch=window.fetch;window.fetch=function(input,init){try{var u=typeof input==="string"?input:(input&&input.url)||"";if(u.indexOf("/api/")===0){var n=API+u;input=typeof input==="string"?n:new Request(n,input);}else if(u.indexOf(BP+"/api/")===0){var n2=API+u.slice(BP.length);input=typeof input==="string"?n2:new Request(n2,input);}}catch(e){}return origFetch.call(this,input,init);};document.addEventListener("click",function(ev){var a=ev.target&&ev.target.closest?ev.target.closest("a[href]"):null;if(!a)return;var h=a.getAttribute("href")||"";if(h.indexOf("/")===0&&h.indexOf("//")!==0&&h.indexOf(BP+"/")!==0&&h!==BP&&h.indexOf("/api/")!==0){ev.preventDefault();ev.stopPropagation();window.location.href=BP+h;}},true);var fixImg=function(el){if(!el||!el.getAttribute)return;var s=el.getAttribute("src")||"";if(s.indexOf("/")===0&&s.indexOf("//")!==0&&s.indexOf(BP+"/")!==0){el.setAttribute("src",BP+s);}};new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="attributes"&&m.target.tagName==="IMG")fixImg(m.target);if(m.addedNodes)m.addedNodes.forEach(function(n){if(n.tagName==="IMG")fixImg(n);else if(n.querySelectorAll)n.querySelectorAll("img").forEach(fixImg);});});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});})();</script>`;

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
  html = html.replace(/href="(\/(?!gemshealth\.com\.vn\/|api\/|\/)[^"]*)"/g, (m, p1) => {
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
  if (!html.includes(API_ORIGIN) && html.includes("<head>")) {
    html = html.replace("<head>", `<head>${API_BRIDGE}`);
  }
  fs.writeFileSync(filePath, html, "utf8");
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) patchHtml(full);
    else if (entry.name.endsWith(".css")) patchCss(full);
    else if (entry.name.endsWith(".js")) patchJs(full);
  }
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
copyDir(SRC_DIR, OUT_DIR);
fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "", "utf8");
walk(OUT_DIR);
fs.copyFileSync(path.join(OUT_DIR, "index.html"), path.join(OUT_DIR, "404.html"));
console.log("Prepared _gh_pages/ with CSS+JS+HTML+Nav+Img fixes OK");
