import type { Translations } from "../i18n";

/* The home page below the header, all seven languages side by side (the
   ui-ux-reviews design, 28 Oct 2026). Lists of objects pair by index with the
   hrefs and icons in components/sections.tsx, so keep the order.
   *Asterisks* mark the emphasised words of a title (Emphasis in ui.tsx).
   {placeholders} are filled at runtime from the same rate data the
   calculators use, so a figure changes in one place:
     {count}       the number of tax calculators (TAX_CALCULATOR_COUNT, sections.tsx)
     {band} {year} the single person's 20% band for the current tax year
     {exemption}   the CGT annual exemption
     {goods} {services} the VAT registration thresholds
     {a} {b} {c} {rate} the CAT group thresholds and rate
     {budget}      the latest Budget's label ("Budget 2027")
     {years} {year} {prev} calendar years
   Fixed figures that are not in the rate data, and need a look when they
   move: budget.body (Budget 2027's headline changes), topics.items[4] (the
   Investment Account) and faq.items[0] (exit tax 38% in 2026, 35% from
   2027). */

const en = {
  hero: {
    eyebrow: "Finance learning · Ireland",
    title: "See what {budget} means *for your pay.*",
    lede: "{count} Irish tax calculators built on Revenue’s published rates, the Central Bank’s mortgage rules, and plain-English guides.",
    cta: "Start planning",
    budget: "{budget}",
    checks: ["Budget 2027 and Finance (No. 2) Act 2026 included"],
    stats: {
      tools: "Tax calculators",
      band: "Standard cut-off, {year}",
      languages: "Languages",
    },
  },

  finder: {
    eyebrow: "60-second finder",
    title: "Not sure where to start?\nLet’s route you.",
    items: [
      { title: "Salary & Budget", note: "Take-home pay, the {band} standard band and tax credits." },
      { title: "Shares, property, crypto", note: "Capital gains tax and the {exemption} annual exemption." },
      { title: "Buying a home", note: "The 4x or 3.5x borrowing limit and lender rates." },
      { title: "Starting a business", note: "Sole trader vs Ltd, VAT registration and Form 11." },
    ],
  },

  who: {
    eyebrow: "A little about us",
    title: "A place to learn how Irish tax and money work.",
    body: "Irish Fintax is a learning platform. We explain Irish tax and personal finance in plain English, and give you calculators to try your own numbers, so you understand what is going on before you decide anything.",
    more: "More about us",
    note: "No sales pitches, no tracking cookies. Independent tax and finance education for individuals, landlords and founders across Ireland.",
    caption: "Built on Revenue’s published rates · Calculators run in your browser",
    principles: [
      { label: "Public interest", title: "For everyone", note: "Every calculator and guide is open to everyone. Templates and forms are sent by email when you ask." },
      { label: "Plain English", title: "Jargon-free", note: "The rules explained the way you’d explain them to a friend, without the confusing jargon." },
      { label: "Built on public sources", title: "Checked against Revenue", note: "The calculators use Revenue’s published rates and link to where each figure comes from." },
      { label: "Information, not advice", title: "Clear about limits", note: "We help you understand. For a decision that hinges on your situation, see a regulated adviser." },
    ],
  },

  calendar: {
    eyebrow: "Revenue’s published deadlines",
    title: "Irish Tax Calendar *{years}*",
    body: "Key filing and payment deadlines for individuals, self-employed contractors, landlords and limited companies.",
    next: "Next deadline",
    more: "View full calendar",
    less: "Show fewer dates",
    /* By kind, as lib/tax-calendar.ts lists them. {year} is the deadline's
       year, {prev} the one before. */
    kinds: {
      payFile: {
        audience: "Self-employed & landlords",
        title: "Pay and file",
        note: "File your {prev} return, pay any balance for {prev} and pay preliminary tax for {year}. The date for paper returns and payments made outside ROS.",
        link: "Deadline details",
      },
      rosExtension: {
        audience: "ROS extension · Self-employed & landlords",
        title: "Form 11 on ROS",
        note: "The later date when you both file your {prev} Form 11 and pay through ROS. It also covers CAT returns for gifts and inheritances valued in the year to 31 August.",
        link: "Revenue notice",
      },
      prelimCt: {
        audience: "Limited companies",
        title: "Preliminary corporation tax",
        note: "For a 31 December year end: a small company’s only payment, or a large company’s second instalment.",
        link: "Preliminary CT rules",
      },
      prelimCtFirst: {
        audience: "Large companies",
        title: "Preliminary CT, first instalment",
        note: "The first of two payments for a large company with a 31 December year end.",
        link: "Preliminary CT rules",
      },
      ct1: {
        audience: "Limited companies",
        title: "Form CT1 corporation tax",
        note: "File the CT1 and pay any balance for an accounting period that ended on 31 December {prev}.",
        link: "CT1 deadlines",
      },
      cgtInitial: {
        audience: "Anyone who sold an asset",
        title: "Capital gains tax",
        note: "Pay CGT on gains made from 1 January to 30 November {year}.",
        link: "CGT payment dates",
      },
      cgtLater: {
        audience: "Anyone who sold an asset",
        title: "Capital gains tax",
        note: "Pay CGT on gains made in December {prev}.",
        link: "CGT payment dates",
      },
      lptFull: {
        audience: "Homeowners & landlords",
        title: "Local Property Tax in full",
        note: "The last day to pay your {year} Local Property Tax (LPT) in one payment, by debit or credit card or at An Post or Payzone.",
        link: "LPT payment dates",
      },
      lptAnnualDebit: {
        audience: "Homeowners & landlords",
        title: "Local Property Tax by annual debit",
        note: "If you chose the Annual Debit Instruction, Revenue takes your {year} Local Property Tax (LPT) from your bank account on this date.",
        link: "LPT payment dates",
      },
    },
  },

  topics: {
    eyebrow: "Everything in one place",
    title: "Whatever you’re dealing with, there’s a tool and a guide.",
    lede: "Every calculator is built on Revenue’s published rates, the {budget} changes and the Central Bank’s mortgage rules.",
    caption: "Your numbers. A clearer picture.",
    items: [
      {
        title: "Income tax and other calculators",
        note: "Personal tax (PAYE, USC, PRSI), VAT, corporation tax, CGT and inheritance tax.",
        tags: ["Income tax", "VAT", "Corporation tax", "CGT", "CAT"],
      },
      {
        title: "Investing & ETFs",
        note: "Compare ways to save and invest after Irish tax, from exit tax to deemed disposal.",
        tags: ["ETF exit tax", "Deemed disposal"],
      },
      {
        title: "Property & mortgages",
        note: "The Central Bank 4x or 3.5x borrowing rule, lender rates, green mortgages and cashback.",
        tags: ["Mortgage calculator", "Lender rates", "Green mortgages"],
      },
      {
        title: "Starting a company",
        note: "Sole trader vs Ltd, VAT registration thresholds and the Form 11 walk-through.",
        tags: ["Sole trader vs Ltd", "VAT registration", "Form 11"],
      },
      {
        title: "Investment Account",
        note: "You can't open one yet: it is law, but needs a ministerial order. The Government plans 1 July 2027. 1% a year on value above €50,000, and no deemed disposal.",
        tags: ["1% a year", "€12,000 a year in", "Planned: July 2027"],
      },
      {
        title: "{budget}",
        note: "What changes for your pocket: band shifts, USC and the Rent Tax Credit.",
        tags: ["Budget changes", "Rates at a glance"],
      },
    ],
    footnote: "Calculators are learning tools. Check assumptions and sources on each tool page.",
  },

  budget: {
    /* {budget} is the Budget's label in this language, from header.tools. */
    eyebrow: "{budget} · Explained",
    title: "The Budget is big. Start with what *matters to you.*",
    body: "The 20% band rises to €46,500, the USC 2% band widens to €30,300 and the Rent Tax Credit goes up to €1,150. Renting, buying, saving for a pension or raising a family? Explore what changes for you.",
    cta: "Explore {budget}",
    cardEyebrow: "Your life. Your questions.",
    topics: ["Home & renting", "Work & income", "Family", "Saving & pensions"],
    caption: "A clearer view of what changes.",
    status: "Announced on 6 October 2026. Most changes are now law. Checked {date}.",
  },

  learn: {
    eyebrow: "A clear path forward · How it works",
    title: "Learn. Calculate. *Take action.*",
    items: [
      { title: "Learn", note: "Read plain-English guides on income tax, USC bands, PRSI and investment tax rules.", link: "Browse guides" },
      { title: "Calculate", note: "Simulate take-home pay, 4x or 3.5x Central Bank mortgage borrowing limits and capital gains tax.", link: "Open calculators" },
      { title: "Take action", note: "See when Form 11, capital gains tax, corporation tax and Local Property Tax are due, with a link to Revenue’s page for each date.", link: "View deadlines" },
    ],
  },

  faq: {
    eyebrow: "Straight answers",
    title: "The questions people actually ask.",
    /* An item's link pairs by index with faqLinks in sections.tsx. */
    items: [
      {
        question: "How is an ETF taxed in Ireland?",
        answer: "Most Irish-domiciled and European UCITS ETFs are taxed under exit tax, not capital gains tax (CGT): 35% from 1 January 2027 under the Finance (No. 2) Act 2026 (38% in 2026). Tax is due when you sell, and every 8 years under the deemed disposal rule. Losses cannot be set against gains on ordinary shares.",
        link: "Read how savings and investments are taxed",
      },
      {
        question: "When do I legally need to register for VAT in Ireland?",
        answer: "Once your turnover in a calendar year (January to December) passes {goods} for goods or {services} for services. You can register earlier if you choose, for example to reclaim VAT on business costs.",
        link: "See the business setup track",
      },
      {
        question: "How much tax do I pay on Irish rental income?",
        answer: "Rental profit is added to your other income and taxed at your marginal rate (20% or 40%), with USC and PRSI on top. Profit is the rent less allowable costs, such as mortgage interest on a residential let, repairs, management fees and RTB registration.",
        link: "Work out your rental tax",
      },
      {
        question: "What is deemed disposal and when does it trigger?",
        answer: "Every 8 years, a fund or ETF you hold is taxed as if you had sold it and bought it back: exit tax is due on the gain so far, even though you sold nothing. The tax paid is credited against the tax due when you finally sell.",
        link: "Deemed disposal explained",
      },
      {
        question: "How much can I inherit tax-free under Capital Acquisitions Tax (CAT)?",
        answer: "It depends on your relationship to the person giving it. The lifetime tax-free thresholds are {a} from a parent to a child (Group A), {b} between siblings and to grandchildren, nieces or nephews (Group B), and {c} from anyone else (Group C). Anything above is taxed at {rate}.",
        link: "Try the inheritance calculator",
      },
      { question: "Do I need an account?", answer: "No account is needed to start exploring. Signing in lets you keep questions and answers in one place.", link: "" },
      { question: "Is this financial or tax advice?", answer: "No. The site provides general learning information. Speak with a suitably qualified adviser about decisions specific to your circumstances.", link: "" },
    ],
  },

  founder: {
    eyebrow: "About the Founder",
    paragraphs: [
      "Arif Bhuiyan is a Fellow Chartered Accountant and senior finance professional with extensive experience across leading multinational organisations, including Apple Ireland, Meta Ireland, Deloitte Ireland, Bank of Ireland and Citi.",
      "As EMEA Finance Manager at one of the largest FinTech companies in the world, he specialises in financial management, statutory reporting, technical accounting and financial controls.",
      "With a strong passion for education, Arif has taught at Trinity College Dublin, mentored international students at UCD Michael Smurfit Graduate Business School, and provided one-to-one coaching to hundreds of Chartered Accountants Ireland students preparing for professional qualifications.",
      "His achievements include the Prime Minister Gold Medal Award, first-class honours from UCD Smurfit, an Erasmus Mundus Scholarship and outstanding academic rankings (1st position) at his Bachelor and MBA programmes.",
      "Arif founded Irish Fintax to make Irish tax, accounting and financial knowledge accessible to everyone. Combining practical industry expertise with years of teaching and mentoring experience, he aims to improve financial literacy across Ireland and empower individuals to make informed financial decisions with confidence.",
    ],
  },

  trust: [
    "Reviewed by {name} and Ireland-based finance professionals",
    "Budget changes marked with their legal status",
    "Built on Revenue’s published rates",
    "Information, not regulated advice",
  ],

  cta: {
    title: "Ready to take control *of your finances?*",
    body: "Explore our tools and guides to make sense of Irish tax, plan ahead and build a brighter financial future.",
    explore: "Explore tools",
    account: "Create your account",
  },
};

type HomeMessages = typeof en;

