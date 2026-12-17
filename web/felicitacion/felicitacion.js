// Felicitación de Navidad y Año Nuevo de V Concierge.
// La página enseña el vídeo a partir del 21 de diciembre de 2026 (hora de Madrid); antes, un aviso de «muy pronto».
// Para revisarla antes de esa fecha: añadir &preview=1 a la dirección.
(function () {
  'use strict';
  var OPEN = Date.UTC(2026, 11, 20, 23, 0, 0);      // 21 dic 2026, 00:00 en Madrid
  var NEW_YEAR = Date.UTC(2026, 11, 29, 23, 0, 0);  // 30 dic 2026, 00:00 en Madrid: por defecto pasa a Año Nuevo

  var V = {
    'navidad-clientes-es':      { lang: 'es', pair: 'christmas-clients-en',   file: 'V-Concierge-Navidad-clientes-ES',      title: 'Feliz Navidad',
      lead: 'V Concierge es el concierge privado de Ibiza: villas, barcos, mesas VIP, chófer, vuelos privados y seguridad en una sola plataforma. Abrimos en febrero de 2027.', cta: 'Conocer V Concierge' },
    'christmas-clients-en':     { lang: 'en', pair: 'navidad-clientes-es',    file: 'V-Concierge-Christmas-clients-EN',     title: 'Merry Christmas',
      lead: 'V Concierge is the private concierge of Ibiza: villas, yachts, VIP tables, chauffeurs, private flights and security on one platform. Opening February 2027.', cta: 'Discover V Concierge' },
    'navidad-proveedores-es':   { lang: 'es', pair: 'christmas-providers-en', file: 'V-Concierge-Navidad-proveedores-ES',   title: 'Feliz Navidad',
      lead: 'V Concierge es la nueva plataforma de reservas de lujo de Ibiza. El cliente reserva y paga por adelantado, y usted lo gestiona todo desde su propio panel. Abrimos en febrero de 2027.', cta: 'Conocer V Concierge' },
    'christmas-providers-en':   { lang: 'en', pair: 'navidad-proveedores-es', file: 'V-Concierge-Christmas-providers-EN',   title: 'Merry Christmas',
      lead: "V Concierge is Ibiza's new luxury booking platform. Clients book and pay in advance, and you manage everything from your own dashboard. Opening February 2027.", cta: 'Discover V Concierge' },
    'ano-nuevo-clientes-es':    { lang: 'es', pair: 'new-year-clients-en',    file: 'V-Concierge-Ano-Nuevo-clientes-ES',    title: 'Feliz 2027',
      lead: 'Este año abrimos V Concierge en Ibiza: un solo lugar para reservar y pagar todo lo que sus clientes necesitan en la isla, con total privacidad.', cta: 'Conocer V Concierge' },
    'new-year-clients-en':      { lang: 'en', pair: 'ano-nuevo-clientes-es',  file: 'V-Concierge-New-Year-clients-EN',      title: 'Happy New Year',
      lead: 'This year we open V Concierge in Ibiza: one place to book and pay for everything your clients need on the island, with full privacy.', cta: 'Discover V Concierge' },
    'ano-nuevo-proveedores-es': { lang: 'es', pair: 'new-year-providers-en',  file: 'V-Concierge-Ano-Nuevo-proveedores-ES', title: 'Feliz 2027',
      lead: 'En febrero abrimos V Concierge en Ibiza y queremos contar con su empresa: clientes de alto nivel, cobro por adelantado y un panel propio para reservas, catálogo y facturación.', cta: 'Conocer V Concierge' },
    'new-year-providers-en':    { lang: 'en', pair: 'ano-nuevo-proveedores-es', file: 'V-Concierge-New-Year-providers-EN',  title: 'Happy New Year',
      lead: 'In February we open V Concierge in Ibiza and would like your company on board: high-end clients, payment in advance and your own dashboard for bookings, catalogue and invoicing.', cta: 'Discover V Concierge' }
  };

  var T = {
    es: { kick: 'V Concierge · Ibiza', soonTitle: 'Muy pronto', soonText: 'Nuestra felicitación estará disponible a partir del 21 de diciembre.',
          home: 'Ir a vconcierge.es', foot: 'V Concierge · Ibiza · Abrimos en febrero de 2027', wa: 'Escríbanos por WhatsApp', other: 'English', page: 'Felices fiestas · V Concierge' },
    en: { kick: 'V Concierge · Ibiza', soonTitle: 'Coming soon', soonText: 'Our season’s greetings will be available from 21 December.',
          home: 'Go to vconcierge.es', foot: 'V Concierge · Ibiza · Opening February 2027', wa: 'Message us on WhatsApp', other: 'Español', page: "Season's greetings · V Concierge" }
  };

  // Idiomas de cada país (16 dic): textos generados desde /home/claude/video/copy_i18n.py
  var VX = {
"navidad-clientes-de": {
"lang": "de",
"pair": "christmas-clients-en",
"file": "V-Concierge-Frohe-Weihnachten-DE",
"title": "Frohe Weihnachten",
"lead": "V Concierge ist der private Concierge auf Ibiza: Villen, Yachten, VIP-Tische, Chauffeur, Privatflüge und Sicherheit auf einer einzigen Plattform. Start im Februar 2027.",
"cta": "V Concierge entdecken"
},
"ano-nuevo-clientes-de": {
"lang": "de",
"pair": "new-year-clients-en",
"file": "V-Concierge-Frohes-neues-Jahr-DE",
"title": "Frohes neues Jahr",
"lead": "In diesem Jahr eröffnen wir V Concierge auf Ibiza: eine einzige Anlaufstelle, um alles zu buchen und zu bezahlen, was Ihre Kunden auf der Insel brauchen – mit voller Diskretion.",
"cta": "V Concierge entdecken"
},
"navidad-clientes-fr": {
"lang": "fr",
"pair": "christmas-clients-en",
"file": "V-Concierge-Joyeux-Noel-FR",
"title": "Joyeux Noël",
"lead": "V Concierge est le concierge privé d’Ibiza : villas, yachts, tables VIP, chauffeur, vols privés et sécurité sur une seule plateforme. Ouverture en février 2027.",
"cta": "Découvrir V Concierge"
},
"ano-nuevo-clientes-fr": {
"lang": "fr",
"pair": "new-year-clients-en",
"file": "V-Concierge-Bonne-annee-FR",
"title": "Bonne année 2027",
"lead": "Cette année, nous ouvrons V Concierge à Ibiza : un seul lieu pour réserver et régler tout ce dont vos clients ont besoin sur l’île, en toute confidentialité.",
"cta": "Découvrir V Concierge"
},
"navidad-clientes-it": {
"lang": "it",
"pair": "christmas-clients-en",
"file": "V-Concierge-Buon-Natale-IT",
"title": "Buon Natale",
"lead": "V Concierge è il concierge privato di Ibiza: ville, yacht, tavoli VIP, autista, voli privati e sicurezza su un’unica piattaforma. Apriamo a febbraio 2027.",
"cta": "Scoprite V Concierge"
},
"ano-nuevo-clientes-it": {
"lang": "it",
"pair": "new-year-clients-en",
"file": "V-Concierge-Buon-Anno-IT",
"title": "Buon 2027",
"lead": "Quest’anno apriamo V Concierge a Ibiza: un unico punto di riferimento per prenotare e pagare tutto ciò di cui i vostri clienti hanno bisogno sull’isola, con la massima riservatezza.",
"cta": "Scoprite V Concierge"
},
"navidad-clientes-pt": {
"lang": "pt",
"pair": "christmas-clients-en",
"file": "V-Concierge-Feliz-Natal-PT-BR",
"title": "Feliz Natal",
"lead": "A V Concierge é o concierge privado de Ibiza: villas, iates, mesas VIP, motorista, voos privados e segurança em uma única plataforma. Abrimos em fevereiro de 2027.",
"cta": "Conheça a V Concierge"
},
"ano-nuevo-clientes-pt": {
"lang": "pt",
"pair": "new-year-clients-en",
"file": "V-Concierge-Feliz-2027-PT-BR",
"title": "Feliz 2027",
"lead": "Este ano abrimos a V Concierge em Ibiza: um só lugar para reservar e pagar tudo o que seus clientes precisam na ilha, com total privacidade.",
"cta": "Conheça a V Concierge"
},
"navidad-clientes-ptpt": {
"lang": "ptpt",
"pair": "christmas-clients-en",
"file": "V-Concierge-Feliz-Natal-PT",
"title": "Feliz Natal",
"lead": "A V Concierge é o concierge privado de Ibiza: villas, iates, mesas VIP, motorista, voos privados e segurança numa única plataforma. Abrimos em fevereiro de 2027.",
"cta": "Conhecer a V Concierge"
},
"ano-nuevo-clientes-ptpt": {
"lang": "ptpt",
"pair": "new-year-clients-en",
"file": "V-Concierge-Feliz-2027-PT",
"title": "Feliz 2027",
"lead": "Este ano abrimos a V Concierge em Ibiza: um só lugar para reservar e pagar tudo o que os seus clientes precisam na ilha, com total privacidade.",
"cta": "Conhecer a V Concierge"
},
"navidad-clientes-nl": {
"lang": "nl",
"pair": "christmas-clients-en",
"file": "V-Concierge-Fijne-kerstdagen-NL",
"title": "Fijne kerstdagen",
"lead": "V Concierge is de privéconcierge van Ibiza: villa’s, jachten, VIP-tafels, chauffeurs, privévluchten en beveiliging op één platform. Opening in februari 2027.",
"cta": "Ontdek V Concierge"
},
"ano-nuevo-clientes-nl": {
"lang": "nl",
"pair": "new-year-clients-en",
"file": "V-Concierge-Gelukkig-nieuwjaar-NL",
"title": "Gelukkig nieuwjaar",
"lead": "Dit jaar openen wij V Concierge op Ibiza: één plek om alles te boeken en te betalen wat uw klanten op het eiland nodig hebben, met volledige privacy.",
"cta": "Ontdek V Concierge"
},
"navidad-clientes-da": {
"lang": "da",
"pair": "christmas-clients-en",
"file": "V-Concierge-Glaedelig-jul-DA",
"title": "Glædelig jul",
"lead": "V Concierge er Ibizas private concierge: villaer, yachter, VIP-borde, chauffør, privatfly og sikkerhed på én platform. Vi åbner i februar 2027.",
"cta": "Opdag V Concierge"
},
"ano-nuevo-clientes-da": {
"lang": "da",
"pair": "new-year-clients-en",
"file": "V-Concierge-Godt-nytaar-DA",
"title": "Godt nytår",
"lead": "I år åbner vi V Concierge på Ibiza: ét sted at booke og betale alt, hvad dine kunder har brug for på øen, med fuld diskretion.",
"cta": "Opdag V Concierge"
},
"navidad-clientes-no": {
"lang": "no",
"pair": "christmas-clients-en",
"file": "V-Concierge-God-jul-NO",
"title": "God jul",
"lead": "V Concierge er Ibizas private concierge: villaer, yachter, VIP-bord, sjåfør, privatfly og sikkerhet på én plattform. Vi åpner i februar 2027.",
"cta": "Oppdag V Concierge"
},
"ano-nuevo-clientes-no": {
"lang": "no",
"pair": "new-year-clients-en",
"file": "V-Concierge-Godt-nytt-aar-NO",
"title": "Godt nytt år",
"lead": "I år åpner vi V Concierge på Ibiza: ett sted å booke og betale alt kundene dine trenger på øya, med full diskresjon.",
"cta": "Oppdag V Concierge"
},
"navidad-clientes-sl": {
"lang": "sl",
"pair": "christmas-clients-en",
"file": "V-Concierge-Vesel-bozic-SL",
"title": "Vesel božič",
"lead": "V Concierge je zasebni concierge na Ibizi: vile, jahte, VIP-mize, šofer, zasebni leti in varovanje na eni platformi. Odpiramo februarja 2027.",
"cta": "Spoznajte V Concierge"
},
"ano-nuevo-clientes-sl": {
"lang": "sl",
"pair": "new-year-clients-en",
"file": "V-Concierge-Srecno-2027-SL",
"title": "Srečno 2027",
"lead": "Letos na Ibizi odpiramo V Concierge: eno mesto za rezervacijo in plačilo vsega, kar vaše stranke potrebujejo na otoku, s popolno zasebnostjo.",
"cta": "Spoznajte V Concierge"
},
"ano-nuevo-clientes-ar": {
"lang": "ar",
"pair": "new-year-clients-en",
"file": "V-Concierge-New-Year-AR",
"title": "سنة جديدة سعيدة",
"lead": "نفتتح هذا العام V Concierge في إيبيزا: مكان واحد لحجز ودفع كل ما يحتاج إليه عملاؤكم في الجزيرة، مع خصوصية تامة.",
"cta": "تعرّفوا على V Concierge"
},
"ano-nuevo-clientes-he": {
"lang": "he",
"pair": "new-year-clients-en",
"file": "V-Concierge-New-Year-HE",
"title": "שנה אזרחית טובה",
"lead": "השנה אנחנו פותחים את V Concierge באיביזה: מקום אחד להזמין ולשלם על כל מה שהלקוחות שלכם צריכים באי, בפרטיות מלאה.",
"cta": "הכירו את V Concierge"
},
"navidad-clientes-ja": {
"lang": "ja",
"pair": "christmas-clients-en",
"file": "V-Concierge-Christmas-JA",
"title": "メリークリスマス",
"lead": "V Conciergeはイビサのプライベート・コンシェルジュ。ヴィラ、ヨット、VIPテーブル、専属ドライバー、プライベートジェット、セキュリティをひとつのプラットフォームで。2027年2月オープン。",
"cta": "V Conciergeについて"
},
"ano-nuevo-clientes-ja": {
"lang": "ja",
"pair": "new-year-clients-en",
"file": "V-Concierge-New-Year-JA",
"title": "謹賀新年",
"lead": "2027年、V Conciergeはイビサで開業します。お客さまが島で必要とするすべてを、プライバシーを守りながら、ひとつの場所で予約・お支払いいただけます。",
"cta": "V Conciergeについて"
},
"navidad-clientes-ko": {
"lang": "ko",
"pair": "christmas-clients-en",
"file": "V-Concierge-Christmas-KO",
"title": "메리 크리스마스",
"lead": "V Concierge는 이비사의 프라이빗 컨시어지입니다. 빌라, 요트, VIP 테이블, 전용 기사, 전용기, 경호를 하나의 플랫폼에서. 2027년 2월 오픈합니다.",
"cta": "V Concierge 알아보기"
},
"ano-nuevo-clientes-ko": {
"lang": "ko",
"pair": "new-year-clients-en",
"file": "V-Concierge-New-Year-KO",
"title": "새해 복 많이 받으세요",
"lead": "2027년, V Concierge가 이비사에서 문을 엽니다. 고객분들이 섬에서 필요로 하는 모든 것을 한곳에서, 철저한 보안 속에 예약하고 결제하세요.",
"cta": "V Concierge 알아보기"
},
"navidad-clientes-zht": {
"lang": "zht",
"pair": "christmas-clients-en",
"file": "V-Concierge-Christmas-ZH-HK",
"title": "聖誕快樂",
"lead": "V Concierge 是伊維薩的私人禮賓服務：別墅、遊艇、VIP檯、專屬司機、私人飛機及保安服務，盡在同一平台。2027年2月開業。",
"cta": "認識 V Concierge"
},
"ano-nuevo-clientes-zht": {
"lang": "zht",
"pair": "new-year-clients-en",
"file": "V-Concierge-New-Year-ZH-HK",
"title": "新年快樂",
"lead": "今年，V Concierge 將於伊維薩開業：一站式預訂及支付您的客戶在島上所需的一切，私隱絕對保密。",
"cta": "認識 V Concierge"
},
"navidad-clientes-zhs": {
"lang": "zhs",
"pair": "christmas-clients-en",
"file": "V-Concierge-Christmas-ZH-CN",
"title": "圣诞快乐",
"lead": "V Concierge 是伊维萨的私人礼宾服务：别墅、游艇、VIP卡座、专属司机、私人飞机和安保服务，尽在同一平台。2027年2月开业。",
"cta": "了解 V Concierge"
},
"ano-nuevo-clientes-zhs": {
"lang": "zhs",
"pair": "new-year-clients-en",
"file": "V-Concierge-New-Year-ZH-CN",
"title": "新年快乐",
"lead": "今年，V Concierge 将在伊维萨开业：一站式预订和支付您的客户在岛上所需的一切，隐私绝对保密。",
"cta": "了解 V Concierge"
}
};
  var TX = {
"de": {
"soonTitle": "Demnächst",
"soonText": "Unser Festtagsvideo ist ab dem 21. Dezember verfügbar.",
"home": "Zu vconcierge.es",
"foot": "V Concierge · Ibiza · Start im Februar 2027",
"wa": "Schreiben Sie uns auf WhatsApp",
"page": "Frohe Festtage · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "de",
"rtl": false
},
"fr": {
"soonTitle": "Bientôt",
"soonText": "Nos vœux seront disponibles à partir du 21 décembre.",
"home": "Aller sur vconcierge.es",
"foot": "V Concierge · Ibiza · Ouverture en février 2027",
"wa": "Écrivez-nous sur WhatsApp",
"page": "Joyeuses fêtes · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "fr",
"rtl": false
},
"it": {
"soonTitle": "Presto online",
"soonText": "I nostri auguri saranno disponibili dal 21 dicembre.",
"home": "Vai a vconcierge.es",
"foot": "V Concierge · Ibiza · Apriamo a febbraio 2027",
"wa": "Scriveteci su WhatsApp",
"page": "Buone feste · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "it",
"rtl": false
},
"pt": {
"soonTitle": "Em breve",
"soonText": "Nossa mensagem de boas festas estará disponível a partir de 21 de dezembro.",
"home": "Ir para vconcierge.es",
"foot": "V Concierge · Ibiza · Abrimos em fevereiro de 2027",
"wa": "Fale conosco pelo WhatsApp",
"page": "Boas festas · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "pt-BR",
"rtl": false
},
"ptpt": {
"soonTitle": "Brevemente",
"soonText": "A nossa mensagem de boas festas estará disponível a partir de 21 de dezembro.",
"home": "Ir para vconcierge.es",
"foot": "V Concierge · Ibiza · Abrimos em fevereiro de 2027",
"wa": "Fale connosco pelo WhatsApp",
"page": "Boas festas · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "pt-PT",
"rtl": false
},
"nl": {
"soonTitle": "Binnenkort",
"soonText": "Onze kerstgroet is vanaf 21 december beschikbaar.",
"home": "Naar vconcierge.es",
"foot": "V Concierge · Ibiza · Opening in februari 2027",
"wa": "Stuur ons een bericht via WhatsApp",
"page": "Fijne feestdagen · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "nl",
"rtl": false
},
"da": {
"soonTitle": "Snart",
"soonText": "Vores julehilsen er tilgængelig fra den 21. december.",
"home": "Gå til vconcierge.es",
"foot": "V Concierge · Ibiza · Åbner i februar 2027",
"wa": "Skriv til os på WhatsApp",
"page": "Glædelig jul · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "da",
"rtl": false
},
"no": {
"soonTitle": "Snart",
"soonText": "Julehilsenen vår er tilgjengelig fra 21. desember.",
"home": "Gå til vconcierge.es",
"foot": "V Concierge · Ibiza · Åpner i februar 2027",
"wa": "Skriv til oss på WhatsApp",
"page": "God jul · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "nb",
"rtl": false
},
"sl": {
"soonTitle": "Kmalu",
"soonText": "Naše praznično voščilo bo na voljo od 21. decembra.",
"home": "Na vconcierge.es",
"foot": "V Concierge · Ibiza · Odpiramo februarja 2027",
"wa": "Pišite nam na WhatsApp",
"page": "Vesele praznike · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "sl",
"rtl": false
},
"ar": {
"soonTitle": "قريبًا",
"soonText": "ستكون تهنئتنا متاحة ابتداءً من 21 ديسمبر.",
"home": "الانتقال إلى vconcierge.es",
"foot": "V Concierge · إيبيزا · نفتتح في فبراير 2027",
"wa": "راسلونا عبر واتساب",
"page": "سنة جديدة سعيدة · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "ar",
"rtl": true
},
"he": {
"soonTitle": "בקרוב",
"soonText": "הברכה שלנו תהיה זמינה החל מ־21 בדצמבר.",
"home": "למעבר אל vconcierge.es",
"foot": "V Concierge · איביזה · נפתחים בפברואר 2027",
"wa": "כתבו לנו ב־WhatsApp",
"page": "שנה אזרחית טובה · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "he",
"rtl": true
},
"ja": {
"soonTitle": "まもなく公開",
"soonText": "ご挨拶動画は12月21日から公開いたします。",
"home": "vconcierge.esへ",
"foot": "V Concierge · イビサ · 2027年2月オープン",
"wa": "WhatsAppでお問い合わせ",
"page": "季節のご挨拶 · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "ja",
"rtl": false
},
"ko": {
"soonTitle": "곧 공개됩니다",
"soonText": "인사 영상은 12월 21일부터 보실 수 있습니다.",
"home": "vconcierge.es로 이동",
"foot": "V Concierge · 이비사 · 2027년 2월 오픈",
"wa": "WhatsApp으로 문의하기",
"page": "시즌 인사 · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "ko",
"rtl": false
},
"zht": {
"soonTitle": "即將推出",
"soonText": "我們的節日祝福將於12月21日起推出。",
"home": "前往 vconcierge.es",
"foot": "V Concierge · 伊維薩 · 2027年2月開業",
"wa": "透過 WhatsApp 聯絡我們",
"page": "節日快樂 · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "zh-HK",
"rtl": false
},
"zhs": {
"soonTitle": "即将上线",
"soonText": "我们的节日祝福将于12月21日起上线。",
"home": "前往 vconcierge.es",
"foot": "V Concierge · 伊维萨 · 2027年2月开业",
"wa": "通过 WhatsApp 联系我们",
"page": "节日快乐 · V Concierge",
"kick": "V Concierge · Ibiza",
"other": "English",
"html": "zh-CN",
"rtl": false
}
};
  Object.keys(VX).forEach(function (k) { V[k] = VX[k]; });
  Object.keys(TX).forEach(function (k) { T[k] = TX[k]; });

  var q = new URLSearchParams(location.search);
  var now = Date.now();
  var nav = (navigator.language || '').toLowerCase();
  var bl = /^es/.test(nav) ? 'es' : /^pt-pt/.test(nav) ? 'ptpt' : /^pt/.test(nav) ? 'pt' : /^(nb|nn|no)\b/.test(nav) ? 'no'
         : /^zh-(hk|tw|mo|hant)/.test(nav) ? 'zht' : /^zh/.test(nav) ? 'zhs' : (nav.slice(0, 2) in TX ? nav.slice(0, 2) : 'en');
  var key = q.get('v'), fromLink = !!V[key];
  if (!fromLink) {
    var ny = now >= NEW_YEAR;
    if (bl === 'es') key = ny ? 'ano-nuevo-clientes-es' : 'navidad-clientes-es';
    else if (bl === 'en') key = ny ? 'new-year-clients-en' : 'christmas-clients-en';
    else key = (!ny && V['navidad-clientes-' + bl]) ? 'navidad-clientes-' + bl : 'ano-nuevo-clientes-' + bl;
  }
  var v = V[key], t = T[v.lang];

  document.documentElement.lang = t.html || v.lang;
  if (t.rtl) document.documentElement.dir = 'rtl';
  document.title = t.page;
  Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
    var k = el.getAttribute('data-t'); if (t[k]) el.textContent = t[k];
  });

  var lang = document.getElementById('lang');
  var p = new URLSearchParams(location.search); p.set('v', v.pair);
  lang.href = '?' + p.toString();
  lang.textContent = t.other;
  lang.hidden = false;

  // quien llega desde el enlace del email la ve ya; quien entra sin enlace, desde el 21 de diciembre
  var open = now >= OPEN || fromLink || q.get('preview') === '1';
  if (!open) { document.getElementById('soon').hidden = false; return; }

  document.getElementById('title').textContent = v.title;
  document.getElementById('lead').textContent = v.lead;
  var c1 = document.getElementById('cta1'); c1.textContent = v.cta;
  document.getElementById('cta2').textContent = t.wa;
  var vid = document.getElementById('vid');
  vid.poster = '/felicitacion/video/' + v.file + '.jpg';
  var src = document.createElement('source');
  src.src = '/felicitacion/video/' + v.file + '.mp4';
  src.type = 'video/mp4';
  vid.appendChild(src);
  vid.setAttribute('aria-label', v.title + ' · V Concierge');
  document.getElementById('show').hidden = false;
})();
