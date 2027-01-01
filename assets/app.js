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

var S={ans:[],perf:[],cov:[],time:{pages:[],perf:[]},blur:0},F=null,busy=false,active=false,mark=0,acc=0;
function tick(){if(mark){acc+=performance.now()-mark;}mark=document.hidden?0:performance.now();}
function startClock(){acc=0;mark=performance.now();}
function stopClock(){tick();mark=0;return Math.round(acc/100)/10;}
document.addEventListener("visibilitychange",function(){if(!active)return;if(document.hidden)S.blur++;tick();});
window.addEventListener("beforeunload",function(e){if(active){e.preventDefault();e.returnValue="";}});

intro();
function intro(){
  var c=el("input",{type:"checkbox",id:"ag"});
  show([el("h1",{text:TITLE}),
   el("div",{"class":"card"},[el("p",{text:"這份問卷想了解你在專題中如何自己思考、監督 AI、替 AI 訂規則。共 28 題自評、9 題情境題、4 題背景題，約 10 分鐘。"}),
    el("ul",{},["不計入成績。填或不填都不影響你的權益。","學號只轉成無法還原的代碼，用來擋重複填答。你的答案不會和學號存在一起。","系統會記錄各頁作答時間與離開頁面次數，只用來判斷資料品質。","作答中可以直接關閉頁面退出，未送出的答案不會儲存。","每人只填這一次。因為是匿名資料，送出後無法找出並刪除你的答案。"].map(function(t){return el("li",{text:t});})),
    el("label",{"class":"chk",for:"ag"},[c,el("span",{text:"我已閱讀以上說明，自願參與，並同意資料用於研究。"})])]),
   el("div",{"class":"row"},[el("button",{type:"button",text:"同意並開始",onclick:function(){if(!c.checked){err("請先勾選同意。不想參與的話，直接關閉頁面即可。");return;}login();}}),
    el("button",{type:"button","class":"sec",text:"我不參與",onclick:function(){show([el("h1",{text:"謝謝你，可以關閉這個頁面了"}),el("p",{text:"系統沒有留下任何紀錄。"})]);}})])]);
}
function login(){
  var pick=null,sure=false,s=el("input",{type:"text",id:"sid",autocomplete:"off",autocapitalize:"characters",spellcheck:"false",maxlength:"12",oninput:reset}),c=el("input",{type:"text",id:"code",inputmode:"numeric",autocomplete:"off",maxlength:"8"}),
   b=el("button",{type:"submit",text:"下一步"}),k=el("div",{"class":"op"},["資管一A","車輛一A","機械一A"].map(function(t){return el("label",{},[el("input",{type:"radio",name:"cls",value:t,onchange:function(){pick=t;reset();}}),el("span",{text:t})]);}));
  function reset(){sure=false;if(!busy)b.textContent="下一步";}
  function free(){busy=false;b.disabled=false;b.textContent=sure?"確定無誤":"下一步";}
  var f=el("form",{"class":"card",onsubmit:function(e){e.preventDefault();if(busy)return;
    if(!pick||!s.value.trim()||!c.value.trim()){err("請選班級，並輸入學號和場次碼。");return;}
    busy=true;b.disabled=true;b.textContent="核對中…";
    call("start",{cls:pick,sid:s.value,code:c.value,consent:true,sure:sure},err).then(function(r){if(!r.ok){sure=!!r.warn;free();err(r.msg);return;}free();F=r;confirmMe();},function(){free();err("連線失敗，請檢查網路後再按一次。");});}},
   [el("fieldset",{},[el("legend",{text:"班級"}),k]),el("label",{"class":"f",for:"sid",text:"學號（1 個英文字母加 8 位數字）"}),s,el("label",{"class":"f",for:"code",text:"場次碼（教室螢幕上的 6 位數字）"}),c,el("div",{"class":"row"},[b])]);
  show([el("h1",{text:"確認身分"}),f]);
}
function confirmMe(){
  show([el("h1",{text:"這是你嗎？"}),el("div",{"class":"card"},[el("h2",{text:F.who}),el("p",{text:"請只用自己的學號作答。"})]),
   el("div",{"class":"row"},[el("button",{type:"button",text:"是，開始作答",onclick:guide}),el("button",{type:"button","class":"sec",text:"不是，重新輸入",onclick:function(){var t=F.token;F=null;call("cancel",{token:t}).catch(function(){});login();}})])]);
}
function guide(){
  show([el("h1",{text:"作答前，先看三件事"}),el("div",{"class":"card"},[el("ul",{},["請回想這學期做專題的實際情況。沒有標準答案，分數低也沒關係。","1 到 10 分：1 是完全不符合，10 是完全符合。","按「下一頁」後就不能回頭修改。請自己作答，不要問同學或 AI。"].map(function(t){return el("li",{text:t});}))]),
   el("div",{"class":"row"},[el("button",{type:"button",text:"開始",onclick:function(){active=true;scalePage(0);}})])]);
}
function bar(k){var n=F.form.pages.length+F.form.perf.length+1;return [el("p",{"class":"mut",text:"第 "+(k+1)+" 頁，共 "+n+" 頁"}),el("div",{"class":"bar",role:"progressbar","aria-valuemin":"0","aria-valuemax":String(n),"aria-valuenow":String(k),"aria-label":"作答進度"},[el("i",{style:"width:"+Math.round(k/n*100)+"%"})])];}
function q(t,name,opts,val,set){
  var c,sc=!opts,list=opts||[1,2,3,4,5,6,7,8,9,10],g=el("div",{"class":sc?"sc":"op"},list.map(function(o,i){var v=sc?o:i;
    var r=el("input",{type:"radio",name:name,value:String(v),"aria-label":sc?String(o)+" 分":null,onchange:function(){set(v);c.classList.remove("miss");}});if(val===v)r.checked=true;
    return el("label",{},[r,el("span",{text:String(o)})]);}));
  c=el("div",{"class":"card"},[el("fieldset",{},[el("legend",{text:t}),g,sc?el("div",{"class":"ends"},[el("span",{text:"1 完全不符合"}),el("span",{text:"10 完全符合"})]):null])]);return c;
}
function check(cards,vals){var m=[];cards.forEach(function(c,i){var x=vals[i]==null;c.classList.toggle("miss",x);if(x)m.push(i+1);});
  if(m.length){err("還有 "+m.length+" 題沒作答：第 "+m.join("、")+" 題。");cards[m[0]-1].scrollIntoView({block:"center"});cards[m[0]-1].querySelector("input").focus({preventScroll:true});return false;}return true;}