const ga: HomeMessages = {
  hero: {
    eyebrow: "Foghlaim airgeadais · Éire",
    title: "Féach cad a chiallaíonn {budget} *do do phá.*",
    lede: "Áireamháin chánach na hÉireann ({count}) bunaithe ar rátaí foilsithe Revenue, rialacha morgáiste an Bhainc Ceannais agus treoracha i dteanga shimplí.",
    cta: "Tosaigh ag pleanáil",
    budget: "{budget}",
    checks: ["Buiséad 2027 agus an tAcht Airgeadais (Uimh. 2) 2026 san áireamh"],
    stats: {
      tools: "Áireamháin chánach",
      band: "Banda caighdeánach, {year}",
      languages: "Teangacha",
    },
  },

  finder: {
    eyebrow: "Aimsitheoir 60 soicind",
    title: "Níl tú cinnte cá dtosófá?\nTreoróimid thú.",
    items: [
      { title: "Tuarastal agus Buiséad", note: "Glanphá, an banda caighdeánach {band} agus creidmheasanna cánach." },
      { title: "Scaireanna, maoin, crypto", note: "Cáin ghnóchan caipitiúil agus an díolúine bhliantúil {exemption}." },
      { title: "Teach a cheannach", note: "An teorainn iasachta 4x nó 3.5x agus rátaí na n-iasachtóirí." },
      { title: "Gnó a bhunú", note: "Trádálaí aonair nó Teo, clárú CBL agus Foirm 11." },
    ],
  },

  who: {
    eyebrow: "Beagán fúinn",
    title: "Áit le foghlaim conas a oibríonn cáin agus airgead in Éirinn.",
    body: "Ardán foghlama é Irish Fintax. Mínímid cáin agus airgeadas pearsanta na hÉireann i dteanga shimplí, agus tugaimid áireamháin duit le d’fhigiúirí féin a thriail, ionas go dtuigfidh tú cad atá ar siúl sula socraíonn tú aon rud.",
    more: "Tuilleadh fúinn",
    note: "Gan bhrú díolacháin, gan fianáin rianaithe. Oideachas neamhspleách ar cháin agus airgeadas do dhaoine aonair, tiarnaí talún agus bunaitheoirí ar fud na hÉireann.",
    caption: "Bunaithe ar rátaí foilsithe Revenue · Ritheann na háireamháin i do bhrabhsálaí",
    principles: [
      { label: "Leas an phobail", title: "Do chách", note: "Tá gach áireamhán agus treoir oscailte do chách. Seoltar teimpléid agus foirmeacha ar ríomhphost nuair a iarrann tú iad." },
      { label: "Teanga shimplí", title: "Gan bhéarlagair", note: "Na rialacha mínithe mar a mhíneofá do chara iad, gan an béarlagair mearbhallach." },
      { label: "Bunaithe ar fhoinsí poiblí", title: "Seiceáilte in aghaidh Revenue", note: "Úsáideann na háireamháin na rátaí a fhoilsíonn Revenue agus nascann siad leis an áit as a dtagann gach figiúr." },
      { label: "Eolas, ní comhairle", title: "Soiléir faoi theorainneacha", note: "Cabhraímid leat tuiscint a fháil. Maidir le cinneadh a bhraitheann ar do chás, téigh chuig comhairleoir rialáilte." },
    ],
  },

  calendar: {
    eyebrow: "Spriocdhátaí foilsithe Revenue",
    title: "Féilire Cánach na hÉireann *{years}*",
    body: "Príomhdhátaí comhdaithe agus íocaíochta do dhaoine aonair, conraitheoirí féinfhostaithe, tiarnaí talún agus comhlachtaí teoranta.",
    next: "An chéad spriocdháta eile",
    more: "Féach an féilire iomlán",
    less: "Taispeáin níos lú dátaí",
    kinds: {
      payFile: {
        audience: "Féinfhostaithe agus tiarnaí talún",
        title: "Íoc agus comhdaigh",
        note: "Comhdaigh do thuairisceán do {prev}, íoc aon iarmhéid do {prev} agus íoc réamhcháin do {year}. An dáta do thuairisceáin pháipéir agus d’íocaíochtaí lasmuigh de ROS.",
        link: "Sonraí an spriocdháta",
      },
      rosExtension: {
        audience: "Síneadh ROS · Féinfhostaithe agus tiarnaí talún",
        title: "Foirm 11 ar ROS",
        note: "An dáta níos déanaí nuair a chomhdaíonn tú d’Fhoirm 11 do {prev} agus a íocann tú trí ROS araon. Clúdaíonn sé freisin tuairisceáin CFC ar bhronntanais agus oidhreachtaí a luacháladh sa bhliain go dtí an 31 Lúnasa.",
        link: "Fógra Revenue",
      },
      prelimCt: {
        audience: "Comhlachtaí teoranta",
        title: "Réamhcháin chorparáide",
        note: "Do bhliain a chríochnaíonn ar an 31 Nollaig: an t-aon íocaíocht amháin do chomhlacht beag, nó an dara tráthchuid do chomhlacht mór.",
        link: "Rialacha réamhcháin CC",
      },
      prelimCtFirst: {
        audience: "Comhlachtaí móra",
        title: "Réamhcháin CC, an chéad tráthchuid",
        note: "An chéad cheann de dhá íocaíocht do chomhlacht mór a gcríochnaíonn a bhliain ar an 31 Nollaig.",
        link: "Rialacha réamhcháin CC",
      },
      ct1: {
        audience: "Comhlachtaí teoranta",
        title: "Cáin chorparáide Foirm CT1",
        note: "Comhdaigh an CT1 agus íoc aon iarmhéid do thréimhse chuntasaíochta a chríochnaigh ar an 31 Nollaig {prev}.",
        link: "Spriocdhátaí CT1",
      },
      cgtInitial: {
        audience: "Aon duine a dhíol sócmhainn",
        title: "Cáin ghnóchan caipitiúil",
        note: "Íoc CGC ar ghnóchain a rinneadh ón 1 Eanáir go dtí an 30 Samhain {year}.",
        link: "Dátaí íocaíochta CGC",
      },
      cgtLater: {
        audience: "Aon duine a dhíol sócmhainn",
        title: "Cáin ghnóchan caipitiúil",
        note: "Íoc CGC ar ghnóchain a rinneadh i mí na Nollag {prev}.",
        link: "Dátaí íocaíochta CGC",
      },
      lptFull: {
        audience: "Úinéirí tí agus tiarnaí talún",
        title: "Cáin Mhaoine Áitiúil ina hiomláine",
        note: "An lá deireanach le do Cháin Mhaoine Áitiúil (LPT) do {year} a íoc in aon íocaíocht amháin, le cárta dochair nó creidmheasa nó in An Post nó Payzone.",
        link: "Dátaí íocaíochta LPT",
      },
      lptAnnualDebit: {
        audience: "Úinéirí tí agus tiarnaí talún",
        title: "Cáin Mhaoine Áitiúil le dochar bliantúil",
        note: "Má roghnaigh tú an Treoir Dochair Bhliantúil (Annual Debit Instruction), tógann Revenue do Cháin Mhaoine Áitiúil (LPT) do {year} as do chuntas bainc ar an dáta seo.",
        link: "Dátaí íocaíochta LPT",
      },
    },
  },

  topics: {
    eyebrow: "Gach rud in aon áit amháin",
    title: "Is cuma cad atá romhat, tá uirlis agus treoir ann.",
    lede: "Tá gach áireamhán bunaithe ar rátaí foilsithe Revenue, ar athruithe {budget} agus ar rialacha morgáiste an Bhainc Ceannais.",
    caption: "D’fhigiúirí féin. Pictiúr níos soiléire.",
    items: [
      {
        title: "Cáin ioncaim agus áireamháin eile",
        note: "Cáin phearsanta (ÍMAT, MSU, ÁSPC), CBL, cáin chorparáide, CGC agus cáin oidhreachta.",
        tags: ["Cáin ioncaim", "CBL", "Cáin chorparáide", "CGC", "CFC"],
      },
      {
        title: "Infheistíocht agus ETFanna",
        note: "Cuir bealaí coigilte agus infheistíochta i gcomparáid tar éis cháin na hÉireann, ó cháin scoir go diúscairt mheasta.",
        tags: ["Cáin scoir ETF", "Diúscairt mheasta"],
      },
      {
        title: "Maoin agus morgáistí",
        note: "Riail iasachta 4x nó 3.5x an Bhainc Ceannais, rátaí na n-iasachtóirí, morgáistí glasa agus aisíoc airgid.",
        tags: ["Áireamhán morgáiste", "Rátaí iasachtóirí", "Morgáistí glasa"],
      },
      {
        title: "Comhlacht a bhunú",
        note: "Trádálaí aonair nó Teo, tairseacha clárúcháin CBL agus treoir chéim ar chéim d’Fhoirm 11.",
        tags: ["Trádálaí aonair nó Teo", "Clárú CBL", "Foirm 11"],
      },
      {
        title: "Cuntas Infheistíochta",
        note: "Ní féidir leat ceann a oscailt fós: tá sé ina dhlí, ach tá ordú ón Aire Airgeadais ag teastáil. Tá 1 Iúil 2027 beartaithe ag an Rialtas. 1% sa bhliain ar luach os cionn €50,000, agus gan diúscairt mheasta.",
        tags: ["1% sa bhliain", "€12,000 isteach sa bhliain", "Beartaithe: Iúil 2027"],
      },
      {
        title: "{budget}",
        note: "Cad a athraíonn i do phóca: bandaí, MSU agus an Creidmheas Cánach Cíosa.",
        tags: ["Athruithe an Bhuiséid", "Rátaí go hachomair"],
      },
    ],
    footnote: "Uirlisí foghlama iad na háireamháin. Seiceáil na toimhdí agus na foinsí ar leathanach gach uirlise.",
  },

  budget: {
    eyebrow: "{budget} · Mínithe",
    title: "Is mór an Buiséad. Tosaigh leis an méid *is tábhachtaí duitse.*",
    body: "Ardaíonn an banda 20% go €46,500, leathnaíonn banda 2% MSU go €30,300 agus téann an Creidmheas Cánach Cíosa suas go €1,150. Ar cíos, ag ceannach tí, ag coigilt do phinsean nó ag tógáil clainne? Féach cad a athraíonn duitse.",
    cta: "Fiosraigh {budget}",
    cardEyebrow: "Do shaol. Do cheisteanna.",
    topics: ["Teach agus cíos", "Obair agus ioncam", "Teaghlach", "Coigilt agus pinsin"],
    caption: "Léargas níos soiléire ar a n-athraíonn.",
    status: "Fógartha ar 6 Deireadh Fómhair 2026. Tá an chuid is mó de na hathruithe ina ndlí anois. Seiceáilte {date}.",
  },

  learn: {
    eyebrow: "Cosán soiléir chun cinn · Conas a oibríonn sé",
    title: "Foghlaim. Áirigh. *Gníomhaigh.*",
    items: [
      { title: "Foghlaim", note: "Léigh treoracha soiléire ar cháin ioncaim, bandaí MSU, ÁSPC agus rialacha cánach ar infheistíocht.", link: "Brabhsáil na treoracha" },
      { title: "Áirigh", note: "Samhlaigh glanphá, teorainneacha iasachta morgáiste 4x nó 3.5x an Bhainc Ceannais agus cáin ghnóchan caipitiúil.", link: "Oscail na háireamháin" },
      { title: "Gníomhaigh", note: "Féach cathain a bhíonn Foirm 11, cáin ghnóchan caipitiúil, cáin chorparáide agus Cáin Mhaoine Áitiúil dlite, le nasc chuig leathanach Revenue do gach dáta.", link: "Féach na spriocdhátaí" },
    ],
  },

  faq: {
    eyebrow: "Freagraí díreacha",
    title: "Na ceisteanna a chuireann daoine i ndáiríre.",
    items: [
      {
        question: "Conas a ghearrtar cáin ar ETF in Éirinn?",
        answer: "Gearrtar cáin scoir, ní cáin ghnóchan caipitiúil (CGC), ar fhormhór na ETFanna atá lonnaithe in Éirinn agus ar ETFanna Eorpacha UCITS: 35% ón 1 Eanáir 2027 faoin Acht Airgeadais (Uimh. 2) 2026 (38% in 2026). Bíonn cáin dlite nuair a dhíolann tú, agus gach 8 mbliana faoin riail diúscartha measta. Ní féidir caillteanais a fhritháireamh in aghaidh gnóchan ar ghnáthscaireanna.",
        link: "Léigh conas a ghearrtar cáin ar choigilteas agus ar infheistíochtaí",
      },
      {
        question: "Cathain a chaithfidh mé clárú le haghaidh CBL in Éirinn?",
        answer: "Nuair a sháraíonn do láimhdeachas i mbliain féilire (Eanáir go Nollaig) {goods} d’earraí nó {services} do sheirbhísí. Is féidir leat clárú níos luaithe más mian leat, mar shampla chun CBL ar chostais ghnó a éileamh ar ais.",
        link: "Féach an rian bunaithe gnó",
      },
      {
        question: "Cé mhéad cánach a íocaim ar ioncam cíosa in Éirinn?",
        answer: "Cuirtear brabús cíosa le d’ioncam eile agus gearrtar cáin air ag do ráta imeallach (20% nó 40%), le MSU agus ÁSPC sa bhreis. Is é an brabús an cíos lúide costais incheadaithe, mar ús morgáiste ar ligean cónaithe, deisiúcháin, táillí bainistíochta agus clárú leis an RTB.",
        link: "Oibrigh amach do cháin chíosa",
      },
      {
        question: "Cad is diúscairt mheasta ann agus cathain a tharlaíonn sí?",
        answer: "Gach 8 mbliana, gearrtar cáin ar chiste nó ar ETF atá agat amhail is gur dhíol tú é agus gur cheannaigh tú ar ais é: bíonn cáin scoir dlite ar an ngnóchan go dtí sin, cé nár dhíol tú faic. Déantar an cháin a íocadh a chreidiúnú in aghaidh na cánach a bheidh dlite nuair a dhíolann tú faoi dheireadh.",
        link: "Diúscairt mheasta mínithe",
      },
      {
        question: "Cé mhéad is féidir liom a oidhriú saor ó cháin faoi Cháin Fáltas Caipitiúil (CFC)?",
        answer: "Braitheann sé ar do ghaol leis an duine a thugann é. Is iad na tairseacha saolré saor ó cháin {a} ó thuismitheoir go leanbh (Grúpa A), {b} idir deartháireacha agus deirfiúracha agus chuig garpháistí, neachtanna nó nianna (Grúpa B), agus {c} ó dhuine ar bith eile (Grúpa C). Gearrtar {rate} ar aon rud os a gcionn.",
        link: "Bain triail as an áireamhán oidhreachta",
      },
      { question: "An gá dom cuntas a bheith agam?", answer: "Ní gá cuntas chun tosú. Má shíníonn tú isteach, is féidir leat ceisteanna agus freagraí a choinneáil in aon áit amháin.", link: "" },
      { question: "An comhairle airgeadais nó chánach é seo?", answer: "Ní hea. Is eolas foghlama ginearálta atá ar an suíomh. Labhair le comhairleoir cáilithe faoi chinntí a bhaineann go sonrach le do chúinsí féin.", link: "" },
    ],
  },

  founder: {
    eyebrow: "Faoin mBunaitheoir",
    paragraphs: [
      "Is Cuntasóir Cairte Comhalta é Arif Bhuiyan agus gairmí sinsearach airgeadais a bhfuil taithí fhairsing aige in eagraíochtaí ilnáisiúnta móra, ina measc Apple Ireland, Meta Ireland, Deloitte Ireland, Bank of Ireland agus Citi.",
      "Mar Bhainisteoir Airgeadais EMEA ag ceann de na cuideachtaí FinTech is mó ar domhan, déanann sé speisialtóireacht i mbainistíocht airgeadais, tuairisciú reachtúil, cuntasaíocht theicniúil agus rialuithe airgeadais.",
      "Le paisean láidir don oideachas, mhúin Arif i gColáiste na Tríonóide, Baile Átha Cliath, rinne sé meantóireacht ar mhic léinn idirnáisiúnta i Scoil Ghnó Iarchéime Michael Smurfit UCD, agus chuir sé cóitseáil duine le duine ar fáil do na céadta mac léinn de chuid Chartered Accountants Ireland a bhí ag ullmhú do cháilíochtaí gairmiúla.",
      "I measc a ghnóthachtálacha tá Gradam Bonn Óir an Phríomh-Aire, onóracha den chéad grád ó UCD Smurfit, Scoláireacht Erasmus Mundus agus rangú acadúil den scoth (an chéad áit) ina chláir Baitsiléara agus MBA.",
      "Bhunaigh Arif Irish Fintax chun eolas ar cháin, ar chuntasaíocht agus ar airgeadas na hÉireann a chur ar fáil do chách. Le saineolas praiticiúil ón tionscal agus blianta de thaithí ag múineadh agus ag meantóireacht, tá sé mar aidhm aige litearthacht airgeadais a fheabhsú ar fud na hÉireann agus cumhacht a thabhairt do dhaoine cinntí airgeadais eolasacha a dhéanamh go muiníneach.",
    ],
  },

  trust: [
    "Athbhreithnithe ag {name} agus gairmithe airgeadais in Éirinn",
    "Athruithe Buiséid marcáilte lena stádas dlí",
    "Bunaithe ar rátaí foilsithe Revenue",
    "Eolas, ní comhairle rialáilte",
  ],

  cta: {
    title: "Réidh le smacht a ghlacadh *ar do chuid airgid?*",
    body: "Fiosraigh ár n-uirlisí agus ár dtreoracha chun ciall a bhaint as cáin na hÉireann, pleanáil roimh ré agus todhchaí airgeadais níos gile a thógáil.",
    explore: "Fiosraigh na huirlisí",
    account: "Cruthaigh do chuntas",
  },
};

