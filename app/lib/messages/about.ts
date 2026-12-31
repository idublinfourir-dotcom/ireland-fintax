import type { Translations } from "../i18n";

/* The about page and the 404 page. `sections` pairs by index with the hrefs
   in about/page.tsx. */

const en = {
  meta: {
    title: "About",
    description:
      "Irish Fintax is a place to learn how Irish tax and personal finance work, with calculators, guides and templates in plain English.",
  },
  hero: {
    eyebrow: "About",
    title: "Learn how the money side works.",
    lede: "Irish Fintax is a learning platform for Irish tax and personal finance: plain-English explanations and calculators you can run yourself.",
  },
  whyEyebrow: "Why it exists",
  whyTitle: "Tax shouldn’t need a translator.",
  body: [
    "Most people meet tax and money questions at the worst moment: a first payslip, selling shares, buying a home, starting a company. The rules are public, but they are written for specialists.",
    "This site puts them in plain English and lets you try your own numbers, so you understand what is going on before you decide anything.",
    "It is general information, not advice. Rates and rules change and your own situation matters, so check with Revenue or a qualified, regulated adviser before acting on a big decision.",
  ],
  sections: [
    { title: "Tax Calculators", description: "Calculators for income tax, VAT, corporation tax, the R&D credit, capital allowances, CGT, CAT, rental income and crypto, using Irish rates." },
    { title: "Personal Finance", description: "Work out a mortgage or the stamp duty on a property, and compare investment options side by side on risk, tax and access to your money." },
    { title: "Accounting Hub", description: "Memos, templates, tax and VAT forms and setup guides for starting and running a company." },
    { title: "Ask a question", description: "Stuck on something the tools don’t cover? Ask it in your own words and get a plain-English answer by email." },
  ],
  checkEyebrow: "How we check our figures",
  checkTitle: "Every tax figure comes from the source.",
  checkIntro: "A calculator is only as good as its numbers, so this is how they are kept right.",
  checks: [
    { title: "Tax rules from official sources", body: "Tax rates, bands and rules come from Revenue, gov.ie, the Department of Finance and the Acts themselves. Market figures, such as deposit rates, government bond yields and expected fees, come from the sources named on the same page. The long-run return ranges in the investment planner are illustrations, not sourced forecasts. News sites and summaries are never the source of a tax rate." },
    { title: "Re-checked when the rules change", body: "Every calculator is re-checked after each Budget and Finance Act, and mortgage rates are checked regularly against each lender's own rate page." },
    { title: "Dated and linked", body: "Each tax calculator shows the date its figures were last checked and links to a Revenue page behind them, so you can check them yourself." },
    { title: "Tell us if something looks wrong", body: "If a figure does not match what you see from Revenue or your lender, ask us. We check it against the source and correct it." },
  ],
  lastChecked: "Last full check of every calculator: {date}.",
  reviewerTitle: "Who checks the figures",
  notFound: {
    title: "Page not found.",
    body: "The page you are looking for has moved or no longer exists. Try the home page, or ask us your question.",
    home: "Back to home",
    contact: "Ask a question",
  },
};