function scalePage(k){
  var P=F.form.pages[k],v=S.ans[k]=S.ans[k]||P.map(function(){return null;});
  var cs=P.map(function(t,i){return q((i+1)+". "+t,"a"+k+"_"+i,null,v[i],function(x){v[i]=x;});});
  show([el("h2",{text:"自評題"})].concat(bar(k),cs,[el("div",{"class":"row"},[el("button",{type:"button",text:"下一頁",onclick:function(){if(!check(cs,v))return;S.time.pages[k]=stopClock();k+1<F.form.pages.length?scalePage(k+1):perfPage(0);}})])]));startClock();
}
function perfPage(k){
  var P=F.form.perf[k],v=[S.perf[k]==null?null:S.perf[k]],c=q(P.t,"p"+k,P.o,v[0],function(x){v[0]=S.perf[k]=x;});
  show([el("h2",{text:"情境題 "+(k+1)+"／"+F.form.perf.length})].concat(bar(F.form.pages.length+k),[c,el("p",{"class":"mut",text:"選一個最適當的答案。"}),el("div",{"class":"row"},[el("button",{type:"button",text:"下一題",onclick:function(){if(!check([c],v))return;S.time.perf[k]=stopClock();k+1<F.form.perf.length?perfPage(k+1):covPage();}})])]));startClock();
}
function covPage(){
  var C=F.form.cov,v=S.cov=S.cov.length?S.cov:C.map(function(){return null;});
  var cs=C.map(function(c,i){return q((i+1)+". "+c.t,"c"+i,c.o,v[i],function(x){v[i]=x;});}),b=el("button",{type:"button",text:"送出問卷",onclick:function(){if(busy||!check(cs,v))return;send(b);}});
  show([el("h2",{text:"最後 4 題"})].concat(bar(F.form.pages.length+F.form.perf.length),cs,[el("div",{"class":"row"},[b])]));
}
function send(b){
  busy=true;b.disabled=true;b.textContent="送出中…";
  call("submit",{token:F.token,ans:S.ans,perf:S.perf,cov:S.cov,time:S.time,blur:S.blur},err).then(function(r){busy=false;
    if(!r.ok){b.disabled=false;b.textContent="再送一次";err(r.msg);return;}active=false;F=null;S=null;
    show([el("h1",{text:"已收到，謝謝你"}),el("div",{"class":"card"},[el("p",{text:"作答已完成，可以關閉頁面。題目還會給其他同學使用，請先不要討論答案。"})])]);
  },function(){busy=false;b.disabled=false;b.textContent="再送一次";err("還沒送出。你的答案仍在這個頁面，請不要關閉，檢查網路後再按一次。");});
}

