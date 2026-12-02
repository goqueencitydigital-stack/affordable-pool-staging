/* /get-a-quote/ — multi-path estimate form posting to the Affordable Pool Lead Relay (Apps Script) */
(function(){
  var d=document,w=window,f=d.getElementById('quote');if(!f)return;
  var RELAY=f.dataset.relay, LIVE=!!RELAY&&/(^|\.)affordablepool\.com$/.test(location.hostname), SKEY='ap_quote_v1', t0=Date.now(), started=false, sending=false;
  var qs=new URLSearchParams(location.search);
  function $(s,c){return (c||f).querySelector(s)} function $$(s,c){return [].slice.call((c||f).querySelectorAll(s))}
  function track(ev,o){if(w.APtrack)w.APtrack(ev,o||{})}

  /* restore saved entries (back button / errors), then apply URL preselection */
  var saved={};try{saved=JSON.parse(sessionStorage.getItem(SKEY)||'{}')}catch(e){}
  $$('input,select,textarea').forEach(function(el){
    if(!el.name||el.type==='file'||el.name==='website')return;
    if(saved[el.name]!==undefined){if(el.type==='radio'||el.type==='checkbox')el.checked=(saved[el.name]===el.value)||(el.type==='checkbox'&&saved[el.name]===true);else el.value=saved[el.name];}
  });
  var map={plan:'plan',service:'service',package:'package',project:'project',town:'town',shape:'shape',pooltype:'poolType',facility:'facilityType'};
  Object.keys(map).forEach(function(k){var v=qs.get(k);if(!v)return;var n=map[k];
    var radios=$$('input[type="radio"][name="'+n+'"]');
    if(radios.length){radios.forEach(function(r){if(r.value===v)r.checked=true});return;}
    var el=f.elements[n];if(!el)return;
    if(n==='service'&&v==='Commercial pool maintenance')v='Commercial pool maintenance plan';
    if(n==='facilityType'&&v==='Corporate / fitness center')v='Corporate campus / fitness center';
    if(el.tagName==='SELECT'&&![].some.call(el.options,function(o){return o.value===v}))return;
    el.value=v;
  });
  var attention=qs.get('attention'), oldAttention=new Map([['Pool resurfacing','Resurfacing'],['Decks & patios','Deck / patio'],['Safety covers','Safety cover']]);
  attention=oldAttention.get(attention)||attention;
  $$('input[name=attention]').forEach(function(cb){cb.checked=cb.value===attention||saved['attention:'+cb.value]===true});

  /* single-step form: optional extras sit in an inline expander; open it if anything inside is already filled */
  var more=d.getElementById('more-details');
  if(more&&$$('input,select,textarea',more).some(function(el){return el.type==='checkbox'?el.checked:(el.type!=='file'&&el.value)}))more.open=true;
  function plan(){var r=$('input[name=plan]:checked');return r?r.value:''}
  function showBranch(){var p=plan();$$('.branch').forEach(function(b){var on=b.dataset.plan.split(' ').indexOf(p)>-1;b.classList.toggle('on',on);$$('[data-req]',b).forEach(function(x){x.required=on});if(!on)$$('.field',b).forEach(function(fl){fieldError(fl,false)})});
    if(p)fieldError($('#plan-field'),false);}
  showBranch();
  function save(){var o={};$$('input,select,textarea').forEach(function(el){if(!el.name||el.type==='file'||el.name==='website')return;if(el.type==='radio'){if(el.checked)o[el.name]=el.value}else if(el.type==='checkbox'){if(el.name==='attention'){o['attention:'+el.value]=el.checked}else o[el.name]=el.checked}else o[el.name]=el.value});
    try{sessionStorage.setItem(SKEY,JSON.stringify(o))}catch(ignore){}}
  f.addEventListener('change',function(e){if(e.target.name==='plan'){showBranch();track('form_plan_selected',{plan:plan()})}save()});
  f.addEventListener('input',function(e){var fl=e.target.closest('.field');if(fl&&fl.classList.contains('bad')&&e.target.name!=='plan'&&!invalid(e.target))fieldError(fl,false);save();if(!started){started=true;track('form_start',{plan:plan()||'none'})}});

  /* photos: compress in the browser to keep uploads small (max 4 photos) */
  var photos=[], preparing=false, photoBatch=0, pin=$('#photos'), plist=$('#photo-list');
  function compress(file){return new Promise(function(res){
    if(!/^image\//.test(file.type)){res(null);return}
    var rd=new FileReader();rd.onerror=function(){res(null)};rd.onabort=function(){res(null)};rd.onload=function(){var img=new Image();img.onload=function(){try{var M=1600,s=Math.min(1,M/Math.max(img.width,img.height)),c=d.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',.82);res({name:file.name.replace(/\.[^.]+$/,'')+'.jpg',type:'image/jpeg',data:u.split(',')[1]})}catch(e){res(null)}};img.onerror=function(){res(null)};img.src=rd.result};rd.readAsDataURL(file)})}
  if(pin)pin.addEventListener('change',function(){var fs=[].slice.call(pin.files,0,4),batch=++photoBatch;photos=[];preparing=fs.length>0;plist.textContent=fs.length?'Preparing '+fs.length+' photo(s)…':'';
    Promise.all(fs.map(compress)).then(function(r){if(batch!==photoBatch)return;preparing=false;photos=r.filter(Boolean);plist.textContent=photos.length?photos.length+' photo(s) ready: '+photos.map(function(p){return p.name}).join(', '):(fs.length?'No photos could be prepared. Please try a JPEG or PNG.':'');if(pin.files.length>4)plist.textContent+=' (first 4 kept)'})});

  function val(n){var el=f.elements[n];if(!el||el.closest('.branch:not(.on)'))return'';return (el.value||'').trim()}
  function fieldError(fl,bad){
    fl.classList.toggle('bad',bad);
    var err=$('.err',fl);
    if(!err)return;
    $$('input,select,textarea',fl).forEach(function(el){
      if(bad){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',err.id)}
      else if(el.hasAttribute('aria-invalid')){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}
    });
  }
  function invalid(el){
    var v=(el.value||'').trim();
    return el.required&&(!v||(el.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))||
      (el.type==='tel'&&v.replace(/\D/g,'').length<10));
  }
  function validate(){
    $$('.field').forEach(function(fl){fieldError(fl,false)});
    var first=null;
    if(!plan()){first=$('#plan-field');fieldError(first,true)}
    $$('[required]:not([name=plan])').forEach(function(el){var fl=el.closest('.field');
      if(fl&&!fl.closest('.branch:not(.on)')&&invalid(el)){fieldError(fl,true);first=first||fl}
    });
    if(first){first.scrollIntoView({block:'center'});var i=first.querySelector('input,select,textarea');if(i)i.focus({preventScroll:true})}
    return !first;
  }

  var msg=$('#form-msg'), sub=$('#submit');
  var buttonText=!LIVE?'Validate Preview Form':'Send My Estimate Request';
  sub.textContent=buttonText;sub.disabled=false;
  f.addEventListener('submit',async function(e){e.preventDefault();if(sending)return;msg.className='form-msg';msg.textContent='';
    if(!validate()){msg.className='form-msg err';msg.textContent='Please check the highlighted fields. Everything you entered has been kept.';return}
    if(preparing&&(plan()==='renovation'||plan()==='unsure')){msg.textContent='Please wait for your photos to finish preparing.';return}
    if(!LIVE){msg.textContent='The preview form passed validation. No estimate request was sent.';msg.focus();return}
    var attr={};try{attr=JSON.parse(localStorage.getItem('ap_attr')||'{}')}catch(e){}
    var p=plan(), att=$$('.branch.on input[name=attention]:checked').map(function(c){return c.value}).join(', ');
    var source='';try{source=sessionStorage.getItem('ap_source_page')||''}catch(ignore){}
    var data={plan:p,name:val('name'),phone:val('phone'),email:val('email'),town:val('town'),zip:val('zip'),address:val('address'),callTime:val('callTime'),message:val('message'),
      facilityType:val('facilityType'),facilityName:val('facilityName'),service:val('service'),closureWindow:val('closureWindow'),role:val('role'),
      poolType:val('poolType'),package:val('package'),shape:val('shape'),timing:val('timing'),budget:val('budget'),owner:val('owner'),attention:att,project:val('project'),
      page:location.href.split('?')[0],sourcePage:source,
      attribution:{landing:attr.landing||'',sourcePage:source,campaign_landing:attr.campaign_landing||'',referrer:attr.referrer||'',utm_source:attr.utm_source||'',utm_medium:attr.utm_medium||'',utm_campaign:attr.utm_campaign||'',utm_term:attr.utm_term||'',utm_content:attr.utm_content||'',gclid:attr.gclid||'',fbclid:attr.fbclid||'',msclkid:attr.msclkid||''},
      elapsedMs:Date.now()-t0,spam:val('website'),photos:p==='renovation'||p==='unsure'?photos:[],
      test:qs.get('test')==='1'||/\[TEST\]/i.test(val('message')),staging:!LIVE};
    sending=true;sub.disabled=true;sub.textContent='Sending…';
    var dupeKey='';
    try {
      var bits=Object.keys(data).filter(function(k){return !['page','sourcePage','attribution','elapsedMs','spam'].includes(k)}).map(function(k){
        return k==='email'?data[k].toLowerCase():k==='phone'?data[k].replace(/\D/g,''):data[k];
      });
      var digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(bits)));
      dupeKey='ap_sent_'+Array.from(new Uint8Array(digest),function(v){return v.toString(16).padStart(2,'0')}).join('');
      var prior=JSON.parse(sessionStorage.getItem(dupeKey)||'null');
      if(prior&&Date.now()-prior.time<15*60*1000){
        msg.textContent='You already sent this request. Your reference is '+prior.ref+'.';sending=false;sub.disabled=false;sub.textContent=buttonText;return;
      }
    }catch(ignore){}
    fetch(RELAY,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data)}).then(function(r){return r.json()}).then(function(j){
      if(!j||!j.success||!j.ref||typeof j.photos!=='number')throw new Error((j&&j.error)||'not accepted');
      try{if(dupeKey)sessionStorage.setItem(dupeKey,JSON.stringify({ref:j.ref,time:Date.now()}))}catch(ignore){}
      track('lead_submitted',{plan:p,has_photos:data.photos.length>0});
      try{sessionStorage.removeItem(SKEY)}catch(ignore){}
      f.hidden=true;var dn=d.getElementById('done');dn.classList.add('on');var ref=d.getElementById('ref');if(ref)ref.textContent=j.ref||'';dn.focus({preventScroll:true});dn.scrollIntoView({block:'start'});
    }).catch(function(){sending=false;sub.disabled=false;sub.textContent=buttonText;msg.className='form-msg err';msg.innerHTML='We could not send your request just now. Your answers are saved — please try again, or call <a href="tel:+18887807665">888-780-7665</a>.';track('lead_error',{plan:p})});
  });
})();
