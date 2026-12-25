/* Home page tools: path picker and the seven-fix phone. Nothing is sent until the visitor submits the form. */
(function(){
"use strict";
function $(s,r){return(r||document).querySelector(s)}function $$(s,r){return[].slice.call((r||document).querySelectorAll(s))}
function toForm(t,i){if(window.CS&&CS.toForm)CS.toForm(t,i)}

/* ---- path picker ---- */
var pk=$('#picker');
if(pk){
  var rung=$$('.ladder .rung'),out=$('.pk-out',pk),go=$('.pk-go',pk),ans={};
  var P=[['Do-it-yourself builder','DIY builder help','You want to build it yourself, so start with the $5.99/mo drag-and-drop builder. You can move up to a custom build anytime.'],
         ['Standard professional build','New custom-coded website','You want it built for you and paid as a project. That is a standard build, priced by scope after a short talk.'],
         ['$99/mo subscribe-to-own','The $99/mo subscribe-to-own website','You want it built for you without the big payment up front. Start from $99/mo and buy it out in years two through four.']];
  function pick(){
    if(ans.who==='I will'&&ans.pay&&ans.job)return 0;
    if(!ans.who||!ans.job||!ans.pay)return -1;
    return ans.pay==='One project price'?1:2;
  }
  function show(){
    var n=pick();rung.forEach(function(r,i){r.classList.toggle('fit',i===n)});
    var left=3-['who','job','pay'].filter(function(k){return ans[k]}).length;
    if(n<0){out.innerHTML='';out.textContent=left===3?'Three taps and we will point at one.':left+(left===1?' tap':' taps')+' to go.';go.hidden=true;return}
    out.innerHTML='<b></b> ';out.firstChild.textContent='Best fit: '+P[n][0]+'.';out.appendChild(document.createTextNode(' '+P[n][2]));go.hidden=false;
  }
  $$('button[data-k]',pk).forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-k');ans[k]=b.textContent;$$('button[data-k="'+k+'"]',pk).forEach(function(o){o.setAttribute('aria-pressed',o===b)});show()})});
  go.addEventListener('click',function(){var n=pick(),i=P[n][1];if(n===1&&ans.job==='Sell products online')i='WordPress or Shopify build';
    toForm('Path picker: '+P[n][0]+'.\nWho builds it: '+ans.who+'.\nMain job: '+ans.job+'.\nHow I want to pay: '+ans.pay+'.',i)});
  show();
}

/* ---- seven fixes on one phone ---- */
var fx=$('#fixes');
if(fx){
  var ph=$('.fx-phone',fx),rows=$$('.mistake',fx),n=$('.fx-n',fx),all=$('.fx-all',fx),ask=$('.fx-ask',fx);
  function paint(){var c=0;rows.forEach(function(r,i){var on=r.classList.contains('on');if(on)c++;ph.classList.toggle('f'+(i+1),on)});n.textContent=c+' of 7 fixed';all.textContent=c===7?'Break it again':'Fix all 7';ph.classList.toggle('all',c===7)}
  rows.forEach(function(r){var b=$('h3 button',r);b.addEventListener('click',function(){var on=r.classList.toggle('on');b.setAttribute('aria-expanded',on);paint()})});
  all.addEventListener('click',function(){var on=!rows.every(function(r){return r.classList.contains('on')});rows.forEach(function(r,i){setTimeout(function(){r.classList.toggle('on',on);$('h3 button',r).setAttribute('aria-expanded',on);paint()},on?i*130:0)})});
  ask.addEventListener('click',function(){var t=rows.filter(function(r){return r.classList.contains('on')}).map(function(r){return'- '+$('h3 button',r).textContent.trim()});toForm('Please check my website for'+(t.length?' these:\n'+t.join('\n'):' all seven of the common mistakes on your home page.'),'Website redesign')});
  rows.forEach(function(r){r.classList.remove('on');$('h3 button',r).setAttribute('aria-expanded','false')});rows[0].classList.add('on');$('h3 button',rows[0]).setAttribute('aria-expanded','true');fx.classList.add('js');paint();
}
})();
