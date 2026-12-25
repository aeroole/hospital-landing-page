"""Build the six static hospital pages. Run with Python 3; no dependencies."""
from pathlib import Path
from html import escape
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'premium-4.1'
ICONS = {
 'arrow': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
 'external': '<path d="M7 17 17 7M7 7h10v10"/>',
 'phone': '<path d="m7 3-3 1c-2 1 0 7 5 12s11 7 12 5l1-3-6-3-2 2a17 17 0 0 1-7-7l2-2Z"/>',
 'pin': '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 'stethoscope': '<path d="M5 3v7a5 5 0 0 0 10 0V3M3 3h4m6 0h4M10 15v2a5 5 0 0 0 10 0v-3"/><circle cx="20" cy="11" r="3"/>',
 'id': '<rect x="2" y="4" width="20" height="16" rx="3"/><circle cx="8" cy="10" r="2"/><path d="M4 17c0-4 8-4 8 0m3-8h4m-4 4h4m-4 4h3"/>',
 'award': '<circle cx="12" cy="9" r="7"/><path d="m8 9 3 3 5-5M7 15 5 22l7-4 7 4-2-7"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 'bed': '<path d="M3 8v13m18-8v8M3 18h18M3 13h18v5M8 13V8h10a3 3 0 0 1 3 3v2"/><circle cx="6" cy="10" r="2"/>',
 'calendar': '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18m-13 5 3 3 5-5"/>',
 'hospital': '<path d="M7 22V3h10v19M7 8H2v14h20V8h-5M10 7h4m-2-2v4M10 22v-5h4v5"/>',
 'heart': '<path d="M12 21 3 12C-2 4 7-1 12 6 17-1 26 4 21 12Z"/><path d="M5 12h4l2-4 3 8 2-4h3"/>',
 'baby': '<circle cx="12" cy="12" r="9"/><path d="M11 3c4 0 5 5 1 5M8 15q4 4 8 0"/><path d="M8 11h.01M16 11h.01"/>',
 'scissors': '<circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m7 15 12-13M17 15 5 2"/>',
 'eye': '<path d="M2 12S6 5 12 5s10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 'flag': '<path d="M4 22V3c6-4 10 4 16 0v12c-6 4-10-4-16 0"/>',
 'mail': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
 'menu': '<path d="M3 6h18M3 12h18M3 18h18"/>',
 'close': '<path d="m5 5 14 14M19 5 5 19"/>',
 'chevron': '<path d="m9 5 7 7-7 7"/>',
 'chart': '<path d="M2 22h20M4 18v-5h4v5m3 0V8h4v10m3 0V2h4v16"/>',
 'check': '<path d="m4 12 5 5L20 6"/>',
 'document': '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 11h8M8 15h8M8 19h5"/>',
 'facebook': '<path d="M14 22V12h4l1-4h-5V6c0-2 1-3 4-3h1V0h-4c-4 0-6 2-6 6v2H6v4h3v10"/>',
}

def icon(name, cls=''):
    return f'<svg class="icon {cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'

def button(text, href, style='primary', symbol='arrow'):
    return f'<a class="btn btn-{style}" href="{href}">{text}{icon(symbol)}</a>'

def photo(src, alt, cls='', eager=False):
    return f'<button class="photo-button {cls}" type="button" data-photo="{src}" data-caption="{escape(alt, quote=True)}" aria-label="ดูภาพขนาดเต็ม: {escape(alt, quote=True)}"><img src="{src}" alt="{escape(alt, quote=True)}" loading="{"eager" if eager else "lazy"}" decoding="async"><span class="photo-hint">{icon("external")}ดูภาพ</span></button>'

CONSULT = 'assets/stock/originals/bowin-consultation-original.png'
TOWER = 'assets/photo/building.jpg'
OR = 'assets/photo/operating-room.jpg'
LABOUR = 'assets/photo/labour-room.jpg'
PAGES = [('home','index.html','หน้าแรก'),('about','about.html','เกี่ยวกับเรา'),('services','services.html','บริการทางการแพทย์'),('standards','standards.html','มาตรฐานบริการ'),('statistics','statistics.html','สถิติ'),('contact','contact.html','ติดต่อเรา')]

