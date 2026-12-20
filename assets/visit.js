// 방문 기록(쿠키 없음). /stats를 연 기기는 운영자 기기로 보고 세지 않습니다.
(function(){
 try{if(localStorage.getItem('noCount'))return}catch(e){}
 if(navigator.webdriver||!/^https?:$/.test(location.protocol))return;
 var last=null;
 function send(){
  var p=location.pathname.replace(/(.)\/$/,'$1');if(p===last)return;
  var data=JSON.stringify({p:p,r:document.referrer,n:last?1:0});last=p;
  try{fetch('/api/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:data,keepalive:true}).catch(function(){})}catch(e){}
 }
 var push=history.pushState;
 history.pushState=function(){var r=push.apply(this,arguments);send();return r};
 addEventListener('popstate',send);
 send();
})();