export const aboutMessages: Translations<typeof en> = {
  en,

  es: {
    meta: {
      title: "Quiénes somos",
      description:
        "Irish Fintax es un lugar para aprender cómo funcionan los impuestos y las finanzas personales en Irlanda, con calculadoras, guías y plantillas en palabras sencillas.",
    },
    hero: {
      eyebrow: "Quiénes somos",
      title: "Aprende cómo funciona la parte del dinero.",
      lede: "Irish Fintax es una plataforma de aprendizaje sobre impuestos y finanzas personales en Irlanda: explicaciones sencillas y calculadoras que puedes usar tú mismo.",
    },
    whyEyebrow: "Por qué existe",
    whyTitle: "Los impuestos no deberían necesitar un traductor.",
    body: [
      "La mayoría de la gente se encuentra con dudas sobre impuestos y dinero en el peor momento: la primera nómina, vender acciones, comprar una casa, crear una empresa. Las normas son públicas, pero están escritas para especialistas.",
      "Esta web las explica con palabras sencillas y te deja probar tus propios números, para que entiendas lo que pasa antes de decidir nada.",
      "Es información general, no asesoramiento. Los tipos y las normas cambian y tu situación importa, así que consulta con Revenue o con un asesor cualificado y regulado antes de tomar una decisión importante.",
    ],
    sections: [
      { title: "Calculadoras de impuestos", description: "Calculadoras del impuesto sobre la renta, IVA, impuesto de sociedades, crédito por I+D, amortizaciones fiscales, CGT, CAT, ingresos por alquiler y cripto, con los tipos irlandeses." },
      { title: "Finanzas personales", description: "Calcula una hipoteca o el impuesto de timbre de un inmueble y compara opciones de inversión una al lado de otra según riesgo, impuestos y acceso a tu dinero." },
      { title: "Centro de contabilidad", description: "Notas, plantillas, formularios de impuestos y de IVA y guías para crear y gestionar una empresa." },
      { title: "Haz una pregunta", description: "¿Te has atascado con algo que las herramientas no cubren? Pregúntalo con tus palabras y recibe por correo una respuesta clara." },
    ],
    checkEyebrow: "Cómo comprobamos las cifras",
    checkTitle: "Cada cifra fiscal viene de la fuente.",
    checkIntro: "Una calculadora solo es tan buena como sus números, así que así se mantienen correctos.",
    checks: [
      { title: "Normas fiscales de fuentes oficiales", body: "Los tipos, tramos y normas fiscales vienen de Revenue, gov.ie, el Departamento de Finanzas y las propias leyes. Las cifras de mercado, como los tipos de los depósitos, las rentabilidades de la deuda pública y las comisiones previstas, vienen de las fuentes indicadas en la misma página. Los rangos de rentabilidad a largo plazo del planificador de inversiones son ilustrativos, no previsiones tomadas de una fuente. Las webs de noticias y los resúmenes nunca son la fuente de un tipo impositivo." },
      { title: "Revisadas cuando cambian las normas", body: "Cada calculadora se revisa tras cada Presupuesto y cada Ley de Finanzas, y los tipos hipotecarios se comprueban con regularidad en la página de tipos de cada banco." },
      { title: "Con fecha y enlace", body: "Cada calculadora de impuestos muestra la fecha en que se comprobaron sus cifras por última vez y enlaza a una página de Revenue en la que se basan, para que puedas comprobarlas tú." },
      { title: "Avísanos si algo no cuadra", body: "Si una cifra no coincide con lo que ves en Revenue o en tu banco, pregúntanos. La comprobamos con la fuente y la corregimos." },
    ],
    lastChecked: "Última revisión completa de todas las calculadoras: {date}.",
    reviewerTitle: "Quién revisa las cifras",
    notFound: {
      title: "Página no encontrada.",
      body: "La página que buscas se ha movido o ya no existe. Vuelve al inicio o haznos tu pregunta.",
      home: "Volver al inicio",
      contact: "Haz una pregunta",
    },
  },

  pt: {
    meta: {
      title: "Sobre nós",
      description:
        "A Irish Fintax é um lugar para aprender como funcionam os impostos e as finanças pessoais na Irlanda, com calculadoras, guias e modelos em palavras simples.",
    },
    hero: {
      eyebrow: "Sobre nós",
      title: "Aprenda como funciona o lado do dinheiro.",
      lede: "A Irish Fintax é uma plataforma de aprendizado sobre impostos e finanças pessoais na Irlanda: explicações simples e calculadoras que você mesmo pode usar.",
    },
    whyEyebrow: "Por que existe",
    whyTitle: "Imposto não deveria precisar de tradutor.",
    body: [
      "A maioria das pessoas se depara com dúvidas sobre impostos e dinheiro na pior hora: o primeiro contracheque, a venda de ações, a compra de um imóvel, a abertura de uma empresa. As regras são públicas, mas são escritas para especialistas.",
      "Este site as explica em palavras simples e deixa você testar seus próprios números, para entender o que está acontecendo antes de decidir qualquer coisa.",
      "É informação geral, não aconselhamento. Alíquotas e regras mudam e a sua situação importa, então confirme com a Revenue ou com um consultor qualificado e regulamentado antes de tomar uma decisão importante.",
    ],
    sections: [
      { title: "Calculadoras de impostos", description: "Calculadoras de imposto de renda, IVA, imposto sobre empresas, crédito de P&D, depreciação fiscal, CGT, CAT, renda de aluguel e cripto, com as alíquotas irlandesas." },
      { title: "Finanças pessoais", description: "Simule um financiamento ou o imposto do selo de um imóvel e compare opções de investimento lado a lado por risco, imposto e acesso ao seu dinheiro." },
      { title: "Central de contabilidade", description: "Notas, modelos, formulários de impostos e de IVA e guias para abrir e administrar uma empresa." },
      { title: "Faça uma pergunta", description: "Travou em algo que as ferramentas não cobrem? Pergunte com suas palavras e receba por e-mail uma resposta clara." },
    ],
    checkEyebrow: "Como verificamos os números",
    checkTitle: "Cada número fiscal vem da fonte.",
    checkIntro: "Uma calculadora só é tão boa quanto os seus números, então é assim que eles são mantidos corretos.",
    checks: [
      { title: "Regras fiscais de fontes oficiais", body: "Alíquotas, faixas e regras fiscais vêm da Revenue, do gov.ie, do Departamento de Finanças e das próprias leis. Números de mercado, como taxas de depósito, rendimentos de títulos públicos e tarifas previstas, vêm das fontes indicadas na mesma página. As faixas de retorno de longo prazo do planejador de investimentos são ilustrativas, não previsões tiradas de uma fonte. Sites de notícias e resumos nunca são a fonte de uma alíquota." },
      { title: "Revisados quando as regras mudam", body: "Cada calculadora é revisada após cada Orçamento e cada Lei de Finanças, e as taxas de financiamento são conferidas regularmente na página de taxas de cada banco." },
      { title: "Com data e link", body: "Cada calculadora de impostos mostra a data em que os números foram conferidos pela última vez e o link para uma página da Revenue em que se baseiam, para você conferir também." },
      { title: "Avise se algo parecer errado", body: "Se um número não bater com o que você vê na Revenue ou no seu banco, pergunte. Conferimos com a fonte e corrigimos." },
    ],
    lastChecked: "Última revisão completa de todas as calculadoras: {date}.",
    reviewerTitle: "Quem confere os números",
    notFound: {
      title: "Página não encontrada.",
      body: "A página que você procura foi movida ou não existe mais. Volte ao início ou faça a sua pergunta.",
      home: "Voltar ao início",
      contact: "Faça uma pergunta",
    },
  },

  ga: {
    meta: {
      title: "Fúinn",
      description:
        "Is áit é Irish Fintax le foghlaim conas a oibríonn cáin agus airgeadas pearsanta in Éirinn, le háireamháin, treoracha agus teimpléid i dteanga shimplí.",
    },
    hero: {
      eyebrow: "Fúinn",
      title: "Foghlaim conas a oibríonn taobh an airgid.",
      lede: "Is ardán foghlama é Irish Fintax do cháin agus airgeadas pearsanta na hÉireann: mínithe simplí agus áireamháin is féidir leat féin a úsáid.",
    },
    whyEyebrow: "Cén fáth a bhfuil sé ann",
    whyTitle: "Níor cheart go mbeadh aistritheoir ag teastáil le haghaidh cánach.",
    body: [
      "Buaileann formhór na ndaoine le ceisteanna faoi cháin agus airgead ag an am is measa: an chéad duillín pá, scaireanna a dhíol, teach a cheannach, comhlacht a bhunú. Tá na rialacha poiblí, ach scríobhadh iad do speisialtóirí.",
      "Míníonn an suíomh seo i dteanga shimplí iad agus ligeann sé duit d’uimhreacha féin a thriail, ionas go dtuigfidh tú cad atá ar siúl sula socraíonn tú aon rud.",
      "Is eolas ginearálta é, ní comhairle. Athraíonn rátaí agus rialacha agus tá tábhacht le do chás féin, mar sin déan seiceáil leis na Coimisinéirí Ioncaim nó le comhairleoir cáilithe rialáilte sula ndéanann tú cinneadh mór.",
    ],
    sections: [
      { title: "Áireamháin chánach", description: "Áireamháin do cháin ioncaim, CBL, cáin chorparáide, an creidmheas T&F, liúntais chaipitiúla, CGC, CFC, ioncam cíosa agus crypto, le rátaí na hÉireann." },
      { title: "Airgeadas pearsanta", description: "Oibrigh amach morgáiste nó an dleacht stampála ar réadmhaoin, agus cuir roghanna infheistíochta i gcomparáid taobh le taobh de réir riosca, cánach agus rochtana ar d’airgead." },
      { title: "Mol Cuntasaíochta", description: "Meabhráin, teimpléid, foirmeacha cánach agus CBL agus treoracha chun comhlacht a bhunú agus a reáchtáil." },
      { title: "Cuir ceist", description: "Rud éigin nach gclúdaíonn na huirlisí? Cuir ceist i d’fhocail féin agus faigh freagra soiléir ar ríomhphost." },
    ],
    checkEyebrow: "Conas a sheiceálaimid na figiúirí",
    checkTitle: "Tagann gach figiúr cánach ón bhfoinse.",
    checkIntro: "Níl áireamhán níos fearr ná a chuid figiúirí, mar sin seo mar a choinnítear i gceart iad.",
    checks: [
      { title: "Rialacha cánach ó fhoinsí oifigiúla", body: "Tagann rátaí, bandaí agus rialacha cánach ó na Coimisinéirí Ioncaim, gov.ie, an Roinn Airgeadais agus na hAchtanna féin. Tagann figiúirí margaidh, amhail rátaí taisce, torthaí ar bhannaí rialtais agus táillí a bhfuiltear ag súil leo, ó na foinsí atá ainmnithe ar an leathanach céanna. Is léiriú iad na raonta toraidh fadtéarmacha sa phleanálaí infheistíochta, ní réamhaisnéisí ó fhoinse. Ní bhíonn suíomhanna nuachta ná achoimrí ina bhfoinse do ráta cánach riamh." },
      { title: "Seiceáil arís nuair a athraíonn na rialacha", body: "Seiceáiltear gach áireamhán arís tar éis gach Buiséid agus Achta Airgeadais, agus seiceáiltear rátaí morgáiste go rialta in aghaidh leathanach rátaí gach iasachtóra." },
      { title: "Dátaithe agus nasctha", body: "Taispeánann gach áireamhán cánach an dáta ar seiceáladh a chuid figiúirí go deireanach agus nascann sé le leathanach de chuid Revenue ar a bhfuil siad bunaithe, ionas gur féidir leat iad a sheiceáil tú féin." },
      { title: "Inis dúinn má tá rud éigin mícheart", body: "Mura n-oireann figiúr don rud a fheiceann tú ó na Coimisinéirí Ioncaim nó ó d'iasachtóir, fiafraigh dínn. Seiceálaimid é in aghaidh na foinse agus ceartaímid é." },
    ],
    lastChecked: "An tseiceáil iomlán dheireanach ar gach áireamhán: {date}.",
    reviewerTitle: "Cé a sheiceálann na figiúirí",
    notFound: {
      title: "Níor aimsíodh an leathanach.",
      body: "Bogadh an leathanach atá á lorg agat, nó níl sé ann a thuilleadh. Fill ar an leathanach baile, nó cuir do cheist orainn.",
      home: "Ar ais abhaile",
      contact: "Cuir ceist",
    },
  },

  ar: {
    meta: {
      title: "من نحن",
      description:
        "Irish Fintax مكان لتتعلم كيف تعمل الضرائب والتمويل الشخصي في أيرلندا، مع حاسبات وأدلة ونماذج بلغة بسيطة.",
    },
    hero: {
      eyebrow: "من نحن",
      title: "تعلّم كيف يعمل جانب المال.",
      lede: "Irish Fintax منصة تعليمية للضرائب والتمويل الشخصي في أيرلندا: شروح بلغة بسيطة وحاسبات يمكنك تشغيلها بنفسك.",
    },
    whyEyebrow: "لماذا وُجد",
    whyTitle: "لا ينبغي أن تحتاج الضرائب إلى مترجم.",
    body: [
      "يواجه معظم الناس أسئلة الضرائب والمال في أسوأ لحظة: أول قسيمة راتب، بيع أسهم، شراء منزل، تأسيس شركة. القواعد علنية، لكنها مكتوبة للمتخصصين.",
      "يعرضها هذا الموقع بلغة بسيطة ويتيح لك تجربة أرقامك، لتفهم ما يجري قبل أن تتخذ أي قرار.",
      "إنها معلومات عامة، وليست نصيحة. المعدلات والقواعد تتغير ووضعك الخاص مهم، لذا تحقق مع Revenue أو مع مستشار مؤهل ومرخّص قبل أن تتخذ قرارًا كبيرًا.",
    ],
    sections: [
      { title: "حاسبات الضرائب", description: "حاسبات لضريبة الدخل وضريبة القيمة المضافة وضريبة الشركات وائتمان البحث والتطوير والخصومات الرأسمالية وCGT وCAT ودخل الإيجار والعملات المشفرة، بالمعدلات الأيرلندية." },
      { title: "التمويل الشخصي", description: "احسب الرهن العقاري أو رسم الدمغة على عقار، وقارن خيارات الاستثمار جنبًا إلى جنب من حيث المخاطر والضريبة وإمكانية الوصول إلى أموالك." },
      { title: "مركز المحاسبة", description: "مذكرات ونماذج ونماذج ضريبية ونماذج ضريبة القيمة المضافة وأدلة لتأسيس شركة وإدارتها." },
      { title: "اطرح سؤالًا", description: "عالق في شيء لا تغطيه الأدوات؟ اسأل بكلماتك واحصل على إجابة بلغة بسيطة بالبريد الإلكتروني." },
    ],
    checkEyebrow: "كيف نتحقق من الأرقام",
    checkTitle: "كل رقم ضريبي يأتي من مصدره.",
    checkIntro: "الحاسبة لا تكون أفضل من أرقامها، وهكذا نحافظ على صحتها.",
    checks: [
      { title: "قواعد الضرائب من مصادر رسمية", body: "تأتي معدلات الضرائب وشرائحها وقواعدها من مصلحة الضرائب (Revenue) وgov.ie ووزارة المالية والقوانين نفسها. أما أرقام السوق، مثل فوائد الودائع وعوائد السندات الحكومية والرسوم المتوقعة، فتأتي من المصادر المذكورة في الصفحة نفسها. ونطاقات العائد الطويل الأجل في مخطط الاستثمار هي للتوضيح فقط، وليست توقعات مأخوذة من مصدر. ولا تكون المواقع الإخبارية والملخصات أبدًا مصدرًا لأي معدل ضريبي." },
      { title: "مراجعة عند تغيّر القواعد", body: "تُراجَع كل حاسبة بعد كل ميزانية وكل قانون مالية، وتُراجَع أسعار الرهن العقاري بانتظام على صفحة الأسعار لدى كل مقرض." },
      { title: "مؤرخة ومرتبطة بمصدرها", body: "تعرض كل حاسبة ضريبية تاريخ آخر تحقق من أرقامها، وترتبط بصفحة من Revenue تستند إليها، لتتمكن من التحقق منها بنفسك." },
      { title: "أخبرنا إن بدا شيء خاطئًا", body: "إذا لم يطابق رقمٌ ما تراه لدى Revenue أو لدى مقرضك، اسألنا. نتحقق منه مقابل المصدر ونصحّحه." },
    ],
    lastChecked: "آخر مراجعة كاملة لكل الحاسبات: {date}.",
    reviewerTitle: "من يراجع الأرقام",
    notFound: {
      title: "الصفحة غير موجودة.",
      body: "الصفحة التي تبحث عنها نُقلت أو لم تعد موجودة. عُد إلى الصفحة الرئيسية، أو اطرح علينا سؤالك.",
      home: "العودة إلى الرئيسية",
      contact: "اطرح سؤالًا",
    },
  },
  bn: {
    meta: {
      title: "আমাদের সম্পর্কে",
      description:
        "Irish Fintax আইরিশ কর এবং ব্যক্তিগত অর্থব্যবস্থা বোঝার একটি নির্ভরযোগ্য মাধ্যম, যাতে রয়েছে সহজ ভাষার ক্যালকুলেটর, নির্দেশিকা এবং টেমপ্লেট।",
    },
    hero: {
      eyebrow: "আমাদের সম্পর্কে",
      title: "অর্থব্যবস্থার খুঁটিনাটি সহজ ভাষায় জানুন।",
      lede: "Irish Fintax আইরিশ কর এবং ব্যক্তিগত অর্থব্যবস্থার একটি শিক্ষামূলক প্ল্যাটফর্ম: সহজ ব্যাখ্যা এবং ক্যালকুলেটর যা আপনি নিজে ব্যবহার করতে পারেন।",
    },
    whyEyebrow: "এটি কেন তৈরি",
    whyTitle: "কর বুঝতে কোনো মধ্যস্থতাকারীর প্রয়োজন নেই।",
    body: [
      "বেশিরভাগ মানুষ কর ও আর্থিক প্রশ্নের মুখোমুখি হন জীবনের জটিল মুহূর্তগুলোতে: প্রথম পে-স্লিপ প্রাপ্তি, শেয়ার বিক্রি, বাড়ি কেনা কিংবা নতুন ব্যবসা শুরু করা। সরকারি নিয়মগুলো সবার জন্য উন্মুক্ত হলেও তা মূলত বিশেষজ্ঞদের জন্য লেখা।",
      "এই সাইটটি সবকিছু সহজ ভাষায় উপস্থাপন করে এবং আপনার নিজস্ব সংখ্যা দিয়ে যাচাইয়ের সুযোগ দেয়, যাতে যেকোনো সিদ্ধান্ত নেওয়ার আগে আপনি পরিস্থিতি স্পষ্ট বুঝতে পারেন।",
      "এটি সাধারণ তথ্য, কোনো পেশাদার পরামর্শ নয়। করের হার এবং নিয়মাবলী পরিবর্তিত হয় এবং আপনার নিজস্ব পরিস্থিতি গুরুত্বপূর্ণ; তাই কোনো বড় সিদ্ধান্ত নেওয়ার আগে Revenue অথবা একজন অনুমোদিত পেশাদার উপদেষ্টার সাথে কথা বলুন।",
    ],
    sections: [
      { title: "কর ক্যালকুলেটর", description: "আইরিশ করহারের ভিত্তিতে আয়কর, ভ্যাট, করপোরেট কর, R&D কর ক্রেডিট, মূলধনি ভাতা, CGT, CAT, ভাড়ার আয় এবং ক্রিপ্টোর ক্যালকুলেটর।" },
      { title: "ব্যক্তিগত অর্থব্যবস্থা", description: "মর্টগেজের কিস্তি বা সম্পত্তির স্ট্যাম্প ডিউটি হিসাব করুন এবং ঝুঁকি, কর ও অর্থ উত্তোলনের সুবিধার ভিত্তিতে বিনিয়োগের বিকল্পগুলো পাশাপাশি তুলনা করুন।" },
      { title: "Accounting Hub", description: "কোম্পানি শুরু এবং পরিচালনার জন্য প্রয়োজনীয় মেমো, টেমপ্লেট, কর ও ভ্যাট ফরম এবং দিকনির্দেশনা।" },
      { title: "একটি প্রশ্ন করুন", description: "ক্যালকুলেটরে নেই এমন কোনো বিষয়ে আটকে গেছেন? নিজের ভাষায় প্রশ্ন করুন এবং ইমেইলে সহজ ভাষায় উত্তর পান।" },
    ],
    checkEyebrow: "আমরা কীভাবে তথ্য যাচাই করি",
    checkTitle: "প্রতিটি করসংক্রান্ত সংখ্যা মূল উৎস থেকে নেওয়া।",
    checkIntro: "একটি ক্যালকুলেটর কতটা নির্ভুল তা নির্ভর করে এর সংখ্যার ওপর, তাই এগুলো যেভাবে সঠিক রাখা হয় তা নিচে দেওয়া হলো।",
    checks: [
      { title: "অফিশিয়াল উৎস থেকে কর নিয়ম", body: "করহার, করের ধাপ এবং নিয়মাবলী নেওয়া হয় Revenue, gov.ie, Department of Finance এবং সরাসরি সংশ্লিষ্ট আইন থেকে। ডিপোজিটের সুদের হার, সরকারি বন্ডের ইল্ড এবং প্রত্যাশিত ফি-এর মতো বাজারের তথ্য নেওয়া হয় একই পেজে উল্লেখ করা উৎস থেকে। বিনিয়োগ প্ল্যানারের দীর্ঘমেয়াদি রিটার্নের সীমাগুলো কেবল উদাহরণ, কোনো উৎস থেকে নেওয়া পূর্বাভাস নয়। সংবাদ সাইট বা সারাংশ কখনোই কোনো করহারের উৎস নয়।" },
      { title: "নিয়ম বদলালে পুনরায় যাচাই", body: "প্রতিটি বাজেট এবং Finance Act-এর পর প্রতিটি ক্যালকুলেটর পুনরায় যাচাই করা হয়, এবং মর্টগেজের সুদের হার প্রতিটি ঋণদাতার নিজস্ব রেট পেজের সাথে নিয়মিত মিলিয়ে নেওয়া হয়।" },
      { title: "তারিখ ও সোর্স লিংকযুক্ত", body: "প্রতিটি কর ক্যালকুলেটরে সংখ্যাগুলো সর্বশেষ যাচাইয়ের তারিখ প্রদর্শিত হয় এবং সেগুলো Revenue-এর যে পেজের ওপর ভিত্তি করে, তার লিংক দেওয়া থাকে, যাতে আপনি নিজেও যাচাই করতে পারেন।" },
      { title: "কোনো ভুল চোখে পড়লে আমাদের জানান", body: "যদি কোনো সংখ্যা Revenue বা আপনার ঋণদাতার তথ্যের সাথে না মেলে, আমাদের জানান। আমরা মূল উৎসের সাথে মিলিয়ে তা সংশোধন করব।" },
    ],
    lastChecked: "প্রতিটি ক্যালকুলেটরের সর্বশেষ পূর্ণাঙ্গ যাচাই: {date}।",
    reviewerTitle: "হিসাবগুলো কে যাচাই করেন",
    notFound: {
      title: "পৃষ্ঠাটি পাওয়া যায়নি।",
      body: "আপনি যে পৃষ্ঠাটি খুঁজছেন তা স্থানান্তরিত হয়েছে অথবা আর বিদ্যমান নেই। হোম পেজে যান, অথবা আপনার প্রশ্নটি আমাদের পাঠান।",
      home: "হোম পেজে ফিরুন",
      contact: "একটি প্রশ্ন করুন",
    },
  },
  hi: {
    meta: {
      title: "हमारे बारे में",
      description:
        "Irish Fintax यह सीखने की एक जगह है कि आयरलैंड में टैक्स और निजी वित्त कैसे काम करते हैं, आसान भाषा में कैलकुलेटर, गाइड और टेम्पलेट के साथ।",
    },
    hero: {
      eyebrow: "हमारे बारे में",
      title: "सीखें कि पैसे का पहलू कैसे काम करता है।",
      lede: "Irish Fintax आयरलैंड के टैक्स और निजी वित्त के लिए एक शिक्षा मंच है: आसान भाषा में व्याख्या, और ऐसे कैलकुलेटर जिन्हें आप ख़ुद चला सकते हैं।",
    },
    whyEyebrow: "यह क्यों है",
    whyTitle: "टैक्स समझने के लिए अनुवादक की ज़रूरत नहीं होनी चाहिए।",
    body: [
      "ज़्यादातर लोगों के सामने टैक्स और पैसे के सवाल सबसे मुश्किल वक़्त पर आते हैं: पहली सैलरी स्लिप, शेयर बेचना, घर ख़रीदना, कंपनी शुरू करना। नियम सार्वजनिक हैं, लेकिन वे विशेषज्ञों के लिए लिखे जाते हैं।",
      "यह साइट उन्हें आसान भाषा में रखती है और आपको अपने आँकड़े आज़माने देती है, ताकि कोई फ़ैसला लेने से पहले आप समझें कि क्या हो रहा है।",
      "यह सामान्य जानकारी है, सलाह नहीं। दरें और नियम बदलते रहते हैं और आपकी अपनी स्थिति मायने रखती है, इसलिए कोई बड़ा फ़ैसला लेने से पहले Revenue या किसी योग्य, विनियमित सलाहकार से पुष्टि कर लें।",
    ],
    sections: [
      { title: "टैक्स कैलकुलेटर", description: "आयरलैंड की दरों पर आयकर, वैट, कॉर्पोरेशन टैक्स, R&D क्रेडिट, पूंजीगत भत्ते, CGT, CAT, किराये की आय और क्रिप्टो के कैलकुलेटर।" },
      { title: "निजी वित्त", description: "मॉर्टगेज या किसी संपत्ति की स्टांप ड्यूटी का हिसाब लगाएँ, और जोखिम, टैक्स और पैसे तक पहुँच के आधार पर निवेश के विकल्पों की आमने-सामने तुलना करें।" },
      { title: "अकाउंटिंग हब", description: "कंपनी शुरू करने और चलाने के लिए मेमो, टेम्पलेट, टैक्स और वैट फ़ॉर्म, और शुरुआत की गाइड।" },
      { title: "सवाल पूछें", description: "किसी ऐसी चीज़ पर अटके हैं जो टूल्स में नहीं है? अपने शब्दों में पूछें और ईमेल पर आसान भाषा में जवाब पाएँ।" },
    ],
    checkEyebrow: "हम आँकड़े कैसे जाँचते हैं",
    checkTitle: "टैक्स का हर आँकड़ा सीधे स्रोत से आता है।",
    checkIntro: "कोई कैलकुलेटर अपने आँकड़ों जितना ही अच्छा होता है, इसलिए उन्हें ऐसे सही रखा जाता है।",
    checks: [
      { title: "टैक्स के नियम आधिकारिक स्रोतों से", body: "टैक्स की दरें, स्लैब और नियम Revenue, gov.ie, वित्त विभाग और ख़ुद क़ानूनों से आते हैं। बाज़ार के आँकड़े, जैसे जमा दरें, सरकारी बॉन्ड की यील्ड और अनुमानित फ़ीस, उसी पेज पर बताए गए स्रोतों से आते हैं। निवेश प्लानर में लंबी अवधि के रिटर्न के दायरे सिर्फ़ उदाहरण हैं, किसी स्रोत से लिए गए पूर्वानुमान नहीं। समाचार साइटें और सारांश कभी किसी टैक्स दर का स्रोत नहीं होते।" },
      { title: "नियम बदलने पर फिर से जाँच", body: "हर बजट और वित्त अधिनियम के बाद हर कैलकुलेटर फिर से जाँचा जाता है, और मॉर्टगेज दरें नियमित रूप से हर ऋणदाता के अपने दरों वाले पेज से मिलाई जाती हैं।" },
      { title: "तारीख़ और लिंक के साथ", body: "हर टैक्स कैलकुलेटर दिखाता है कि उसके आँकड़े आख़िरी बार कब जाँचे गए, और Revenue के उस पेज का लिंक देता है जिस पर वे आधारित हैं, ताकि आप ख़ुद भी जाँच सकें।" },
      { title: "कुछ ग़लत लगे तो बताएँ", body: "अगर कोई आँकड़ा Revenue या आपके ऋणदाता के पास दिखने वाले आँकड़े से मेल न खाए, तो हमसे पूछें। हम उसे स्रोत से मिलाकर ठीक करते हैं।" },
    ],
    lastChecked: "सभी कैलकुलेटरों की पिछली पूरी जाँच: {date}।",
    reviewerTitle: "आँकड़े कौन जाँचता है",
    notFound: {
      title: "पेज नहीं मिला।",
      body: "आप जो पेज ढूँढ रहे हैं वह हटा दिया गया है या अब मौजूद नहीं है। होम पर वापस जाएँ, या हमसे अपना सवाल पूछें।",
      home: "होम पर वापस जाएँ",
      contact: "सवाल पूछें",
    },
  },
};