def brand():
    return '<a class="brand" href="index.html" aria-label="ปิยะเวชช์ บ่อวิน — หน้าแรก"><img src="assets/photo/logo.png" alt="ตราสัญลักษณ์โรงพยาบาลปิยะเวชช์ บ่อวิน" width="80" height="50"><span>ปิยะเวชช์ บ่อวิน<small lang="en">PIYAVEJJ BOWIN HOSPITAL</small></span></a>'

def header(active):
    nav=''.join(f'<a href="{url}"'+(' aria-current="page"' if key==active else '')+f'>{label}</a>' for key,url,label in PAGES)
    return f'<a class="skip-link" href="#main">ข้ามไปยังเนื้อหา</a><header class="site-header"><div class="wrap header-row">{brand()}<nav id="primary-nav" aria-label="เมนูหลัก">{nav}</nav><a class="header-contact btn btn-white" href="contact.html">ติดต่อโรงพยาบาล{icon("external")}</a><button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false" aria-label="เปิดเมนู">{icon("menu")}</button></div></header>'

def quicklinks(service_tabs=False):
    items=[('stethoscope','บริการทางการแพทย์','services.html'),('id','สิทธิประกันสังคม','services.html#social'),('award','มาตรฐานบริการ','standards.html'),('pin','แผนที่และการเดินทาง','contact.html#map')]
    if service_tabs: items=[('heart','ตรวจสุขภาพ','#checkup'),('baby','ห้องคลอด','#maternity'),('scissors','ศัลยกรรม','#surgery'),('id','สิทธิประกันสังคม','#social')]
    return '<nav class="quicklinks" aria-label="ทางลัดบริการ"><div class="wrap quicklinks-inner">'+''.join(f'<a href="{href}">{icon(symbol)}<span>{label}</span></a>' for symbol,label,href in items)+'</div></nav>'

def masthead(title, en, intro, services=False):
    return f'<section class="masthead photo-sky"><div class="wrap"><nav class="breadcrumb" aria-label="ตำแหน่งหน้า"><a href="index.html">หน้าแรก</a>{icon("chevron")}<span>{title}</span></nav><p class="eyebrow" lang="en">{en}</p><h1>{title}</h1><p class="masthead-intro">{intro}</p></div></section>{quicklinks(services)}'

def cta():
    return f'<section class="contact-banner"><div class="wrap"><h2>พร้อมดูแลคุณตลอด 24 ชั่วโมง</h2><a class="banner-phone" href="tel:038345111">{icon("phone")}038 345 111</a>{button("ติดต่อเรา", "contact.html", "white")}</div></section>'

def footer():
    return f'''<footer class="site-footer"><div class="wrap footer-grid"><div class="footer-brand">{brand()}<p>โรงพยาบาลปิยะเวชช์ บ่อวิน<br>เคียงข้างคุณและครอบครัว<br>ใกล้ชุมชนบ่อวิน</p></div><div><h2>ข้อมูลโรงพยาบาล</h2><a href="about.html">เกี่ยวกับเรา</a><a href="standards.html">มาตรฐานบริการ</a><a href="statistics.html">สถิติการให้บริการ</a></div><div><h2>บริการทางการแพทย์</h2><a href="services.html#checkup">ตรวจสุขภาพ</a><a href="services.html#maternity">แผนกห้องคลอด</a><a href="services.html#surgery">ศัลยกรรมและห้องผ่าตัด</a><a href="services.html#social">สิทธิประกันสังคม</a></div><div><h2>ติดต่อโรงพยาบาล</h2><a href="tel:038345111">{icon('phone')}038 345 111</a><a href="tel:038345333">{icon('phone')}038 345 333</a><a href="mailto:piyavejj@gmail.com">{icon('mail')}piyavejj@gmail.com</a><p>28/8 หมู่ 8 ตำบลบ่อวิน<br>อำเภอศรีราชา จังหวัดชลบุรี 20230</p></div></div><div class="wrap footer-bottom"><span>© โรงพยาบาลปิยะเวชช์ บ่อวิน</span><a href="#top">กลับด้านบน ↑</a></div></footer>'''