const es: HomeMessages = {
  hero: {
    eyebrow: "Aprende finanzas · Irlanda",
    title: "Mira qué significa el {budget} *para tu sueldo.*",
    lede: "{count} calculadoras fiscales irlandesas basadas en los tipos publicados por Revenue, las reglas hipotecarias del Banco Central y guías con palabras sencillas.",
    cta: "Empieza a planificar",
    budget: "{budget}",
    checks: ["Incluye el Presupuesto 2027 y la Ley de Finanzas (n.º 2) de 2026"],
    stats: {
      tools: "Calculadoras fiscales",
      band: "Banda estándar, {year}",
      languages: "Idiomas",
    },
  },

  finder: {
    eyebrow: "Buscador de 60 segundos",
    title: "¿No sabes por dónde empezar?\nTe orientamos.",
    items: [
      { title: "Salario y Presupuesto", note: "Sueldo neto, la banda estándar de {band} y los créditos fiscales." },
      { title: "Acciones, inmuebles, cripto", note: "El impuesto sobre ganancias de capital y la exención anual de {exemption}." },
      { title: "Comprar vivienda", note: "El límite de préstamo de 4x o 3,5x y los tipos de los bancos." },
      { title: "Crear un negocio", note: "Autónomo o sociedad (Ltd), alta en el IVA y el Form 11." },
    ],
  },

  who: {
    eyebrow: "Un poco sobre nosotros",
    title: "Un lugar para aprender cómo funcionan los impuestos y el dinero en Irlanda.",
    body: "Irish Fintax es una plataforma para aprender. Explicamos los impuestos y las finanzas personales en Irlanda con palabras sencillas y te damos calculadoras para probar tus propios números, para que entiendas qué pasa antes de decidir nada.",
    more: "Más sobre nosotros",
    note: "Sin discursos de venta, sin cookies de seguimiento. Formación independiente sobre impuestos y finanzas para particulares, arrendadores y emprendedores de toda Irlanda.",
    caption: "Basado en los tipos publicados por Revenue · Las calculadoras funcionan en tu navegador",
    principles: [
      { label: "Interés público", title: "Para todos", note: "Todas las calculadoras y guías están abiertas a todo el mundo. Las plantillas y los formularios se envían por correo cuando los pides." },
      { label: "Palabras sencillas", title: "Sin jerga", note: "Las normas explicadas como se las explicarías a un amigo, sin jerga confusa." },
      { label: "Basado en fuentes públicas", title: "Contrastado con Revenue", note: "Las calculadoras usan los tipos que publica Revenue y enlazan al origen de cada cifra." },
      { label: "Información, no asesoramiento", title: "Claros con los límites", note: "Te ayudamos a entender. Para una decisión que depende de tu situación, consulta a un asesor regulado." },
    ],
  },

  calendar: {
    eyebrow: "Fechas publicadas por Revenue",
    title: "Calendario fiscal irlandés *{years}*",
    body: "Las principales fechas de presentación y pago para particulares, autónomos, arrendadores y sociedades limitadas.",
    next: "Próxima fecha límite",
    more: "Ver el calendario completo",
    less: "Mostrar menos fechas",
    kinds: {
      payFile: {
        audience: "Autónomos y arrendadores",
        title: "Pagar y presentar",
        note: "Presenta tu declaración de {prev}, paga el saldo pendiente de {prev} y el impuesto anticipado de {year}. Es la fecha para declaraciones en papel y pagos fuera de ROS.",
        link: "Detalles del plazo",
      },
      rosExtension: {
        audience: "Prórroga de ROS · Autónomos y arrendadores",
        title: "Form 11 en ROS",
        note: "La fecha posterior si presentas tu Form 11 de {prev} y además pagas a través de ROS. También cubre las declaraciones de CAT de donaciones y herencias valoradas en el año hasta el 31 de agosto.",
        link: "Aviso de Revenue",
      },
      prelimCt: {
        audience: "Sociedades limitadas",
        title: "Impuesto de sociedades anticipado",
        note: "Con cierre del ejercicio el 31 de diciembre: el único pago de una empresa pequeña o el segundo plazo de una grande.",
        link: "Normas del pago anticipado",
      },
      prelimCtFirst: {
        audience: "Grandes empresas",
        title: "Pago anticipado, primer plazo",
        note: "El primero de dos pagos para una gran empresa con cierre del ejercicio el 31 de diciembre.",
        link: "Normas del pago anticipado",
      },
      ct1: {
        audience: "Sociedades limitadas",
        title: "Impuesto de sociedades, Form CT1",
        note: "Presenta el CT1 y paga el saldo de un ejercicio cerrado el 31 de diciembre de {prev}.",
        link: "Plazos del CT1",
      },
      cgtInitial: {
        audience: "Quien haya vendido un bien",
        title: "Ganancias de capital",
        note: "Paga el CGT de las ganancias obtenidas del 1 de enero al 30 de noviembre de {year}.",
        link: "Fechas de pago del CGT",
      },
      cgtLater: {
        audience: "Quien haya vendido un bien",
        title: "Ganancias de capital",
        note: "Paga el CGT de las ganancias obtenidas en diciembre de {prev}.",
        link: "Fechas de pago del CGT",
      },
      lptFull: {
        audience: "Propietarios y arrendadores",
        title: "Local Property Tax en un solo pago",
        note: "Último día para pagar de una vez tu impuesto local sobre la vivienda (Local Property Tax, LPT) de {year}, con tarjeta de débito o crédito o en An Post o Payzone.",
        link: "Fechas de pago del LPT",
      },
      lptAnnualDebit: {
        audience: "Propietarios y arrendadores",
        title: "Local Property Tax con cargo anual",
        note: "Si elegiste el cargo anual (Annual Debit Instruction), Revenue cobra en esta fecha tu impuesto local sobre la vivienda (LPT) de {year} en tu cuenta bancaria.",
        link: "Fechas de pago del LPT",
      },
    },
  },

  topics: {
    eyebrow: "Todo en un mismo sitio",
    title: "Sea cual sea tu situación, hay una herramienta y una guía.",
    lede: "Cada calculadora se basa en los tipos publicados por Revenue, los cambios del {budget} y las reglas hipotecarias del Banco Central.",
    caption: "Tus números. Una imagen más clara.",
    items: [
      {
        title: "Impuesto sobre la renta y otras calculadoras",
        note: "Impuestos personales (PAYE, USC, PRSI), IVA, impuesto de sociedades, CGT e impuesto de herencias.",
        tags: ["Renta", "IVA", "Sociedades", "CGT", "CAT"],
      },
      {
        title: "Inversión y ETF",
        note: "Compara formas de ahorrar e invertir después de impuestos en Irlanda, del impuesto de salida a la transmisión ficticia (deemed disposal).",
        tags: ["Exit tax de ETF", "Deemed disposal"],
      },
      {
        title: "Vivienda e hipotecas",
        note: "La regla de 4x o 3,5x del Banco Central, los tipos de los bancos, las hipotecas verdes y el cashback.",
        tags: ["Calculadora de hipotecas", "Tipos de los bancos", "Hipotecas verdes"],
      },
      {
        title: "Crear una empresa",
        note: "Autónomo o sociedad (Ltd), los umbrales de alta en el IVA y la guía paso a paso del Form 11.",
        tags: ["Autónomo o Ltd", "Alta en el IVA", "Form 11"],
      },
      {
        title: "Cuenta de Inversión",
        note: "Todavía no se puede abrir: ya es ley, pero falta una orden ministerial. El Gobierno prevé el 1 de julio de 2027. 1% al año sobre el valor que supere 50.000 €, sin transmisión ficticia.",
        tags: ["1% al año", "12.000 € al año", "Prevista: julio de 2027"],
      },
      {
        title: "{budget}",
        note: "Lo que cambia en tu bolsillo: las bandas, el USC y el crédito fiscal por alquiler.",
        tags: ["Cambios del Presupuesto", "Tipos de un vistazo"],
      },
    ],
    footnote: "Las calculadoras son herramientas de aprendizaje. Revisa los supuestos y las fuentes en la página de cada herramienta.",
  },

  budget: {
    eyebrow: "{budget} · Explicado",
    title: "El Presupuesto es enorme. Empieza por *lo que te importa.*",
    body: "La banda del 20% sube a 46.500 €, el tramo del 2% del USC se amplía hasta 30.300 € y el crédito fiscal por alquiler sube a 1.150 €. ¿Alquilas, compras, ahorras para la jubilación o estás formando una familia? Explora lo que cambia para ti.",
    cta: "Explora el {budget}",
    cardEyebrow: "Tu vida. Tus preguntas.",
    topics: ["Vivienda y alquiler", "Trabajo e ingresos", "Familia", "Ahorro y pensiones"],
    caption: "Una visión más clara de lo que cambia.",
    status: "Anunciado el 6 de octubre de 2026. La mayoría de los cambios ya son ley. Revisado el {date}.",
  },

  learn: {
    eyebrow: "Un camino claro · Cómo funciona",
    title: "Aprende. Calcula. *Actúa.*",
    items: [
      { title: "Aprende", note: "Lee guías fáciles de entender sobre el impuesto sobre la renta, los tramos del USC, el PRSI y la fiscalidad de las inversiones.", link: "Ver las guías" },
      { title: "Calcula", note: "Simula tu sueldo neto, los límites hipotecarios de 4x o 3,5x del Banco Central y el impuesto sobre ganancias de capital.", link: "Abrir las calculadoras" },
      { title: "Actúa", note: "Mira cuándo vencen el Form 11, el impuesto sobre las ganancias de capital, el impuesto de sociedades y el Local Property Tax, con un enlace a la página de Revenue de cada fecha.", link: "Ver los plazos" },
    ],
  },

  faq: {
    eyebrow: "Respuestas claras",
    title: "Las preguntas que la gente hace de verdad.",
    items: [
      {
        question: "¿Cómo tributa un ETF en Irlanda?",
        answer: "La mayoría de los ETF domiciliados en Irlanda y de los ETF UCITS europeos tributan por el impuesto de salida, no por el impuesto sobre ganancias de capital (CGT): 35% desde el 1 de enero de 2027 según la Ley de Finanzas (n.º 2) de 2026 (38% en 2026). Se paga al vender y cada 8 años por la regla de la transmisión ficticia (deemed disposal). Las pérdidas no se pueden compensar con ganancias en acciones normales.",
        link: "Lee cómo tributan los ahorros y las inversiones",
      },
      {
        question: "¿Cuándo tengo que darme de alta en el IVA en Irlanda?",
        answer: "Cuando tu facturación en un año natural (de enero a diciembre) supera {goods} en bienes o {services} en servicios. Puedes darte de alta antes si quieres, por ejemplo para recuperar el IVA de los gastos del negocio.",
        link: "Ver la guía para crear un negocio",
      },
      {
        question: "¿Cuánto impuesto pago por las rentas de alquiler en Irlanda?",
        answer: "El beneficio del alquiler se suma a tus demás ingresos y tributa a tu tipo marginal (20% o 40%), más el USC y el PRSI. El beneficio es el alquiler menos los gastos deducibles, como los intereses hipotecarios de una vivienda alquilada, las reparaciones, los honorarios de gestión y el registro en la RTB.",
        link: "Calcula tu impuesto por alquiler",
      },
      {
        question: "¿Qué es la transmisión ficticia (deemed disposal) y cuándo se aplica?",
        answer: "Cada 8 años, un fondo o ETF que tienes tributa como si lo hubieras vendido y vuelto a comprar: se paga impuesto de salida sobre la ganancia acumulada, aunque no hayas vendido nada. Lo pagado se descuenta del impuesto que debas cuando por fin vendas.",
        link: "La transmisión ficticia, explicada",
      },
      {
        question: "¿Cuánto puedo heredar sin impuestos con el Capital Acquisitions Tax (CAT)?",
        answer: "Depende de tu relación con quien te lo da. Los umbrales exentos de por vida son {a} de un padre o una madre a un hijo (Grupo A), {b} entre hermanos y hacia nietos o sobrinos (Grupo B) y {c} de cualquier otra persona (Grupo C). Lo que supere el umbral tributa al {rate}.",
        link: "Prueba la calculadora de herencias",
      },
      { question: "¿Necesito una cuenta?", answer: "No hace falta una cuenta para empezar a explorar. Si inicias sesión, puedes guardar tus preguntas y respuestas en un mismo sitio.", link: "" },
      { question: "¿Esto es asesoramiento financiero o fiscal?", answer: "No. La web ofrece información general para aprender. Habla con un asesor debidamente cualificado sobre las decisiones que dependen de tu situación.", link: "" },
    ],
  },

  founder: {
    eyebrow: "Sobre el fundador",
    paragraphs: [
      "Arif Bhuiyan es Fellow Chartered Accountant y profesional sénior de finanzas con amplia experiencia en grandes organizaciones multinacionales, como Apple Ireland, Meta Ireland, Deloitte Ireland, Bank of Ireland y Citi.",
      "Como EMEA Finance Manager en una de las mayores empresas FinTech del mundo, está especializado en gestión financiera, información financiera obligatoria, contabilidad técnica y controles financieros.",
      "Apasionado por la educación, Arif ha dado clases en el Trinity College Dublin, ha sido mentor de estudiantes internacionales en la UCD Michael Smurfit Graduate Business School y ha ofrecido tutoría individual a cientos de estudiantes de Chartered Accountants Ireland que preparaban sus títulos profesionales.",
      "Entre sus logros figuran el Prime Minister Gold Medal Award, first-class honours en UCD Smurfit, una beca Erasmus Mundus y resultados académicos sobresalientes (primer puesto) en su grado y en su MBA.",
      "Arif fundó Irish Fintax para que el conocimiento sobre impuestos, contabilidad y finanzas en Irlanda esté al alcance de todos. Con experiencia práctica en el sector y años de docencia y mentoría, quiere mejorar la educación financiera en Irlanda y ayudar a las personas a tomar decisiones financieras informadas con confianza.",
    ],
  },

  trust: [
    "Revisado por {name} y profesionales de las finanzas en Irlanda",
    "Cambios del Presupuesto señalados con su situación legal",
    "Basado en los tipos publicados por Revenue",
    "Información, no asesoramiento regulado",
  ],

  cta: {
    title: "¿Listo para tomar el control *de tus finanzas?*",
    body: "Explora nuestras herramientas y guías para entender los impuestos en Irlanda, planificar con tiempo y construir un futuro financiero mejor.",
    explore: "Explorar herramientas",
    account: "Crea tu cuenta",
  },
};

