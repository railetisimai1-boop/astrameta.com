/* Ziyaret ölçümü (Google Analytics 4) ve çerez izni. Bütün sayfalar bu dosyayı kullanır; etiketi seo_uygula.mjs koyar.
   İzin verilmeden Google'a hiçbir istek gitmez, çerez yazılmaz. Reddedilirse _ga çerezleri silinir.
   Olaylar: sayfa görüntüleme, giden bağlantı, dosya indirme (GA4 kendi sayar) + demo_click, mail_click,
   generate_lead (form gerçekten gidince, ana sayfadaki form kodu çağırır). */
(function(){
'use strict';
var KIMLIK='G-CE24HPGM3F', ANAHTAR='astra_izin', CANLI=/^(www\.)?astra-meta\.com$/.test(location.hostname);
var acik=false, izin=null, kutu=null;

function oku(){try{return localStorage.getItem(ANAHTAR);}catch(e){return null;}}
function yaz(v){try{localStorage.setItem(ANAHTAR,v);}catch(e){}}

window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}

function baslat(){
  window['ga-disable-'+KIMLIK]=false;
  if(acik)return;
  acik=true;
  gtag('js',new Date());
  gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  gtag('config',KIMLIK,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:60*60*24*395});
  if(!CANLI)return; /* yerel denemede Google'a veri gitmesin */
  var s=document.createElement('script');
  s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+KIMLIK;
  document.head.appendChild(s);
}
function durdur(){
  window['ga-disable-'+KIMLIK]=true;
  document.cookie.split(';').forEach(function(c){
    var ad=c.split('=')[0].trim();
    if(ad.indexOf('_ga')!==0)return;
    ['',';domain='+location.hostname,';domain=.'+location.hostname.replace(/^www\./,'')].forEach(function(d){
      document.cookie=ad+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d;
    });
  });
}

/* Sayfa kodunun çağırdığı tek işlev; izin yoksa sessizce hiçbir şey yapmaz */
window.olcum=function(olay,bilgi){if(acik&&izin==='evet')gtag('event',olay,bilgi||{});};

document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  if(a.protocol==='mailto:')window.olcum('mail_click');
  else if(a.hostname==='demo.astra-meta.com')window.olcum('demo_click');
},true);

/* ── İzin kutusu. İki dil birden yazılır, sayfanın dili değişince CSS doğru olanı gösterir ── */
var STIL='.oz{position:fixed;left:0;right:0;bottom:0;z-index:80;display:flex;align-items:center;justify-content:center;gap:10px 28px;padding:10px 24px;'
 +'padding-bottom:calc(10px + env(safe-area-inset-bottom));background:#14141f;border-top:1px solid rgba(255,255,255,.2);font:400 15px/1.45 Inter,system-ui,sans-serif}'
 +'.oz[hidden]{display:none}.oz p{margin:0;color:#e3e4ee;font-size:15px}.oz a{color:#4fc3de;text-decoration:underline}'
 +'.oz-d{display:flex;gap:10px;flex:none}.oz-d button{min-width:120px;min-height:44px;padding:0 16px;border:1px solid rgba(255,255,255,.35);border-radius:4px;'
 +'background:transparent;color:#f3f3f8;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}.oz-d button:hover{border-color:#4fc3de}'
 +'.oz-d button:focus-visible,.oz-ac:focus-visible{outline:2px solid #4fc3de;outline-offset:2px}'
 +'.oz-ac{display:block;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.oz-ac:hover{color:#4fc3de}'
 +'html[lang=tr] .oz-en,html:not([lang=tr]) .oz-tr{display:none}'
 +'@media(max-width:760px){.oz{flex-direction:column;align-items:stretch;gap:8px;padding:9px 16px;padding-bottom:calc(9px + env(safe-area-inset-bottom))}'
 +'.oz p{font-size:14px;line-height:1.4}.oz-d button{flex:1;min-width:0}}'
 +'@media print{.oz{display:none}}';
function iki(tr,en){return '<span class="oz-tr" lang="tr">'+tr+'</span><span class="oz-en" lang="en">'+en+'</span>';}

/* Şerit açıkken sayfanın sonuna o kadar boşluk eklenir: altbilgi arkada kalmasın */
function goster(ac){kutu.hidden=!ac;document.body.style.paddingBottom=ac?kutu.offsetHeight+'px':'';}
function kutuKur(){
  kutu=document.createElement('div');
  kutu.className='oz';kutu.hidden=true;kutu.id='cerez-izni';
  kutu.setAttribute('role','region');kutu.setAttribute('aria-label','Cookies / Çerezler');
  kutu.innerHTML='<p>'+iki('Ziyaretleri saymak için Google Analytics çerezi kullanalım mı? Reklam için değil. <a href="/privacy.html#cerez">Ayrıntı</a>',
      'May we use a Google Analytics cookie to count visits? It is not for ads. <a href="/privacy.html#cookies">Details</a>')+'</p>'
    +'<div class="oz-d"><button type="button" data-izin="hayir">'+iki('Reddet','Decline')+'</button><button type="button" data-izin="evet">'+iki('Kabul et','Accept')+'</button></div>';
  kutu.addEventListener('click',function(e){
    var b=e.target.closest('[data-izin]');if(!b)return;
    izin=b.dataset.izin;yaz(izin);goster(false);
    if(izin==='evet')baslat();else durdur();
  });
  document.body.appendChild(kutu);
}
function altbilgi(){ /* kararı sonradan değiştirme bağlantısı: "Yasal" sütununa, politika sayfalarında altbilgiye */
  var son=document.querySelector('footer a[href$="/refund.html"]');if(!son)return;
  var b=document.createElement('button');
  b.type='button';b.className='oz-ac';b.innerHTML=iki('Çerez tercihi','Cookie choice');
  if(getComputedStyle(son).display==='inline'){b.style.display='inline';b.style.margin='0 10px';}
  b.addEventListener('click',function(){goster(true);kutu.querySelector('button').focus();});
  son.insertAdjacentElement('afterend',b);
}
function kur(){
  var st=document.createElement('style');st.textContent=STIL;document.head.appendChild(st);
  kutuKur();altbilgi();
  izin=oku();
  if(izin==='evet')baslat();else if(izin!=='hayir')goster(true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kur);else kur();
})();
