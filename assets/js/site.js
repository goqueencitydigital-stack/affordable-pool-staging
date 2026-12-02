/* Affordable Pool site script: menu, attribution and analytics events (no PII) */
(function(){
  var d=document, w=window;
  w.dataLayer=w.dataLayer||[];
  var LIVE=/(^|\.)affordablepool\.com$/.test(location.hostname);
  function push(ev,data){var o={event:ev,site_env:LIVE?'production':'staging',page_path:location.pathname};for(var k in data)o[k]=data[k];w.dataLayer.push(o);}
  w.APtrack=push;

  /* attribution: first landing + latest touch, stored locally, never sent to analytics with PII */
  try{
    var qs=new URLSearchParams(location.search), KEY='ap_attr', a=JSON.parse(localStorage.getItem(KEY)||'null');
    var keys=['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','msclkid'];
    var touch={}; keys.forEach(function(k){if(qs.get(k))touch[k]=qs.get(k).slice(0,200)});
    var ext=d.referrer&&d.referrer.indexOf(location.host)<0?d.referrer:'';
    if(!a){a={landing:location.pathname+location.search,referrer:ext,first_seen:new Date().toISOString()};}
    if(Object.keys(touch).length){keys.forEach(function(k){a[k]=touch[k]||a[k]||''});a.campaign_landing=location.pathname;}
    if(ext&&!a.referrer)a.referrer=ext;
    localStorage.setItem(KEY,JSON.stringify(a));
    var last=sessionStorage.getItem('ap_prev')||''; sessionStorage.setItem('ap_source_page',last||location.pathname); sessionStorage.setItem('ap_prev',location.pathname);
  }catch(e){}

  /* menu */
  var btn=d.querySelector('.menu-btn'), mn=d.getElementById('mnav');
  if(btn&&mn){
    var outside=d.querySelectorAll('main, .hdr .logo, .mobile-header-call, .skip, body > .crumbs, .ftr, .mbar');
    function menu(o,restore){
      mn.hidden=!o;mn.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);
      d.body.classList.toggle('menu-open',o);
      btn.textContent=o?'CLOSE':'MENU';d.body.style.overflow=o?'hidden':'';
      outside.forEach(function(el){el.inert=o});
      if(o){mn.scrollTop=0;(mn.querySelector('details[open] > summary')||mn.querySelector('summary')).focus()}
      else if(restore)btn.focus();
    }
    btn.addEventListener('click',function(){menu(!mn.classList.contains('open'))});
    mn.addEventListener('click',function(e){
      var link=e.target.closest('a');
      if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      menu(false,true);
      if(link.hash&&link.pathname===location.pathname&&link.search===location.search){
        var target=d.getElementById(link.hash.slice(1));
        if(target){
          if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
          target.focus({preventScroll:true});
          target.scrollIntoView();
        }
      }
    });
    d.addEventListener('keydown',function(e){
      if(mn.hidden)return;
      if(e.key==='Escape'){e.preventDefault();menu(false,true)}
      if(e.key==='Tab'){
        var last=mn.querySelector('.menu-phone');
        if(!e.shiftKey&&d.activeElement===last){e.preventDefault();btn.focus()}
        else if(e.shiftKey&&d.activeElement===btn){e.preventDefault();last.focus()}
      }
    });
    w.matchMedia('(max-width:1160px)').addEventListener('change',function(e){if(!e.matches)menu(false)});
  }
  var desktop=d.querySelector('.nav'), openToggle, latched=false;
  function closeDesktop(restore){
    if(!openToggle)return;
    var previous=openToggle;
    d.getElementById(openToggle.getAttribute('aria-controls')).hidden=true;
    openToggle.setAttribute('aria-expanded','false');
    openToggle=null;
    latched=false;
    if(restore)previous.focus();
  }
  function openDesktop(next, pin){
    if(next!==openToggle)closeDesktop(false);
    openToggle=next;latched=pin;
    next.setAttribute('aria-expanded','true');
    d.getElementById(next.getAttribute('aria-controls')).hidden=false;
  }
  if(desktop){
    var hover=w.matchMedia('(min-width:1161px) and (any-hover:hover) and (any-pointer:fine)');
    desktop.querySelectorAll('.nav-group').forEach(function(group){
      var toggle=group.querySelector('.nav-toggle');
      group.addEventListener('pointerenter',function(e){
        if(hover.matches&&e.pointerType==='mouse'&&!latched&&!(openToggle&&openToggle.parentElement.contains(d.activeElement)))openDesktop(toggle,false);
      });
      group.addEventListener('pointerleave',function(e){
        if(e.pointerType==='mouse'&&openToggle===toggle&&!latched&&!group.contains(d.activeElement))closeDesktop(false);
      });
    });
    desktop.addEventListener('click',function(e){
      var next=e.target.closest('.nav-toggle');
      if(!next){var link=e.target.closest('a');if(link&&link.hash)closeDesktop(true);return}
      if(next===openToggle&&(latched||e.detail===0))closeDesktop(false);
      else openDesktop(next,true);
    });
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&openToggle){e.preventDefault();closeDesktop(desktop.contains(d.activeElement))}});
    d.addEventListener('click',function(e){if(openToggle&&!openToggle.parentElement.contains(e.target))closeDesktop(false)});
    d.addEventListener('focusin',function(e){if(openToggle&&!openToggle.parentElement.contains(e.target))closeDesktop(false)});
    w.matchMedia('(max-width:1160px)').addEventListener('change',function(e){if(e.matches)closeDesktop(false)});
  }
  var contents=d.querySelector('.reading-sidebar details');
  if(contents&&w.matchMedia('(max-width:1000px)').matches)contents.open=false;

  /* call + estimate click tracking */
  d.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('a');if(!el)return;
    var h=el.getAttribute('href')||'';
    if(h.indexOf('tel:')===0)push('call_click',{link_location:el.dataset.loc||'body'});
    else if(h.indexOf('get-a-quote')>-1)push('estimate_cta_click',{link_location:el.dataset.loc||'body',cta_text:(el.textContent||'').trim().slice(0,60)});
  });

})();

/* Keep the header legible beyond the opening without resizing or hiding hero copy. */
(function(){
  var h=document.querySelector('.hero');if(!h)return;
  function headerState(){
    var clearance=document.querySelector('.hdr').offsetHeight;
    document.body.classList.toggle('past-opening',h.getBoundingClientRect().bottom<=clearance);
  }
  headerState();
  window.addEventListener('scroll',headerState,{passive:true});
  window.addEventListener('resize',headerState,{passive:true});
})();