const pt: HomeMessages = {
  hero: {
    eyebrow: "Aprenda finanças · Irlanda",
    title: "Veja o que o {budget} significa *para o seu salário.*",
    lede: "{count} calculadoras de impostos irlandeses baseadas nas taxas publicadas pela Revenue, as regras de financiamento do Banco Central e guias em palavras simples.",
    cta: "Comece a planejar",
    budget: "{budget}",
    checks: ["Inclui o Orçamento 2027 e a Lei de Finanças (n.º 2) de 2026"],
    stats: {
      tools: "Calculadoras de impostos",
      band: "Faixa padrão, {year}",
      languages: "Idiomas",
    },
  },

  finder: {
    eyebrow: "Localizador de 60 segundos",
    title: "Não sabe por onde começar?\nA gente mostra o caminho.",
    items: [
      { title: "Salário e Orçamento", note: "Salário líquido, a faixa padrão de {band} e os créditos fiscais." },
      { title: "Ações, imóveis, cripto", note: "O imposto sobre ganho de capital e a isenção anual de {exemption}." },
      { title: "Comprar um imóvel", note: "O limite de empréstimo de 4x ou 3,5x e as taxas dos bancos." },
      { title: "Abrir um negócio", note: "Autônomo ou empresa (Ltd), registro no IVA e o Form 11." },
    ],
  },

  who: {
    eyebrow: "Um pouco sobre nós",
    title: "Um lugar para aprender como funcionam os impostos e o dinheiro na Irlanda.",
    body: "A Irish Fintax é uma plataforma de aprendizado. Explicamos os impostos e as finanças pessoais na Irlanda em palavras simples e oferecemos calculadoras para você testar seus próprios números, para entender o que está acontecendo antes de decidir qualquer coisa.",
    more: "Mais sobre nós",
    note: "Sem papo de vendas, sem cookies de rastreamento. Educação independente sobre impostos e finanças para pessoas, proprietários de imóveis alugados e empreendedores em toda a Irlanda.",
    caption: "Baseado nas taxas publicadas pela Revenue · As calculadoras rodam no seu navegador",
    principles: [
      { label: "Interesse público", title: "Para todos", note: "Todas as calculadoras e guias estão abertas a todos. Modelos e formulários são enviados por e-mail quando você pede." },
      { label: "Palavras simples", title: "Sem jargão", note: "As regras explicadas do jeito que você explicaria a um amigo, sem jargão confuso." },
      { label: "Baseado em fontes públicas", title: "Conferido com a Revenue", note: "As calculadoras usam as taxas publicadas pela Revenue e mostram de onde vem cada número." },
      { label: "Informação, não aconselhamento", title: "Claros sobre os limites", note: "Ajudamos você a entender. Para uma decisão que depende da sua situação, procure um consultor regulamentado." },
    ],
  },

  calendar: {
    eyebrow: "Prazos publicados pela Revenue",
    title: "Calendário fiscal irlandês *{years}*",
    body: "Os principais prazos de declaração e pagamento para pessoas físicas, autônomos, proprietários de imóveis alugados e empresas limitadas.",
    next: "Próximo prazo",
    more: "Ver o calendário completo",
    less: "Mostrar menos datas",
    kinds: {
      payFile: {
        audience: "Autônomos e proprietários",
        title: "Pagar e declarar",
        note: "Entregue sua declaração de {prev}, pague o saldo de {prev} e o imposto antecipado de {year}. É a data para declarações em papel e pagamentos feitos fora do ROS.",
        link: "Detalhes do prazo",
      },
      rosExtension: {
        audience: "Prorrogação do ROS · Autônomos e proprietários",
        title: "Form 11 no ROS",
        note: "A data posterior quando você entrega o Form 11 de {prev} e também paga pelo ROS. Vale ainda para declarações de CAT de doações e heranças avaliadas no ano até 31 de agosto.",
        link: "Aviso da Revenue",
      },
      prelimCt: {
        audience: "Empresas limitadas",
        title: "Imposto sobre empresas antecipado",
        note: "Com exercício encerrado em 31 de dezembro: o único pagamento de uma empresa pequena ou a segunda parcela de uma grande.",
        link: "Regras do pagamento antecipado",
      },
      prelimCtFirst: {
        audience: "Grandes empresas",
        title: "Pagamento antecipado, primeira parcela",
        note: "O primeiro de dois pagamentos para uma grande empresa com exercício encerrado em 31 de dezembro.",
        link: "Regras do pagamento antecipado",
      },
      ct1: {
        audience: "Empresas limitadas",
        title: "Imposto sobre empresas, Form CT1",
        note: "Entregue o CT1 e pague o saldo de um exercício encerrado em 31 de dezembro de {prev}.",
        link: "Prazos do CT1",
      },
      cgtInitial: {
        audience: "Quem vendeu um bem",
        title: "Ganho de capital",
        note: "Pague o CGT dos ganhos obtidos de 1º de janeiro a 30 de novembro de {year}.",
        link: "Datas de pagamento do CGT",
      },
      cgtLater: {
        audience: "Quem vendeu um bem",
        title: "Ganho de capital",
        note: "Pague o CGT dos ganhos obtidos em dezembro de {prev}.",
        link: "Datas de pagamento do CGT",
      },
      lptFull: {
        audience: "Proprietários e locadores",
        title: "Local Property Tax à vista",
        note: "Último dia para pagar de uma só vez o seu imposto local sobre imóveis (Local Property Tax, LPT) de {year}, com cartão de débito ou crédito ou na An Post ou Payzone.",
        link: "Datas de pagamento do LPT",
      },
      lptAnnualDebit: {
        audience: "Proprietários e locadores",
        title: "Local Property Tax em débito anual",
        note: "Se você escolheu o débito anual (Annual Debit Instruction), a Revenue debita nesta data o seu imposto local sobre imóveis (LPT) de {year} da sua conta bancária.",
        link: "Datas de pagamento do LPT",
      },
    },
  },

  topics: {
    eyebrow: "Tudo em um só lugar",
    title: "Seja qual for a sua situação, há uma ferramenta e um guia.",
    lede: "Cada calculadora se baseia nas taxas publicadas pela Revenue, nas mudanças do {budget} e nas regras de financiamento do Banco Central.",
    caption: "Seus números. Uma imagem mais clara.",
    items: [
      {
        title: "Imposto de renda e outras calculadoras",
        note: "Impostos pessoais (PAYE, USC, PRSI), IVA, imposto sobre empresas, CGT e imposto sobre heranças.",
        tags: ["Imposto de renda", "IVA", "Empresas", "CGT", "CAT"],
      },
      {
        title: "Investimentos e ETFs",
        note: "Compare formas de poupar e investir depois dos impostos irlandeses, do imposto de saída à alienação presumida (deemed disposal).",
        tags: ["Exit tax de ETF", "Deemed disposal"],
      },
      {
        title: "Imóveis e financiamento",
        note: "A regra de 4x ou 3,5x do Banco Central, as taxas dos bancos, os financiamentos verdes e o cashback.",
        tags: ["Calculadora de financiamento", "Taxas dos bancos", "Financiamento verde"],
      },
      {
        title: "Abrir uma empresa",
        note: "Autônomo ou empresa (Ltd), os limites de registro no IVA e o passo a passo do Form 11.",
        tags: ["Autônomo ou Ltd", "Registro no IVA", "Form 11"],
      },
      {
        title: "Conta de Investimento",
        note: "Ainda não pode abrir uma: já é lei, mas falta uma ordem ministerial. O Governo planeja 1º de julho de 2027. 1% ao ano sobre o valor acima de € 50.000, sem alienação presumida.",
        tags: ["1% ao ano", "€ 12.000 por ano", "Prevista: julho de 2027"],
      },
      {
        title: "{budget}",
        note: "O que muda no seu bolso: as faixas, o USC e o crédito fiscal de aluguel.",
        tags: ["Mudanças do Orçamento", "Taxas num relance"],
      },
    ],
    footnote: "As calculadoras são ferramentas de aprendizado. Confira as premissas e as fontes na página de cada ferramenta.",
  },

  budget: {
    eyebrow: "{budget} · Explicado",
    title: "O Orçamento é grande. Comece pelo que *importa para você.*",
    body: "A faixa de 20% sobe para € 46.500, a faixa de 2% do USC vai até € 30.300 e o crédito fiscal de aluguel sobe para € 1.150. Mora de aluguel, vai comprar um imóvel, está juntando para a aposentadoria ou criando uma família? Veja o que muda para você.",
    cta: "Explore o {budget}",
    cardEyebrow: "Sua vida. Suas perguntas.",
    topics: ["Moradia e aluguel", "Trabalho e renda", "Família", "Poupança e aposentadoria"],
    caption: "Uma visão mais clara do que muda.",
    status: "Anunciado em 6 de outubro de 2026. A maioria das mudanças já é lei. Verificado em {date}.",
  },

  learn: {
    eyebrow: "Um caminho claro · Como funciona",
    title: "Aprenda. Calcule. *Aja.*",
    items: [
      { title: "Aprenda", note: "Leia guias fáceis de entender sobre imposto de renda, faixas do USC, PRSI e a tributação de investimentos.", link: "Ver os guias" },
      { title: "Calcule", note: "Simule o salário líquido, os limites de financiamento de 4x ou 3,5x do Banco Central e o imposto sobre ganho de capital.", link: "Abrir as calculadoras" },
      { title: "Aja", note: "Veja quando vencem o Form 11, o imposto sobre ganho de capital, o imposto sobre empresas e o Local Property Tax, com um link para a página da Revenue de cada data.", link: "Ver os prazos" },
    ],
  },

  faq: {
    eyebrow: "Respostas diretas",
    title: "As perguntas que as pessoas fazem de verdade.",
    items: [
      {
        question: "Como um ETF é tributado na Irlanda?",
        answer: "A maioria dos ETFs domiciliados na Irlanda e dos ETFs UCITS europeus paga imposto de saída, não o imposto sobre ganho de capital (CGT): 35% a partir de 1º de janeiro de 2027, pela Lei de Finanças (n.º 2) de 2026 (38% em 2026). O imposto é devido quando você vende e a cada 8 anos pela regra da alienação presumida (deemed disposal). Perdas não podem ser compensadas com ganhos em ações comuns.",
        link: "Leia como a poupança e os investimentos são tributados",
      },
      {
        question: "Quando sou obrigado a me registrar no IVA na Irlanda?",
        answer: "Quando seu faturamento em um ano civil (de janeiro a dezembro) passa de {goods} em mercadorias ou {services} em serviços. Você pode se registrar antes se quiser, por exemplo para recuperar o IVA dos custos do negócio.",
        link: "Ver o guia para abrir um negócio",
      },
      {
        question: "Quanto imposto pago sobre renda de aluguel na Irlanda?",
        answer: "O lucro do aluguel é somado à sua outra renda e tributado pela sua alíquota marginal (20% ou 40%), com USC e PRSI por cima. O lucro é o aluguel menos os custos dedutíveis, como juros do financiamento de um imóvel residencial alugado, reparos, taxas de administração e o registro na RTB.",
        link: "Calcule seu imposto sobre aluguel",
      },
      {
        question: "O que é a alienação presumida (deemed disposal) e quando ela acontece?",
        answer: "A cada 8 anos, um fundo ou ETF que você tem é tributado como se você tivesse vendido e comprado de volta: o imposto de saída é devido sobre o ganho até ali, mesmo sem nenhuma venda. O imposto pago é abatido do imposto devido quando você finalmente vender.",
        link: "A alienação presumida, explicada",
      },
      {
        question: "Quanto posso herdar sem imposto pelo Capital Acquisitions Tax (CAT)?",
        answer: "Depende da sua relação com quem dá. Os limites isentos ao longo da vida são {a} de pai ou mãe para filho (Grupo A), {b} entre irmãos e para netos ou sobrinhos (Grupo B) e {c} de qualquer outra pessoa (Grupo C). O que passar disso é tributado a {rate}.",
        link: "Teste a calculadora de heranças",
      },
      { question: "Preciso de uma conta?", answer: "Não precisa de conta para começar a explorar. Entrando na sua conta, você guarda perguntas e respostas em um só lugar.", link: "" },
      { question: "Isto é aconselhamento financeiro ou fiscal?", answer: "Não. O site oferece informação geral de aprendizado. Fale com um consultor devidamente qualificado sobre decisões específicas da sua situação.", link: "" },
    ],
  },

  founder: {
    eyebrow: "Sobre o fundador",
    paragraphs: [
      "Arif Bhuiyan é Fellow Chartered Accountant e profissional sênior de finanças, com ampla experiência em grandes organizações multinacionais, como Apple Ireland, Meta Ireland, Deloitte Ireland, Bank of Ireland e Citi.",
      "Como EMEA Finance Manager em uma das maiores empresas de FinTech do mundo, é especialista em gestão financeira, relatórios obrigatórios, contabilidade técnica e controles financeiros.",
      "Apaixonado por educação, Arif lecionou no Trinity College Dublin, foi mentor de estudantes internacionais na UCD Michael Smurfit Graduate Business School e deu orientação individual a centenas de estudantes da Chartered Accountants Ireland que se preparavam para qualificações profissionais.",
      "Entre suas conquistas estão o Prime Minister Gold Medal Award, first-class honours pela UCD Smurfit, uma bolsa Erasmus Mundus e desempenho acadêmico de destaque (1º lugar) na graduação e no MBA.",
      "Arif fundou a Irish Fintax para tornar o conhecimento sobre impostos, contabilidade e finanças na Irlanda acessível a todos. Unindo experiência prática no setor a anos de ensino e mentoria, ele quer melhorar a educação financeira na Irlanda e ajudar as pessoas a tomar decisões financeiras informadas com confiança.",
    ],
  },

  trust: [
    "Revisado por {name} e profissionais de finanças na Irlanda",
    "Mudanças do Orçamento sinalizadas com sua situação legal",
    "Baseado nas taxas publicadas pela Revenue",
    "Informação, não aconselhamento regulamentado",
  ],

  cta: {
    title: "Pronto para assumir o controle *das suas finanças?*",
    body: "Explore nossas ferramentas e guias para entender os impostos na Irlanda, planejar com antecedência e construir um futuro financeiro melhor.",
    explore: "Explorar ferramentas",
    account: "Crie sua conta",
  },
};