def label(text): return f'<p class="section-label"><span aria-hidden="true">◆</span>{text}</p>'

def social_panel():
    return f'<section class="social-panel" id="social">{icon("id")}<div><h2>สิทธิประกันสังคม</h2><p>สอบถามสิทธิการรักษาและเอกสารที่ต้องใช้กับเจ้าหน้าที่ก่อนเดินทาง</p></div>{button("สอบถามสิทธิและการรับบริการ", "contact.html#appointment", "outline")}</section>'

def home():
    cards=''
    for title,src,alt,desc,href,symbol in [
      ('ตรวจสุขภาพ',CONSULT,'พื้นที่ให้คำปรึกษาและบริการผู้ป่วย','ตรวจสุขภาพก่อนเข้าทำงานและตรวจสุขภาพพนักงาน','checkup','heart'),
      ('ศัลยกรรมและห้องผ่าตัด',OR,'ห้องผ่าตัดของโรงพยาบาล','ปรึกษาแพทย์และวางแผนการรักษาอย่างเหมาะสม','surgery','scissors'),
      ('แผนกห้องคลอด',LABOUR,'ห้องคลอดของโรงพยาบาล','ดูแลคุณแม่และลูกน้อย พร้อมให้คำแนะนำก่อนเข้ารับบริการ','maternity','baby')]:
        cards+=f'<article class="service-card"><a class="card-photo" href="services.html#{href}"><img src="{src}" alt="{alt}" loading="lazy" width="600" height="400"></a><div class="card-content"><h3>{icon(symbol)}{title}</h3><p>{desc}</p><a class="text-link" href="services.html#{href}">ดูรายละเอียด{icon("arrow")}</a></div></article>'
    return f'''<section class="hero photo-sky" aria-label="แนะนำโรงพยาบาล"><div class="wrap hero-inner"><div class="hero-copy"><span class="hours-pill">{icon('clock')}เปิดให้บริการตลอด 24 ชั่วโมง</span><h1>ดูแลคุณ ด้วยหัวใจ<br><span>ในทุกช่วงเวลาของชีวิต</span></h1><p>โรงพยาบาลปิยะเวชช์ บ่อวิน<br>เคียงข้างคุณและครอบครัว ใกล้ชุมชนบ่อวิน</p><div class="actions">{button('บริการทางการแพทย์','services.html','white')}{button('รู้จักโรงพยาบาล','about.html','ghost', 'external')}</div><a class="hero-phone" href="tel:038345111">{icon('phone')}038 345 111</a></div><div class="hero-facts" aria-label="ข้อมูลโรงพยาบาล"><span><b>55</b> เตียง</span><span>ตั้งแต่ พ.ศ. <b>2551</b></span><span><b>24</b> ชั่วโมง</span></div></div></section>{quicklinks()}
    <section class="section wrap split home-about"><div>{label('เกี่ยวกับเรา')}<h2>สุขภาพของคุณ<br class="desktop-break">คือหัวใจของเรา</h2><p class="body-copy">โรงพยาบาลปิยะเวชช์ บ่อวิน มุ่งเน้นการสร้างเสริมสุขภาพ ควบคู่กับการรักษา ป้องกัน และฟื้นฟู ดูแลคุณและครอบครัวด้วยความใส่ใจ ใกล้ชุมชนบ่อวิน</p>{button('รู้จักโรงพยาบาลเพิ่มเติม','about.html','outline')}</div>{photo(CONSULT,'พื้นที่ให้คำปรึกษาและบริการผู้ป่วยของโรงพยาบาล')}</section>
    <section class="section soft-section"><div class="wrap"><div class="section-heading"><div>{label('บริการทางการแพทย์')}<h2>บริการที่พร้อมดูแลคุณ</h2></div><p>พร้อมดูแลคุณและครอบครัว<br>ด้วยบริการทางการแพทย์ใกล้ชุมชน</p></div><div class="service-grid">{cards}</div></div></section><div class="wrap section section-compact">{social_panel()}</div>'''

