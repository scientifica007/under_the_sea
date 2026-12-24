// Shared native Fullscreen API controller for the campaign and adventure.
// A denied/unsupported request is reported, never simulated as native fullscreen.
(()=>{
 const button=document.querySelector('[data-fullscreen]'),status=document.getElementById('screen-status');
 if(!button)return;
 const label=button.querySelector('.full-label')||button;
 const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 function message(text){if(status){status.textContent=text;status.hidden=!text;}else if(text)button.title=text;}
 function sync(){const on=active(),text=on?'خروج من ملء الشاشة':'ملء الشاشة';button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',text);button.title=text;label.textContent=text;}
 async function toggle(){
  message('');delete button.dataset.fullscreenError;
  try{
   const target=document.documentElement,request=target.requestFullscreen||target.webkitRequestFullscreen,exit=document.exitFullscreen||document.webkitExitFullscreen;
   if(active()&&exit){await exit.call(document);}
   else if(request&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??true)){await request.call(target);}
   else{message('ملء الشاشة غير متاح في هذا المتصفح. يمكنك استعمال وضع ملء الشاشة الخاص بالمتصفح إن كان متاحًا.');}
  }catch(error){button.dataset.fullscreenError=error?.name||'Error';message('تعذّر تغيير وضع الشاشة. تحقق من سماح المتصفح ثم حاول مجددًا.');}
  finally{sync();button.blur();}
 }
 button.addEventListener('click',toggle);document.addEventListener('fullscreenchange',()=>{sync();message('');});
 document.addEventListener('webkitfullscreenchange',()=>{sync();message('');});
 document.addEventListener('fullscreenerror',()=>message('تعذّر تشغيل ملء الشاشة.'));
 sync();
})();