/* ---------- 教師頁 ---------- */
function admin(){
  var key="",box=el("div",{}),k=el("input",{type:"password",id:"k",autocomplete:"off"}),timer=null,end=0;
  show([el("h1",{text:"AI-HMCE 教師頁"}),el("form",{"class":"card",id:"lg",onsubmit:function(e){e.preventDefault();key=k.value.trim();act("status");}},[el("label",{"class":"f",for:"k",text:"教師金鑰"}),k,el("p",{"class":"mut",text:"金鑰在 Apps Script 執行 showInfo() 後的執行紀錄中。"}),el("div",{"class":"row"},[el("button",{type:"submit",text:"登入"})])]),box]);
  function act(a,m){note("處理中…");return call("admin",{key:key,act:a,min:m}).then(function(r){if(!r.ok){note(r.msg,true);return;}if(r.cls)draw(r);if(r.msg)note(r.msg);},function(){note("連線失敗，請再試一次。",true);});}
  function note(m,bad){var o=document.getElementById("nt");if(!o){o=el("div",{id:"nt",role:"status"});box.parentNode.appendChild(o);}o.className=bad?"err":"card";o.textContent=m;}
  function draw(r){
    document.getElementById("lg").hidden=true;var o=document.getElementById("nt");if(o)o.remove();
    var m=el("input",{type:"number",id:"m",min:"5",max:"180",value:"40"}),left=el("p",{style:"text-align:center"});
    clearInterval(timer);end=Date.now()+r.left*1000;
    function t(){var z=Math.max(0,Math.round((end-Date.now())/1000));left.textContent=z?"剩餘 "+Math.floor(z/60)+" 分 "+("0"+z%60).slice(-2)+" 秒":"場次已到期";}
    if(r.code){t();timer=setInterval(t,1000);}
    box.replaceChildren(
     el("div",{"class":"card"},[el("h2",{text:"場次碼"}),el("div",{"class":"big",text:r.code||"未開放"}),r.code?left:null,
      r.code?el("div",{style:"text-align:center"},[el("img",{src:"assets/qr.svg",width:"200",height:"200",alt:"問卷網址 QR Code"}),el("p",{text:"pjkuo.github.io/AI_HMCE"})]):null,
      el("label",{"class":"f",for:"m",text:"開放分鐘數"}),m,
      el("div",{"class":"row"},[el("button",{type:"button",text:r.code?"換新場次碼":"開放場次",onclick:function(){act("open",m.value);}}),el("button",{type:"button","class":"sec",text:"關閉場次",onclick:function(){act("close");}})])]),
     el("div",{"class":"card"},[el("h2",{text:"各班完成人數"}),el("table",{},[el("tr",{},["班級","完成","修課","比例"].map(function(h){return el("th",{text:h});}))].concat(r.cls.map(function(c){return el("tr",{},[c[0],c[1],c[2],c[2]?Math.round(c[1]/c[2]*100)+"%":"—"].map(function(x){return el("td",{text:String(x)});}));}))),el("div",{"class":"row"},[el("button",{type:"button","class":"sec",text:"更新人數",onclick:function(){act("status");}}),el("button",{type:"button",text:"產生統計與模擬參數",onclick:function(){act("report");}})]),el("p",{style:"margin-top:12px"},[el("a",{href:r.db,target:"_blank",rel:"noopener",text:"開啟研究資料庫"})])]));
  }
}
})();
