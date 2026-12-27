// ===== Interactive Orientation Map for Stroke Unit BRH =====
(function () {
  const sec = document.getElementById("orientation-map");
  if (!sec) return;

  const zones = [
  {
    id:1, short:"Zone A", name:"Zone A", th:"โซนเตียงวิกฤต / เฝ้าระวังใกล้ชิด",
    family:{desc:"ทีม A ป่วยหนัก ใส่ท่อช่วยหายใจ (เตียง A1–A20) เตียงด้านหน้าของหอผู้ป่วย มีเครื่องติดตามสัญญาณชีพอยู่ข้างเตียง", bullets:["ล็อค 1, ล็อค 2 และล็อค 3 · เลขเตียง A1–A20 อยู่บนเตียงสีฟ้า","จุดติดต่อ: เคาน์เตอร์พยาบาล (หมายเลข 3)","การเข้าเยี่ยม: ติดต่อเคาน์เตอร์พยาบาลก่อนเข้าเยี่ยม","ข้อควรทราบ: พูดคุยเบา ๆ และไม่แตะอุปกรณ์ข้างเตียง","งดถ่ายรูป และงดสูบบุหรี่","ห้ามชาร์จแบตมือถือข้างเตียง","เยี่ยมได้เตียงละ 2 ท่าน และห้ามนำเด็กเข้ามา"]},
    staff:{desc:"ทีม A ป่วยหนัก ใส่ท่อช่วยหายใจ (เตียง A1–A20) โซนเตียงด้านหน้าของผัง เป็นพื้นที่ดูแลผู้ป่วยวิกฤตที่ต้องเฝ้าระวังใกล้ชิด", bullets:["ล็อค 1, ล็อค 2 และล็อค 3 · เลขเตียง A1–A20 อยู่บนเตียงสีฟ้า","ประเภทเตียง: เตียงวิกฤต / เฝ้าระวังใกล้ชิด","อุปกรณ์สำคัญ: เครื่องติดตามสัญญาณชีพ เสาอุปกรณ์ และอุปกรณ์ช่วยหายใจข้างเตียง","การประสานงาน: รายงานอาการเปลี่ยนแปลงที่ Nurse's Station ทันที"]}
  },
  {
    id:2, short:"Zone B", name:"Zone B", th:"โซนเตียงกึ่งวิกฤต / ฟื้นฟู",
    family:{desc:"เตียง B1–B26 กลุ่มเตียงด้านบนซ้ายของผัง สำหรับผู้ป่วยกึ่งวิกฤตและผู้ป่วยที่อยู่ระหว่างการฟื้นฟู", bullets:["ล็อค 4, ล็อค 5 และล็อค 6 · เลขเตียง B1–B26 อยู่บนเตียงสีฟ้า รวม B25–B26 ข้างห้องแยกโรค","จุดติดต่อ: เคาน์เตอร์พยาบาล หมายเลข 3","การเข้าเยี่ยม: ติดต่อเคาน์เตอร์พยาบาลก่อนเข้าเยี่ยม","ข้อควรทราบ: พูดคุยเบา ๆ และไม่แตะอุปกรณ์ข้างเตียง","งดถ่ายรูป และงดสูบบุหรี่","ห้ามชาร์จแบตมือถือข้างเตียง","เยี่ยมได้เตียงละ 2 ท่าน และห้ามนำเด็กเข้ามา"]},
    staff:{desc:"เตียง B1–B26 กลุ่มเตียงด้านบนซ้าย สำหรับผู้ป่วยกึ่งวิกฤตและการฟื้นฟูสมรรถภาพ", bullets:["ล็อค 4, ล็อค 5 และล็อค 6 · เลขเตียง B1–B26 อยู่บนเตียงสีฟ้า รวม B25–B26 ข้างห้องแยกโรค","ประเภทเตียง: เตียงกึ่งวิกฤต / ฟื้นฟู","อุปกรณ์สำคัญ: เตียงผู้ป่วยและอุปกรณ์ข้างเตียงในแต่ละช่องเตียง","การประสานงาน: ประสานแผนการดูแลและฟื้นฟูกับทีมที่ Nurse's Station"]}
  },
  {
    id:3, short:"Nurse's Station", name:"Nurse's Station", th:"เคาน์เตอร์พยาบาล",
    family:{desc:"จุดกลางของหอผู้ป่วย เป็นที่ติดต่อสอบถามข้อมูลผู้ป่วยและแจ้งการเข้าเยี่ยม ห้องหัวหน้าอยู่ติดด้านซ้ายของเคาน์เตอร์", bullets:["จุดติดต่อหลัก: สอบถามข้อมูลผู้ป่วย เวลาเยี่ยม และคำแนะนำการดูแล","แนวทางการเข้าเยี่ยม: ติดต่อเคาน์เตอร์พยาบาลก่อนเข้าเยี่ยม","ข้อควรทราบ: หากต้องการความช่วยเหลือ ให้ติดต่อพยาบาลที่เคาน์เตอร์นี้", "เบอร์โทรหอผู้ป่วย: 044-615-002 ต่อ 8250, 8251"]},
    staff:{desc:"ศูนย์กลางการติดต่อ เฝ้าติดตามผู้ป่วย และประสานงานของหอผู้ป่วย ห้องหัวหน้าอยู่ติดด้านซ้ายของเคาน์เตอร์", bullets:["บทบาท: จุดติดต่อกลางและศูนย์เฝ้าติดตาม","อุปกรณ์สำคัญ: เคาน์เตอร์ทำงานและจอติดตามบริเวณสถานีพยาบาล","การประสานงาน: รับส่งเวร ประสานแพทย์ และรับแจ้งจากญาติที่จุดนี้"]}
  },
  {
    id:4, short:"ห้องจัดยา", name:"ห้องจัดยา / ห้องทำงานเจ้าหน้าที่", th:"ห้องด้านหลังเคาน์เตอร์พยาบาล",
    family:{desc:"ห้องจัดยาและห้องทำงานเจ้าหน้าที่ ด้านหลังเคาน์เตอร์พยาบาล ไม่ใช่พื้นที่สำหรับผู้มาเยี่ยม ด้านหน้าห้องเป็นจุดจอดรถ Emergency และเครื่องกระตุกหัวใจ (Defibrillator)", bullets:["จุดติดต่อ: หากต้องการพบเจ้าหน้าที่ ให้แจ้งที่เคาน์เตอร์พยาบาล หมายเลข 3","แนวทางการเข้าเยี่ยม: ไม่เข้าห้องนี้โดยไม่ได้รับอนุญาตจากเจ้าหน้าที่","ข้อควรทราบ: จุดจอดรถ Emergency และเครื่องกระตุกหัวใจอยู่ด้านหน้าห้อง ข้างเคาน์เตอร์พยาบาล"]},
    staff:{desc:"ห้องจัดยา / ห้องทำงานเจ้าหน้าที่ มีโต๊ะทำงานและตู้สีม่วง ด้านหน้าห้องข้างเคาน์เตอร์พยาบาลเป็นจุดจอดรถ Emergency และเครื่องกระตุกหัวใจ (Defibrillator)", bullets:["ประเภทพื้นที่: ห้องจัดยา / ห้องทำงานเจ้าหน้าที่","อุปกรณ์สำคัญ: รถ Emergency และเครื่องกระตุกหัวใจ (Defibrillator) จอดด้านหน้าห้อง","การประสานงาน: จัดยาและทำงานของเจ้าหน้าที่ที่ห้องนี้"]}
  },
  {
    id:5, short:"ห้องสนับสนุนฝั่งขวา", name:"ห้องสนับสนุนฝั่งขวา", th:"ห้องแพทย์ ห้อง Stock ห้อง Sterile ห้องประชุม ห้องครัว",
    family:{desc:"กลุ่มห้องด้านขวาของผัง ได้แก่ ห้องแพทย์ ห้อง Stock ห้อง Sterile ห้องประชุม และห้องครัว", bullets:["ห้องแพทย์: ห้องกลางด้านซ้ายของปีกขวา","ห้อง Stock: ห้องด้านบนซ้ายของปีกขวา","ห้อง Sterile: ห้องด้านบนขวาของปีกขวา","ห้องประชุม: ห้องด้านล่างซ้ายของปีกขวา","ห้องครัว: ห้องด้านล่างขวาของปีกขวา"]},
    staff:{desc:"ปีกขวาของผัง ประกอบด้วยห้องแพทย์ ห้อง Stock ห้อง Sterile ห้องประชุม และห้องครัว", bullets:["ห้องแพทย์: ห้องกลางด้านซ้ายของปีกขวา","ห้อง Stock: ห้องด้านบนซ้ายของปีกขวา","ห้อง Sterile: ห้องด้านบนขวาของปีกขวา","ห้องประชุม: ห้องด้านล่างซ้ายของปีกขวา","ห้องครัว: ห้องด้านล่างขวาของปีกขวา"]}
  },
  {
    id:6, short:"ห้องแยกโรค", name:"ห้องแยกโรค 2 เตียง", th:"Isolation Room — 2 Beds",
    family:{desc:"ห้องผนังสีฟ้าด้านซ้ายสุดของผัง เป็นห้องแยกโรค 2 เตียง ด้านนอกฝั่งซ้ายล่างมีห้องน้ำ (ฝั่งซ้ายและหน้าลิฟต์) และลิฟต์ขนส่ง", bullets:["จุดติดต่อ: สอบถามได้ที่เคาน์เตอร์พยาบาล หมายเลข 3","แนวทางการเข้าเยี่ยม: ติดต่อเคาน์เตอร์พยาบาลก่อนเข้าเยี่ยม","ข้อควรทราบ: ห้องน้ำอยู่นอกหอผู้ป่วย ฝั่งซ้ายและหน้าลิฟต์"]},
    staff:{desc:"ห้องแยกโรค 2 เตียง ผนังสีฟ้าด้านซ้ายสุดของผัง ด้านนอกฝั่งซ้ายล่างมีห้องน้ำ (ฝั่งซ้ายและหน้าลิฟต์) และลิฟต์ขนส่ง", bullets:["ประเภทพื้นที่: ห้องแยกโรค 2 เตียง","ด้านนอก: ห้องน้ำฝั่งซ้ายและหน้าลิฟต์ และลิฟต์ขนส่ง","การประสานงาน: ประสานการดูแลผู้ป่วยแยกโรคผ่าน Nurse's Station"]}
  }
];
  let audience = "family";
  let current = 1;

  const chips = sec.querySelector("#suMapChips");
  const mini = sec.querySelector("#suMapMini");

  function selectZone(id) {
    current = Number(id);
    const z = zones.find((x) => x.id === current) || zones[0];
    const info = z[audience];

    sec.querySelectorAll(".pin").forEach((p) => p.classList.toggle("active", Number(p.dataset.zone) === current));
    sec.querySelectorAll(".su-map-chip").forEach((c) => c.classList.toggle("active", Number(c.dataset.zone) === current));
    sec.querySelectorAll("#suMapMini button").forEach((b) => b.classList.toggle("active", Number(b.dataset.zone) === current));

    sec.querySelector("#suMapPnum").textContent = z.id;
    sec.querySelector("#suMapPname").textContent = z.name;
    sec.querySelector("#suMapPth").textContent = z.th;
    sec.querySelector("#suMapPdesc").textContent = info.desc;
    sec.querySelector("#suMapPaud").textContent = audience === "family" ? "สำหรับผู้ป่วยและญาติ" : "สำหรับเจ้าหน้าที่และนักศึกษา";
    sec.querySelector("#suMapPlistTitle").textContent = audience === "family" ? "ข้อมูลสำหรับญาติ" : "ข้อมูลสำหรับเจ้าหน้าที่";

    const ul = sec.querySelector("#suMapPlist");
    ul.innerHTML = "";
    info.bullets.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });
  }

  function setAudience(aud) {
    audience = aud;
    sec.querySelectorAll(".su-map-tab").forEach((t) => {
      t.setAttribute("aria-selected", t.dataset.aud === aud ? "true" : "false");
    });
    selectZone(current);
  }

  zones.forEach((z) => {
    const c = document.createElement("button");
    c.className = "su-map-chip";
    c.type = "button";
    c.dataset.zone = z.id;
    c.innerHTML = "<i>" + z.id + "</i>" + z.short;
    c.addEventListener("click", () => selectZone(z.id));
    chips.appendChild(c);

    const b = document.createElement("button");
    b.type = "button";
    b.dataset.zone = z.id;
    b.innerHTML = "<i>" + z.id + "</i><span><b>" + z.name + "</b><span>" + z.th + "</span></span>";
    b.addEventListener("click", () => selectZone(z.id));
    mini.appendChild(b);
  });

  sec.querySelectorAll(".pin").forEach((p) => p.addEventListener("click", () => selectZone(p.dataset.zone)));
  sec.querySelectorAll(".su-map-tab").forEach((t) => t.addEventListener("click", () => setAudience(t.dataset.aud)));

  setAudience("family");
})();