def about():
    return masthead('เกี่ยวกับเรา','About us','มุ่งเป็นหนึ่ง ในใจคุณ')+f'''<section class="wrap section split"><div>{label('เกี่ยวกับโรงพยาบาล')}<h2>มิตรแท้ของ<br>ชุมชนบ่อวิน</h2><p class="body-copy accent-copy">โรงพยาบาลทั่วไปขนาดกลาง 55 เตียง ในตำบลบ่อวิน อำเภอศรีราชา จังหวัดชลบุรี เปิดให้บริการตลอด 24 ชั่วโมง ตั้งแต่วันที่ 9 มกราคม พ.ศ. 2551</p><p>ทำงานร่วมกับโรงพยาบาลในเครือ เพื่อให้คนในชุมชนได้รับการดูแลอย่างต่อเนื่อง</p></div>{photo(CONSULT,'พื้นที่ให้คำปรึกษาและบริการผู้ป่วย')}</section>
    <section class="wrap fact-grid" aria-label="ข้อมูลโรงพยาบาล">{''.join(f'<div>{icon(i)}<strong>{t}</strong><span>{s}</span></div>' for i,t,s in [('bed','55 เตียง','โรงพยาบาลทั่วไปขนาดกลาง'),('calendar','พ.ศ. 2551','ปีที่เริ่มเปิดให้บริการ'),('clock','24 ชั่วโมง','พร้อมดูแลคุณและครอบครัว'),('hospital','4 แห่ง','โรงพยาบาลในเครือ')])}</section>
    <section class="wrap section" id="vision">{label('ความมุ่งมั่นของเรา')}<h2>วิสัยทัศน์และพันธกิจ</h2><div class="principles-grid"><article>{icon('eye')}<h3>วิสัยทัศน์</h3><p>เป็นผู้นำด้านการสร้างเสริมสุขภาพ ควบคู่ไปกับการดูแลสุขภาพของประชาชนในชุมชน อยู่ในใจของชุมชน เป็นมิตรแท้ของชุมชน และเติบโตไปพร้อมกับชุมชน</p></article><article>{icon('flag')}<h3>พันธกิจ</h3><p>สร้างเสริม ควบคู่กับการรักษา ป้องกัน และฟื้นฟูสุขภาพอย่างมีคุณภาพและเป็นธรรม โดยทีมแพทย์ พยาบาล และบุคลากร พร้อมพัฒนาคุณภาพการบริการอย่างต่อเนื่อง</p></article></div></section><section class="community-band"><div class="wrap"><h2>ดูแลสุขภาพคนในชุมชน<br>ใกล้ชิดและต่อเนื่อง</h2><p>ร่วมสร้างเสริมสุขภาพ ป้องกันโรค<br>และดูแลคุณภาพชีวิตของคนบ่อวิน</p></div></section>'''

def services():
    return masthead('บริการทางการแพทย์','Medical services','ดูแลคุณและครอบครัว ด้วยความใส่ใจ',True)+f'''<div class="wrap services-list"><section class="service-row" id="checkup">{photo(CONSULT,'พื้นที่ให้คำปรึกษาและบริการผู้ป่วย')}<div><span class="number-label">01</span><h2>ตรวจสุขภาพและ<br>เวชกรรมป้องกัน</h2><p>ตรวจสุขภาพก่อนเข้าทำงานและตรวจสุขภาพพนักงาน ให้คำปรึกษาปัญหาสุขภาพ พร้อมสนับสนุนการอบรมในองค์กร เช่น การช่วยฟื้นคืนชีพ (CPR)</p><ul class="service-highlights"><li>{icon('document')}ตรวจสุขภาพ<br>ประจำปี</li><li>{icon('id')}บริการสำหรับ<br>พนักงาน</li><li>{icon('heart')}ส่งเสริม<br>สุขภาพ</li></ul><details class="service-tests"><summary>รายการตรวจและบริการสำหรับพนักงาน</summary><ul class="bullet-list"><li>ตรวจสมรรถภาพปอด ตรวจตา และตรวจหู</li><li>เอกซเรย์ปอด และตรวจสารเสพติด</li><li>ฉีดวัคซีนพนักงาน</li></ul></details><a class="text-link" href="tel:038345111">สอบถามรายการตรวจ{icon('arrow')}</a></div></section>
    <section class="service-row reverse" id="maternity">{photo(LABOUR,'ห้องคลอดของโรงพยาบาล')}<div><span class="number-label">02</span><h2>แผนกห้องคลอด</h2><p>ทีมสูตินรีเวชของโรงพยาบาลดูแลคุณแม่และลูกน้อยในวันคลอด ติดต่อเจ้าหน้าที่เพื่อสอบถามเรื่องการเตรียมตัว เอกสาร และค่าใช้จ่ายก่อนเข้ารับบริการ</p>{button('สอบถามข้อมูล','contact.html#appointment','outline')}</div></section>
    <section class="service-row" id="surgery">{photo(OR,'ห้องผ่าตัดของโรงพยาบาล')}<div><span class="number-label">03</span><h2>ศัลยกรรมและห้องผ่าตัด</h2><p>ให้บริการผ่าตัดในสาขาหลักของโรงพยาบาล สามารถนัดพบแพทย์เพื่อปรึกษาเรื่องการผ่าตัดและวางแผนการรักษา</p><ul class="chips"><li>ศัลยกรรมทั่วไป</li><li>สูตินรีเวช</li><li>กระดูกและข้อ</li><li>เลเซอร์</li></ul>{button('สอบถามข้อมูล','contact.html#appointment','outline')}</div></section>{social_panel()}</div>'''

