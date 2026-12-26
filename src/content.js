// English is the canonical data/billing language; localized display uses source text.
const translations = { gu: [], hi: [] };
const tr = (source, gu, hi) => {
  translations.gu.push({ source, text: gu });
  translations.hi.push({ source, text: hi });
  return source;
};
const card = (title, body, extra = {}) => ({
  title: tr(...title),
  body: tr(...body),
  ...extra,
});
const section = (key, title, body, cards = []) => ({
  key,
  title: tr(...title),
  body: tr(...body),
  cards,
});
const range = (en, gu, hi) => tr(en, gu, hi);
export const sections = [
  section(
    "manufacturing",
    ["From our factory", "અમારા કારખાનામાંથી", "हमारे कारखाने से"],
    [
      "A Surat-based wholesale innerwear manufacturer and supplier. Our approach is to connect retailers and online sellers directly with the manufacturing team.",
      "સુરત સ્થિત ઇનરવેર ઉત્પાદક અને હોલસેલ સપ્લાયર. દુકાનદારો અને ઓનલાઈન વેચાણકર્તાઓને સીધા ઉત્પાદન ટીમ સાથે જોડવાનો અમારો અભિગમ છે.",
      "सूरत स्थित इनरवियर निर्माता और थोक सप्लायर। दुकानदारों और ऑनलाइन विक्रेताओं को सीधे उत्पादन टीम से जोड़ना हमारा उद्देश्य है।",
    ],
    [
      card(
        ["Made in India", "ભારતમાં ઉત્પાદન", "भारत में निर्मित"],
        [
          "In-house manufacturing, skilled workers and quality checks before dispatch.",
          "પોતાના કારખાનામાં ઉત્પાદન, કુશળ કારીગરો અને મોકલતા પહેલાં ગુણવત્તાની તપાસ.",
          "अपने कारखाने में निर्माण, कुशल कारीगर और भेजने से पहले गुणवत्ता जाँच।",
        ],
      ),
      card(
        ["Wholesale from one piece", "એક પીસથી હોલસેલ", "एक पीस से थोक"],
        [
          "Build mixed orders by size and colour; confirm production and stock availability with your branch.",
          "સાઇઝ અને રંગ પ્રમાણે મિશ્ર ઓર્ડર બનાવો; સ્ટોક અને ઉત્પાદનની ઉપલબ્ધતા શાખા સાથે તપાસો.",
          "साइज़ और रंग के अनुसार मिश्रित ऑर्डर बनाएँ; स्टॉक और उत्पादन की उपलब्धता शाखा से पूछें।",
        ],
      ),
    ],
  ),
  section(
    "range",
    ["Our range", "અમારી પ્રોડક્ટ રેન્જ", "हमारी उत्पाद रेंज"],
    [
      "Explore the styles we work with. Check live catalogue availability or ask your branch about additional styles.",
      "અમારી વિવિધ ડિઝાઇન જુઓ. હાલનો સ્ટોક કેટલોગમાં જુઓ અથવા અન્ય ડિઝાઇન માટે શાખાનો સંપર્ક કરો.",
      "हमारी विभिन्न डिज़ाइन देखें। उपलब्ध स्टॉक कैटलॉग में देखें या अन्य डिज़ाइन के लिए शाखा से पूछें।",
    ],
    [
      card(
        ["Bras", "બ્રા", "ब्रा"],
        [
          "Everyday, occasion and specialist silhouettes.",
          "રોજિંદા, ખાસ પ્રસંગ અને વિશિષ્ટ ડિઝાઇન.",
          "रोज़मर्रा, खास अवसर और विशेष डिज़ाइन।",
        ],
        {
          items: [
            range(
              "T-shirt · Push-up · Strapless / Multiway · Sports · Minimiser",
              "ટી-શર્ટ · પુશ-અપ · સ્ટ્રેપલેસ / મલ્ટીવે · સ્પોર્ટ્સ · મિનિમાઇઝર",
              "टी-शर्ट · पुश-अप · स्ट्रैपलेस / मल्टीवे · स्पोर्ट्स · मिनिमाइज़र",
            ),
            range(
              "Bralette · Front closure · Nursing · Bandeau · Full figure",
              "બ્રાલેટ · ફ્રન્ટ ક્લોઝર · નર્સિંગ · બેન્ડો · ફુલ ફિગર",
              "ब्रालेट · फ्रंट क्लोज़र · नर्सिंग · बैंडो · फुल फिगर",
            ),
            range(
              "Stick-on · Teen · Seamless · Sleep / Lounge · Backless",
              "સ્ટિક-ઓન · ટીન · સીમલેસ · સ્લીપ / લાઉન્જ · બેકલેસ",
              "स्टिक-ऑन · टीन · सीमलेस · स्लीप / लाउंज · बैकलेस",
            ),
          ],
        },
      ),
      card(
        ["Panties", "પેન્ટી", "पैंटी"],
        [
          "Classic cuts, comfort and functional styles.",
          "ક્લાસિક કટ, આરામદાયક અને વિશિષ્ટ ડિઝાઇન.",
          "क्लासिक कट, आरामदायक और विशेष डिज़ाइन।",
        ],
        {
          items: [
            range(
              "Boy shorts · Classic briefs · French cut · Hipsters · Thongs",
              "બોય શોર્ટ્સ · ક્લાસિક બ્રીફ · ફ્રેન્ચ કટ · હિપસ્ટર · થોંગ",
              "बॉय शॉर्ट्स · क्लासिक ब्रीफ · फ्रेंच कट · हिपस्टर · थॉन्ग",
            ),
            range(
              "Control briefs · Brazilian · Seamless · Bikini · Butt lifter",
              "કંટ્રોલ બ્રીફ · બ્રાઝિલિયન · સીમલેસ · બિકિની · બટ લિફ્ટર",
              "कंट्रोल ब्रीफ · ब्राज़ीलियन · सीमलेस · बिकिनी · बट लिफ्टर",
            ),
            range(
              "String bikini · High waist · Garter · Maternity · Butt booster · Period underwear",
              "સ્ટ્રિંગ બિકિની · હાઇ વેસ્ટ · ગાર્ટર · મેટરનિટી · બટ બૂસ્ટર · પીરિયડ ઇનરવેર",
              "स्ट्रिंग बिकिनी · हाई वेस्ट · गार्टर · मैटरनिटी · बट बूस्टर · पीरियड इनरवियर",
            ),
          ],
        },
      ),
      card(
        ["More essentials", "અન્ય જરૂરી પ્રોડક્ટ્સ", "अन्य आवश्यक उत्पाद"],
        [
          "Shapewear, sportswear, kids' innerwear, stockings and combo packs.",
          "શેપવેર, સ્પોર્ટ્સવેર, બાળકોના ઇનરવેર, સ્ટોકિંગ અને કોમ્બો પેક.",
          "शेपवियर, स्पोर्ट्सवियर, बच्चों के इनरवियर, स्टॉकिंग और कॉम्बो पैक.",
        ],
      ),
    ],
  ),
  section(
    "sell-online",
    ["Start selling online", "ઓનલાઈન વેચાણ શરૂ કરો", "ऑनलाइन बिक्री शुरू करें"],
    [
      "Build a business from home or expand your existing shop with factory-priced inventory. Ask the team about marketplace onboarding, listings, catalogue support and order coordination.",
      "ઘરેથી વ્યવસાય શરૂ કરો અથવા ફેક્ટરી ભાવના માલથી દુકાન વધારો. માર્કેટપ્લેસ એકાઉન્ટ, લિસ્ટિંગ, કેટલોગ અને ઓર્ડર સહાય માટે ટીમને પૂછો.",
      "घर से व्यवसाय शुरू करें या फैक्टरी मूल्य के माल से दुकान बढ़ाएँ। मार्केटप्लेस अकाउंट, लिस्टिंग, कैटलॉग और ऑर्डर सहायता के लिए टीम से पूछें।",
    ],
    [
      card(
        ["Marketplaces", "માર્કેટપ્લેસ", "मार्केटप्लेस"],
        [
          "Ask the team about current support for Meesho, Amazon, Flipkart, GlowRoad and Snapdeal.",
          "Meesho, Amazon, Flipkart, GlowRoad અને Snapdeal જેવા પ્લેટફોર્મ માટે હાલ ઉપલબ્ધ સહાય ટીમ પાસેથી તપાસો.",
          "Meesho, Amazon, Flipkart, GlowRoad और Snapdeal जैसे प्लेटफॉर्म के लिए वर्तमान सहायता टीम से पूछें।",
        ],
      ),
      card(
        ["Seller support", "વેચાણકર્તા સહાય", "विक्रेता सहायता"],
        [
          "Product listings, account coordination, quality checks and wholesale sourcing. Actual platform fees and profit depend on your business.",
          "પ્રોડક્ટ લિસ્ટિંગ, એકાઉન્ટ સંકલન, ગુણવત્તા તપાસ અને હોલસેલ સોર્સિંગ. પ્લેટફોર્મ ફી અને નફો તમારા વ્યવસાય પર આધારિત છે.",
          "प्रोडक्ट लिस्टिंग, अकाउंट समन्वय, गुणवत्ता जाँच और थोक सोर्सिंग। प्लेटफॉर्म शुल्क और लाभ आपके व्यवसाय पर निर्भर हैं.",
        ],
      ),
    ],
  ),
  section(
    "seller-services",
    ["Seller listing services", "વેચાણકર્તા લિસ્ટિંગ સેવા", "विक्रेता लिस्टिंग सेवाएँ"],
    [
      "One-time listing support packages include titles, search keywords, category mapping and new uploads while the agreed account management service is active. Confirm service terms and rates before paying.",
      "એક વખતની લિસ્ટિંગ સેવા હેઠળ ટાઇટલ, સર્ચ કીવર્ડ, કેટેગરી અને નવું અપલોડ સામેલ છે, જ્યાં સુધી સંમત એકાઉન્ટ મેનેજમેન્ટ ચાલુ હોય. ચુકવણી પહેલાં શરતો અને ભાવ તપાસો.",
      "एक बार की लिस्टिंग सेवा में शीर्षक, सर्च कीवर्ड, कैटेगरी और नए अपलोड शामिल हैं, जब तक सहमत अकाउंट मैनेजमेंट जारी है। भुगतान से पहले शर्तें और दरें पूछें।",
    ],
    [
      ...[
        ["Meesho", 1200],
        ["Amazon", 1500],
        ["Flipkart", 1500],
        ["Snapdeal", 1200],
      ].map(([title, price]) => ({
        title,
        body: tr(
          "Listing support package",
          "લિસ્ટિંગ સહાય પેકેજ",
          "लिस्टिंग सहायता पैकेज",
        ),
        price,
      })),
    ],
  ),
  section(
    "social",
    ["Connect with us", "અમારી સાથે જોડાઓ", "हमसे जुड़ें"],
    [
      "Follow new collections and business updates, or contact your preferred branch.",
      "નવી કલેકશન અને વ્યવસાય અપડેટ માટે જોડાઓ અથવા પસંદગીની શાખાનો સંપર્ક કરો.",
      "नई कलेक्शन और व्यवसाय अपडेट के लिए जुड़ें या अपनी पसंदीदा शाखा से संपर्क करें।",
    ],
  ),
  section(
    "reviews",
    ["Customer reviews", "ગ્રાહકોના અભિપ્રાય", "ग्राहकों की समीक्षाएँ"],
    [
      "Thank you to our retailer and seller community. Visit each branch's Google Maps profile to read current customer feedback.",
      "અમારા દુકાનદાર અને વેચાણકર્તા પરિવારનો આભાર. હાલનાં ગ્રાહક અભિપ્રાય માટે શાખાની Google Maps પ્રોફાઇલ જુઓ.",
      "हमारे दुकानदार और विक्रेता समुदाय का धन्यवाद। वर्तमान ग्राहक समीक्षाओं के लिए शाखा की Google Maps प्रोफाइल देखें।",
    ],
  ),
  section(
    "about",
    ["About us", "અમારા વિશે", "हमारे बारे में"],
    [
      "Established in 2012 in Surat, Apexa Enterprise focuses on innerwear manufacturing and wholesale supply for shops, resellers and online marketplace businesses.",
      "2012માં સુરતમાં સ્થાપિત Apexa Enterprise દુકાનદારો, રિસેલર અને ઓનલાઈન વ્યવસાય માટે ઇનરવેર ઉત્પાદન અને હોલસેલ સપ્લાય કરે છે.",
      "2012 में सूरत में स्थापित Apexa Enterprise दुकानदारों, रीसेलर और ऑनलाइन व्यवसायों के लिए इनरवियर निर्माण और थोक आपूर्ति पर केंद्रित है।",
    ],
  ),
  section(
    "contact",
    ["Contact us", "અમારો સંપર્ક કરો", "हमसे संपर्क करें"],
    [
      "Have a question about products, wholesale supply or seller services? Share your details with your selected branch.",
      "પ્રોડક્ટ, હોલસેલ સપ્લાય અથવા વેચાણકર્તા સેવા વિશે પ્રશ્ન છે? પસંદ કરેલી શાખા સાથે તમારી વિગતો શેર કરો.",
      "प्रोडक्ट, थोक सप्लाई या विक्रेता सेवाओं के बारे में सवाल है? चुनी हुई शाखा से अपनी जानकारी साझा करें।",
    ],
  ),
  section(
    "size-guide",
    ["Size guide", "સાઇઝ માર્ગદર્શિકા", "साइज़ गाइड"],
    [
      "Size and fit vary by product. Check the actual size options and rate table before ordering.",
      "સાઇઝ અને ફિટ પ્રોડક્ટ પ્રમાણે અલગ હોય છે. ઓર્ડર પહેલાં સાઇઝ વિકલ્પ અને ભાવ કોષ્ટક તપાસો.",
      "साइज़ और फिट प्रोडक्ट के अनुसार बदलते हैं। ऑर्डर से पहले साइज़ विकल्प और दर तालिका देखें।",
    ],
    [
      card(
        ["Bra sizes", "બ્રાની સાઇઝ", "ब्रा साइज़"],
        [
          "Typical range: 28–44. Check each style for actual availability.",
          "સામાન્ય રેન્જ: 28–44. ઉપલબ્ધતા માટે દરેક ડિઝાઇન તપાસો.",
          "सामान्य रेंज: 28–44। उपलब्धता के लिए प्रत्येक डिज़ाइन देखें।",
        ],
      ),
      card(
        ["Panty sizes", "પેન્ટીની સાઇઝ", "पैंटी साइज़"],
        [
          "Typical range: 28–50, S, M, L, XL, 2XL, 3XL and free size, depending on style.",
          "સામાન્ય રેન્જ: 28–50, S, M, L, XL, 2XL, 3XL અને ફ્રી સાઇઝ, ડિઝાઇન પ્રમાણે.",
          "सामान्य रेंज: 28–50, S, M, L, XL, 2XL, 3XL और फ्री साइज़, डिज़ाइन के अनुसार।",
        ],
      ),
    ],
  ),
  section(
    "faq",
    [
      "Frequently asked questions",
      "વારંવાર પૂછાતા પ્રશ્નો",
      "अक्सर पूछे जाने वाले सवाल",
    ],
    [
      "Ordering, delivery and wholesale support.",
      "ઓર્ડર, ડિલિવરી અને હોલસેલ સહાય.",
      "ऑर्डर, डिलीवरी और थोक सहायता।",
    ],
    [
      card(
        ["How do I order?", "ઓર્ડર કેવી રીતે કરવો?", "ऑर्डर कैसे करें?"],
        [
          "Select variants and quantities, choose a branch and send your bill through WhatsApp. The branch confirms your request.",
          "વેરિઅન્ટ અને જથ્થો પસંદ કરો, શાખા પસંદ કરો અને WhatsApp પર બિલ મોકલો. શાખા વિનંતીની પુષ્ટિ કરશે.",
          "वेरिएंट और मात्रा चुनें, शाखा चुनकर WhatsApp पर बिल भेजें। शाखा अनुरोध की पुष्टि करेगी।",
        ],
      ),
      card(
        [
          "Minimum quantity and payment",
          "ન્યૂનતમ જથ્થો અને ચુકવણી",
          "न्यूनतम मात्रा और भुगतान",
        ],
        [
          "Single-piece wholesale options are available. Payment is arranged with the branch; no online payment is taken here.",
          "એક પીસથી હોલસેલ વિકલ્પ ઉપલબ્ધ છે. ચુકવણી શાખા સાથે નક્કી થાય છે; અહીં ઓનલાઈન પેમેન્ટ લેવાતું નથી.",
          "एक पीस से थोक विकल्प उपलब्ध हैं। भुगतान शाखा से तय होता है; यहाँ ऑनलाइन भुगतान नहीं लिया जाता।",
        ],
      ),
      card(
        ["Delivery and returns", "ડિલિવરી અને રિટર્ન", "डिलीवरी और रिटर्न"],
        [
          "Ask the selected branch about delivery charges, timeline and applicable exchange or return conditions before ordering.",
          "ઓર્ડર પહેલાં ડિલિવરી ખર્ચ, સમય અને લાગુ રિટર્ન કે એક્સચેન્જ શરતો શાખા સાથે તપાસો.",
          "ऑर्डर से पहले डिलीवरी शुल्क, समय और लागू रिटर्न या एक्सचेंज शर्तें शाखा से पूछें।",
        ],
      ),
      card(
        [
          "Can you help online sellers?",
          "ઓનલાઈન વેચાણકર્તાને સહાય મળે?",
          "क्या ऑनलाइन विक्रेताओं को सहायता मिलेगी?",
        ],
        [
          "See our seller services and contact the branch for the current scope and commercial terms.",
          "વેચાણકર્તા સેવા જુઓ અને વર્તમાન કાર્યક્ષેત્ર તથા શરતો માટે શાખાનો સંપર્ક કરો.",
          "विक्रेता सेवाएँ देखें और वर्तमान कार्यक्षेत्र व शर्तों के लिए शाखा से संपर्क करें।",
        ],
      ),
    ],
  ),
  section(
    "privacy",
    ["Privacy policy", "ગોપનીયતા નીતિ", "गोपनीयता नीति"],
    [
      "Account information (name and email), password hashes and order requests are stored to operate the service. Cart and language preferences remain on your device. WhatsApp opens an external service and your message is shared when you send it. Contact the branch for data-related requests.",
      "સેવા ચલાવવા નામ, ઈમેલ, પાસવર્ડ હેશ અને ઓર્ડર વિનંતી સંગ્રહાય છે. કાર્ટ અને ભાષા પસંદગી તમારા ડિવાઇસ પર રહે છે. WhatsApp બહારની સેવા છે; તમે મોકલો ત્યારે મેસેજ શેર થાય છે. ડેટા અંગે શાખાનો સંપર્ક કરો.",
      "सेवा चलाने के लिए नाम, ईमेल, पासवर्ड हैश और ऑर्डर अनुरोध संग्रहीत होते हैं। कार्ट और भाषा पसंद आपके डिवाइस पर रहती है। WhatsApp बाहरी सेवा है; भेजने पर संदेश साझा होता है। डेटा संबंधी अनुरोध के लिए शाखा से संपर्क करें।",
    ],
  ),
  section(
    "terms",
    ["Terms of sale", "વેચાણની શરતો", "बिक्री की शर्तें"],
    [
      "Rates are in INR and subject to current stock and branch confirmation. A generated bill or WhatsApp request is not a confirmed sale. Delivery, payment and returns are agreed with the branch. Seller services are subject to separate terms.",
      "ભાવ INRમાં છે અને હાલના સ્ટોક તથા શાખાની પુષ્ટિ પર આધારિત છે. બનાવેલું બિલ કે WhatsApp વિનંતી પુષ્ટિ થયેલું વેચાણ નથી. ડિલિવરી, ચુકવણી અને રિટર્ન શાખા સાથે નક્કી થાય છે. વેચાણકર્તા સેવા માટે અલગ શરતો લાગુ છે.",
      "दरें INR में हैं और वर्तमान स्टॉक व शाखा की पुष्टि पर निर्भर हैं। बनाया गया बिल या WhatsApp अनुरोध पक्की बिक्री नहीं है। डिलीवरी, भुगतान और रिटर्न शाखा से तय होते हैं। विक्रेता सेवाओं के अलग नियम हैं।",
    ],
  ),
];
export const socialLinks = [
  {
    label: "WhatsApp Channel",
    url: "https://whatsapp.com/channel/0029VaB8dsF1iUxW9j2V7q08",
  },
  { label: "Instagram", url: "https://www.instagram.com/apexa_enterprise94/" },
  { label: "Facebook", url: "https://www.facebook.com/ApexaEnterprise" },
  { label: "Telegram", url: "https://t.me/apexaenterprise" },
  { label: "YouTube", url: "https://www.youtube.com/@apexaenterprise" },
  { label: "Linktree", url: "https://linktr.ee/Apexaenterprise" },
];
export const contentTranslations = translations;
export function upgradeSettings(site) {
  if (site.contentVersion === 2) return site;
  const byTitle = new Set([
    "Our range",
    "Seller services",
    "Sell online",
    "Size guide",
    "How do orders work?",
    "Delivery and exchanges",
    "Privacy",
    "Terms of sale",
  ]);
  const existing = (site.sections || []).filter(
    (s) => s.key || !byTitle.has(s.title),
  );
  const keys = new Set(existing.map((s) => s.key));
  const merged = {
    ...site,
    contentVersion: 2,
    sections: [...existing, ...sections.filter((s) => !keys.has(s.key))],
    links: site.links?.length ? site.links : socialLinks,
  };
  merged.translations = Object.fromEntries(
    ["gu", "hi"].map((lang) => [
      lang,
      [
        ...new Map(
          [
            ...contentTranslations[lang],
            ...(site.translations?.[lang] || []),
          ].map((x) => [x.source, x]),
        ).values(),
      ],
    ]),
  );
  return merged;
}
