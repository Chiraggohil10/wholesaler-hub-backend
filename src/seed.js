import { localizedSeed } from "./seed-translations.js";
import { upgradeSettings } from "./content.js";
export const settings = localizedSeed(
  upgradeSettings({
    logo: "",
    presentation: {
      primary: "#183C48",
      accent: "#B56C46",
      surface: "#F6F5F1",
      showHero: true,
      showAnnouncement: true,
      showBranchBar: true,
      showAbout: true,
      showPriceList: true,
      showWishlist: true,
      showBillPdf: true,
      orderMode: "whatsapp",
      defaultLanguage: "gu",
    },
    catalogueLabel: "Catalogue",
    studioLabel: "Our studio",
    branchesLabel: "Branches",
    name: "Apexa Enterprise",
    tagline: "Wholesale studio",
    announcement: "Wholesale rates from a single piece",
    location: "Surat, Gujarat",
    heroKicker: "The wholesale edit",
    heroTitle: "Everyday intimates,",
    heroAccent: "by the piece.",
    heroBody:
      "Explore our wholesale innerwear collection. Choose your sizes, build your order and connect directly with your branch.",
    heroImage: "/media/studio.webp",
    heroButton: "Shop the catalogue",
    collectionTitle: "The catalogue",
    collectionIntro: "Everyday essentials, at wholesale rates.",
    aboutTitle: "Made for the everyday.",
    about:
      "A Surat-based innerwear wholesale studio for independent shops and online sellers. Discover everyday shapes, compare size-wise rates and order exactly what your shop needs.",
    footer: "Innerwear wholesale · Surat, India",
    currency: "INR",
    sections: [
      {
        title: "Our range",
        body: "Explore briefs, bralettes, sports styles and shapewear. Each product lists its available sizes, colours and wholesale price.",
      },
      {
        title: "Seller services",
        body: "Need help preparing a marketplace listing? Contact a branch for catalogue and listing support.",
      },
      {
        title: "Sell online",
        body: "Build a mixed order for your shop or online catalogue and send your requirements directly to the team.",
      },
      {
        title: "Size guide",
        body: "Size labels vary by style. Check the size and rate table on the product page before ordering.",
      },
      {
        title: "How do orders work?",
        body: "Add your sizes and colours to the bag. Choose a branch, then send the bill on WhatsApp. The branch will confirm availability and payment.",
      },
      {
        title: "Delivery and exchanges",
        body: "Your selected branch will confirm delivery options, charges and exchange arrangements before accepting your order.",
      },
      {
        title: "Privacy",
        body: "Order details are used to prepare the bill and coordinate your order with the selected branch.",
      },
      {
        title: "Terms of sale",
        body: "All prices are in Indian rupees. A WhatsApp order request is subject to branch confirmation.",
      },
    ],
    links: [],
  }),
);
export const categories = [
  "Panty",
  "Bra",
  "Shapewear",
  "Sports",
  "Period care",
  "Kids",
  "Stockings",
  "Combos",
].map((name, i) => localizedSeed({ id: "cat" + i, name }));
export const branches = [
  {
    id: "yogi",
    name: "Yogichowk",
    designation: "Retail and wholesale branch",
    rating: 5,
    reviewCount: 71,
    address:
      "Shop 12, Ground Floor, The Palladium Mall, behind Dairy Don, Yogi Chowk, Nana Varachha, Surat 395011",
    hours: "9 am–1 pm · 2 pm–7 pm",
    whatsapp: "919714439918",
    map: "https://maps.app.goo.gl/FM4oorc9ukQporpX6",
  },
  {
    id: "kat",
    name: "Katargam",
    designation: "Head office",
    rating: 5,
    reviewCount: 65,
    address:
      "Shop 2, First Floor, Madhav Square Complex, near Kailas Medical, above Sai Agarbatti, Sardar Hospital Complex, Ved Road, Katargam, Surat 395004",
    hours: "9 am–1 pm · 2 pm–7 pm",
    whatsapp: "919408563556",
    map: "https://maps.app.goo.gl/9Sw7j7YkxKWvuhRR7",
  },
].map(localizedSeed);
const definitions = [
  [
    "rib-sporty",
    "Apexa Rib Sporty",
    0,
    "briefs",
    "Cotton blend",
    "Multicolor",
    50,
    "A rib-textured everyday brief with a soft waistband and a comfortable stretch fit.",
  ],
  [
    "beauty-thong",
    "Apexa Beauty Thong Panty",
    0,
    "noir",
    "Smooth stretch jersey",
    "Black",
    80,
    "A clean-cut thong with a smooth finish and a minimal silhouette.",
  ],
  [
    "studio-bralette",
    "Studio Rib Bralette",
    1,
    "studio",
    "Ribbed cotton blend",
    "Dusty rose",
    125,
    "A wire-free scoop bralette in soft ribbed cotton with an easy stretch band.",
  ],
  [
    "form-short",
    "Everyday Sculpt Short",
    2,
    "sage",
    "Stretch microfibre",
    "Sage",
    145,
    "A high-rise shaping short with a smooth finish and flexible coverage.",
  ],
];
export const products = definitions
  .map(([id, name, cat, img, fabric, colour, price, description], i) => ({
    id,
    name,
    categoryId: "cat" + cat,
    sku: "AE-" + (101 + i),
    fabric,
    description,
    images: ["/media/" + img + ".webp"],
    video: "",
    active: true,
    variants: ["28", "30", "32", "34"].map((size, j) => ({
      id: id + "-" + size,
      size,
      colour,
      price: price + (j > 1 ? 10 : 0),
      stock: 20 + j * 2,
    })),
  }))
  .map(localizedSeed);