def standards():
    source=(SOURCE/'standards.html').read_text(encoding='utf-8')
    details=re.search(r'<div class="standards">(.*?)<a class="text-link"',source,re.S).group(1)
    details=re.sub(r'<i aria-hidden="true"></i>', '<span class="accordion-mark" aria-hidden="true"></span>',details)
    gallery=''.join(f'<figure>{photo(src,caption)}<figcaption>{caption}</figcaption></figure>' for src,caption in [('assets/photo/ward.jpg','หอผู้ป่วย'),('assets/photo/radiology.jpg','รังสีวิทยา'),('assets/photo/emergency-cart.jpg','รถช่วยชีวิตฉุกเฉิน')])
    return masthead('มาตรฐานบริการทางการแพทย์','Service standards','ใส่ใจคุณภาพ ในทุกขั้นตอนการดูแล')+f'<section class="wrap section standards-layout"><div class="facility-gallery">{gallery}</div><div>{label("มาตรฐานบริการ")}<h2>บริการทางการแพทย์<br>7 ด้าน</h2><p class="body-copy">มาตรฐานบริการตามประกาศสำนักงานประกันสังคม เพื่อให้ผู้รับบริการได้รับการดูแลอย่างเหมาะสมในทุกขั้นตอน</p><div class="standards">{details}</div><a class="text-link standards-link" href="statistics.html">ดูสถิติการให้บริการ{icon("arrow")}</a></div></section>'

MONTHS=[('มกราคม','ม.ค.',411,224,[253,149,6,0,4]),('กุมภาพันธ์','ก.พ.',357,190,[261,84,4,1,10]),('มีนาคม','มี.ค.',462,255,[254,177,12,1,18]),('เมษายน','เม.ย.',565,262,[293,231,8,4,17]),('พฤษภาคม','พ.ค.',552,267,[312,234,3,0,3]),('มิถุนายน','มิ.ย.',567,269,[366,183,0,2,10])]

def chart():
    parts=['<svg class="stats-chart" viewBox="0 0 1000 350" role="group" aria-label="กราฟเปรียบเทียบจำนวนผู้ป่วยรับใหม่และจำหน่าย มกราคมถึงมิถุนายน ปี 2568">']
    for v in range(0,601,100):
        y=294-v/600*258
        parts.append(f'<path d="M55 {y}H955" class="chart-grid"/><text x="42" y="{y+5}" text-anchor="end" class="axis-label">{v}</text>')
    for i,(month,short,admit,dc,_) in enumerate(MONTHS):
        x=92+i*146
        desc=f'{month} รับใหม่ {admit} ราย จำหน่าย {dc} ราย'
        parts.append(f'<g class="chart-month" tabindex="0" role="img" aria-label="{desc}" data-chart-label="{desc}"><title>{desc}</title>')
        for offset,val,cls in [(0,admit,'series-admit'),(43,dc,'series-dc')]:
            h=val/600*258;y=294-h
            parts.append(f'<rect class="{cls}" x="{x+offset}" y="{y}" width="37" height="{h}" rx="3"/><text x="{x+offset+18.5}" y="{y-10}" text-anchor="middle" class="chart-value">{val}</text>')
        parts.append(f'<text x="{x+40}" y="327" text-anchor="middle" class="axis-label">{short}</text></g>')
    return ''.join(parts)+'</svg>'

