import type { Translations } from "../i18n";

/* The contact page, its question wizard and the action's errors.
   `faqs` pairs by index with CONTACT_FAQS (lib/contact-faqs.ts), which keeps
   the hrefs; each language matches its own keywords against what is typed.
   Topic chips submit the ENGLISH label (the admin inbox reads it); `topics`
   only changes what is shown, keyed by that English label. */

const en = {
  meta: {
    title: "Ask a question",
    description:
      "Ask a question about Irish tax or personal finance and get a plain-English answer by email.",
  },
  hero: {
    eyebrow: "Ask a question",
    title: "Ask us anything about tax and money.",
    lede: "No question is too basic. Ask it the way you’d ask a friend and we’ll explain it in plain English.",
  },
  nextHeading: "What happens next",
  nextSteps: [
    "Pick a topic and ask it in your own words.",
    "A real person reads it and replies by email, in plain English.",
    "Ask while signed in and your questions and answers stay in your account.",
  ],
  preferEmail: "Prefer email?",

  form: {
    steps: [
      { title: "Topic", prompt: "What's your question about?", sub: "Pick the closest topic: you can ask your question next." },
      { title: "Your question", prompt: "What would you like to know?", sub: "A sentence or two is plenty. Ask it the way you'd ask a friend." },
      { title: "Your details", prompt: "Where should we send the answer?", sub: "A real person reads every question and replies by email." },
    ],
    stepOf: "Step {n} of {total}",
    notSure: "Not sure yet",
    startingCompany: "Starting a company",
    siteProblem: "Something looks wrong on the site",
    chooseTopic: "Choose a topic",
    askLegend: "Ask your question",
    questionLabel: "Your question",
    questionPlaceholder: "e.g. How is capital gains tax worked out when I sell shares?",
    mightHelp: "While you’re here, this might help",
    detailsLegend: "Your contact details",
    nameLabel: "Your name",
    namePlaceholder: "Jane Smith",
    emailLabel: "Email",
    emailPlaceholder: "jane@company.co",
    companyLabel: "Company",
    optional: "(optional)",
    companyPlaceholder: "Company Ltd",
    back: "Back",
    next: "Next",
    sending: "Sending…",
    send: "Send question",
    footnote: "We reply by email: no newsletters, no spam.",
    privacyLink: "How we handle your data",
    successTitle: "Thank you, we’ve got it.",
    successBody: "Your question is in. A real person, not an autoresponder, will reply by email.",
    successSpam: "We’ve emailed you a confirmation. If it isn’t in your inbox, check your spam or junk folder.",
  },

  errors: {
    name: "Please tell us your name.",
    email: "Please enter a valid email address.",
    message: "Tell us a little more: a sentence or two is plenty.",
    rateLimited: "Too many questions have been sent recently. Please wait an hour or email us.",
    offline: "We couldn't reach the server. Check your connection and try again. What you typed is still here. If it keeps happening, copy what you typed and reload the page.",
  },

  faqs: [
    {
      q: "Do I have to register for VAT?",
      a: "You register once your turnover in a calendar year passes €85,000 for goods or €42,500 for services. Our VAT tool shows your net position.",
      keywords: ["vat", "register for vat", "vat3", "threshold"],
    },
    {
      q: "How much Capital Gains Tax will I pay?",
      a: "CGT is 31% on disposals from 7 October 2026 (33% before), with indexation relief on older assets. Estimate it with the CGT calculator.",
      keywords: ["capital gains", "cgt", "selling", "sold", "disposal", "shares"],
    },
    {
      q: "Is a gift or inheritance taxable?",
      a: "Capital Acquisitions Tax at 33% above your group threshold, with agricultural and business relief. Try the CAT calculator.",
      keywords: ["gift", "inheritance", "inherit", "cat", "estate", "family farm", "bequest"],
    },
    {
      q: "What Corporation Tax rate applies?",
      a: "12.5% on trading profits, 25% on passive income. The corporation tax tool totals it for you.",
      keywords: ["corporation tax", "corporate tax", "trading profit", "12.5", "company tax"],
    },
  ],
};

export type ContactMessages = typeof en;

