
/* พยาบาลเฉพาะทางตามรายชื่อที่ผู้ใช้แจ้ง — ผูกกับชื่อเต็มในตารางเวร */
(function(root,factory){
  "use strict";
  var api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.SpecialtyRoster=api;
})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  var SPECIALTIES={
    "น.ส.วิไลพร คำจันทร์วงศ์":"stroke",
    "น.ส.เอื้ออารีย์ ศรีมุม":"stroke",
    "นางชุติมาพร คำมณี":"stroke",
    "น.ส.ลัดดาวัลย์ มูลมะณี":"stroke",
    "น.ส.ชนนิกานต์ แก้วเรือง":"stroke",
    "น.ส.ปรียา แปลงดี":"stroke",
    "น.ส.ณัฐอร นาสมบัติ":"stroke",
    "น.ส.สุพัตรา กระแสจันทร์":"stroke",
    "น.ส.สุภัทรา หอมหวล":"stroke",
    "นายณัฐวุฒิ รังกลิ่น":"critical"
  };
  var LABELS={stroke:"โรคหลอดเลือดสมอง",critical:"วิกฤต"};
  function base(p){return String(p||"").replace(/^\(|\)$/g,"");}
  function parts(c){return c?String(c).split("/"):[];}
  function create(staff){
    function key(n){return String(n||"").normalize("NFC").replace(/\s+/g,"").replace(/^(นางสาว|น\.ส\.|นาง|นาย)/,"");} 
    function type(i){if(!staff[i]||staff[i].cat!=="RN")return "";var k=key(staff[i].name);var names=Object.keys(SPECIALTIES);for(var j=0;j<names.length;j++)if(key(names[j])===k)return SPECIALTIES[names[j]];return "";}
    function count(day,shift,changes){
      changes=changes||{};
      var out={day:day,shift:shift,total:0,stroke:0,critical:0,names:[]};
      staff.forEach(function(s,i){
        var t=type(i);if(!t)return;
        var key=i+":"+day;
        var c=Object.prototype.hasOwnProperty.call(changes,key)?changes[key]:s.days[day-1];
        // นับเฉพาะเวรในหอผู้ป่วย รวม OT ในวงเล็บ; ไม่นับประชุม ลาพัก Float
        // ดs คือดึก Supervisor ของโรงพยาบาล จึงไม่นับเป็นเวรเฉพาะทางของหอผู้ป่วย
        if(parts(c).some(function(p){return base(p)===shift;})){
          out.total++;out[t]++;out.names.push(s.name);
        }
      });
      return out;
    }
    function remove(c,raw){var p=parts(c),i=p.indexOf(raw);if(i>=0)p.splice(i,1);return p.length?p.join("/"):"off";}
    function impact(me,other,given,receive){
      var ch={};
      ch[me+":"+given.day]=remove(staff[me].days[given.day-1],given.code);
      ch[other+":"+given.day]=receive?staff[other].days[given.day-1]:"";
      ch[other+":"+given.day]=given.code;
      var affected=[{day:given.day,shift:base(given.code)}];
      if(receive){
        ch[other+":"+receive.day]=remove(staff[other].days[receive.day-1],receive.code);
        ch[me+":"+receive.day]=receive.code;
        affected.push({day:receive.day,shift:base(receive.code)});
      }
      return affected.map(function(a){
        var before=count(a.day,a.shift),after=count(a.day,a.shift,ch);
        return {day:a.day,shift:a.shift,before:before,after:after,
          becomesZero:before.total>0&&after.total===0,
          remainsZero:before.total===0&&after.total===0,
          strokeBecomesZero:before.stroke>0&&after.stroke===0};
      });
    }
    return {type:type,count:count,impact:impact};
  }
  return {create:create,SPECIALTIES:SPECIALTIES,LABELS:LABELS};
});