const ar: HomeMessages = {
  hero: {
    eyebrow: "تعلّم المال · أيرلندا",
    title: "اعرف ماذا تعني {budget} *لراتبك.*",
    lede: "{count} حاسبات ضريبية أيرلندية مبنية على الأسعار التي تنشرها Revenue، وقواعد الرهن العقاري للبنك المركزي، وأدلة بلغة بسيطة.",
    cta: "ابدأ التخطيط",
    budget: "{budget}",
    checks: ["تشمل ميزانية 2027 وقانون المالية (رقم 2) لعام 2026"],
    stats: {
      tools: "حاسبات ضريبية",
      band: "الشريحة القياسية، {year}",
      languages: "لغات",
    },
  },

  finder: {
    eyebrow: "دليل في 60 ثانية",
    title: "لست متأكدًا من أين تبدأ؟\nدعنا نرشدك.",
    items: [
      { title: "الراتب والميزانية", note: "صافي الأجر، والشريحة القياسية {band}، والائتمانات الضريبية." },
      { title: "الأسهم والعقارات والعملات المشفّرة", note: "ضريبة الأرباح الرأسمالية والإعفاء السنوي {exemption}." },
      { title: "شراء منزل", note: "حدّ الاقتراض 4 أو 3.5 أضعاف الدخل وأسعار المقرضين." },
      { title: "بدء نشاط تجاري", note: "تاجر فرد أم شركة محدودة، والتسجيل في ضريبة القيمة المضافة، ونموذج Form 11." },
    ],
  },

  who: {
    eyebrow: "نبذة عنا",
    title: "مكان لتتعلّم كيف تعمل الضرائب والمال في أيرلندا.",
    body: "Irish Fintax منصّة تعليمية. نشرح الضرائب والتمويل الشخصي في أيرلندا بلغة بسيطة، ونقدّم لك حاسبات تجرّب فيها أرقامك، لتفهم ما يجري قبل أن تتخذ أي قرار.",
    more: "المزيد عنا",
    note: "لا عروض بيع، ولا ملفات تعريف ارتباط للتتبّع. تعليم مستقل في الضرائب والمال للأفراد والمؤجّرين ورواد الأعمال في أنحاء أيرلندا.",
    caption: "مبني على الأسعار التي تنشرها Revenue · الحاسبات تعمل في متصفحك",
    principles: [
      { label: "للمصلحة العامة", title: "للجميع", note: "كل الحاسبات والأدلة متاحة للجميع. أما القوالب والنماذج فتُرسل بالبريد الإلكتروني عند طلبها." },
      { label: "لغة بسيطة", title: "بلا مصطلحات معقّدة", note: "القواعد مشروحة كما تشرحها لصديق، دون مصطلحات مربكة." },
      { label: "مبني على مصادر عامة", title: "مُراجَع وفق Revenue", note: "تستخدم الحاسبات الأسعار التي تنشرها Revenue وتربط بمصدر كل رقم." },
      { label: "معلومات، لا نصيحة", title: "واضحون بشأن الحدود", note: "نساعدك على الفهم. أما القرار الذي يتوقف على ظروفك فاستشر فيه مستشارًا مرخّصًا." },
    ],
  },

  calendar: {
    eyebrow: "المواعيد التي تنشرها Revenue",
    title: "التقويم الضريبي الأيرلندي *{years}*",
    body: "أهم مواعيد تقديم الإقرارات والدفع للأفراد والعاملين لحسابهم والمؤجّرين والشركات المحدودة.",
    next: "الموعد التالي",
    more: "عرض التقويم كاملًا",
    less: "عرض تواريخ أقل",
    kinds: {
      payFile: {
        audience: "العاملون لحسابهم والمؤجّرون",
        title: "الدفع وتقديم الإقرار",
        note: "قدّم إقرارك عن {prev}، وادفع أي رصيد مستحق عن {prev}، وادفع الضريبة المبدئية عن {year}. هذا موعد الإقرارات الورقية والمدفوعات خارج ROS.",
        link: "تفاصيل الموعد",
      },
      rosExtension: {
        audience: "تمديد ROS · العاملون لحسابهم والمؤجّرون",
        title: "نموذج Form 11 عبر ROS",
        note: "الموعد الأبعد حين تقدّم نموذج Form 11 عن {prev} وتدفع عبر ROS معًا. ويشمل أيضًا إقرارات ضريبة الهبات والمواريث (CAT) لما قُيّم في السنة المنتهية في 31 أغسطس.",
        link: "إشعار Revenue",
      },
      prelimCt: {
        audience: "الشركات المحدودة",
        title: "ضريبة الشركات المبدئية",
        note: "لسنة مالية تنتهي في 31 ديسمبر: الدفعة الوحيدة للشركة الصغيرة، أو القسط الثاني للشركة الكبيرة.",
        link: "قواعد الضريبة المبدئية",
      },
      prelimCtFirst: {
        audience: "الشركات الكبيرة",
        title: "الضريبة المبدئية، القسط الأول",
        note: "الأولى من دفعتين لشركة كبيرة تنتهي سنتها المالية في 31 ديسمبر.",
        link: "قواعد الضريبة المبدئية",
      },
      ct1: {
        audience: "الشركات المحدودة",
        title: "ضريبة الشركات، نموذج CT1",
        note: "قدّم نموذج CT1 وادفع أي رصيد مستحق عن فترة محاسبية انتهت في 31 ديسمبر {prev}.",
        link: "مواعيد CT1",
      },
      cgtInitial: {
        audience: "كل من باع أصلًا",
        title: "ضريبة الأرباح الرأسمالية",
        note: "ادفع ضريبة الأرباح الرأسمالية (CGT) على الأرباح المحققة من 1 يناير إلى 30 نوفمبر {year}.",
        link: "مواعيد دفع CGT",
      },
      cgtLater: {
        audience: "كل من باع أصلًا",
        title: "ضريبة الأرباح الرأسمالية",
        note: "ادفع ضريبة الأرباح الرأسمالية (CGT) على الأرباح المحققة في ديسمبر {prev}.",
        link: "مواعيد دفع CGT",
      },
      lptFull: {
        audience: "مالكو المنازل والمؤجرون",
        title: "ضريبة العقارات المحلية دفعة واحدة",
        note: "آخر يوم لدفع ضريبة العقارات المحلية (LPT) عن {year} دفعة واحدة، ببطاقة الخصم أو الائتمان أو لدى An Post أو Payzone.",
        link: "مواعيد دفع LPT",
      },
      lptAnnualDebit: {
        audience: "مالكو المنازل والمؤجرون",
        title: "ضريبة العقارات المحلية بالخصم السنوي",
        note: "إذا اخترت الخصم السنوي (Annual Debit Instruction)، تخصم Revenue ضريبة العقارات المحلية (LPT) عن {year} من حسابك المصرفي في هذا التاريخ.",
        link: "مواعيد دفع LPT",
      },
    },
  },

  topics: {
    eyebrow: "كل شيء في مكان واحد",
    title: "مهما كان ما تتعامل معه، هناك أداة ودليل.",
    lede: "كل حاسبة مبنية على الأسعار التي تنشرها Revenue وتغييرات {budget} وقواعد الرهن العقاري للبنك المركزي.",
    caption: "أرقامك. صورة أوضح.",
    items: [
      {
        title: "ضريبة الدخل وحاسبات أخرى",
        note: "الضرائب الشخصية (PAYE وUSC وPRSI)، وضريبة القيمة المضافة، وضريبة الشركات، وضريبة الأرباح الرأسمالية، وضريبة المواريث.",
        tags: ["ضريبة الدخل", "ضريبة القيمة المضافة", "ضريبة الشركات", "CGT", "CAT"],
      },
      {
        title: "الاستثمار وصناديق ETF",
        note: "قارن طرق الادخار والاستثمار بعد الضرائب الأيرلندية، من ضريبة الخروج إلى التصرف الافتراضي.",
        tags: ["ضريبة الخروج على ETF", "التصرف الافتراضي"],
      },
      {
        title: "العقارات والرهن العقاري",
        note: "قاعدة الاقتراض 4 أو 3.5 أضعاف الدخل من البنك المركزي، وأسعار المقرضين، والرهون الخضراء، والاسترداد النقدي.",
        tags: ["حاسبة الرهن العقاري", "أسعار المقرضين", "الرهون الخضراء"],
      },
      {
        title: "تأسيس شركة",
        note: "تاجر فرد أم شركة محدودة، وحدود التسجيل في ضريبة القيمة المضافة، وشرح نموذج Form 11 خطوة بخطوة.",
        tags: ["تاجر فرد أم شركة", "التسجيل في الضريبة", "Form 11"],
      },
      {
        title: "حساب الاستثمار",
        note: "لا يمكنك فتح حساب بعد: أصبح قانونًا، لكن يلزم أمر من وزير المالية. تخطط الحكومة لتاريخ 1 يوليو 2027. 1% سنويًا على القيمة التي تتجاوز 50,000 يورو، ودون تصرف افتراضي.",
        tags: ["1% سنويًا", "12,000 يورو في السنة", "مخطط: يوليو 2027"],
      },
      {
        title: "{budget}",
        note: "ما يتغيّر في جيبك: الشرائح وUSC وائتمان ضريبة الإيجار.",
        tags: ["تغييرات الميزانية", "الأسعار بنظرة سريعة"],
      },
    ],
    footnote: "الحاسبات أدوات للتعلّم. راجع الافتراضات والمصادر في صفحة كل أداة.",
  },

  budget: {
    eyebrow: "{budget} · شرح مبسّط",
    title: "الميزانية كبيرة. *ابدأ بما يهمّك.*",
    body: "ترتفع شريحة 20% إلى 46,500 يورو، وتتّسع شريحة 2% من USC إلى 30,300 يورو، ويرتفع ائتمان ضريبة الإيجار إلى 1,150 يورو. هل تستأجر أو تشتري أو تدّخر للتقاعد أو تربّي أسرة؟ اكتشف ما يتغيّر بالنسبة إليك.",
    cta: "استكشف {budget}",
    cardEyebrow: "حياتك. أسئلتك.",
    topics: ["السكن والإيجار", "العمل والدخل", "الأسرة", "الادخار والمعاشات"],
    caption: "رؤية أوضح لما يتغيّر.",
    status: "أُعلن في 6 أكتوبر 2026. أصبحت معظم التغييرات قانونًا. تم التحقق في {date}.",
  },

  learn: {
    eyebrow: "طريق واضح للأمام · كيف يعمل",
    title: "تعلّم. احسب. *تصرّف.*",
    items: [
      { title: "تعلّم", note: "اقرأ أدلة سهلة الفهم عن ضريبة الدخل وشرائح USC وPRSI وقواعد ضرائب الاستثمار.", link: "تصفّح الأدلة" },
      { title: "احسب", note: "احسب صافي الأجر، وحدود الاقتراض العقاري 4 أو 3.5 أضعاف الدخل من البنك المركزي، وضريبة الأرباح الرأسمالية.", link: "افتح الحاسبات" },
      { title: "تصرّف", note: "اعرف مواعيد Form 11 وضريبة الأرباح الرأسمالية وضريبة الشركات وضريبة العقارات المحلية، مع رابط إلى صفحة Revenue لكل موعد.", link: "عرض المواعيد" },
    ],
  },

  faq: {
    eyebrow: "إجابات مباشرة",
    title: "الأسئلة التي يطرحها الناس فعلًا.",
    items: [
      {
        question: "كيف تُفرض الضريبة على صناديق ETF في أيرلندا؟",
        answer: "تخضع معظم صناديق ETF المسجّلة في أيرلندا وصناديق UCITS الأوروبية لضريبة الخروج، لا لضريبة الأرباح الرأسمالية (CGT): 35% اعتبارًا من 1 يناير 2027 بموجب قانون المالية (رقم 2) لعام 2026 (38% في 2026). تُستحق الضريبة عند البيع، وكل 8 سنوات وفق قاعدة التصرف الافتراضي. ولا يمكن مقاصّة الخسائر بأرباح الأسهم العادية.",
        link: "اقرأ كيف تُفرض الضريبة على المدخرات والاستثمارات",
      },
      {
        question: "متى يجب عليّ قانونًا التسجيل في ضريبة القيمة المضافة في أيرلندا؟",
        answer: "حين يتجاوز رقم أعمالك في السنة التقويمية (من يناير إلى ديسمبر) {goods} للسلع أو {services} للخدمات. ويمكنك التسجيل قبل ذلك إن شئت، مثلًا لاسترداد الضريبة على تكاليف النشاط.",
        link: "اطّلع على مسار تأسيس النشاط",
      },
      {
        question: "كم ضريبة أدفع على دخل الإيجار في أيرلندا؟",
        answer: "يُضاف ربح الإيجار إلى دخلك الآخر ويُفرض عليه سعرك الحدّي (20% أو 40%)، مع USC وPRSI فوق ذلك. والربح هو الإيجار مطروحًا منه التكاليف المسموح بها، مثل فوائد الرهن على عقار سكني مؤجّر، والإصلاحات، ورسوم الإدارة، والتسجيل لدى RTB.",
        link: "احسب ضريبة الإيجار",
      },
      {
        question: "ما التصرف الافتراضي ومتى يُطبَّق؟",
        answer: "كل 8 سنوات، يُعامَل الصندوق أو ETF الذي تملكه ضريبيًا كأنك بعته واشتريته من جديد: تُستحق ضريبة الخروج على الربح حتى تلك اللحظة، رغم أنك لم تبع شيئًا. وتُخصم الضريبة المدفوعة من الضريبة المستحقة حين تبيع فعلًا.",
        link: "التصرف الافتراضي بشرح مبسّط",
      },
      {
        question: "كم يمكنني أن أرث دون ضريبة وفق ضريبة الهبات والمواريث (CAT)؟",
        answer: "يتوقف ذلك على صلتك بمن يعطيك. حدود الإعفاء مدى الحياة هي {a} من أحد الوالدين إلى ابنه (المجموعة A)، و{b} بين الإخوة وإلى الأحفاد وأبناء الإخوة (المجموعة B)، و{c} من أي شخص آخر (المجموعة C). وما يزيد على ذلك يُفرض عليه {rate}.",
        link: "جرّب حاسبة المواريث",
      },
      { question: "هل أحتاج إلى حساب؟", answer: "لا تحتاج إلى حساب لتبدأ الاستكشاف. تسجيل الدخول يتيح لك الاحتفاظ بالأسئلة والإجابات في مكان واحد.", link: "" },
      { question: "هل هذه نصيحة مالية أو ضريبية؟", answer: "لا. يقدّم الموقع معلومات تعليمية عامة. تحدّث مع مستشار مؤهّل بشأن القرارات الخاصة بظروفك.", link: "" },
    ],
  },

  founder: {
    eyebrow: "عن المؤسس",
    paragraphs: [
      "Arif Bhuiyan محاسب قانوني زميل (Fellow Chartered Accountant) ومتخصص مالي أول ذو خبرة واسعة في مؤسسات متعددة الجنسيات رائدة، منها Apple Ireland وMeta Ireland وDeloitte Ireland وBank of Ireland وCiti.",
      "بصفته مدير المالية لمنطقة أوروبا والشرق الأوسط وأفريقيا (EMEA) في إحدى أكبر شركات التكنولوجيا المالية في العالم، يتخصص في الإدارة المالية والتقارير النظامية والمحاسبة الفنية والضوابط المالية.",
      "بشغف كبير بالتعليم، درّس Arif في Trinity College Dublin، وأرشد طلابًا دوليين في UCD Michael Smurfit Graduate Business School، وقدّم تدريبًا فرديًا لمئات من طلاب Chartered Accountants Ireland الذين يستعدون للمؤهلات المهنية.",
      "من إنجازاته جائزة الميدالية الذهبية لرئيس الوزراء (Prime Minister Gold Medal Award)، ومرتبة الشرف الأولى من UCD Smurfit، ومنحة Erasmus Mundus، وتصنيف أكاديمي متميز (المركز الأول) في برنامجي البكالوريوس والماجستير في إدارة الأعمال (MBA).",
      "أسس Arif منصة Irish Fintax لإتاحة المعرفة بالضرائب والمحاسبة والشؤون المالية في أيرلندا للجميع. يجمع بين الخبرة العملية في القطاع وسنوات من التدريس والإرشاد، ويهدف إلى تحسين الثقافة المالية في أيرلندا وتمكين الأفراد من اتخاذ قرارات مالية مدروسة بثقة.",
    ],
  },

  trust: [
    "راجعه {name} ومتخصصون ماليون في أيرلندا",
    "تغييرات الميزانية موضّحة مع وضعها القانوني",
    "مبني على الأسعار التي تنشرها Revenue",
    "معلومات، لا نصيحة منظَّمة",
  ],

  cta: {
    title: "هل أنت مستعد للتحكم *في أموالك؟*",
    body: "استكشف أدواتنا وأدلتنا لتفهم الضرائب في أيرلندا، وتخطط مسبقًا، وتبني مستقبلًا ماليًا أفضل.",
    explore: "استكشف الأدوات",
    account: "أنشئ حسابك",
  },
};