def statistics():
    monthly=''.join(f'<tr><th scope="row">{m}</th><td>{a}</td><td>{d}</td></tr>' for m,_,a,d,_ in MONTHS)
    clinic=''.join(f'<tr><th scope="row">{m}</th>'+''.join(f'<td>{v}</td>' for v in values)+'</tr>' for m,_,_,_,values in MONTHS)
    diseases=[('J069','โรคติดเชื้อทางเดินหายใจส่วนบนเฉียบพลัน'),('Z000','การตรวจสุขภาพทั่วไป'),('A09','โรคอุจจาระร่วงและกระเพาะอาหารและลำไส้อักเสบ'),('I10','โรคความดันโลหิตสูง'),('R42–R51','กลุ่มอาการเวียนศีรษะและปวดศีรษะ')]
    return masthead('สถิติการให้บริการ','Hospital statistics','ข้อมูลเดือนมกราคม–มิถุนายน ปี 2568<br><span class="source-note">จากเอกสารนำเสนอมาตรฐานสถานพยาบาล</span>')+f'''<section class="wrap section"><div class="report-panel"><div class="report-heading"><h2>{icon('chart')}จำนวนผู้ป่วยรับใหม่และจำหน่าย</h2><div class="chart-legend"><span><i class="legend-admit"></i>รับใหม่</span><span><i class="legend-dc"></i>จำหน่าย</span></div></div><p class="muted">หน่วย: รายต่อเดือน</p><div class="chart-scroll" tabindex="0" role="region" aria-label="กราฟสถิติ เลื่อนแนวนอนเพื่อดูข้อมูลทั้งหมด">{chart()}</div><p id="chart-readout" class="chart-readout" role="status">เลือกแท่งกราฟเพื่อดูข้อมูลแต่ละเดือน</p><details class="data-details"><summary>ดูข้อมูลจำนวนผู้ป่วยในรูปแบบตาราง</summary><div class="table-scroll" tabindex="0" role="region" aria-label="ตารางจำนวนผู้ป่วย"><table><caption>จำนวนผู้ป่วยรับใหม่และจำหน่าย มกราคม–มิถุนายน ปี 2568</caption><thead><tr><th scope="col">เดือน</th><th scope="col">รับใหม่ (ราย)</th><th scope="col">จำหน่าย (ราย)</th></tr></thead><tbody>{monthly}</tbody></table></div></details></div>
    <div class="report-grid"><div class="report-panel"><h2>{icon('hospital')}คลินิกบริการ</h2><p class="muted">ข้อมูลรายเดือน จากเอกสารปี 2568</p><div class="table-scroll" tabindex="0" role="region" aria-label="ตารางคลินิกบริการ"><table class="clinic-table"><caption>ผู้ป่วยตามคลินิกบริการ มกราคม–มิถุนายน ปี 2568</caption><thead><tr><th scope="col">เดือน</th>{''.join(f'<th scope="col">{v}</th>' for v in ['MED','SUR','ORTHO','GYN','PED'])}</tr></thead><tbody>{clinic}</tbody></table></div></div><div class="report-panel"><h2>{icon('document')}กลุ่มโรคที่พบมาก 5 อันดับ</h2><p class="muted">ตามการวินิจฉัยโรค รหัส ICD-10</p><ol class="disease-list">{''.join(f'<li><span class="rank-number">{i}</span><code>{code}</code><span>{name}</span></li>' for i,(code,name) in enumerate(diseases,1))}</ol></div></div></section>'''

