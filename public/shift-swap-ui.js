/* ตารางเวร: ยกเวรให้ผู้อื่น แลกเวร และจำนวนพยาบาลเฉพาะทาง */
(function(){
"use strict";
function bind(ctx){
var L=window.ShiftSwapLogic;
var staff=[],me=-1,S=null,engine=null,day=1,code="",result=null;
var month=ctx.month(),active=false,notice="",returnFocus=null;
var state={tab:"cover",selected:{cover:0,swap:0},offers:{}};
var days=["วันอาทิตย์","วันจันทร์","วันอังคาร","วันพุธ","วันพฤหัสบดี","วันศุกร์","วันเสาร์"];
var MS=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
var MF=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
function ms(){return MS[+month.slice(5,7)-1];}
function monthTitle(){return MF[+month.slice(5,7)-1]+" "+(+month.slice(0,4)+543);}
function refresh(){
 staff=ctx.staff();me=ctx.me();month=ctx.month();
 S=window.SpecialtyRoster.create(staff);
 engine=L.create({staff:staff,month:month,refer:ctx.refer,meetings:ctx.meetings(),now:new Date(),config:{allowAfternoonThenNight:false}});
}
function role(){return staff[me]?ctx.role(staff[me].cat):"";}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function specialtyIcon(t,extra){
 var label=t==="stroke"?"พยาบาลเฉพาะทางโรคหลอดเลือดสมอง":"พยาบาลเฉพาะทางผู้ป่วยวิกฤต";
 var shapes=t==="stroke"
  ? '<path d="M12 5.2C12 2.6 8.5 2 7.3 4.1c-.4.7-.5 1.2-.5 1.7-2.8-.5-4.4 2-3.2 4.1-2.4 1-2.4 4.3-.4 5.3-.5 2.6 1.4 4.5 3.7 4.1 1.1 2.3 4.1 2.4 5.1.3V5.2Z"/><path d="M12 5.2c0-2.6 3.5-3.2 4.7-1.1.4.7.5 1.2.5 1.7 2.8-.5 4.4 2 3.2 4.1 2.4 1 2.4 4.3.4 5.3.5 2.6-1.4 4.5-3.7 4.1-1.1 2.3-4.1 2.4-5.1.3"/><path d="M7.2 8.1c-.2 1.7.8 2.8 2.1 2.8M6.5 15.1c.1-1.7 1.3-2.5 2.8-2.3M16.8 8.1c.2 1.7-.8 2.8-2.1 2.8m2.8 7c-.1-1.7-1.3-2.5-2.8-2.3"/>'
  : '<path d="M20.5 5.8C18.2 3.2 14.7 3.6 12 6.4 9.3 3.6 5.8 3.2 3.5 5.8c-3 3.4-.6 7.4 1.8 9.8L12 21l6.7-5.4c2.4-2.4 4.8-6.4 1.8-9.8Z"/><path d="M2.5 12h5l1.7-3.2 3 6.5 2.2-4.1 1.5 1.8h5.6"/>';
 return '<span class="ss-specialty '+t+(extra?" "+extra:"")+'" role="img" title="'+label+'" aria-label="'+label+'"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><title>'+label+'</title>'+shapes+'</svg></span>';
}
function chip(i){var t=S.type(i);return t?specialtyIcon(t):"";}
function breakdown(c){
 return '<span class="ss-breakdown">'
 +'<span class="ss-part stroke'+(c.stroke===0?" none":"")+'">'+specialtyIcon("stroke")+'<span>'+c.stroke+'</span></span>'
 +'<span class="ss-part critical'+(c.critical===0?" none":"")+'">'+specialtyIcon("critical")+'<span>'+c.critical+'</span></span></span>';
}
function avatar(i,size){
 return ctx.avatar(staff[i].name,size,"ss-avatar");
}
function cls(c){
 var b=L.base(c);
 if(/^\(.*\)$/.test(c||""))return "c-ot";
 return b==="ด"||b==="ดs"?"c-d":b==="ช"?"c-m":b==="บ"?"c-a":b==="ปช"?"c-mt":b==="พัก"?"c-lv":(b==="ชF"||b==="ช*")?"c-fl":"c-o";
}
function badge(c){
 if(!c)return '<span class="ss-muted">–</span>';
 return L.parts(c).map(function(p){return '<span class="nr-mc ss-code '+cls(p)+(L.base(p)==="ดs"?" ss-supervisor":"")+'">'+esc(L.base(p)==="ดs"?"ดึก Supervisor":p)+'</span>';}).join("");
}
function time(c){var h=L.HOURS[L.base(c)];return String(h[0]).padStart(2,"0")+":00–"+String(h[1]).padStart(2,"0")+":00";}
function title(c){return "เวร"+L.NAMES[L.base(c)]+(/^\(.*\)$/.test(c)?" (ล่วงเวลา)":"");}
function weekday(d){return days[new Date(Date.UTC(+month.slice(0,4),+month.slice(5,7)-1,d)).getUTCDay()];}
function details(c){return "เฉพาะทางรวม "+c.total+" คน · พยาบาลเฉพาะทางโรคหลอดเลือดสมอง "+c.stroke+" คน · พยาบาลเฉพาะทางผู้ป่วยวิกฤต "+c.critical+" คน"+(c.names.length?"\n"+c.names.join("\n"):"");}

function impactHtml(impacts){
 var bad=impacts.filter(function(x){return x.after.total===0;});
 var stroke=impacts.filter(function(x){return x.after.total>0&&x.strokeBecomesZero;});
 var warning="",type="";
 if(bad.length){
   type=" danger";
   warning='<div class="ss-warning">⚠ '+bad.map(function(x){return titleShort(x.shift)+" "+x.day+" ม.ค.";}).join(", ")+" จะไม่มีพยาบาลเฉพาะทาง</div>";
 }else if(stroke.length){
   type=" caution";
   warning='<div class="ss-warning">⚠ '+stroke.map(function(x){return titleShort(x.shift)+" "+x.day+" ม.ค.";}).join(", ")+" ไม่เหลือพยาบาลเฉพาะทางโรคหลอดเลือดสมอง (ยังมีพยาบาลเฉพาะทางผู้ป่วยวิกฤต)</div>";
 }
 return '<div class="ss-impact ss-impact-icons'+type+'">'+warning+impacts.map(function(x){
   var tip=titleShort(x.shift)+" "+x.day+" ม.ค.\nก่อนเปลี่ยน: "+details(x.before)+"\nหลังเปลี่ยน: "+details(x.after);
   return '<span class="ss-impact-day" title="'+esc(tip)+'"><span class="ss-impact-date">'+x.shift+" "+x.day+' ม.ค.</span>'+breakdown(x.after)+'</span>';
 }).join("")+'</div>';
}
function titleShort(s){return "เวร"+L.NAMES[s];}

function chosenOffer(p){
 var k=state.offers[p.idx]||0;
 return p.offers[Math.min(k,p.offers.length-1)];
}
function card(p,n){
 var selected=state.selected[state.tab]===n;
 var sw=state.tab==="swap";
 var offer=sw?chosenOffer(p):null;
 var im=S.impact(me,p.idx,result.given,offer?offer.receive:null);
 var h='<div class="ss-card '+(selected?"selected ":"")+(sw?"swap":"")+'" data-pick="'+n+'" role="button" tabindex="0" aria-pressed="'+selected+'">';
 h+='<div class="ss-person">'+avatar(p.idx,42)+'<div class="ss-person-text"><div class="ss-name-line"><b>'+esc(p.name)+'</b>'+chip(p.idx)+'</div><div class="ss-person-sub"><span>'+day+' ม.ค. '+badge(p.current)+'</span><span class="ss-dot">·</span><span>เดือนนี้ <b>'+p.total+'</b> เวร</span></div></div><span class="ss-radio">'+(selected?"✓":"")+'</span></div>';
 if(!sw){
   h+='<div class="ss-eligible"><span class="ss-ok">✓</span><span>ว่างวันนี้ · '+esc(p.rule)+'</span></div>';
   h+='<div class="ss-adjacent"><span>'+(day>1?(day-1)+" ม.ค.":"วันก่อนหน้า")+' '+badge(p.previous)+'</span><i>→</i><span class="ss-after-label">รับเวร '+badge(code)+'</span><i>→</i><span>'+(day<engine.days?(day+1)+" ม.ค.":"วันถัดไป")+' '+badge(p.next)+'</span></div>';
 }else{
   h+='<div class="ss-pair"><span><small>คุณให้</small>'+badge(offer.give.code)+'<b>'+offer.give.day+' ม.ค.</b></span><em>⇄</em><span><small>รับของเขา</small>'+badge(offer.receive.code)+'<b>'+offer.receive.day+' ม.ค.</b></span></div>';
   h+='<div class="ss-eligible"><span class="ss-ok">✓</span><span>ทั้งสองฝ่ายว่าง · '+(offer.theirRule!==offer.myRule?"ทั้งสองเวรผ่านเกณฑ์เวลาพัก":esc(offer.myRule))+'</span></div>';
   if(p.offers.length>1){
     h+='<div class="ss-options"><small>เลือกคู่แลก</small>'+p.offers.map(function(o,k){
       var active=o===offer;
       return '<button type="button" class="'+(active?"on":"")+'" data-offer="'+k+'" data-person="'+p.idx+'">'+badge(o.receive.code)+o.receive.day+' ม.ค.</button>';
     }).join("")+'</div>';
   }
 }
 h+=impactHtml(im)+'</div>';
 return h;
}

function render(){
 var old=document.getElementById("ssSwapHost");
 var prevList=old&&old.querySelector(".ss-list");
 var scroll=prevList?prevList.scrollTop:0;
 if(old)old.remove();
 if(!active)return;
 var host=document.createElement("div");host.id="ssSwapHost";host.className="nr-modalhost nb-dark";
 var list=result?result[state.tab]:[],sw=state.tab==="swap";
if(notice){
 host.innerHTML='<div class="ss-overlay"><section class="ss-panel ss-notice" role="dialog" aria-modal="true" aria-label="ข้อมูลเวร" tabindex="-1"><header class="ss-head"><div class="ss-title"><h2>'+esc(noticeTitle)+'</h2><p>'+esc(noticeDate)+'</p></div><button type="button" class="ss-close" data-close aria-label="ปิด">×</button></header><p class="ss-notice-text">'+esc(notice)+'</p></section></div>';
 localize(host);document.body.appendChild(host);return;
}
 var selected=list[state.selected[state.tab]];
 var sp=S.count(day,L.base(code));
 var excluded=result.excluded.filter(function(x){return x.current==="off";});
 var h='<div class="ss-overlay"><section class="ss-panel" role="dialog" aria-modal="true" aria-label="แลกเวรหรือให้ขึ้นเวรแทน">';
 h+='<header class="ss-head"><div class="ss-head-icon"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/></svg></div><div class="ss-title"><h2>หาคนขึ้นเวรแทน / แลกเวร</h2><p>ตารางเวรจริง · '+esc(monthTitle())+'</p></div><button type="button" class="ss-close" data-close aria-label="ปิด">×</button></header>';
 h+='<div class="ss-selected-shift"><div class="ss-me">'+avatar(me,44)+'<div><div class="ss-name-line"><b>'+esc(staff[me].name)+'</b>'+chip(me)+'</div><p>'+esc(role())+' · เดือนนี้ '+engine.totalOf(me)+' เวร</p></div></div><div class="ss-shift"><div class="ss-big '+cls(code)+'">'+esc(L.base(code))+'</div><div><b>'+title(code)+' · '+day+' '+ms()+' '+(+month.slice(0,4)+543)+'</b><p>'+weekday(day)+' · '+time(code)+' น.</p></div></div></div>';
 h+='<div class="ss-tabs" role="tablist"><button type="button" role="tab" aria-selected="'+!sw+'" class="'+(!sw?"on":"")+'" data-tab="cover">ยกเวรให้ได้ <span>'+result.cover.length+'</span></button><button type="button" role="tab" aria-selected="'+sw+'" class="'+(sw?"on":"")+'" data-tab="swap">แลกเวรได้ <span>'+result.swap.length+'</span></button></div>';
 h+='<div class="ss-listmeta"><span><b>'+esc(role())+'</b> · '+(sw?"แลกคนละ 1 เวร":"ว่างวันที่ "+day+" ม.ค. และเวลาไม่ขัดกัน")+'</span><span class="ss-sort">↓ <span class="ss-sort-full">เรียงจากเวรน้อยไปมาก</span><span class="ss-sort-short">เวรน้อยก่อน</span></span></div>';
 h+='<div class="ss-list" role="tabpanel">'+(list.length?list.map(card).join(""):'<p>ไม่พบผู้ที่รับเวรได้ตามเกณฑ์</p>')+'</div>';
 h+='<div class="ss-legend"><div class="ss-legend-title"><b>เกณฑ์การคัดเลือก</b><span>ดึก 00–08 · เช้า 08–16 · บ่าย 16–24 น.</span></div><div class="ss-rules"><div><b class="no">ไม่ได้</b><span>ดึก → เช้า · บ่าย → ดึกวันถัดไป · ทำงานต่อเนื่อง 24 ชม.</span></div><div><b class="yes">ได้</b><span>ดึก → บ่ายวันเดียวกัน · เช้า → ดึกวันถัดไป (พัก 8 ชม.)</span></div></div><div class="ss-picker-specialties"><span>'+specialtyIcon("stroke")+'โรคหลอดเลือดสมอง</span><span>'+specialtyIcon("critical")+'ผู้ป่วยวิกฤต</span><small>จำนวนในรายชื่อ = หลังเปลี่ยนเวร</small></div><p>เฉพาะตำแหน่งเดียวกันที่ว่าง · ไม่รวมลาพัก ประชุม และดึก Supervisor'+(excluded.length?' · ตัดออก '+excluded.length+' คน':'')+'</p></div>';
 h+='<footer class="ss-footer"><div class="ss-foot-summary">';
 if(selected){
   var o=sw?chosenOffer(selected):null;
   h+='<small>'+(sw?"แลกเวรกับ":"ขอให้ขึ้นแทน")+'</small><b>'+esc(selected.name)+'</b>';
   if(o)h+='<span>'+L.base(o.give.code)+' '+o.give.day+' ม.ค. ⇄ '+L.base(o.receive.code)+' '+o.receive.day+' ม.ค.</span>';
   else h+='<span>'+title(code)+' '+day+' ม.ค.</span>';
 }
 h+='</div><button type="button" class="ss-send" data-send '+(selected?"":"disabled")+'>คัดลอกข้อความขอแลก/แทนเวร <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button></footer><p class="ss-copy-note">คัดลอกข้อความแล้วส่งให้ผู้รับเวรได้เลย ตารางเวรจะยังไม่เปลี่ยนแปลง</p><div class="ss-toast" role="status" aria-live="polite" hidden></div></section></div>';
 host.innerHTML=h;localize(host);document.body.appendChild(host);
 host.querySelector(".ss-list").scrollTop=scroll;
}

function localizeText(t){return String(t).replace(/ม\.ค\./g,ms());}
function localize(root){
 if(!root)return;
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;
 while((n=w.nextNode()))if(n.nodeValue.indexOf("ม.ค.")!==-1)n.nodeValue=localizeText(n.nodeValue);
 [root].concat(Array.from(root.querySelectorAll("[title],[aria-label]"))).forEach(function(el){
   if(!el.getAttribute)return;
   ["title","aria-label"].forEach(function(k){var v=el.getAttribute(k);if(v&&v.indexOf("ม.ค.")!==-1)el.setAttribute(k,localizeText(v));});
 });
}

var noticeTitle="",noticeDate="";
function close(restore){
 var old=document.getElementById("ssSwapHost");
 if(old)old.remove();
 document.querySelectorAll(".nr-matrix td.ss-tapped").forEach(function(td){td.classList.remove("ss-tapped");});
 var was=active;active=false;notice="";
 if(restore!==false&&was&&returnFocus){
   var target=returnFocus.isConnected?returnFocus:null;
   if(!target&&returnKey)target=document.querySelector(returnKey);
   if(target)target.focus({preventScroll:true});
 }
 if(!active)returnFocus=null;
}
var returnKey="";
function showNotice(t,d,msg){
 returnFocus=document.activeElement;active=true;
 noticeTitle=t;noticeDate=d;notice=msg;render();focusDialog();
}
function focusDialog(){
 var x=document.querySelector("#ssSwapHost .ss-close");
 if(x)x.focus({preventScroll:true});
}
function open(i,d,c){
 if(!ctx.allowed())return;
 refresh();
 if(me<0||i!==me)return;
 day=Number(d);code=c;
 returnKey='[data-ss-day="'+day+'"][data-ss-idx="'+i+'"][data-ss-code="'+c+'"]';
 returnFocus=document.activeElement;
 result=engine.find(me,day,code);
 state={tab:"cover",selected:{cover:0,swap:0},offers:{}};
 active=true;notice="";
 if(result.error){
   noticeTitle=L.base(c)==="ดs"?"เวรดึก Supervisor":"ไม่สามารถเปลี่ยนเวรนี้ได้";
   noticeDate=day+" "+monthTitle()+" · "+staff[i].name;
   notice=result.error;
   var reason=result.error;result=null;notice=reason;
 }
 render();focusDialog();
 var btn=document.querySelector(returnKey);
 if(btn&&btn.closest("td"))btn.closest("td").classList.add("ss-tapped");
 function unused(){}
}
function isPast(d,c){
 if(!L.isShift(c))return false;
 var hrs=L.HOURS[L.base(c)];
 var start=Date.parse(month+"-"+String(d).padStart(2,"0")+"T00:00:00Z")-7*3600000+hrs[0]*3600000;
 return start<=Date.now();
}
function cell(c,i,d,own){
 var label=c;
 var base=L.base(c);
 var style=ctx.codeClass(c)+(ctx.isOt(c)?" ot":"");
 if(base==="ดs"){
   return '<span class="nr-mc ss-supervisor '+style+'" role="button" tabindex="0" data-ss-supervisor="1" data-ss-idx="'+i+'" data-ss-day="'+d+'" title="ดึก Supervisor · เวร Supervisor ของโรงพยาบาล 00:00–08:00" aria-label="'+esc(d+" "+ms()+" ดึก Supervisor")+'">ดึก <span>Supervisor</span></span>';
 }
 if(own&&L.isShift(c)){
   return '<button type="button" class="nr-mc ss-own '+style+(isPast(d,c)?" past":"")+'" data-ss-idx="'+i+'" data-ss-day="'+d+'" data-ss-code="'+esc(c)+'" title="แตะเพื่อหายกเวรหรือแลกเวร" aria-label="'+esc("เวรของฉัน "+c+" "+d+" "+ms()+" หาคนขึ้นแทนหรือแลกเวร")+'">'+esc(label)+'</button>';
 }
 return '<span class="nr-mc '+style+'">'+esc(c)+'</span>';
}
function footer(){
 var html='<tfoot class="ss-summary">';
 ["ช","บ","ด"].forEach(function(sh,k){
   html+='<tr><th class="nm"><div class="ss-sumlabel"><span class="nr-mc '+cls(sh)+'">'+sh+'</span><span>เฉพาะทาง · เวร'+L.NAMES[sh]+'</span><span class="ss-labelicons">'+specialtyIcon("stroke")+specialtyIcon("critical")+'</span></div></th>';
   for(var d=1;d<=engine.days;d++){
     var c=S.count(d,sh);
     var tip=d+" "+ms()+" · เวร"+L.NAMES[sh]+"\n"+details(c);
     html+='<td class="'+(c.total===0?"ss-zero":"")+'" title="'+esc(tip)+'"><button type="button" class="ss-count" data-sp-day="'+d+'" data-sp-shift="'+sh+'" aria-label="'+esc(tip)+' · รวม '+c.total+' คน">'+breakdown(c)+'</button></td>';
   }
   html+='<td colspan="3" class="ss-sumextra">'+(k===1?"ทุกตำแหน่ง":"")+'</td></tr>';
 });
 return html+'</tfoot>';
}
function legend(){
 var counts={stroke:0,critical:0};
 staff.forEach(function(s,i){var t=S.type(i);if(t)counts[t]++;});
 return '<div class="ss-tablelegend"><span><b>พยาบาลเฉพาะทางรวม</b></span><span>'+specialtyIcon("stroke")+'โรคหลอดเลือดสมอง '+counts.stroke+' คน</span><span>'+specialtyIcon("critical")+'ผู้ป่วยวิกฤต '+counts.critical+' คน</span><span><i class="ss-zero-demo">0</i> ไม่มีพยาบาลเฉพาะทางรวม</span><span>ดึก Supervisor = เวร Supervisor โรงพยาบาล (ไม่นับรวม)</span>'+(me>=0?'<span>แตะเวรของตนเองเพื่อยกเวรหรือแลกเวร</span>':'')+'<span class="ss-tapnote" role="status" aria-live="polite">แตะยอดรายเวรเพื่อดูรายชื่อ</span></div>';
}
function measureFooter(){
 var matrix=document.querySelector('.nr-matrix');localize(matrix);
 document.querySelectorAll(".nr-matrix .ss-summary").forEach(function(f){
   var rows=Array.from(f.rows),bottom=0;
   for(var k=rows.length-1;k>=0;k--){
     Array.from(rows[k].children).forEach(function(c){c.style.bottom=bottom+"px";});
     bottom+=rows[k].getBoundingClientRect().height;
   }
 });
}
function requestText(){
 var list=result[state.tab],p=list[state.selected[state.tab]];
 if(!p)return "";
 var sw=state.tab==="swap";
 var text="ถึง "+p.name+"\n"+staff[me].name+(sw?" ขอแลกเวรครับ/ค่ะ\n":" ขอให้ช่วยขึ้นเวรแทนครับ/ค่ะ\n");
 text="ถึง "+p.name+"\n"+staff[me].name+(sw?" ขอแลกเวร\n":" ขอให้ช่วยขึ้นเวรแทน\n");
 text+="เวรของฉัน: "+title(code)+" วันที่ "+day+" "+monthTitle()+" ("+time(code)+" น.)";
 if(sw){
   var o=chosenOffer(p);
   text+="\nรับเวรของคุณ: "+title(o.receive.code)+" วันที่ "+o.receive.day+" "+monthTitle()+" ("+time(o.receive.code)+" น.)";
 }
 return text;
}
function toast(msg){
 var t=document.querySelector("#ssSwapHost .ss-toast");
 if(t){t.textContent=msg;t.hidden=false;}
}
function copyRequest(){
 var selected=result[state.tab][state.selected[state.tab]];
 if(!selected)return;
 // ตรวจซ้ำเพื่อป้องกันกรณีเวรเริ่มแล้วระหว่างเปิดแผง
 var fresh=L.create({staff:ctx.staff(),month:ctx.month(),refer:ctx.refer,meetings:ctx.meetings(),now:new Date(),config:{allowAfternoonThenNight:false}}).find(me,day,code);
 var current=fresh.error?null:fresh[state.tab].find(function(p){return p.idx===selected.idx;});
 var valid=!!current;
 if(valid&&state.tab==="swap"){
   var o=chosenOffer(selected);
   valid=current.offers.some(function(x){return x.receive.day===o.receive.day&&x.receive.code===o.receive.code;});
 }
 if(!valid){toast(fresh.error||"ข้อมูลเวรเปลี่ยนแล้ว กรุณาปิดแล้วเปิดเมนูอีกครั้ง");return;}
 var text=requestText();
 function fallback(){
   var area=document.createElement("textarea");area.value=text;area.setAttribute("readonly","");
   area.style.position="fixed";area.style.opacity="0";
   var panel=document.querySelector("#ssSwapHost .ss-panel");if(!panel)return;
   panel.appendChild(area);area.select();
   var ok=false;try{ok=document.execCommand("copy");}catch(e){}
   area.remove();
   if(ok)toast("คัดลอกข้อความแล้ว นำไปส่งให้ผู้รับเวรได้เลย");
   else{
     var manual=document.createElement("textarea");manual.className="ss-manual";manual.readOnly=true;manual.value=text;
     manual.setAttribute("aria-label","ข้อความขอแลกหรือแทนเวร");
     panel.appendChild(manual);manual.focus();manual.select();
     toast("กรุณาคัดลอกข้อความจากช่องนี้");
   }
 }
 if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(text).then(function(){toast("คัดลอกข้อความแล้ว นำไปส่งให้ผู้รับเวรได้เลย");},fallback);
 }else fallback();
}
document.addEventListener("click",function(e){
 if(!e.target.closest)return;
 var own=e.target.closest("[data-ss-code]");
 var sup=e.target.closest("[data-ss-supervisor]");
 var sp=e.target.closest("[data-sp-day]");
 var inside=e.target.closest("#ssSwapHost");
 if(!own&&!sup&&!sp&&!inside)return;
 if(!ctx.allowed()){close(false);return;}
 if(own){open(+own.dataset.ssIdx,+own.dataset.ssDay,own.dataset.ssCode);return;}
 if(sup){
   refresh();var i=+sup.dataset.ssIdx;
   showNotice("เวรดึก Supervisor",(+sup.dataset.ssDay)+" "+monthTitle()+" · "+staff[i].name,
     "เวรดึก Supervisor ของโรงพยาบาล เวลา 00:00–08:00 น.\nไม่นับรวมในจำนวนพยาบาลเฉพาะทางของหอผู้ป่วย และส่งต่อหรือแลกผ่านเมนูนี้ไม่ได้ แต่ยังนับในการตรวจเวรติดกัน");
   return;
 }
 if(sp){
   refresh();var c=S.count(+sp.dataset.spDay,sp.dataset.spShift);
   showNotice("พยาบาลเฉพาะทางรวม "+c.total+" คน",(+sp.dataset.spDay)+" "+monthTitle()+" · เวร"+L.NAMES[sp.dataset.spShift],details(c));
   return;
 }
 if(e.target.closest("[data-close]")||e.target.classList.contains("ss-overlay")){close();return;}
 var tab=e.target.closest("[data-tab]");
 if(tab){state.tab=tab.dataset.tab;render();document.querySelector("#ssSwapHost .ss-list").scrollTop=0;var nb=document.querySelector('#ssSwapHost [data-tab="'+state.tab+'"]');if(nb)nb.focus({preventScroll:true});return;}
 var opt=e.target.closest("[data-offer]");
 if(opt){
   var person=+opt.dataset.person;state.offers[person]=+opt.dataset.offer;
   state.selected.swap=result.swap.findIndex(function(p){return p.idx===person;});
   var oi=state.selected.swap,ok=state.offers[person];render();
   var ob=document.querySelector('#ssSwapHost [data-person="'+person+'"][data-offer="'+ok+'"]');if(ob)ob.focus({preventScroll:true});
   return;
 }
 var pick=e.target.closest("[data-pick]");
 if(pick){state.selected[state.tab]=+pick.dataset.pick;render();var pc=document.querySelector('#ssSwapHost [data-pick="'+state.selected[state.tab]+'"]');if(pc)pc.focus({preventScroll:true});return;}
 if(e.target.closest("[data-send]"))copyRequest();
});
document.addEventListener("keydown",function(e){
 if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("[data-ss-supervisor],#ssSwapHost [data-pick]")){
   e.preventDefault();e.target.click();return;
 }
 if(!active)return;
 if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();close();return;}
 if(e.key==="Tab"){
   var panel=document.querySelector("#ssSwapHost .ss-panel");if(!panel)return;
   var els=Array.from(panel.querySelectorAll('button:not([disabled]),[tabindex="0"],textarea')).filter(function(x){return x.getClientRects().length;});
   if(!els.length)return;
   var first=els[0],last=els[els.length-1];
   if(e.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){e.preventDefault();first.focus();}
 }
},true);
window.addEventListener("resize",measureFooter);
refresh();
return {
 refresh:refresh,
 isOwn:function(i){me=ctx.me();return me>=0&&me===i;},
 cell:cell,footer:footer,legend:legend,measureFooter:measureFooter,
 icon:function(i){return chip(i);},
 label:function(c){return L.base(c)==="ดs"?"ดึก Supervisor":c;},
 close:close,
 isOpen:function(){return active;}
};
}
window.StrokeShiftSwap={bind:bind};
})();
