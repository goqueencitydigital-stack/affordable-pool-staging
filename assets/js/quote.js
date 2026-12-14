// QCD lead block 2026-12-14a (+ AI-search ranking, lead-finding tool, permit-list pitches). Was 2026-12-03b: B2B pitch spam ("New York Savings" investors, partnership, vendor pitches).
// Hard rules block on their own; softer signals add points (block at 5); homeowner/job details subtract.
var QCD_NYS_DOMAINS = /(^|[@.])((trurohouse|randswann|yonkersregistry|ownersidedesk|bluffgreen|wacoforum|lakelodge|omahadesk)\.co|archtri\.com)$/i;
var QCD_NYS_PHONES = /^(3152381720|5182018296|9144911497|5856651001|6313256351|6313150295|7272737699)$/;
function qcdNysCheck(d, homeNY) {
  var opt = (homeNY && typeof homeNY === 'object') ? homeNY : { homeNY: !!homeNY }, ag = !!opt.agency; homeNY = !!opt.homeNY;
  var parts = [], k, v;
  for (k in (d || {})) { v = d[k]; if (v == null || /^(photos|files|layout|layout_image|attachments)$/i.test(k)) continue; v = typeof v === 'object' ? JSON.stringify(v) : String(v); parts.push(v.length > 20000 ? v.slice(0, 20000) : v); }
  var t = parts.join(' \n ').replace(/[\u2018\u2019\u02bc]/g, "'").replace(/\s+/g, ' '), why = [], pts = 0;
  var email = String((d && (d.email || d._replyto || d.b_email || d.Email)) || '').trim().toLowerCase();
  var dom = email.split('@')[1] || '';
  function hard(re, label) { if (re.test(t)) why.push(label); }
  hard(/new\s*york\s*savings/i, 'New York Savings');
  if (/family office/i.test(t) && /\b(backing|backs|backed|invest(s|ed|ing|or|ors)\b|invest in|acquir\w*|interested in (your|backing))/i.test(t)) why.push('family office investor pitch');
  if (/(who'?s|who is) the (right|best) person to (talk|speak) (to|with)/i.test(t) && /\b(backing (?!up|onto|into|out|off|down)\w|backs (?!up|onto|into|out|off|to)\w|investors?\b|investing in|family office|private group|synergy|acquir(e|ing|ition)\b|partnership)/i.test(t)) why.push('right-person + investor wording');
  hard(/\bbacking (of )?(businesses|companies|you guys|your (business|company|team)|[a-z]+( [a-z]+)? (builders|contractors|services|companies|businesses))\b|\b(my|our) family office backs\b/i, 'backing-businesses wording');
  hard(/\bbring (new )?business to each other\b|\b(our|my) clients (often|usually|frequently|regularly|always)? ?need (trusted|reliable|good|quality)\b/i, 'partnership pitch');
  if (/\b(exploring|explore|discuss|discussing|open to) (a |an )?(potential |possible |strategic |mutually beneficial )?(partnership|collaboration)\b|\bpartner(ing)? with (you|your (company|business|team|firm))\b/i.test(t) && /\b(your|our) (clients|customers)\b|\beach other\b|\breferrals?\b|\bour (services|agency|firm)\b/i.test(t)) why.push('partnership pitch');
  hard(/\b(acquire|acquiring|buy|buying|purchase|purchasing) your (business|company|firm)\b|\bprivate equity\b[\s\S]{0,200}\b(your (business|company)|acquir\w*|invest\w*)\b|\b(your (business|company))\b[\s\S]{0,200}\bprivate equity\b/i, 'acquisition pitch');
  if (QCD_NYS_DOMAINS.test(dom)) why.push('known pitch email domain ' + dom);
  var ph = String((d && (d.phone || d.b_phone || d.Phone)) || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (QCD_NYS_PHONES.test(ph)) why.push('known pitch phone ' + ph);
  hard(/\bzenvobird\b|\bjobasky\b|\bgetfamous\.io\b/i, 'known pitch company');
  if (/\b(monitor|monitors|monitoring|track|tracks|tracking|scan|scans|watch|watches)\b[^.]{0,80}\b(websites|forums|communities|online pages|links|social media|reddit|facebook groups)\b/i.test(t) && /\b(customers|leads|opportunit\w+|job openings|people requesting|competitors)\b/i.test(t)) why.push('lead-finding tool pitch');
  hard(/\bscreenshot proof\b|\bmonitor up to \d+ (links|sites|keywords)\b|\byou post the links\b|\bwe watch them\b/i, 'lead-finding tool pitch');
  if (/\bpermits?\b/i.test(t) && /\bhomeowner (contact|names?|info|details|phone)|\bcontact details\b|\bproperty addresses\b|\bestimated (project )?budgets?\b|\bflat monthly fee\b|\bfree sample\b|\b(update|send) (our|the|these) lists?\b|\bas (they're|they are) filed\b|\bpick (those|these|them) (permits )?up\b/i.test(t)) why.push('permit-data leads pitch');
  hard(/\b(new|fresh|daily|weekly) (homeowner|permit|property|homebuyer|new[- ]mover) (lists?|data|leads)\b|\bhomeowner (lists?|data) (for|in) /i, 'homeowner-list pitch');
  // AI-search ranking pitches (2026-12-14): "we help businesses rank on ChatGPT, Claude, Perplexity..."
  var qcdAi = /\b(rank|ranks|ranking|show up|showing up|visible|visibility|recommended|recommends|appear|appears|cited|mentioned)\b[^.?!]{0,80}\b(ai search|ai answers|ai assistants?|ai tools|ai results|chat ?gpt|claude|copilot|perplexity|gemini|llms?|ai overviews?)\b|\b(ai search|ai answers|chat ?gpt|llms?|ai overviews?)\b[^.?!]{0,60}\b(rank|ranks|ranking|visibility|recommend\w*|optimi[sz]\w*)\b|\bgenerative engine optimi[sz]ation\b|\b(ai|llm|chatgpt) seo\b|\bask ai about your\b/i.test(t);
  var qcdSell = /\bwe help\b|\bfree (ai )?(analysis|audit|report|scan|check|assessment|visibility)\b|\bour (agency|team|platform|tool|software)\b|\bbusinesses\b|\bfounder\b|\bceo\b|\bdo you know how you rank\b|\byour (services|business|company) in your area\b/i.test(t);
  if (qcdAi && qcdSell && !ag) why.push('AI-search ranking pitch');
  if (why.length) return { block: true, hard: true, why: why };
  function add(n, re, label) { if (re.test(t)) { pts += n; why.push(label + ' +' + n); } }
  if (!ag) {
    add(3, /\bseo\b|search engine optimi[sz]ation|\bbacklinks?\b/i, 'SEO pitch');
    add(4, /\b(rank|ranking|get you|get your (website|site|business)) (on|in|to) (the )?(first page|page (1|one)|top of google)\b|\b(first page|page (1|one)) (of|on) google\b/i, 'page-1 ranking pitch');
    add(3, /\b(website|web site|site) (redesign|revamp|makeover)\b|\bredesign(ing)? your (website|site)\b/i, 'website redesign pitch');
    add(3, /\bappointment setting\b|\b(booked|qualified|exclusive) (appointments|leads)\b|\blead generation\b|\bmore (leads|customers|clients) (for your|to your)\b|\bleads for (contractors|roofers|builders|businesses|your business)\b/i, 'lead-gen pitch');
    add(2, /\bdesign services\b|\bmarketing services\b|\bweb design\b|\bour (services|agency|team) (can|could|would) help (you|your)\b/i, 'services pitch');
    add(3, /\bwe (promote|help|grow) (local )?businesses\b|\bgenerate roi\b|\bhuge roi\b/i, 'promotion pitch');
    add(2, /\busing reddit\b|\bon reddit\b/i, 'Reddit promotion');
    add(3, /\bwebsite (demo|mock-?up)\b|\bmade you a (new |free )?website\b/i, 'website demo pitch');
  }
  add(3, /\bwe pay businesses\b|\bbusinesses like yours\b/i, 'businesses-like-yours pitch');
  add(4, /\bmerchant cash\b|\bbusiness (funding|loan|loans|line of credit)\b|\bworking capital\b|\bpre-?approved for\b|\byour mca\b/i, 'funding pitch');
  add(4, /\bvirtual assistants?\b|\boffshore (team|staff)\b/i, 'virtual assistant pitch');
  add(4, /\bplans start at\b|\bstart your free trial\b|\btry it free for\b/i, 'software sales pitch');
  add(3, /\bwe hope this is of interest\b|\breply (yes|interested|y)\b|\bif your current [a-z]+ (company|provider|vendor|service)\b|\bdiscover new customers\b/i, 'cold-sales wording');
  add(3, /\bexplore (a |an )?(possible |potential )?collaboration\b/i, 'explore-collaboration ask');
  add(2, /\bcame across [a-z0-9-]+\.(com|net|org|co)\b/i, 'came-across-your-domain opener');
  add(2, /\b(i|we)('ve| have)? (noticed|came across|come across|found|been following) (the work )?your (company|business|website|work)\b|\bthe work your (company|business|team) is doing\b/i, 'noticed-your-business opener');
  add(2, /\b(partnership|collaborat\w+|referral partner|mutually beneficial)\b/i, 'partnership wording');
  add(1, /\bwould you be open to\b/i, 'open-to ask');
  if (qcdAi && qcdSell && ag) { pts += 4; why.push('AI-search ranking pitch +4'); }
  add(2, /\bwhat if you could\b|\bimagine (if you could|getting)\b|\bstart here:?\s*https?:/i, 'cold-sales opener');
  add(3, /\b(find|discover|get) (new |more )?(customers|clients|leads|opportunities) (without|automatically|on autopilot)\b|\bpeople requesting your services\b/i, 'customer-finding pitch');
  add(3, /\bflat monthly fee\b|\bno long[- ]term contract\b/i, 'subscription sales pitch');
  add(2, /\bfree sample\b|\bwould you like to see (a sample|the list)\b|\bwant me to send (you )?(a|the) (sample|list)\b/i, 'sample offer');
  add(3, /\bfree (ai |seo |website |visibility )?(analysis|audit|report|scan)\b/i, 'free audit offer');
  add(3, /\b(ceo|founder|co-?founder)\s+(and|&)\s+(ceo|founder|co-?founder)\b|\b(ceo|founder|co-?founder) of [a-z]/i, 'founder/ceo signature');
  add(2, /^\s*(hey|hi|hello)( there)?,? [^\n,]{3,90}\s[|\u2013\u2014-]\s[^\n,]{3,90},/i, 'greets the business listing name');
  (function () { var ls = (t.match(/https?:\/\/[^\s"'<>]+|\bwww\.[^\s"'<>]+|\b[a-z0-9-]+\.(io|ai|co|app)\b/gi) || []).filter(function (u) { return !/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|photos\.app\.goo\.gl|photos\.google\.com|drive\.google\.com|icloud\.com|dropbox\.com/i.test(u); }); if (ls.length) { pts += 2; why.push('outside link in message +2'); } })();
  if (/^(admin|info|sales|support|contact|hello|team|marketing|outreach)\d{3,}@/i.test(email)) { pts += 2; why.push('numbered role email +2'); }
  (function () { var p = String((d && (d.phone || d.b_phone || d.Phone)) || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); if (/^\d{3}55501\d\d$/.test(p)) { pts += 3; why.push('fictional 555-01xx phone +3'); } })();
  add(3, /\b(ceo|founder|co-founder|head|director|manager|president|vp|partner)\b[^\n]{0,40}\b(llc|inc|ltd|agency|corp)\b/i, 'company job-title signature');
  if (!homeNY && /\b10001\b/.test(String((d && (d.zip || d.zipcode || d.postal || d.postal_code || d.address || d.project_location || d.city || d.location)) || ''))) { pts += 3; why.push('ZIP 10001 outside service area +3'); }
  if (/^team\.[a-z0-9-]+\.co$/i.test(dom)) { pts += 1; why.push('team.*.co sending domain +1'); }
  if (/\u2014\s*[A-Z][a-z]+ [A-Z][a-z]+, NYC\b/.test(t)) { pts += 2; why.push('NYC firm sign-off +2'); }
  if (pts > 0 && /\b(my|our) (house|home|roof|yard|backyard|front yard|deck|pool|spa|hot tub|property|basement|attic|crawl ?space|foundation|driveway|lot|land|septic|fence|patio|porch|kitchen|bathroom|event|party|wedding|building|community|church|school|hoa|neighborhood|tree|trees|lawn|garage)\b|\b(leak|leaking|leaks|damage|damaged|crack|cracked|broken|storm|hail|quote for|estimate for|how much (would|does|is|for))\b/i.test(t)) { pts -= 3; why.push('homeowner/job details -3'); }
  return { block: pts >= 5, hard: false, points: pts, why: why };
}
// end QCD lead block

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
    if(qcdNysCheck(Object.assign({},data,{photos:''})).block){f.hidden=true;var dn0=d.getElementById('done');dn0.classList.add('on');var ref0=d.getElementById('ref');if(ref0)ref0.textContent=(function(t){function z(n){return String(n).padStart(2,'0')}return 'AP-'+z(t.getFullYear()%100)+z(t.getMonth()+1)+z(t.getDate())+'-'+z(t.getHours())+z(t.getMinutes())+z(t.getSeconds())+'-'+Math.floor(Math.random()*900+100)})(new Date());dn0.focus({preventScroll:true});dn0.scrollIntoView({block:'start'});return;}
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
      if(!j||!j.success||!j.ref)throw new Error((j&&j.error)||'not accepted');
      try{if(dupeKey)sessionStorage.setItem(dupeKey,JSON.stringify({ref:j.ref,time:Date.now()}))}catch(ignore){}
      track('lead_submitted',{plan:p,has_photos:data.photos.length>0});
      try{sessionStorage.removeItem(SKEY)}catch(ignore){}
      f.hidden=true;var dn=d.getElementById('done');dn.classList.add('on');var ref=d.getElementById('ref');if(ref)ref.textContent=j.ref||'';dn.focus({preventScroll:true});dn.scrollIntoView({block:'start'});
    }).catch(function(){sending=false;sub.disabled=false;sub.textContent=buttonText;msg.className='form-msg err';msg.innerHTML='We could not send your request just now. Your answers are saved — please try again, or call <a href="tel:+18887807665">888-780-7665</a>.';track('lead_error',{plan:p})});
  });
})();