def contact():
    return masthead('ติดต่อและการเดินทาง','Contact & directions','พร้อมดูแลคุณตลอด 24 ชั่วโมง')+f'''<section class="wrap section contact-layout" id="appointment"><div class="contact-info"><h2>นัดหมายและ<br>สอบถามข้อมูล</h2><div class="phone-list">{icon('phone')}<div><a href="tel:038345111">038 345 111</a><a href="tel:038345333">038 345 333</a></div></div><div class="contact-channels"><a href="mailto:piyavejj@gmail.com">{icon('mail')}piyavejj@gmail.com</a><a href="https://www.facebook.com/piyavejj.group" target="_blank" rel="noopener noreferrer">{icon('facebook')}Facebook โรงพยาบาล{icon('external')}</a></div><address>{icon('pin')}<span>28/8 หมู่ 8 ตำบลบ่อวิน<br>อำเภอศรีราชา จังหวัดชลบุรี 20230</span></address>{photo(TOWER,'อาคารโรงพยาบาลปิยะเวชช์ บ่อวิน','contact-photo')}</div><div class="map-area" id="map"><h2 class="sr-only">แผนที่โรงพยาบาล</h2><iframe title="แผนที่โรงพยาบาลปิยะเวชช์ บ่อวิน" src="https://www.google.com/maps?q=13.0628702,101.1026079&amp;z=16&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><div class="map-actions">{button('เปิดแผนที่จริง','https://www.google.com/maps?q=13.0628702,101.1026079','outline','external')}{button('นำทางด้วย Google Maps','https://www.google.com/maps/dir/?api=1&amp;destination=13.0628702,101.1026079','primary','external')}</div><p class="map-help">หากแผนที่ไม่แสดง สามารถกดเปิดแผนที่จริงหรือติดต่อเจ้าหน้าที่ได้</p></div></section><section class="wrap section section-compact"><div class="before-visit"><h2>ก่อนเดินทาง<br>มาโรงพยาบาล</h2><div>{icon('phone')}<h3>สอบถามข้อมูลบริการ</h3><p>ติดต่อสอบถามรายละเอียด<br>บริการที่ต้องการโดยตรง</p></div><div>{icon('id')}<h3>ตรวจสอบสิทธิการรักษา</h3><p>สอบถามสิทธิและเอกสาร<br>สำหรับการเข้ารับบริการ</p></div><div>{icon('document')}<h3>เตรียมเอกสารที่เกี่ยวข้อง</h3><p>เช่น บัตรประชาชน<br>และเอกสารสิทธิการรักษา</p></div></div></section>'''

BUILDERS={'home':home,'about':about,'services':services,'standards':standards,'statistics':statistics,'contact':contact}
TITLES={'home':'โรงพยาบาลปิยะเวชช์ บ่อวิน','about':'เกี่ยวกับเรา','services':'บริการทางการแพทย์','standards':'มาตรฐานบริการทางการแพทย์','statistics':'สถิติการให้บริการ','contact':'ติดต่อและการเดินทาง'}

def build():
    for key,filename,_ in PAGES:
        title=TITLES[key]+(' | โรงพยาบาลปิยะเวชช์ บ่อวิน' if key!='home' else '')
        preload='<link rel="preload" as="image" href="assets/photo/bowin-evening-hero.png">'
        html=f'''<!doctype html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><meta name="description" content="{TITLES[key]} โรงพยาบาลปิยะเวชช์ บ่อวิน พร้อมดูแลคุณและครอบครัวตลอด 24 ชั่วโมง โทร 038 345 111"><meta name="theme-color" content="#071d35"><link rel="icon" href="assets/photo/logo.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&display=swap" rel="stylesheet">{preload}<link rel="stylesheet" href="assets/modern.css"><script src="assets/modern.js" defer></script></head>
<body id="top" class="page-{key}">{header(key)}<main id="main">{BUILDERS[key]()} {cta()}</main>{footer()}<dialog id="photo-dialog" aria-label="ภาพโรงพยาบาล"><button type="button" class="dialog-close" aria-label="ปิดภาพ">{icon('close')}</button><figure><img alt=""><figcaption></figcaption></figure></dialog></body></html>'''
        (ROOT/filename).write_text(html,encoding='utf-8')
        print('Built',filename)

if __name__=='__main__': build()