const bn: HomeMessages = {
  hero: {
    eyebrow: "আর্থিক শিক্ষা · আয়ারল্যান্ড",
    title: "দেখুন {budget} *আপনার বেতনে কী বদলাচ্ছে।*",
    lede: "Revenue-এর প্রকাশিত করহার, Central Bank-এর মর্টগেজ নীতিমালা এবং সহজ নির্দেশিকার ওপর ভিত্তি করে তৈরি {count}টি আইরিশ কর ক্যালকুলেটর।",
    cta: "পরিকল্পনা শুরু করুন",
    budget: "{budget}",
    checks: ["বাজেট 2027 ও Finance (No. 2) Act 2026 অন্তর্ভুক্ত"],
    stats: {
      tools: "কর ক্যালকুলেটর",
      band: "সাধারণ করহারের সর্বোচ্চ সীমা, {year}",
      languages: "ভাষা",
    },
  },

  finder: {
    eyebrow: "60 সেকেন্ডের ফাইন্ডার",
    title: "কোথা থেকে শুরু করবেন বুঝতে পারছেন না?\nআমরা আপনাকে পথ দেখাই।",
    items: [
      { title: "বেতন ও বাজেট", note: "ঘরে নেওয়া আয়, {band} সাধারণ করের ধাপ এবং কর ক্রেডিট।" },
      { title: "শেয়ার, সম্পত্তি ও ক্রিপ্টো", note: "মূলধনি লাভ কর (CGT) এবং {exemption} বার্ষিক কর অব্যাহতি।" },
      { title: "বাড়ি কেনা", note: "আয়ের 4 বা 3.5 গুণ ঋণ নেওয়ার সীমা এবং ঋণদাতা প্রতিষ্ঠানের সুদের হার।" },
      { title: "ব্যবসা শুরু করা", note: "সোল ট্রেডার বনাম Ltd, ভ্যাট নিবন্ধন এবং Form 11।" },
    ],
  },

  who: {
    eyebrow: "আমাদের সম্পর্কে সংক্ষেপে",
    title: "আইরিশ কর ও অর্থব্যবস্থা বোঝার নির্ভরযোগ্য মাধ্যম।",
    body: "Irish Fintax একটি শিক্ষামূলক প্ল্যাটফর্ম। আমরা সহজ ভাষায় আইরিশ কর ও ব্যক্তিগত অর্থব্যবস্থা ব্যাখ্যা করি এবং আপনাকে ক্যালকুলেটরের মাধ্যমে নিজের হিসাব যাচাইয়ের সুযোগ দিই, যাতে কোনো সিদ্ধান্ত নেওয়ার আগেই আপনি সবকিছু স্পষ্ট বুঝতে পারেন।",
    more: "আমাদের সম্পর্কে আরও জানুন",
    note: "কোনো কিছু বিক্রির চেষ্টা নেই, কোনো ট্র্যাকিং কুকিজ নেই। আয়ারল্যান্ডজুড়ে সাধারণ মানুষ, বাড়িওয়ালা ও উদ্যোক্তাদের জন্য কর ও অর্থব্যবস্থার নিরপেক্ষ শিক্ষা।",
    caption: "Revenue-এর প্রকাশিত করহারের ওপর নির্মিত · ক্যালকুলেটরগুলো আপনার ব্রাউজারেই চলে",
    principles: [
      { label: "জনকল্যাণ", title: "সবার জন্য উন্মুক্ত", note: "প্রতিটি ক্যালকুলেটর ও নির্দেশিকা সবার জন্য উন্মুক্ত। টেমপ্লেট ও ফরম আপনি চাইলে ইমেইলে পাঠানো হয়।" },
      { label: "সহজ ভাষা", title: "জটিলতামুক্ত", note: "কোনো দুর্বোধ্য পরিভাষা ছাড়াই একজন বন্ধুর মতো সহজ ভাষায় নিয়মগুলো ব্যাখ্যা করা হয়েছে।" },
      { label: "সরকারি তথ্যের ওপর নির্মিত", title: "Revenue-এর তথ্যের সাথে যাচাইকৃত", note: "ক্যালকুলেটরগুলোতে Revenue-এর প্রকাশিত করহার ব্যবহৃত হয়েছে এবং প্রতিটি সংখ্যার উৎস উল্লেখ করা আছে।" },
      { label: "কেবল তথ্য, পরামর্শ নয়", title: "সীমার ব্যাপারে স্পষ্ট", note: "আমরা আপনাকে বুঝতে সাহায্য করি। আপনার ব্যক্তিগত পরিস্থিতির ওপর নির্ভরশীল কোনো সিদ্ধান্তের জন্য অনুমোদিত পেশাদার উপদেষ্টার পরামর্শ নিন।" },
    ],
  },

  calendar: {
    eyebrow: "Revenue-এর প্রকাশিত সময়সীমা",
    title: "আইরিশ কর ক্যালেন্ডার *{years}*",
    body: "ব্যক্তি, স্বনিয়োজিত কন্ট্রাক্টর, বাড়িওয়ালা ও লিমিটেড কোম্পানির জন্য রিটার্ন দাখিল ও কর পরিশোধের মূল সময়সীমা।",
    next: "পরবর্তী সময়সীমা",
    more: "সম্পূর্ণ ক্যালেন্ডার দেখুন",
    less: "সংক্ষিপ্ত তালিকা দেখুন",
    kinds: {
      payFile: {
        audience: "স্বনিয়োজিত ও বাড়িওয়ালা",
        title: "Pay and File",
        note: "আপনার {prev} সালের রিটার্ন দাখিল করুন, {prev}-এর বকেয়া কর পরিশোধ করুন এবং {year}-এর জন্য অগ্রিম কর পরিশোধ করুন। কাগজের রিটার্ন ও ROS-এর বাইরে পরিশোধের শেষ তারিখ।",
        link: "সময়সীমার বিবরণ",
      },
      rosExtension: {
        audience: "ROS সময়সীমা বৃদ্ধি · স্বনিয়োজিত ও বাড়িওয়ালা",
        title: "ROS-এ Form 11",
        note: "ROS-এর মাধ্যমে {prev} সালের Form 11 দাখিল ও কর পরিশোধের বর্ধিত সময়সীমা। 31 আগস্ট পর্যন্ত মূল্যায়িত উপহার ও উত্তরাধিকারের CAT রিটার্নও এর অন্তর্ভুক্ত।",
        link: "Revenue-এর বিজ্ঞপ্তি",
      },
      prelimCt: {
        audience: "লিমিটেড কোম্পানি",
        title: "অগ্রিম করপোরেট কর",
        note: "31 ডিসেম্বর সমাপ্ত অর্থবছরের জন্য: ছোট কোম্পানির একমাত্র কিস্তি, অথবা বড় কোম্পানির দ্বিতীয় কিস্তি।",
        link: "অগ্রিম করপোরেট করের নিয়ম",
      },
      prelimCtFirst: {
        audience: "বড় কোম্পানি",
        title: "অগ্রিম করপোরেট কর, প্রথম কিস্তি",
        note: "31 ডিসেম্বর সমাপ্ত অর্থবছরের বড় কোম্পানির দুটি কিস্তির প্রথমটি।",
        link: "অগ্রিম করপোরেট করের নিয়ম",
      },
      ct1: {
        audience: "লিমিটেড কোম্পানি",
        title: "Form CT1 করপোরেট কর",
        note: "31 ডিসেম্বর {prev} সমাপ্ত হিসাবকালের জন্য CT1 দাখিল করুন এবং বকেয়া কর পরিশোধ করুন।",
        link: "CT1-এর সময়সীমা",
      },
      cgtInitial: {
        audience: "যাঁরা সম্পদ বিক্রি করেছেন",
        title: "মূলধনি লাভ কর (CGT)",
        note: "1 জানুয়ারি থেকে 30 নভেম্বর {year} পর্যন্ত অর্জিত লাভের ওপর CGT পরিশোধ করুন।",
        link: "CGT পরিশোধের তারিখ",
      },
      cgtLater: {
        audience: "যাঁরা সম্পদ বিক্রি করেছেন",
        title: "মূলধনি লাভ কর (CGT)",
        note: "ডিসেম্বর {prev}-এ অর্জিত লাভের ওপর CGT পরিশোধ করুন।",
        link: "CGT পরিশোধের তারিখ",
      },
      lptFull: {
        audience: "নিজ বাড়ির মালিক ও বাড়িওয়ালা",
        title: "একবারে পুরো স্থানীয় সম্পত্তি কর (LPT)",
        note: "{year} সালের স্থানীয় সম্পত্তি কর (Local Property Tax, LPT) একবারে পুরোটা পরিশোধের শেষ দিন: ডেবিট বা ক্রেডিট কার্ডে, অথবা An Post বা Payzone-এ।",
        link: "LPT পরিশোধের তারিখ",
      },
      lptAnnualDebit: {
        audience: "নিজ বাড়ির মালিক ও বাড়িওয়ালা",
        title: "বার্ষিক ডেবিটে স্থানীয় সম্পত্তি কর (LPT)",
        note: "আপনি Annual Debit Instruction বেছে নিয়ে থাকলে, Revenue এই তারিখে আপনার ব্যাংক অ্যাকাউন্ট থেকে {year} সালের স্থানীয় সম্পত্তি কর (Local Property Tax, LPT) কেটে নেয়।",
        link: "LPT পরিশোধের তারিখ",
      },
    },
  },

  topics: {
    eyebrow: "সবকিছু এক জায়গায়",
    title: "আপনার আর্থিক প্রয়োজন যাই হোক, এখানে রয়েছে প্রয়োজনীয় টুল ও গাইড।",
    lede: "প্রতিটি ক্যালকুলেটর Revenue-এর প্রকাশিত করহার, {budget}-এর পরিবর্তন এবং Central Bank-এর মর্টগেজ নীতিমালার ওপর ভিত্তি করে তৈরি।",
    caption: "আপনার হিসাব। একটি স্পষ্ট ধারণা।",
    items: [
      {
        title: "আয়কর ও অন্যান্য ক্যালকুলেটর",
        note: "ব্যক্তিগত কর (PAYE, USC, PRSI), ভ্যাট, করপোরেট কর, CGT এবং উত্তরাধিকার কর।",
        tags: ["আয়কর", "ভ্যাট", "করপোরেট কর", "CGT", "CAT"],
      },
      {
        title: "বিনিয়োগ ও ETF",
        note: "এক্সিট ট্যাক্স থেকে ডিমড ডিসপোজাল পর্যন্ত আইরিশ কর কাটার পর সঞ্চয় ও বিনিয়োগের বিকল্পগুলোর তুলনা করুন।",
        tags: ["ETF এক্সিট ট্যাক্স", "ডিমড ডিসপোজাল"],
      },
      {
        title: "সম্পত্তি ও মর্টগেজ",
        note: "Central Bank-এর 4 বা 3.5 গুণ ঋণ নেওয়ার নিয়ম, ঋণদাতা প্রতিষ্ঠানের সুদের হার, গ্রিন মর্টগেজ এবং ক্যাশব্যাক অফার।",
        tags: ["মর্টগেজ ক্যালকুলেটর", "ঋণদাতার সুদের হার", "গ্রিন মর্টগেজ"],
      },
      {
        title: "কোম্পানি শুরু করা",
        note: "সোল ট্রেডার বনাম Ltd, ভ্যাট নিবন্ধনের সীমা এবং Form 11 পূরণের ধারাবাহিক ধাপ।",
        tags: ["সোল ট্রেডার বনাম Ltd", "ভ্যাট নিবন্ধন", "Form 11"],
      },
      {
        title: "ইনভেস্টমেন্ট অ্যাকাউন্ট",
        note: "এখনও এই অ্যাকাউন্ট খোলা যায় না: আইন হয়েছে, তবে মন্ত্রীর আদেশ লাগবে। সরকারের পরিকল্পনা 1 জুলাই 2027। €50,000-এর বেশি মূল্যের ওপর বছরে 1%, এবং কোনো ডিমড ডিসপোজাল নেই।",
        tags: ["বছরে 1%", "বছরে জমা €12,000", "পরিকল্পনা: জুলাই 2027"],
      },
      {
        title: "{budget}",
        note: "আপনার আর্থিক হিসেবে কী বদলাচ্ছে: করের ধাপে পরিবর্তন, USC এবং Rent Tax Credit।",
        tags: ["বাজেটের পরিবর্তন", "একনজরে করহার"],
      },
    ],
    footnote: "ক্যালকুলেটরগুলো কেবল শেখার সহায়ক টুল। প্রতিটি টুলের পাতায় অনুমান ও তথ্যের উৎস যাচাই করে নিন।",
  },

  budget: {
    eyebrow: "{budget} · সহজ ব্যাখ্যা",
    title: "বাজেট অনেক বড়। শুরু করুন যা *আপনার জন্য জরুরি।*",
    body: "20% করের ধাপ বেড়ে €46,500 হয়েছে, USC 2% ধাপ প্রসারিত হয়ে €30,300 হয়েছে এবং Rent Tax Credit বৃদ্ধি পেয়ে €1,150 হয়েছে। ভাড়া বাসায় থাকছেন, বাড়ি কিনছেন, পেনশনের জন্য সঞ্চয় করছেন নাকি সন্তান পালন করছেন? দেখে নিন আপনার জন্য কী বদলাচ্ছে।",
    cta: "{budget} দেখুন",
    cardEyebrow: "আপনার জীবন। আপনার প্রশ্ন।",
    topics: ["বাড়ি ও ভাড়া", "কাজ ও আয়", "পরিবার", "সঞ্চয় ও পেনশন"],
    caption: "কী বদলাচ্ছে তার একটি স্পষ্ট চিত্র।",
    status: "6 অক্টোবর 2026 তারিখে ঘোষিত। অধিকাংশ পরিবর্তন এখন আইন। যাচাইকৃত {date}।",
  },

  learn: {
    eyebrow: "স্পষ্ট পথনির্দেশ · যেভাবে কাজ করে",
    title: "জানুন। হিসাব করুন। *পদক্ষেপ নিন।*",
    items: [
      { title: "জানুন", note: "আয়কর, USC-এর ধাপ, PRSI এবং বিনিয়োগ করের নিয়মের ওপর সহজ নির্দেশিকা পড়ুন।", link: "গাইডগুলো দেখুন" },
      { title: "হিসাব করুন", note: "ঘরে নেওয়া আয়, Central Bank-এর 4 বা 3.5 গুণ মর্টগেজ ঋণ গ্রহণের সীমা এবং মূলধনি লাভ করের হিসাব যাচাই করুন।", link: "ক্যালকুলেটর খুলুন" },
      { title: "পদক্ষেপ নিন", note: "Form 11, মূলধনি লাভ কর, করপোরেট কর এবং স্থানীয় সম্পত্তি কর (LPT) কখন দিতে হয় দেখে নিন; প্রতিটি তারিখের সাথে Revenue-এর পেজের লিংক আছে।", link: "সময়সীমা দেখুন" },
    ],
  },

  faq: {
    eyebrow: "সরাসরি উত্তর",
    title: "মানুষ সচরাচর যেসব প্রশ্ন করেন।",
    items: [
      {
        question: "আয়ারল্যান্ডে ETF-এর ওপর কীভাবে কর ধার্য হয়?",
        answer: "আয়ারল্যান্ডভিত্তিক ও ইউরোপীয় বেশিরভাগ UCITS ETF-এর ওপর মূলধনি লাভ কর (CGT)-এর বদলে এক্সিট ট্যাক্স (Exit Tax) প্রযোজ্য হয়: Finance (No. 2) Act 2026 অনুযায়ী 1 জানুয়ারি 2027 থেকে 35% (2026 সালে 38%)। বিক্রির সময় কর প্রদেয় হয়, এবং ডিমড ডিসপোজাল নিয়মের অধীনে প্রতি 8 বছর পর লাভ হিসাব করে কর দিতে হয়। এই ক্ষতি সাধারণ শেয়ারের লাভের সাথে সমন্বয় করা যায় না।",
        link: "সঞ্চয় ও বিনিয়োগের ওপর কর কীভাবে ধার্য হয়, পড়ুন",
      },
      {
        question: "আয়ারল্যান্ডে আইনগতভাবে কখন ভ্যাট নিবন্ধন করতে হয়?",
        answer: "এক ক্যালেন্ডার বছরে (জানুয়ারি থেকে ডিসেম্বর) আপনার টার্নওভার পণ্যের ক্ষেত্রে {goods} অথবা সেবার ক্ষেত্রে {services} অতিক্রম করলে। তবে চাইলে আপনি আগেও নিবন্ধন করতে পারেন, যেমন ব্যবসার খরচের ওপর পরিশোধিত ভ্যাট ফেরত পাওয়ার জন্য।",
        link: "ব্যবসা শুরুর প্রক্রিয়া দেখুন",
      },
      {
        question: "আইরিশ ভাড়ার আয়ের ওপর কত কর দিতে হয়?",
        answer: "ভাড়া থেকে নিট লাভ আপনার অন্যান্য আয়ের সাথে যোগ হয় এবং প্রান্তিক হারে (20% বা 40%) কর ধার্য হয়, সাথে প্রযোজ্য USC ও PRSI যুক্ত হয়। প্রাপ্ত ভাড়া থেকে অনুমোদিত খরচ (যেমন আবাসিক ভাড়ার মর্টগেজের সুদ, মেরামত, ব্যবস্থাপনা ফি ও RTB নিবন্ধন খরচ) বাদ দিয়ে এই লাভ হিসাব করা হয়।",
        link: "আপনার ভাড়ার কর হিসাব করুন",
      },
      {
        question: "ডিমড ডিসপোজাল কী এবং কখন এটি প্রযোজ্য হয়?",
        answer: "প্রতি 8 বছর পর, আপনার হাতে থাকা ফান্ড বা ETF এমনভাবে করের আওতায় আসে যেন আপনি তা বিক্রি করে আবার কিনেছেন: কোনো কিছু বিক্রি না করা সত্ত্বেও অর্জিত লাভের ওপর এক্সিট ট্যাক্স দিতে হয়। পরবর্তীতে প্রকৃত বিক্রির সময় এই পরিশোধিত কর মোট কর থেকে বাদ দেওয়া হয়।",
        link: "ডিমড ডিসপোজালের সহজ ব্যাখ্যা",
      },
      {
        question: "Capital Acquisitions Tax (CAT)-এর অধীনে আমি করমুক্তভাবে কত উত্তরাধিকার পেতে পারি?",
        answer: "সম্পদ প্রদানকারী ব্যক্তির সাথে আপনার সম্পর্কের ওপর এটি নির্ভর করে। আজীবন করমুক্ত সীমা হলো পিতা-মাতার কাছ থেকে সন্তানে {a} (Group A), ভাই-বোনের মধ্যে এবং নাতি-নাতনি বা ভাইপো-ভাগ্নেদের ক্ষেত্রে {b} (Group B), এবং অন্য যেকোনো ব্যক্তির ক্ষেত্রে {c} (Group C)। এই সীমার অতিরিক্ত যেকোনো অঙ্কের ওপর {rate} হারে কর ধার্য হয়।",
        link: "উত্তরাধিকার কর ক্যালকুলেটর দেখুন",
      },
      { question: "আমার কি একটি অ্যাকাউন্ট খুলতে হবে?", answer: "সাইট ব্যবহারের জন্য কোনো অ্যাকাউন্টের প্রয়োজন নেই। তবে সাইন ইন করলে আপনার প্রশ্ন ও উত্তরগুলো এক জায়গায় সংরক্ষিত থাকে।", link: "" },
      { question: "এটি কি কোনো আর্থিক বা কর পরামর্শ?", answer: "না। এই ওয়েবসাইটটি কেবল সাধারণ শিক্ষামূলক তথ্য সরবরাহ করে। আপনার নির্দিষ্ট পরিস্থিতি অনুযায়ী সিদ্ধান্তের জন্য উপযুক্ত পেশাদার উপদেষ্টার পরামর্শ নিন।", link: "" },
    ],
  },

  founder: {
    eyebrow: "প্রতিষ্ঠাতা সম্পর্কে",
    paragraphs: [
      "আরিফ ভূঁইয়া একজন ফেলো চার্টার্ড অ্যাকাউন্ট্যান্ট (FCA) এবং অভিজ্ঞ ফাইন্যান্স পেশাজীবী, যাঁর Apple Ireland, Meta Ireland, Deloitte Ireland, Bank of Ireland এবং Citi-র মতো শীর্ষস্থানীয় বহুজাতিক প্রতিষ্ঠানে কাজের দীর্ঘ অভিজ্ঞতা রয়েছে।",
      "বিশ্বের অন্যতম বৃহৎ ফিনটেক কোম্পানির EMEA ফাইন্যান্স ম্যানেজার হিসেবে তিনি আর্থিক ব্যবস্থাপনা, সংবিধিবদ্ধ রিপোর্টিং, টেকনিক্যাল অ্যাকাউন্টিং এবং ফিন্যান্সিয়াল কন্ট্রোলে বিশেষজ্ঞ।",
      "শিক্ষাদানের প্রতি গভীর অনুরাগী আরিফ Trinity College Dublin-এ শিক্ষকতা করেছেন, UCD Michael Smurfit Graduate Business School-এ আন্তর্জাতিক শিক্ষার্থীদের মেন্টরিং করেছেন এবং পেশাদার সনদের প্রস্তুতি নেওয়া Chartered Accountants Ireland-এর শত শত শিক্ষার্থীকে ব্যক্তিগতভাবে প্রশিক্ষণ দিয়েছেন।",
      "তাঁর সাফল্যের ঝুলিতে রয়েছে প্রধানমন্ত্রী স্বর্ণপদক, UCD Smurfit থেকে প্রথম শ্রেণিতে সম্মান, ইরাসমাস মুন্ডুস বৃত্তি এবং স্নাতক ও এমবিএ উভয় কোর্সেই প্রথম স্থান অর্জনের গৌরব।",
      "আইরিশ কর, অ্যাকাউন্টিং ও অর্থব্যবস্থার জ্ঞান সবার জন্য সহজলভ্য করার লক্ষ্য নিয়ে আরিফ Irish Fintax প্রতিষ্ঠা করেন। দীর্ঘ কর্মক্ষেত্রের বাস্তব অভিজ্ঞতা এবং শিক্ষকতার সমন্বয়ে আয়ারল্যান্ডজুড়ে আর্থিক সচেতনতা বৃদ্ধি এবং মানুষকে আত্মবিশ্বাসের সাথে সঠিক আর্থিক সিদ্ধান্ত নিতে সক্ষম করাই তাঁর মূল উদ্দেশ্য।",
    ],
  },

  trust: [
    "{name} এবং আয়ারল্যান্ডের আর্থিক পেশাজীবীদের দ্বারা পর্যালোচিত",
    "বাজেটের পরিবর্তনগুলোর আইনি অবস্থা চিহ্নিত থাকে",
    "Revenue-এর প্রকাশিত করহারের ওপর ভিত্তি করে তৈরি",
    "কেবল তথ্য, অনুমোদিত আর্থিক পরামর্শ নয়",
  ],

  cta: {
    title: "নিজের আর্থিক ব্যবস্থাপনায় *সচেতন হতে প্রস্তুত?*",
    body: "আইরিশ কর ব্যবস্থা সহজে বুঝতে, ভবিষ্যতের পরিকল্পনা করতে এবং উজ্জ্বল আর্থিক ভবিষ্যৎ গড়তে আমাদের টুল ও গাইডগুলো দেখুন।",
    explore: "টুলগুলো দেখুন",
    account: "অ্যাকাউন্ট তৈরি করুন",
  },
};