export const contactMessages: Translations<ContactMessages> = {
  en,

  es: {
    meta: {
      title: "Haz una pregunta",
      description:
        "Haz una pregunta sobre impuestos o finanzas personales en Irlanda y recibe por correo una respuesta clara.",
    },
    hero: {
      eyebrow: "Haz una pregunta",
      title: "Pregúntanos lo que quieras sobre impuestos y dinero.",
      lede: "Ninguna pregunta es demasiado básica. Pregúntalo como se lo preguntarías a un amigo y te lo explicaremos con palabras sencillas.",
    },
    nextHeading: "Qué pasa después",
    nextSteps: [
      "Elige un tema y pregunta con tus propias palabras.",
      "Una persona real lo lee y responde por correo, con palabras sencillas.",
      "Pregunta con la sesión iniciada y tus preguntas y respuestas se quedan en tu cuenta.",
    ],
    preferEmail: "¿Prefieres el correo?",
    form: {
      steps: [
        { title: "Tema", prompt: "¿Sobre qué es tu pregunta?", sub: "Elige el tema más cercano: después podrás hacer tu pregunta." },
        { title: "Tu pregunta", prompt: "¿Qué te gustaría saber?", sub: "Con una o dos frases basta. Pregúntalo como se lo preguntarías a un amigo." },
        { title: "Tus datos", prompt: "¿Dónde te enviamos la respuesta?", sub: "Una persona real lee cada pregunta y responde por correo." },
      ],
      stepOf: "Paso {n} de {total}",
      notSure: "Aún no lo sé",
      startingCompany: "Crear una empresa",
      siteProblem: "Algo no va bien en el sitio",
      chooseTopic: "Elige un tema",
      askLegend: "Haz tu pregunta",
      questionLabel: "Tu pregunta",
      questionPlaceholder: "p. ej., ¿Cómo se calcula el impuesto sobre ganancias de capital cuando vendo acciones?",
      mightHelp: "Ya que estás aquí, esto puede ayudarte",
      detailsLegend: "Tus datos de contacto",
      nameLabel: "Tu nombre",
      namePlaceholder: "Ana García",
      emailLabel: "Correo electrónico",
      emailPlaceholder: "ana@empresa.com",
      companyLabel: "Empresa",
      optional: "(opcional)",
      companyPlaceholder: "Empresa S.L.",
      back: "Atrás",
      next: "Siguiente",
      sending: "Enviando…",
      send: "Enviar pregunta",
      footnote: "Respondemos por correo: sin boletines ni spam.",
      privacyLink: "Cómo tratamos tus datos",
      successTitle: "Gracias, la hemos recibido.",
      successBody: "Tu pregunta ha llegado. Te responderá por correo una persona real, no una respuesta automática.",
      successSpam: "Te hemos enviado una confirmación por correo. Si no está en tu bandeja de entrada, revisa la carpeta de spam o correo no deseado.",
    },
    errors: {
      name: "Dinos tu nombre, por favor.",
      email: "Introduce una dirección de correo válida.",
      message: "Cuéntanos un poco más: con una o dos frases basta.",
      rateLimited: "Se han enviado demasiadas preguntas recientemente. Espera una hora o escríbenos por correo.",
      offline: "No hemos podido conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo. Lo que has escrito sigue aquí. Si sigue pasando, copia lo que has escrito y recarga la página.",
    },
    faqs: [
      {
        q: "¿Tengo que darme de alta en el IVA?",
        a: "Te das de alta en cuanto tu facturación en un año natural supera 85.000 € en bienes o 42.500 € en servicios. Nuestra herramienta de IVA muestra tu saldo.",
        keywords: ["iva", "alta", "umbral", "vat"],
      },
      {
        q: "¿Cuánto pagaré de impuesto sobre ganancias de capital?",
        a: "El CGT es del 31 % en las ventas desde el 7 de octubre de 2026 (antes, 33 %), con ajuste por inflación en activos antiguos. Calcúlalo con la calculadora de CGT.",
        keywords: ["ganancia", "plusvalía", "cgt", "vender", "vendí", "venta", "acciones"],
      },
      {
        q: "¿Tributa una donación o una herencia?",
        a: "El impuesto sobre adquisiciones de capital (CAT) es del 33 % por encima del umbral de tu grupo, con deducciones agrarias y empresariales. Prueba la calculadora de CAT.",
        keywords: ["donación", "regalo", "herencia", "heredar", "heredé", "cat", "granja familiar"],
      },
      {
        q: "¿Qué tipo del impuesto de sociedades se aplica?",
        a: "12,5 % sobre los beneficios comerciales y 25 % sobre los ingresos pasivos. La herramienta del impuesto de sociedades lo suma por ti.",
        keywords: ["impuesto de sociedades", "sociedades", "beneficio", "12,5", "empresa"],
      },
    ],
  },

  pt: {
    meta: {
      title: "Faça uma pergunta",
      description:
        "Faça uma pergunta sobre impostos ou finanças pessoais na Irlanda e receba por e-mail uma resposta clara.",
    },
    hero: {
      eyebrow: "Faça uma pergunta",
      title: "Pergunte o que quiser sobre impostos e dinheiro.",
      lede: "Nenhuma pergunta é básica demais. Pergunte do jeito que perguntaria a um amigo e explicamos em palavras simples.",
    },
    nextHeading: "O que acontece depois",
    nextSteps: [
      "Escolha um tema e pergunte com suas palavras.",
      "Uma pessoa de verdade lê e responde por e-mail, em palavras simples.",
      "Pergunte com a sessão iniciada e suas perguntas e respostas ficam na sua conta.",
    ],
    preferEmail: "Prefere e-mail?",
    form: {
      steps: [
        { title: "Tema", prompt: "Sobre o que é a sua pergunta?", sub: "Escolha o tema mais próximo: depois você faz a pergunta." },
        { title: "Sua pergunta", prompt: "O que você gostaria de saber?", sub: "Uma ou duas frases bastam. Pergunte do jeito que perguntaria a um amigo." },
        { title: "Seus dados", prompt: "Para onde enviamos a resposta?", sub: "Uma pessoa de verdade lê cada pergunta e responde por e-mail." },
      ],
      stepOf: "Etapa {n} de {total}",
      notSure: "Ainda não sei",
      startingCompany: "Abrir uma empresa",
      siteProblem: "Algo parece errado no site",
      chooseTopic: "Escolha um tema",
      askLegend: "Faça sua pergunta",
      questionLabel: "Sua pergunta",
      questionPlaceholder: "ex.: Como é calculado o imposto sobre ganho de capital quando vendo ações?",
      mightHelp: "Já que você está aqui, isto pode ajudar",
      detailsLegend: "Seus dados de contato",
      nameLabel: "Seu nome",
      namePlaceholder: "Ana Souza",
      emailLabel: "E-mail",
      emailPlaceholder: "ana@empresa.com",
      companyLabel: "Empresa",
      optional: "(opcional)",
      companyPlaceholder: "Empresa Ltda.",
      back: "Voltar",
      next: "Próximo",
      sending: "Enviando…",
      send: "Enviar pergunta",
      footnote: "Respondemos por e-mail: sem newsletters, sem spam.",
      privacyLink: "Como tratamos seus dados",
      successTitle: "Obrigado, recebemos.",
      successBody: "Sua pergunta chegou. Uma pessoa de verdade, não uma resposta automática, vai responder por e-mail.",
      successSpam: "Enviamos uma confirmação por e-mail. Se não estiver na sua caixa de entrada, confira a pasta de spam ou lixo eletrônico.",
    },
    errors: {
      name: "Por favor, diga seu nome.",
      email: "Informe um endereço de e-mail válido.",
      message: "Conte um pouco mais: uma ou duas frases bastam.",
      rateLimited: "Muitas perguntas foram enviadas recentemente. Aguarde uma hora ou envie um e-mail.",
      offline: "Não conseguimos acessar o servidor. Verifique sua conexão e tente de novo. O que você digitou continua aqui. Se continuar acontecendo, copie o que você digitou e recarregue a página.",
    },
    faqs: [
      {
        q: "Preciso me registrar no IVA?",
        a: "Você se registra assim que o seu faturamento em um ano civil passa de € 85.000 em mercadorias ou € 42.500 em serviços. Nossa ferramenta de IVA mostra seu saldo.",
        keywords: ["iva", "registrar", "registro", "limite", "vat"],
      },
      {
        q: "Quanto vou pagar de imposto sobre ganho de capital?",
        a: "O CGT é de 31% nas vendas a partir de 7 de outubro de 2026 (antes, 33%), com correção pela inflação para bens mais antigos. Estime com a calculadora de CGT.",
        keywords: ["ganho de capital", "cgt", "vender", "vendi", "venda", "ações"],
      },
      {
        q: "Doação ou herança paga imposto?",
        a: "O imposto sobre aquisições de capital (CAT) é de 33% acima do limite do seu grupo, com isenções agrícolas e empresariais. Experimente a calculadora de CAT.",
        keywords: ["doação", "presente", "herança", "herdar", "herdei", "cat", "fazenda"],
      },
      {
        q: "Qual alíquota do imposto sobre empresas se aplica?",
        a: "12,5% sobre lucros comerciais e 25% sobre rendimentos passivos. A ferramenta do imposto sobre empresas soma para você.",
        keywords: ["imposto sobre empresas", "imposto corporativo", "lucro", "12,5", "empresa"],
      },
    ],
  },

  ga: {
    meta: {
      title: "Cuir ceist",
      description:
        "Cuir ceist faoi cháin nó airgeadas pearsanta in Éirinn agus faigh freagra soiléir ar ríomhphost.",
    },
    hero: {
      eyebrow: "Cuir ceist",
      title: "Cuir ceist orainn faoi cháin agus airgead.",
      lede: "Níl aon cheist ró-bhunúsach. Cuir í mar a chuirfeá ar chara í agus míneoimid i dteanga shimplí í.",
    },
    nextHeading: "Cad a tharlóidh ansin",
    nextSteps: [
      "Roghnaigh ábhar agus cuir do cheist i d’fhocail féin.",
      "Léann duine í agus freagraíonn sé ar ríomhphost, i dteanga shimplí.",
      "Cuir ceist agus tú sínithe isteach agus fanfaidh do cheisteanna agus na freagraí i do chuntas.",
    ],
    preferEmail: "B’fhearr leat ríomhphost?",
    form: {
      steps: [
        { title: "Ábhar", prompt: "Cad faoi a bhfuil do cheist?", sub: "Roghnaigh an t-ábhar is gaire: is féidir leat do cheist a chur ina dhiaidh sin." },
        { title: "Do cheist", prompt: "Cad ba mhaith leat a fháil amach?", sub: "Is leor abairt nó dhó. Cuir í mar a chuirfeá ar chara í." },
        { title: "Do shonraí", prompt: "Cá seolfaimid an freagra?", sub: "Léann duine gach ceist agus freagraíonn sé ar ríomhphost." },
      ],
      stepOf: "Céim {n} de {total}",
      notSure: "Níl a fhios agam fós",
      startingCompany: "Comhlacht a bhunú",
      siteProblem: "Tá cuma mhícheart ar rud éigin ar an suíomh",
      chooseTopic: "Roghnaigh ábhar",
      askLegend: "Cuir do cheist",
      questionLabel: "Do cheist",
      questionPlaceholder: "m.sh. Conas a oibrítear amach cáin ghnóchan caipitiúil nuair a dhíolaim scaireanna?",
      mightHelp: "Ós rud é go bhfuil tú anseo, b’fhéidir go gcabhródh sé seo",
      detailsLegend: "Do shonraí teagmhála",
      nameLabel: "D’ainm",
      namePlaceholder: "Síle Ní Bhriain",
      emailLabel: "Ríomhphost",
      emailPlaceholder: "sile@comhlacht.ie",
      companyLabel: "Comhlacht",
      optional: "(roghnach)",
      companyPlaceholder: "Comhlacht Teo.",
      back: "Siar",
      next: "Ar aghaidh",
      sending: "Á sheoladh…",
      send: "Seol an cheist",
      footnote: "Freagraímid ar ríomhphost: gan nuachtlitreacha, gan turscar.",
      privacyLink: "Conas a láimhseálaimid do shonraí",
      successTitle: "Go raibh maith agat, fuaireamar í.",
      successBody: "Tá do cheist faighte againn. Freagróidh duine ar ríomhphost, ní freagróir uathoibríoch.",
      successSpam: "Sheolamar dearbhú chugat ar ríomhphost. Mura bhfuil sé i do bhosca isteach, féach i d’fhillteán turscair.",
    },
    errors: {
      name: "Inis d’ainm dúinn, le do thoil.",
      email: "Cuir isteach seoladh ríomhphoist bailí.",
      message: "Inis beagán eile dúinn: is leor abairt nó dhó.",
      rateLimited: "Seoladh an iomarca ceisteanna le déanaí. Fan uair an chloig nó seol ríomhphost chugainn.",
      offline: "Níorbh fhéidir linn teacht ar an bhfreastalaí. Seiceáil do nasc agus bain triail eile as. Tá an méid a chlóscríobh tú anseo fós. Má leanann sé ar aghaidh, cóipeáil an méid a chlóscríobh tú agus athlódáil an leathanach.",
    },
    faqs: [
      {
        q: "An gá dom clárú le haghaidh CBL?",
        a: "Cláraíonn tú a luaithe a sháraíonn do láimhdeachas i mbliain féilire €85,000 d’earraí nó €42,500 do sheirbhísí. Taispeánann ár n-uirlis CBL do ghlanstaid.",
        keywords: ["cbl", "cáin bhreisluacha", "clárú", "tairseach", "vat"],
      },
      {
        q: "Cé mhéad cánach gnóchan caipitiúil a íocfaidh mé?",
        a: "Tá CGC 31% ar dhiúscairtí ó 7 Deireadh Fómhair 2026 (33% roimhe sin), le faoiseamh innéacsaithe ar shócmhainní níos sine. Meas é leis an áireamhán CGC.",
        keywords: ["gnóchan", "cgc", "cgt", "díol", "dhíol", "scaireanna"],
      },
      {
        q: "An bhfuil cáin ar bhronntanas nó ar oidhreacht?",
        a: "Cáin Fháltas Caipitiúil ag 33% os cionn tairseach do ghrúpa, le faoiseamh talmhaíochta agus gnó. Bain triail as an áireamhán CFC.",
        keywords: ["bronntanas", "oidhreacht", "cfc", "cat", "eastát", "feirm"],
      },
      {
        q: "Cén ráta cánach corparáide a bhaineann leis?",
        a: "12.5% ar bhrabúis trádála, 25% ar ioncam éighníomhach. Áiríonn an uirlis cánach corparáide an t-iomlán duit.",
        keywords: ["cáin chorparáide", "corparáid", "brabús", "12.5", "comhlacht"],
      },
    ],
  },

  ar: {
    meta: {
      title: "اطرح سؤالًا",
      description:
        "اطرح سؤالًا عن الضرائب أو التمويل الشخصي في أيرلندا واحصل على إجابة بلغة بسيطة بالبريد الإلكتروني.",
    },
    hero: {
      eyebrow: "اطرح سؤالًا",
      title: "اسألنا أي شيء عن الضرائب والمال.",
      lede: "لا يوجد سؤال بسيط أكثر من اللازم. اسأله كما تسأل صديقًا وسنشرحه لك بلغة بسيطة.",
    },
    nextHeading: "ماذا يحدث بعد ذلك",
    nextSteps: [
      "اختر موضوعًا واسأل بكلماتك.",
      "يقرأه شخص حقيقي ويرد بالبريد الإلكتروني بلغة بسيطة.",
      "اسأل وأنت مسجّل الدخول وستبقى أسئلتك وإجاباتك في حسابك.",
    ],
    preferEmail: "تفضّل البريد الإلكتروني؟",

    form: {
      steps: [
        { title: "الموضوع", prompt: "عمّ يدور سؤالك؟", sub: "اختر أقرب موضوع: يمكنك طرح سؤالك في الخطوة التالية." },
        { title: "سؤالك", prompt: "ماذا تريد أن تعرف؟", sub: "جملة أو جملتان تكفيان. اسأله كما تسأل صديقًا." },
        { title: "بياناتك", prompt: "إلى أين نرسل الإجابة؟", sub: "يقرأ شخص حقيقي كل سؤال ويرد بالبريد الإلكتروني." },
      ],
      stepOf: "الخطوة {n} من {total}",
      notSure: "لست متأكدًا بعد",
      startingCompany: "تأسيس شركة",
      siteProblem: "شيء ما يبدو غير صحيح في الموقع",
      chooseTopic: "اختر موضوعًا",
      askLegend: "اطرح سؤالك",
      questionLabel: "سؤالك",
      questionPlaceholder: "مثلًا: كيف تُحسب ضريبة الأرباح الرأسمالية عندما أبيع أسهمًا؟",
      mightHelp: "ما دمت هنا، قد يفيدك هذا",
      detailsLegend: "بيانات التواصل",
      nameLabel: "اسمك",
      namePlaceholder: "سارة أحمد",
      emailLabel: "البريد الإلكتروني",
      emailPlaceholder: "sara@company.co",
      companyLabel: "الشركة",
      optional: "(اختياري)",
      companyPlaceholder: "Company Ltd",
      back: "رجوع",
      next: "التالي",
      sending: "جارٍ الإرسال…",
      send: "أرسل السؤال",
      footnote: "نرد بالبريد الإلكتروني: لا نشرات إخبارية ولا رسائل مزعجة.",
      privacyLink: "كيف نتعامل مع بياناتك",
      successTitle: "شكرًا لك، وصلنا سؤالك.",
      successBody: "تم استلام سؤالك. سيرد عليك شخص حقيقي، لا رد آلي، بالبريد الإلكتروني.",
      successSpam: "أرسلنا إليك تأكيدًا بالبريد الإلكتروني. إن لم تجده في صندوق الوارد، فتحقق من مجلد الرسائل المزعجة.",
    },

    errors: {
      name: "يُرجى إخبارنا باسمك.",
      email: "يُرجى إدخال عنوان بريد إلكتروني صالح.",
      message: "أخبرنا بالمزيد قليلًا: جملة أو جملتان تكفيان.",
      rateLimited: "أُرسل عدد كبير جدًا من الأسئلة مؤخرًا. يُرجى الانتظار ساعة أو مراسلتنا بالبريد الإلكتروني.",
      offline: "تعذّر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى. ما كتبته لا يزال هنا. إذا تكرر ذلك، فانسخ ما كتبته وأعد تحميل الصفحة.",
    },

    faqs: [
      {
        q: "هل يجب أن أسجل في ضريبة القيمة المضافة؟",
        a: "تسجّل بمجرد أن يتجاوز رقم أعمالك في السنة التقويمية 85,000 يورو للسلع أو 42,500 يورو للخدمات. تعرض أداة ضريبة القيمة المضافة وضعك الصافي.",
        keywords: ["ضريبة القيمة المضافة", "القيمة المضافة", "تسجيل", "vat", "vat3", "الحد"],
      },
      {
        q: "كم سأدفع من ضريبة الأرباح الرأسمالية؟",
        a: "CGT بنسبة 31% على عمليات التصرف اعتبارًا من 7 أكتوبر 2026 (33% قبل ذلك)، مع إعفاء التعديل بالتضخم للأصول الأقدم. قدّرها بحاسبة CGT.",
        keywords: ["الأرباح الرأسمالية", "أرباح رأسمالية", "cgt", "بيع", "بعت", "أسهم", "التصرف"],
      },
      {
        q: "هل تخضع الهبة أو الميراث للضريبة؟",
        a: "ضريبة الاقتناء الرأسمالي بنسبة 33% فوق حد مجموعتك، مع الإعفاء الزراعي وإعفاء الأعمال. جرّب حاسبة CAT.",
        keywords: ["هبة", "هدية", "ميراث", "إرث", "ورثت", "cat", "تركة", "مزرعة عائلية"],
      },
      {
        q: "ما معدل ضريبة الشركات المطبق؟",
        a: "12.5% على الأرباح التجارية، و25% على الدخل السلبي. تجمعها لك أداة ضريبة الشركات.",
        keywords: ["ضريبة الشركات", "شركة", "شركات", "الربح التجاري", "12.5"],
      },
    ],
  },

  bn: {
    meta: {
      title: "একটি প্রশ্ন করুন",
      description:
        "আইরিশ কর বা ব্যক্তিগত অর্থব্যবস্থা সম্পর্কে প্রশ্ন করুন এবং ইমেইলে সহজ ভাষায় উত্তর পান।",
    },
    hero: {
      eyebrow: "একটি প্রশ্ন করুন",
      title: "কর এবং অর্থ সংক্রান্ত যেকোনো প্রশ্ন আমাদের করুন।",
      lede: "কোনো প্রশ্নই ছোট নয়। বন্ধুর সাথে যেভাবে কথা বলেন সেভাবেই প্রশ্ন করুন, আমরা সহজ বাংলায় তা বুঝিয়ে দেব।",
    },
    nextHeading: "পরবর্তী পদক্ষেপ",
    nextSteps: [
      "একটি বিষয় বেছে নিন এবং নিজের ভাষায় প্রশ্ন করুন।",
      "একজন সত্যিকারের মানুষ প্রশ্নটি পড়ে ইমেইলে সহজ ভাষায় উত্তর দেবেন।",
      "লগইন থাকা অবস্থায় প্রশ্ন করলে আপনার সব প্রশ্ন ও উত্তর অ্যাকাউন্টে সংরক্ষিত থাকবে।",
    ],
    preferEmail: "ইমেইল করতে চান?",

    form: {
      steps: [
        { title: "বিষয়", prompt: "আপনার প্রশ্নটি কী সম্পর্কিত?", sub: "সবচেয়ে কাছাকাছি বিষয়টি বেছে নিন: পরবর্তী ধাপে আপনি প্রশ্নটি লিখতে পারবেন।" },
        { title: "আপনার প্রশ্ন", prompt: "আপনি কী জানতে চান?", sub: "একটি বা দুটি বাক্যই যথেষ্ট। একজন বন্ধুকে যেভাবে জিজ্ঞেস করেন সেভাবে লিখুন।" },
        { title: "আপনার তথ্য", prompt: "উত্তরটি আমরা কোথায় পাঠাব?", sub: "প্রতিটি প্রশ্ন একজন মানুষ মনোযোগ দিয়ে পড়েন এবং ইমেইলে উত্তর দেন।" },
      ],
      stepOf: "ধাপ {n} / {total}",
      notSure: "এখনও নিশ্চিত নন",
      startingCompany: "কোম্পানি শুরু করা",
      siteProblem: "সাইটে কিছু ভুল মনে হচ্ছে",
      chooseTopic: "একটি বিষয় বেছে নিন",
      askLegend: "আপনার প্রশ্ন লিখুন",
      questionLabel: "আপনার প্রশ্ন",
      questionPlaceholder: "যেমন: শেয়ার বিক্রি করার সময় মূলধনি লাভ কর কীভাবে হিসাব করা হয়?",
      mightHelp: "আপনি এখানে থাকা অবস্থায় এটি কাজে লাগতে পারে",
      detailsLegend: "আপনার যোগাযোগের তথ্য",
      nameLabel: "আপনার নাম",
      namePlaceholder: "Jane Smith",
      emailLabel: "ইমেইল",
      emailPlaceholder: "jane@company.co",
      companyLabel: "প্রতিষ্ঠান",
      optional: "(ঐচ্ছিক)",
      companyPlaceholder: "Company Ltd",
      back: "পেছনে",
      next: "পরবর্তী",
      sending: "পাঠানো হচ্ছে...",
      send: "প্রশ্ন পাঠান",
      footnote: "আমরা ইমেইলে উত্তর দিই: কোনো নিউজলেটার নেই, কোনো স্প্যাম নেই।",
      privacyLink: "আমরা আপনার তথ্য কীভাবে পরিচালনা করি",
      successTitle: "ধন্যবাদ, আমরা প্রশ্নটি পেয়েছি।",
      successBody: "আপনার প্রশ্নটি জমা হয়েছে। কোনো স্বয়ংক্রিয় রোবট নয়, একজন ব্যক্তি সরাসরি ইমেইলে উত্তর দেবেন।",
      successSpam: "আমরা আপনাকে একটি নিশ্চিতকরণ ইমেইল পাঠিয়েছি। ইনবক্সে না পেলে স্প্যাম বা জাঙ্ক ফোল্ডার চেক করুন।",
    },

    errors: {
      name: "আপনার নাম লিখুন।",
      email: "একটি সঠিক ইমেইল ঠিকানা দিন।",
      message: "আমাদের বিস্তারিত বলুন: এক বা দুটি বাক্যই যথেষ্ট।",
      rateLimited: "সম্প্রতি অনেকগুলো প্রশ্ন পাঠানো হয়েছে। এক ঘণ্টা পর আবার চেষ্টা করুন অথবা আমাদের ইমেইল করুন।",
      offline: "সার্ভারের সাথে যোগাযোগ করা যায়নি। আপনার ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন। আপনি যা লিখেছেন তা এখনো এখানেই আছে। বারবার এমন হলে, আপনার লেখাটি কপি করে পেজটি আবার লোড করুন।",
    },

    faqs: [
      {
        q: "আমাকে কি ভ্যাটের জন্য নিবন্ধন করতে হবে?",
        a: "এক ক্যালেন্ডার বছরে আপনার টার্নওভার পণ্যের ক্ষেত্রে €85,000 বা সেবার ক্ষেত্রে €42,500 পার হলে নিবন্ধন করতে হয়। আমাদের ভ্যাট টুল আপনার নিট অবস্থান দেখিয়ে দেবে।",
        keywords: ["ভ্যাট", "মূসক", "নিবন্ধন", "রেজিস্ট্রেশন", "রেজিস্টার", "vat", "vat3", "সীমা"],
      },
      {
        q: "আমাকে কত টাকা মূলধনি লাভ কর দিতে হবে?",
        a: "7 অক্টোবর 2026 থেকে বিক্রির ক্ষেত্রে CGT 31% (পূর্বে 33% ছিল), সাথে পুরাতন সম্পদে মূল্যস্ফীতি সমন্বয় ছাড়। CGT ক্যালকুলেটরে এটি হিসাব করে নিন।",
        keywords: ["মূলধনী মুনাফা", "মুনাফা কর", "ক্যাপিটাল গেইন", "গেইন ট্যাক্স", "cgt", "বিক্রি", "বিক্রি করেছি", "বেচেছি", "শেয়ার", "capital gains"],
      },
      {
        q: "উপহার বা উত্তরাধিকার কি করযোগ্য?",
        a: "গ্রুপভিত্তিক করমুক্ত সীমার অতিরিক্ত অংশের ওপর 33% হারে Capital Acquisitions Tax প্রযোজ্য, সাথে কৃষি ও ব্যবসায় কর ছাড়। CAT ক্যালকুলেটর ব্যবহার করে দেখুন।",
        keywords: ["উপহার", "গিফট", "উত্তরাধিকার", "উত্তরাধিকারী", "ওয়ারিশ", "সম্পত্তি পেয়েছি", "cat", "পারিবারিক খামার", "gift", "inheritance"],
      },
      {
        q: "কোন করপোরেট করহার প্রযোজ্য হয়?",
        a: "ব্যবসার লাভের ওপর 12.5%, আর পরোক্ষ বা নিষ্ক্রিয় আয়ের ওপর 25%। করপোরেট কর টুলটি আপনার জন্য মোট হিসাব করে দেবে।",
        keywords: ["কর্পোরেশন ট্যাক্স", "কোম্পানির কর", "কোম্পানির ট্যাক্স", "কোম্পানি", "ব্যবসায়িক মুনাফা", "ব্যবসার লাভ", "12.5", "corporation tax"],
      },
    ],
  },

  hi: {
    meta: {
      title: "सवाल पूछें",
      description:
        "आयरलैंड के टैक्स या निजी वित्त के बारे में सवाल पूछें और ईमेल पर आसान भाषा में जवाब पाएँ।",
    },
    hero: {
      eyebrow: "सवाल पूछें",
      title: "टैक्स और पैसे के बारे में हमसे कुछ भी पूछें।",
      lede: "कोई सवाल बहुत बुनियादी नहीं होता। वैसे ही पूछें जैसे किसी दोस्त से पूछते, हम आसान भाषा में समझा देंगे।",
    },
    nextHeading: "आगे क्या होता है",
    nextSteps: [
      "विषय चुनें और अपने शब्दों में पूछें।",
      "एक असली इंसान इसे पढ़ता है और ईमेल पर आसान भाषा में जवाब देता है।",
      "साइन इन करके पूछें, तो आपके सवाल और जवाब आपके अकाउंट में रहते हैं।",
    ],
    preferEmail: "ईमेल पसंद है?",

    form: {
      steps: [
        { title: "विषय", prompt: "आपका सवाल किस बारे में है?", sub: "सबसे क़रीबी विषय चुनें: अगले क़दम में आप अपना सवाल लिख सकते हैं।" },
        { title: "आपका सवाल", prompt: "आप क्या जानना चाहते हैं?", sub: "एक-दो वाक्य काफ़ी हैं। वैसे ही पूछें जैसे किसी दोस्त से पूछते।" },
        { title: "आपकी जानकारी", prompt: "जवाब कहाँ भेजें?", sub: "एक असली इंसान हर सवाल पढ़ता है और ईमेल पर जवाब देता है।" },
      ],
      stepOf: "क़दम {n} / {total}",
      notSure: "अभी पक्का नहीं",
      startingCompany: "कंपनी शुरू करना",
      siteProblem: "साइट पर कुछ गलत लग रहा है",
      chooseTopic: "विषय चुनें",
      askLegend: "अपना सवाल पूछें",
      questionLabel: "आपका सवाल",
      questionPlaceholder: "जैसे: शेयर बेचने पर पूंजीगत लाभ कर कैसे निकाला जाता है?",
      mightHelp: "इस बीच, यह काम आ सकता है",
      detailsLegend: "आपकी संपर्क जानकारी",
      nameLabel: "आपका नाम",
      namePlaceholder: "जैसे: प्रिया शर्मा",
      emailLabel: "ईमेल",
      emailPlaceholder: "priya@company.co",
      companyLabel: "कंपनी",
      optional: "(वैकल्पिक)",
      companyPlaceholder: "Company Ltd",
      back: "पीछे",
      next: "आगे",
      sending: "भेजा जा रहा है…",
      send: "सवाल भेजें",
      footnote: "हम ईमेल पर जवाब देते हैं: कोई न्यूज़लेटर नहीं, कोई स्पैम नहीं।",
      privacyLink: "हम आपका डेटा कैसे सँभालते हैं",
      successTitle: "धन्यवाद, हमें मिल गया।",
      successBody: "आपका सवाल पहुँच गया है। कोई ऑटो-रिप्लाई नहीं, एक असली इंसान ईमेल पर जवाब देगा।",
      successSpam: "हमने आपको पुष्टि का ईमेल भेजा है। अगर वह इनबॉक्स में नहीं है, तो स्पैम या जंक फ़ोल्डर देखें।",
    },

    errors: {
      name: "कृपया अपना नाम बताएँ।",
      email: "कृपया एक सही ईमेल पता डालें।",
      message: "थोड़ा और बताएँ: एक-दो वाक्य काफ़ी हैं।",
      rateLimited: "हाल ही में बहुत ज़्यादा सवाल भेजे गए हैं। कृपया एक घंटा रुकें या हमें ईमेल करें।",
      offline: "हम सर्वर तक नहीं पहुँच सके। अपना कनेक्शन जाँचें और फिर से कोशिश करें। आपने जो लिखा है, वह यहीं है। अगर ऐसा बार-बार हो, तो आपने जो लिखा है उसे कॉपी करें और पेज फिर से लोड करें।",
    },

    faqs: [
      {
        q: "क्या मुझे वैट के लिए पंजीकरण कराना होगा?",
        a: "जैसे ही एक कैलेंडर वर्ष में आपका टर्नओवर सामान पर €85,000 या सेवाओं पर €42,500 पार करता है, आप पंजीकरण कराते हैं। हमारा वैट टूल आपकी शुद्ध स्थिति दिखाता है।",
        keywords: ["वैट", "पंजीकरण", "रजिस्ट्रेशन", "vat", "vat3", "सीमा"],
      },
      {
        q: "मुझे कितना पूंजीगत लाभ कर देना होगा?",
        a: "7 अक्टूबर 2026 से बिक्री पर CGT 31% है (पहले 33%), पुरानी संपत्तियों पर इंडेक्सेशन राहत के साथ। CGT कैलकुलेटर से अनुमान लगाएँ।",
        keywords: ["पूंजीगत लाभ", "कैपिटल गेन", "cgt", "बेचना", "बेचा", "बिक्री", "शेयर", "capital gains"],
      },
      {
        q: "क्या उपहार या विरासत पर टैक्स लगता है?",
        a: "आपके समूह की कर-मुक्त सीमा से ऊपर 33% पर Capital Acquisitions Tax, कृषि और व्यवसाय राहत के साथ। CAT कैलकुलेटर आज़माएँ।",
        keywords: ["उपहार", "तोहफ़ा", "विरासत", "वसीयत", "जायदाद", "cat", "पारिवारिक खेत", "gift", "inheritance"],
      },
      {
        q: "कौन-सी कॉर्पोरेशन टैक्स दर लागू होती है?",
        a: "व्यापारिक लाभ पर 12.5%, निष्क्रिय आय पर 25%। कॉर्पोरेशन टैक्स टूल आपके लिए कुल जोड़ देता है।",
        keywords: ["कॉर्पोरेशन टैक्स", "कंपनी टैक्स", "कंपनी", "व्यापारिक लाभ", "12.5", "corporation tax"],
      },
    ],
  },
};
