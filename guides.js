/* Repair-or-rebuild check, license line builder, maintenance checklist and sales tax split. Runs in the browser; sends nothing. */
(function(){
'use strict';
var d=document;
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function copy(text,btn){
  function done(){var t=btn.textContent;btn.textContent='Copied';setTimeout(function(){btn.textContent=t},1600)}
  function old(){var ta=d.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.top='-1000px';d.body.appendChild(ta);ta.select();try{if(d.execCommand('copy'))done()}catch(e){}d.body.removeChild(ta)}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(done,old);else old();
}

/* 1. repair or rebuild */
var rb=$('#rebuild');
if(rb){
  var rtxt='';
  var rdraw=function(){
    var on=$$('input[name=rq]:checked',rb),s=on.filter(function(i){return i.value==='s'}).length,r=on.length-s,t,b;
    if(!on.length){$('#rbout',rb).innerHTML='<p style="margin:0"><b>Tick anything that applies.</b> If nothing does, keep the site and spend the money on something else.</p>';rtxt='';return}
    if(s>=3){t='This looks like a rebuild';b='Three or more structural problems usually cost more to patch than to replace. Keep your domain, your best pages and their addresses.'}
    else if(s){t='A partial redesign may be enough';b='Fix the structural problem first, then redo the home page and your main service pages. Get a price for that before anyone quotes a full rebuild.'}
    else{t='You likely need repairs, not a redesign';b='Nothing here calls for starting over. Work through the items you ticked, broken forms first, then see whether the calls change.'}
    $('#rbout',rb).innerHTML='<div class="big" style="font-size:clamp(24px,3.2vw,34px)">'+t+'</div><p style="margin:10px 0 0">'+b+'</p><p class="note" style="margin:10px 0 0">Structural: '+s+' of 5. Repairs: '+r+' of 5.</p>';
    rtxt='Repair-or-rebuild check: '+t+' (structural '+s+' of 5, repairs '+r+' of 5)\n- '+on.map(function(i){return i.parentNode.textContent.trim()}).join('\n- ')+'\n\nMy web address: ';
  };
  rb.addEventListener('change',rdraw);rdraw();
  $('#rbsend').addEventListener('click',function(){window.CS.toForm(rtxt,'Website redesign')});
}

/* 2. license line builder */
var lc=$('#license');
if(lc){
  var T={
    roof:['roofing contractor','PPRBD Specialty (D) license','Roofing is listed as single-trade Specialty work. Check that your license names roofing.'],
    side:['exterior contractor','PPRBD Specialty (D) license','Siding, stucco and masonry are separate single trades. List only the ones on your license.'],
    hvac:['residential heating and cooling contractor','PPRBD Mechanical license','H-B covers gas piping and HVAC in one- and two-family homes. Swap in your exact class.'],
    hvacs:['heating and cooling service','PPRBD Mechanical license','H-C-3 covers maintenance, repair and replacement on existing home systems. Avoid wording that suggests all-new installs if that is your class.'],
    elec:['electrical contractor','Colorado electrical contractor license','Electrical contractors hold the state license and register with the department. Show the state number.'],
    plumb:['plumbing contractor','Colorado plumbing license','A state master plumber\'s license holder registered with the department can pull permits. Show the state number.'],
    home:['home builder','PPRBD Home Builder (C) license','C covers one- and two-family homes up to three stories, plus some small multifamily. A and B contractors should name their own class.'],
    remod:['remodeling contractor','PPRBD Maintenance and Remodeling (E) license','E covers decks, fences, sheds and nonstructural interior work. Do not advertise structural work under it.'],
    sign:['sign contractor','PPRBD Sign license','D-5A covers all signs under the code. D-6B leaves out electric signs and free-standing signs over 20 feet.'],
    other:['contractor','PPRBD license','We did not map this trade. Ask the department whether it needs a license before you write that it has one, or that it does not need one.']
  },line='';
  var ldraw=function(){
    var n=$('#lcname').value.trim(),k=$('#lctrade').value,num=$('#lcnum').value.trim(),a=$('#lcarea').value.trim(),t=T[k];
    line=(n||'Your Business Name')+', '+t[0]+(a?' serving '+a:'')+'. '+t[1]+' #'+(num||'00000')+'.';
    var todo=[t[2],'Use the business name exactly as it appears on the license.','Put the line in the footer and on the contact page as text, not inside an image.','Look yourself up the way a homeowner would, and make sure the record matches.'];
    if(!num)todo.unshift('Add your real number. Do not publish the placeholder.');
    $('#lcout').innerHTML='<div class="x-capcard">'+esc(line)+'</div><ul style="margin:14px 0 0;padding-left:1.2em">'+todo.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  };
  lc.addEventListener('input',ldraw);lc.addEventListener('change',ldraw);ldraw();
  $('#lccopy').addEventListener('click',function(){copy(line,this)});
}

/* 3. maintenance checklist */
var mt=$('#maint');
if(mt){
  var NAME={wp:'WordPress',shop:'Shopify',code:'Custom-coded',diy:'DIY builder'},mtxt='';
  var P={
    wp:{m:[['Back up, then update WordPress, the theme and plugins',1],['Delete plugins and logins nobody uses',1]],q:[['Restore a backup to a test copy to prove it works',1],['Check for plugins that have stopped getting updates',1]],y:[['Ask whether each paid plugin still earns its fee',0]]},
    shop:{m:[['Remove apps you stopped using',0],['Check for new app permissions or price changes',0]],q:[['Review staff accounts and permissions',0]],y:[['Compare your plan and app fees with what you use',0]]},
    code:{m:[['Skim the main pages for errors or missing images',0]],q:[['Check that outside scripts, maps and fonts still load',1]],y:[['Have a developer review the code and form handling',1]]},
    diy:{m:[['Check that recent edits look right on a phone',0]],q:[['Save a copy of your text and photos somewhere else',0]],y:[['Compare your plan with what you use',0]]}
  },X={
    form:{m:[['Send a TEST message through every form and confirm it arrives',0]],q:[],y:[]},
    sell:{m:[['Place a test order and refund it',0],['Check stock, prices and shipping rates',0]],q:[['Check that tax settings match current rates',0]],y:[['Reread your shipping and return policies',0]]},
    book:{m:[['Book and cancel a test appointment',0]],q:[['Check that the calendar matches real staff and hours',0]],y:[]},
    season:{m:[],q:[['Change hours on the site and on Google the same day',0],['Swap the home page offer for the coming season',0]],y:[]}
  };
  var mdraw=function(){
    var p=($('input[name=mp]:checked',mt)||{value:'wp'}).value,f=$$('input[name=mf]:checked',mt).map(function(i){return i.value});
    var L={m:[['Tap your own phone number on a phone',0],['Read the first screen for anything no longer true',0]].concat(P[p].m),q:[['Run a speed test and write down the score',0],['Search your business name and fix wrong details',0]].concat(P[p].q),y:[['Check who owns the domain, when it expires and which card pays',0],['Replace old photos and staff',0]].concat(P[p].y)};
    f.forEach(function(k){['m','q','y'].forEach(function(z){L[z]=L[z].concat(X[k][z])})});
    var H=[['m','Every month'],['q','Every three months'],['y','Once a year']];
    $('#mtout').innerHTML=H.map(function(h){return '<h3>'+h[1]+'</h3><ul>'+L[h[0]].map(function(x){return '<li>'+esc(x[0])+' <span class="x-pill'+(x[1]?' bad':' ok')+'" style="padding:1px 8px;font-size:13px;margin:0">'+(x[1]?'Hand off':'You')+'</span></li>'}).join('')+'</ul>'}).join('');
    mtxt='Website maintenance checklist ('+NAME[p]+')\n'+H.map(function(h){return '\n'+h[1]+'\n'+L[h[0]].map(function(x){return '[ ] '+x[0]+(x[1]?' (hand off)':'')}).join('\n')}).join('\n');
  };
  mt.addEventListener('change',mdraw);mdraw();
  $('#mtcopy').addEventListener('click',function(){copy(mtxt,this)});
  $('#mtsend').addEventListener('click',function(){window.CS.toForm('My web address: \nWhat worries me: \n\n'+mtxt,'Something else')});
}

/* 4. sales tax split, City of Colorado Springs rates read 2026-12-24 */
var tx=$('#taxsplit');
if(tx){
  var R=[['City of Colorado Springs','City collects',307],['State of Colorado','State collects',290],['El Paso County','State collects',123],['Transportation authority','State collects',100]];
  var usd=function(c){return '$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
  var tdraw=function(){
    var v=parseFloat($('#txamt').value);
    if(!(v>=0)||v>1e8){$('#txout').innerHTML='<p style="margin:0">Enter an amount of zero or more.</p>';return}
    var c=Math.round(v*100),a=R.map(function(r){return Math.round(c*r[2]/10000)}),st=a[1]+a[2]+a[3];
    $('#txout').innerHTML='<div class="grid g2"><div><span class="src">Report to the city</span><div class="big">'+usd(a[0])+'</div></div><div><span class="src">Report to the state</span><div class="big">'+usd(st)+'</div></div></div><p style="margin:14px 0 0"><b>Total tax: '+usd(a[0]+st)+'.</b> State '+usd(a[1])+', county '+usd(a[2])+', transportation '+usd(a[3])+'.</p>';
  };
  $('#txamt').addEventListener('input',tdraw);tdraw();
}
})();