const hi: HomeMessages = {
  hero: {
    eyebrow: "वित्तीय शिक्षा · आयरलैंड",
    title: "देखें {budget} से *आपकी तनख़्वाह में क्या बदलता है।*",
    lede: "Revenue की प्रकाशित दरों पर बने {count} आयरिश टैक्स कैलकुलेटर, सेंट्रल बैंक के मॉर्गेज नियम और आसान भाषा में गाइड।",
    cta: "योजना शुरू करें",
    budget: "{budget}",
    checks: ["बजट 2027 और Finance (No. 2) Act 2026 शामिल"],
    stats: {
      tools: "टैक्स कैलकुलेटर",
      band: "स्टैंडर्ड सीमा, {year}",
      languages: "भाषाएँ",
    },
  },

  finder: {
    eyebrow: "60 सेकंड में राह",
    title: "समझ नहीं आ रहा कहाँ से शुरू करें?\nहम राह दिखाते हैं।",
    items: [
      { title: "वेतन और बजट", note: "हाथ में आने वाली तनख़्वाह, {band} का स्टैंडर्ड बैंड और टैक्स क्रेडिट।" },
      { title: "शेयर, प्रॉपर्टी, क्रिप्टो", note: "कैपिटल गेन्स टैक्स और सालाना {exemption} की छूट।" },
      { title: "घर ख़रीदना", note: "4x या 3.5x उधार की सीमा और बैंकों की दरें।" },
      { title: "कारोबार शुरू करना", note: "सोल ट्रेडर या Ltd, VAT रजिस्ट्रेशन और Form 11।" },
    ],
  },

  who: {
    eyebrow: "हमारे बारे में थोड़ा",
    title: "यह सीखने की जगह कि आयरलैंड में टैक्स और पैसा कैसे काम करते हैं।",
    body: "Irish Fintax सीखने का एक प्लेटफ़ॉर्म है। हम आयरलैंड के टैक्स और निजी वित्त को आसान भाषा में समझाते हैं, और अपने आँकड़े आज़माने के लिए कैलकुलेटर देते हैं, ताकि कोई भी फ़ैसला लेने से पहले आप समझ लें कि क्या हो रहा है।",
    more: "हमारे बारे में और",
    note: "कोई बिक्री की बात नहीं, कोई ट्रैकिंग कुकी नहीं। पूरे आयरलैंड के लोगों, मकान-मालिकों और संस्थापकों के लिए स्वतंत्र टैक्स और वित्त शिक्षा।",
    caption: "Revenue की प्रकाशित दरों पर आधारित · कैलकुलेटर आपके ब्राउज़र में ही चलते हैं",
    principles: [
      { label: "जनहित में", title: "सबके लिए", note: "हर कैलकुलेटर और गाइड सबके लिए खुला है। टेम्पलेट और फ़ॉर्म माँगने पर ईमेल से भेजे जाते हैं।" },
      { label: "आसान भाषा", title: "बिना उलझे शब्दों के", note: "नियम वैसे समझाए गए जैसे आप किसी दोस्त को समझाते, बिना उलझाने वाली शब्दावली के।" },
      { label: "सार्वजनिक स्रोतों पर आधारित", title: "Revenue से मिलान किया गया", note: "कैलकुलेटर Revenue की प्रकाशित दरें इस्तेमाल करते हैं और हर आँकड़े के स्रोत का लिंक देते हैं।" },
      { label: "जानकारी, सलाह नहीं", title: "सीमाओं को लेकर साफ़", note: "हम समझने में मदद करते हैं। जो फ़ैसला आपकी परिस्थिति पर टिका हो, उसके लिए किसी विनियमित सलाहकार से मिलें।" },
    ],
  },

  calendar: {
    eyebrow: "Revenue की प्रकाशित समय-सीमाएँ",
    title: "आयरिश टैक्स कैलेंडर *{years}*",
    body: "व्यक्तियों, स्व-रोज़गार ठेकेदारों, मकान-मालिकों और लिमिटेड कंपनियों के लिए रिटर्न भरने और भुगतान की मुख्य तारीख़ें।",
    next: "अगली समय-सीमा",
    more: "पूरा कैलेंडर देखें",
    less: "कम तारीख़ें दिखाएँ",
    kinds: {
      payFile: {
        audience: "स्व-रोज़गार और मकान-मालिक",
        title: "पे एंड फ़ाइल",
        note: "{prev} का रिटर्न भरें, {prev} का बाक़ी टैक्स चुकाएँ और {year} का प्रारंभिक टैक्स दें। काग़ज़ी रिटर्न और ROS के बाहर भुगतान की तारीख़।",
        link: "समय-सीमा का विवरण",
      },
      rosExtension: {
        audience: "ROS की मोहलत · स्व-रोज़गार और मकान-मालिक",
        title: "ROS पर Form 11",
        note: "जब आप {prev} का Form 11 भरना और भुगतान, दोनों ROS से करें, तब की बाद वाली तारीख़। 31 अगस्त तक के साल में आँके गए उपहार और विरासत के CAT रिटर्न पर भी यही लागू है।",
        link: "Revenue की सूचना",
      },
      prelimCt: {
        audience: "लिमिटेड कंपनियाँ",
        title: "प्रारंभिक कॉर्पोरेशन टैक्स",
        note: "31 दिसंबर को ख़त्म होने वाले वित्त-वर्ष के लिए: छोटी कंपनी का इकलौता भुगतान, या बड़ी कंपनी की दूसरी किस्त।",
        link: "प्रारंभिक CT के नियम",
      },
      prelimCtFirst: {
        audience: "बड़ी कंपनियाँ",
        title: "प्रारंभिक CT, पहली किस्त",
        note: "31 दिसंबर को वित्त-वर्ष ख़त्म करने वाली बड़ी कंपनी के दो भुगतानों में से पहला।",
        link: "प्रारंभिक CT के नियम",
      },
      ct1: {
        audience: "लिमिटेड कंपनियाँ",
        title: "कॉर्पोरेशन टैक्स, Form CT1",
        note: "31 दिसंबर {prev} को ख़त्म हुई लेखा-अवधि का CT1 भरें और बाक़ी टैक्स चुकाएँ।",
        link: "CT1 की समय-सीमा",
      },
      cgtInitial: {
        audience: "जिसने कोई संपत्ति बेची हो",
        title: "कैपिटल गेन्स टैक्स",
        note: "1 जनवरी से 30 नवंबर {year} के बीच हुए मुनाफ़े पर CGT चुकाएँ।",
        link: "CGT भुगतान की तारीख़ें",
      },
      cgtLater: {
        audience: "जिसने कोई संपत्ति बेची हो",
        title: "कैपिटल गेन्स टैक्स",
        note: "दिसंबर {prev} में हुए मुनाफ़े पर CGT चुकाएँ।",
        link: "CGT भुगतान की तारीख़ें",
      },
      lptFull: {
        audience: "घर के मालिक और मकान-मालिक",
        title: "लोकल प्रॉपर्टी टैक्स, एकमुश्त",
        note: "{year} का लोकल प्रॉपर्टी टैक्स (LPT) एक बार में चुकाने का आख़िरी दिन: डेबिट या क्रेडिट कार्ड से, या An Post या Payzone पर।",
        link: "LPT भुगतान की तारीख़ें",
      },
      lptAnnualDebit: {
        audience: "घर के मालिक और मकान-मालिक",
        title: "लोकल प्रॉपर्टी टैक्स, सालाना डेबिट",
        note: "अगर आपने सालाना डेबिट (Annual Debit Instruction) चुना है, तो Revenue इस तारीख़ को आपके बैंक खाते से {year} का लोकल प्रॉपर्टी टैक्स (LPT) काटता है।",
        link: "LPT भुगतान की तारीख़ें",
      },
    },
  },

  topics: {
    eyebrow: "सब कुछ एक जगह",
    title: "आप जिस भी चीज़ से जूझ रहे हों, उसके लिए एक टूल और एक गाइड है।",
    lede: "हर कैलकुलेटर Revenue की प्रकाशित दरों, {budget} के बदलावों और सेंट्रल बैंक के मॉर्गेज नियमों पर आधारित है।",
    caption: "आपके आँकड़े। साफ़ तस्वीर।",
    items: [
      {
        title: "आयकर और दूसरे कैलकुलेटर",
        note: "निजी टैक्स (PAYE, USC, PRSI), VAT, कॉर्पोरेशन टैक्स, CGT और विरासत टैक्स।",
        tags: ["इनकम टैक्स", "VAT", "कॉर्पोरेशन टैक्स", "CGT", "CAT"],
      },
      {
        title: "निवेश और ETF",
        note: "आयरिश टैक्स के बाद बचत और निवेश के तरीक़ों की तुलना करें, एग्ज़िट टैक्स से डीम्ड डिस्पोज़ल तक।",
        tags: ["ETF एग्ज़िट टैक्स", "डीम्ड डिस्पोज़ल"],
      },
      {
        title: "प्रॉपर्टी और मॉर्गेज",
        note: "सेंट्रल बैंक का 4x या 3.5x उधार नियम, बैंकों की दरें, ग्रीन मॉर्गेज और कैशबैक।",
        tags: ["मॉर्गेज कैलकुलेटर", "बैंकों की दरें", "ग्रीन मॉर्गेज"],
      },
      {
        title: "कंपनी शुरू करना",
        note: "सोल ट्रेडर या Ltd, VAT रजिस्ट्रेशन की सीमाएँ और Form 11 की क़दम-दर-क़दम गाइड।",
        tags: ["सोल ट्रेडर या Ltd", "VAT रजिस्ट्रेशन", "Form 11"],
      },
      {
        title: "इन्वेस्टमेंट अकाउंट",
        note: "आप अभी यह अकाउंट नहीं खोल सकते: कानून बन चुका है, पर मंत्री का आदेश बाकी है। सरकार की योजना 1 जुलाई 2027 की है। €50,000 से ऊपर की वैल्यू पर सालाना 1%, और कोई डीम्ड डिस्पोज़ल नहीं।",
        tags: ["सालाना 1%", "साल में €12,000 तक जमा", "योजना: जुलाई 2027"],
      },
      {
        title: "{budget}",
        note: "आपकी जेब पर क्या बदलता है: बैंड, USC और रेंट टैक्स क्रेडिट।",
        tags: ["बजट के बदलाव", "एक नज़र में दरें"],
      },
    ],
    footnote: "कैलकुलेटर सीखने के टूल हैं। हर टूल के पेज पर मान्यताएँ और स्रोत जाँच लें।",
  },

  budget: {
    eyebrow: "{budget} · आसान भाषा में",
    title: "बजट बड़ा है। शुरुआत उससे करें जो *आपके लिए मायने रखता है।*",
    body: "20% वाला बैंड बढ़कर €46,500, USC का 2% वाला स्लैब बढ़कर €30,300 और रेंट टैक्स क्रेडिट बढ़कर €1,150 हो जाता है। किराये पर रहते हैं, घर ख़रीद रहे हैं, पेंशन के लिए बचा रहे हैं या परिवार सँभाल रहे हैं? देखें आपके लिए क्या बदलता है।",
    cta: "{budget} देखें",
    cardEyebrow: "आपकी ज़िंदगी। आपके सवाल।",
    topics: ["घर और किराया", "काम और आय", "परिवार", "बचत और पेंशन"],
    caption: "क्या बदल रहा है, इसकी साफ़ तस्वीर।",
    status: "6 अक्टूबर 2026 को घोषित। ज़्यादातर बदलाव अब कानून हैं। {date} को जाँचा गया।",
  },

  learn: {
    eyebrow: "आगे का साफ़ रास्ता · यह कैसे काम करता है",
    title: "सीखें। हिसाब लगाएँ। *क़दम उठाएँ।*",
    items: [
      { title: "सीखें", note: "इनकम टैक्स, USC के स्लैब, PRSI और निवेश पर टैक्स के नियमों पर आसान गाइड पढ़ें।", link: "गाइड देखें" },
      { title: "हिसाब लगाएँ", note: "हाथ में आने वाली तनख़्वाह, सेंट्रल बैंक की 4x या 3.5x मॉर्गेज सीमा और कैपिटल गेन्स टैक्स का हिसाब लगाएँ।", link: "कैलकुलेटर खोलें" },
      { title: "क़दम उठाएँ", note: "देखें कि Form 11, कैपिटल गेन्स टैक्स, कॉर्पोरेशन टैक्स और लोकल प्रॉपर्टी टैक्स कब देय हैं, हर तारीख़ के लिए Revenue के पेज के लिंक के साथ।", link: "समय-सीमाएँ देखें" },
    ],
  },

  faq: {
    eyebrow: "सीधे जवाब",
    title: "वे सवाल जो लोग सच में पूछते हैं।",
    items: [
      {
        question: "आयरलैंड में ETF पर टैक्स कैसे लगता है?",
        answer: "आयरलैंड में पंजीकृत ज़्यादातर ETF और यूरोपीय UCITS ETF पर एग्ज़िट टैक्स लगता है, कैपिटल गेन्स टैक्स (CGT) नहीं: Finance (No. 2) Act 2026 के तहत 1 जनवरी 2027 से 35% (2026 में 38%)। टैक्स बेचने पर लगता है, और डीम्ड डिस्पोज़ल नियम के तहत हर 8 साल पर भी। घाटे को आम शेयरों के मुनाफ़े से नहीं घटाया जा सकता।",
        link: "पढ़ें कि बचत और निवेश पर टैक्स कैसे लगता है",
      },
      {
        question: "आयरलैंड में क़ानूनन VAT रजिस्ट्रेशन कब ज़रूरी है?",
        answer: "जब किसी कैलेंडर वर्ष (जनवरी से दिसंबर) में आपका टर्नओवर सामान के लिए {goods} या सेवाओं के लिए {services} पार करे। चाहें तो पहले भी रजिस्टर कर सकते हैं, जैसे कारोबार के ख़र्चों पर लगा VAT वापस पाने के लिए।",
        link: "कारोबार शुरू करने की गाइड देखें",
      },
      {
        question: "आयरलैंड में किराये की आय पर कितना टैक्स लगता है?",
        answer: "किराये का मुनाफ़ा आपकी बाक़ी आय में जुड़ता है और आपकी मार्जिनल दर (20% या 40%) पर टैक्स लगता है, ऊपर से USC और PRSI। मुनाफ़ा यानी किराये में से मान्य ख़र्च घटाकर बचा हिस्सा, जैसे किराये पर दिए रिहायशी घर का मॉर्गेज ब्याज, मरम्मत, मैनेजमेंट फ़ीस और RTB रजिस्ट्रेशन।",
        link: "अपना किराया टैक्स निकालें",
      },
      {
        question: "डीम्ड डिस्पोज़ल क्या है और यह कब लागू होता है?",
        answer: "हर 8 साल पर आपके पास रखे फ़ंड या ETF पर ऐसे टैक्स लगता है, जैसे आपने उसे बेचकर दोबारा ख़रीदा हो: कुछ न बेचने पर भी तब तक के मुनाफ़े पर एग्ज़िट टैक्स देना होता है। आख़िर में असल बिक्री पर बनने वाले टैक्स में से पहले दिया गया टैक्स घट जाता है।",
        link: "डीम्ड डिस्पोज़ल, आसान भाषा में",
      },
      {
        question: "कैपिटल एक्विज़िशन्स टैक्स (CAT) में कितनी विरासत टैक्स-फ़्री मिल सकती है?",
        answer: "यह देने वाले से आपके रिश्ते पर निर्भर है। जीवन भर की टैक्स-फ़्री सीमाएँ हैं: माता-पिता से संतान को {a} (ग्रुप A), भाई-बहनों के बीच और पोते-पोतियों, भतीजे-भतीजियों या भांजे-भांजियों को {b} (ग्रुप B), और किसी और से {c} (ग्रुप C)। इससे ऊपर की रक़म पर {rate} टैक्स लगता है।",
        link: "विरासत कैलकुलेटर आज़माएँ",
      },
      { question: "क्या मुझे अकाउंट चाहिए?", answer: "देखना शुरू करने के लिए किसी अकाउंट की ज़रूरत नहीं। साइन इन करने पर आप सवाल और जवाब एक जगह रख सकते हैं।", link: "" },
      { question: "क्या यह वित्तीय या टैक्स सलाह है?", answer: "नहीं। यह साइट सीखने के लिए सामान्य जानकारी देती है। अपनी परिस्थितियों से जुड़े फ़ैसलों के लिए किसी उपयुक्त योग्य सलाहकार से बात करें।", link: "" },
    ],
  },

  founder: {
    eyebrow: "संस्थापक के बारे में",
    paragraphs: [
      "Arif Bhuiyan एक फ़ेलो चार्टर्ड अकाउंटेंट और वरिष्ठ वित्त पेशेवर हैं, जिन्हें Apple Ireland, Meta Ireland, Deloitte Ireland, Bank of Ireland और Citi समेत प्रमुख बहुराष्ट्रीय संगठनों में व्यापक अनुभव है।",
      "दुनिया की सबसे बड़ी फ़िनटेक कंपनियों में से एक में EMEA फ़ाइनेंस मैनेजर के रूप में वे वित्तीय प्रबंधन, वैधानिक रिपोर्टिंग, तकनीकी लेखांकन और वित्तीय नियंत्रण के विशेषज्ञ हैं।",
      "शिक्षा के प्रति गहरे लगाव के साथ Arif ने ट्रिनिटी कॉलेज डबलिन में पढ़ाया है, UCD माइकल स्मरफ़िट ग्रेजुएट बिज़नेस स्कूल में अंतरराष्ट्रीय छात्रों को मार्गदर्शन दिया है, और पेशेवर योग्यताओं की तैयारी कर रहे Chartered Accountants Ireland के सैकड़ों छात्रों को व्यक्तिगत कोचिंग दी है।",
      "उनकी उपलब्धियों में प्रधानमंत्री स्वर्ण पदक, UCD स्मरफ़िट से फ़र्स्ट-क्लास ऑनर्स, इरास्मस मुंडस छात्रवृत्ति, और स्नातक व MBA कार्यक्रमों में उत्कृष्ट शैक्षणिक रैंकिंग (पहला स्थान) शामिल हैं।",
      "Arif ने Irish Fintax की स्थापना इसलिए की ताकि आयरलैंड के टैक्स, लेखांकन और वित्त का ज्ञान सबके लिए सुलभ हो। उद्योग के व्यावहारिक अनुभव और वर्षों के शिक्षण व मार्गदर्शन को जोड़कर वे पूरे आयरलैंड में वित्तीय साक्षरता बढ़ाना और लोगों को आत्मविश्वास के साथ सोच-समझकर वित्तीय फ़ैसले लेने में सक्षम बनाना चाहते हैं।",
    ],
  },

  trust: [
    "{name} और आयरलैंड के वित्त पेशेवरों द्वारा समीक्षित",
    "बजट के हर बदलाव के साथ उसकी क़ानूनी स्थिति",
    "Revenue की प्रकाशित दरों पर आधारित",
    "जानकारी, विनियमित सलाह नहीं",
  ],

  cta: {
    title: "अपने पैसों पर *नियंत्रण के लिए तैयार?*",
    body: "आयरलैंड के टैक्स को समझने, पहले से योजना बनाने और बेहतर वित्तीय भविष्य बनाने के लिए हमारे टूल और गाइड देखें।",
    explore: "टूल देखें",
    account: "अपना अकाउंट बनाएँ",
  },
};

export const homeMessages: Translations<HomeMessages> = { en, ga, es, pt, ar, bn, hi };
