// 방문 기록(쿠키 없음). 사이트에 <script src="https://통계주소/visit.js" defer></script> 한 줄로 붙입니다.
// 사이트 주소 뒤에 ?nocount=1 을 붙여 한 번 열면 그 기기는 세지 않습니다. ?nocount=0 이면 다시 셉니다.
(function(){
 var api=new URL('/api/visit',document.currentScript.src).href;
 try{
  var f=new URLSearchParams(location.search).get('nocount');
  if(f==='1'){localStorage.setItem('noCount','1');alertBar('이 기기의 방문은 이제 세지 않아요.')}
  if(f==='0'){localStorage.removeItem('noCount');alertBar('이 기기의 방문을 다시 세요.')}
  if(localStorage.getItem('noCount'))return;
 }catch(e){}
 if(navigator.webdriver)return;
 var last=null;
 function alertBar(t){var d=document.createElement('div');d.textContent=t;d.setAttribute('role','status');d.style.cssText='position:fixed;left:12px;right:12px;bottom:16px;z-index:99;padding:14px;border-radius:10px;background:#6ecb35;color:#0a1a05;font:700 15px system-ui;text-align:center';document.body.append(d);setTimeout(function(){d.remove()},4000)}
 function send(){
  var p=location.pathname.replace(/(.)\/$/,'$1');if(p===last)return;
  var data=JSON.stringify({p:p,r:document.referrer,n:last?1:0});last=p;
  try{fetch(api,{method:'POST',mode:'no-cors',credentials:'omit',headers:{'Content-Type':'text/plain'},body:data,keepalive:true}).catch(function(){})}catch(e){}
 }
 var push=history.pushState;
 history.pushState=function(){var r=push.apply(this,arguments);send();return r};
 addEventListener('popstate',send);
 send();
})();
