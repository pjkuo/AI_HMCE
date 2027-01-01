(function(){
"use strict";
var MODE=document.body.dataset.mode,TITLE="AI-HMCE 人機協作能力問卷",API=window.HMCE_API,app=document.getElementById("app");
function el(t,a,k){var e=document.createElement(t);Object.keys(a||{}).forEach(function(n){if(n==="text")e.textContent=a[n];else if(n.slice(0,2)==="on")e.addEventListener(n.slice(2),a[n]);else if(a[n]!=null)e.setAttribute(n,a[n]);});(k||[]).forEach(function(c){if(c!=null)e.appendChild(typeof c==="string"?document.createTextNode(c):c);});return e;}
function show(k){app.replaceChildren.apply(app,k);window.scrollTo(0,0);var h=app.querySelector("h1,h2");if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
function err(m){var o=document.getElementById("err");if(!o){o=el("div",{id:"err","class":"err",role:"alert"});var r=app.querySelector(".row");r?r.parentNode.insertBefore(o,r):app.appendChild(o);}o.textContent=m;}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
/* 忙碌或斷線時自動重試，間隔加上隨機量以錯開全班同時送出；後端可辨識重送，不會產生第二筆 */
function call(fn,arg,note){var n=0,gap=[1500,3000,6000,10000,15000,20000];
  function one(){var c=new AbortController(),t=setTimeout(function(){c.abort();},60000);
    return fetch(API,{method:"POST",body:JSON.stringify({fn:fn,arg:arg}),signal:c.signal,credentials:"omit",redirect:"follow"}).then(function(r){return r.json();}).then(function(r){if(r&&r.retry)throw new Error("busy");return r;}).finally(function(){clearTimeout(t);});}
  function go(){return one().catch(function(e){if(n>=gap.length)throw e;var w=gap[n++]*(0.6+Math.random()*0.8);if(note)note("系統忙碌，正在自動重試（第 "+n+" 次），請不要關閉頁面。");return wait(w).then(go);});}
  return go();}
if(!/^(https:|\/)/.test(API||"")){show([el("h1",{text:"問卷準備中"}),el("p",{text:"系統尚未開放，請等老師通知。"})]);return;}
if(MODE==="admin"){admin();return;}

var S=null,F=null,busy=false,active=false,mark=0,acc=0;
function foot(h){var f=document.querySelector("footer");if(f)f.hidden=h;}
function fresh(){S={ans:[],perf:[],cov:[],time:[],blur:0};}
function tick(){if(mark){acc+=performance.now()-mark;}mark=document.hidden?0:performance.now();}
function startClock(){acc=0;mark=performance.now();}
function stopClock(){tick();mark=0;return Math.round(acc/100)/10;}
document.addEventListener("visibilitychange",function(){if(!active)return;if(document.hidden)S.blur++;tick();});
window.addEventListener("beforeunload",function(e){if(active){e.preventDefault();e.returnValue="";}});

intro();
/* 第 1 頁：說明、同意與登入合併 */
function intro(){
  fresh();var pick=null,c=el("input",{type:"checkbox",id:"ag"}),s=el("input",{type:"text",id:"sid",autocomplete:"off",autocapitalize:"characters",spellcheck:"false",maxlength:"12",placeholder:"例如 B11500000"}),
   b=el("button",{type:"submit",text:"開始作答"}),k=el("div",{"class":"op two"},[["資訊相關","資管、資工等"],["非資訊相關","其他科系"]].map(function(t){return el("label",{},[el("input",{type:"radio",name:"grp",value:t[0],onchange:function(){pick=t[0];}}),el("span",{text:t[0]+"（"+t[1]+"）"})]);}));
  function free(){busy=false;b.disabled=false;b.textContent="開始作答";}
  show([el("h1",{text:TITLE}),el("form",{onsubmit:function(e){e.preventDefault();if(busy)return;
    if(!pick||!s.value.trim()){err("請選擇科系類別，並輸入學號。");return;}
    if(!c.checked){err("請先勾選同意。不想參與的話，直接關閉頁面即可。");return;}
    busy=true;b.disabled=true;b.textContent="準備題目中…";
    call("start",{v:3,grp:pick,sid:s.value,consent:true},err).then(function(r){free();if(!r.ok){err(r.msg);return;}F=r;active=true;foot(true);page(0);},function(){free();err("連線失敗，請檢查網路後再按一次。");});}},[
   el("div",{"class":"card"},[el("p",{},[el("b",{text:"只有 3 頁，約 3–5 分鐘。"}),"想了解你做專題時如何與 AI 分工。沒有標準答案，照實回答就好。"]),
    el("ul",{},["自願參加，不計成績；中途關閉頁面就是退出，答案不會儲存。","學號只轉成無法還原的代碼，用來擋重複填答，不會和答案存在一起。","系統會記錄作答時間與離開頁面次數，只用來判斷資料品質。","每人填一次。因為匿名，送出後無法找出並刪除你的答案。"].map(function(t){return el("li",{text:t});}))]),
   el("div",{"class":"card"},[el("fieldset",{},[el("legend",{text:"你就讀的科系屬於"}),k]),el("label",{"class":"f",for:"sid",text:"你自己的學號"}),s,
    el("label",{"class":"chk",for:"ag"},[c,el("span",{text:"我已閱讀以上說明，自願參與，並同意資料用於研究。"})])]),
   el("div",{"class":"row"},[b])])]);
}
function q(t,name,opts,val,set){
  var c,sc=!opts,list=opts||[1,2,3,4,5,6,7,8,9,10],g=el("div",{"class":sc?"sc":"op"},list.map(function(o,i){var v=sc?o:i;
    var r=el("input",{type:"radio",name:name,value:String(v),"aria-label":sc?String(o)+" 分":null,onchange:function(){set(v);c.classList.remove("miss");}});if(val===v)r.checked=true;
    return el("label",{},[r,el("span",{text:String(o)})]);}));
  c=el("div",{"class":"card q"},[el("fieldset",{},[el("legend",{text:t}),g,sc?el("div",{"class":"ends"},[el("span",{text:"1 完全不符合"}),el("span",{text:"10 完全符合"})]):null])]);return c;
}
function check(cards,vals){var m=[];cards.forEach(function(c,i){var x=vals[i]()==null;c.classList.toggle("miss",x);if(x)m.push(i+1);});
  if(m.length){err("還有 "+m.length+" 題沒作答：第 "+m.join("、")+" 題。");cards[m[0]-1].scrollIntoView({block:"center"});cards[m[0]-1].querySelector("input").focus({preventScroll:true});return false;}return true;}
/* 一種人機協作模式一頁：4 題自評＋1 題情境；最後一頁加 2 題背景 */
function page(k){
  var P=F.form.pages[k],N=F.form.pages.length,last=k===N-1,v=S.ans[k]=P.q.map(function(){return null;}),cs=[],gs=[];
  function add(t,name,o,set,get){cs.push(q((cs.length+1)+". "+t,name,o,null,set));gs.push(get);}
  P.q.forEach(function(t,i){add(t,"a"+i,null,function(x){v[i]=x;},function(){return v[i];});});
  add(P.s.t,"s",P.s.o,function(x){S.perf[k]=x;},function(){return S.perf[k];});
  if(last)F.form.cov.forEach(function(c,i){add(c.t,"c"+i,c.o,function(x){S.cov[i]=x;},function(){return S.cov[i];});});
  var b=el("button",{type:"button",text:last?"送出問卷":"下一頁",onclick:function(){if(busy||!check(cs,gs))return;if(last){if(S.time[k]==null)S.time[k]=stopClock();send(b);}else{S.time[k]=stopClock();page(k+1);}}});
  show([el("p",{"class":"mut",text:"第 "+(k+1)+" 頁，共 "+N+" 頁　·　"+P.m[0]}),el("div",{"class":"bar",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(N),"aria-valuenow":String(k+1),"aria-label":"作答進度"},[el("i",{style:"width:"+Math.round((k+1)/N*100)+"%"})]),
   el("h2",{text:P.m[1]}),el("p",{text:P.m[2]+(k?"":"按「下一頁」後不能回頭修改，請自己作答，不要問同學或 AI。")}),
   k?null:el("p",{"class":"mut"},[F.who+"　",el("button",{type:"button","class":"link",text:"不是我，重新輸入",onclick:function(){var t=F.token;F=null;active=false;mark=0;call("cancel",{token:t}).catch(function(){});foot(false);intro();}})])].filter(Boolean).concat(cs,[el("div",{"class":"row"},[b])]));
  startClock();
}
function send(b){
  busy=true;b.disabled=true;b.textContent="送出中…";
  call("submit",{token:F.token,ans:S.ans,perf:S.perf,cov:S.cov,time:S.time,blur:S.blur},err).then(function(r){busy=false;
    if(!r.ok){b.disabled=false;b.textContent="再送一次";err(r.msg);return;}active=false;F=null;foot(false);
    show([el("h1",{text:"已收到，謝謝你"}),el("div",{"class":"card"},[el("p",{text:"作答已完成，可以關閉頁面。題目還會給其他同學使用，請先不要討論答案。"})])]);
  },function(){busy=false;b.disabled=false;b.textContent="再送一次";err("還沒送出。你的答案仍在這個頁面，請不要關閉，檢查網路後再按一次。");});
}

/* ---------- 教師頁 ---------- */
function admin(){
  var key="",box=el("div",{}),k=el("input",{type:"password",id:"k",autocomplete:"off"});
  show([el("h1",{text:"AI-HMCE 教師頁"}),el("form",{"class":"card",id:"lg",onsubmit:function(e){e.preventDefault();key=k.value.trim();act("status");}},[el("label",{"class":"f",for:"k",text:"教師金鑰"}),k,el("p",{"class":"mut",text:"金鑰在 Apps Script 執行 showInfo() 後的執行紀錄中。"}),el("div",{"class":"row"},[el("button",{type:"submit",text:"登入"})])]),box]);
  function act(a){note("處理中…");return call("admin",{key:key,act:a}).then(function(r){if(!r.ok){note(r.msg,true);return;}if(r.cls)draw(r);if(r.msg)note(r.msg);},function(){note("連線失敗，請再試一次。",true);});}
  function note(m,bad){var o=document.getElementById("nt");if(!o){o=el("div",{id:"nt",role:"status"});box.parentNode.appendChild(o);}o.className=bad?"err":"card";o.textContent=m;}
  function draw(r){
    document.getElementById("lg").hidden=true;var o=document.getElementById("nt");if(o)o.remove();
    box.replaceChildren(
     el("div",{"class":"card"},[el("h2",{text:"問卷狀態："+(r.open?"開放中":"未開放")}),
      el("div",{style:"text-align:center"},[el("img",{src:"assets/qr.svg",width:"220",height:"220",alt:"問卷網址 QR Code"}),el("p",{text:"pjkuo.github.io/AI_HMCE"})]),
      el("div",{"class":"row"},[el("button",{type:"button","class":r.open?"sec":null,text:r.open?"關閉問卷":"開放問卷",onclick:function(){act(r.open?"close":"open");}})])]),
     el("div",{"class":"card"},[el("h2",{text:"完成人數"}),el("table",{},[el("tr",{},["類別","完成","修課","比例"].map(function(h){return el("th",{text:h});}))].concat(r.cls.map(function(c){return el("tr",{},[c[0],c[1],c[2],c[2]?Math.round(c[1]/c[2]*100)+"%":"—"].map(function(x){return el("td",{text:String(x)});}));}))),el("div",{"class":"row"},[el("button",{type:"button","class":"sec",text:"更新人數",onclick:function(){act("status");}}),el("button",{type:"button",text:"產生統計與模擬參數",onclick:function(){act("report");}})]),el("p",{style:"margin-top:12px"},[el("a",{href:r.db,target:"_blank",rel:"noopener",text:"開啟研究資料庫"})])]));
  }
}
})();
