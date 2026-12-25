// =====================================================================
// ZIZO — Store Configuration (Editable directly OR via admin.html)
// =====================================================================

window.ZIZO_CONFIG = {
  brandName: "ZIZO — The Luxury Perfume",
  perfumerName: "Harshad",
  perfumerTitle: "Master Perfumer",
  whatsappNumber: "916235333003", // Digits only with country code
  phoneDisplay: "+91 6235 333 003",
  email: "mohammedharshad04@gmail.com",
  instagramHandle: "zizo.perfumes",
  instagramUrl: "https://instagram.com/zizo.perfumes",
  adminUserHash: "d841717cf352c603338ec6b22d325678695f24ac7cfec3e3f1fd5455c0e37581",
  adminPassHash: "1cf3d5d07ace5a21471ac7003d853fffa3d680178822fa48097b110b0b026084",
  locations: [
    {
      name: "Perinthalmanna",
      address: "Ground Floor, Ayisha Complex, Perinthalmanna, Malappuram, Kerala - 679 322",
    },
    {
      name: "Mannarkkad",
      address: "Al Fayeda Tower, opp. Municipal Bus Stand, Chandappadi, Mannarkkad, Kerala 678582",
    },
  ],
  freeShippingAbove: 1100,

  // Featured perfume shown on the underwater frosted glass card in the hero
  heroProductId: "sea-breeze",

  // Story headlines synced with the hero ocean & shell video
  story: [
    {
      kicker: "I • Closed Shell",
      title: "A tide you can wear.",
      subtitle: "Long-lasting Parisian-formulated extrait de parfum, sealed until the shore calls.",
    },
    {
      kicker: "II • Pearl Awakening",
      title: "Opened by the sea.",
      subtitle: "Luminous bergamot, warm ambergris, and smoked woods rising with the surf.",
    },
    {
      kicker: "III • Sea Horizon",
      title: "Stay where it is quiet.",
      subtitle: "Crafted for warm Indian afternoons and tranquil coastal nights.",
    },
  ],

  collectionTitle: "The collection",
  collectionSubtitle:
    "All signature ZIZO fragrances — crafted with high-concentration French perfume oils and sealed for safe pan-India delivery.",

  // Full-HD WebP frame sequence paths (generated from zizo_landscape.mp4 & zizo_vedio.mp4)
  frames: {
    desktopDir: "frames/desktop",
    desktopCount: 72,
    mobileDir: "frames/mobile",
    mobileCount: 48,
    extension: "webp",
  },

  // Existing ZIZO product catalog
  products: [
    {
      id: "royal-oud",
      name: "Royal Oud",
      type: "Oud",
      concentration: "Extrait 25%",
      image: "images/royal-oud.webp",
      prices: { "50 ml": 1499, "100 ml": 2499 },
      tagline: "Smoked agarwood draped in warm saffron and aged cedar.",
      notes: "Kashmiri Saffron · Smoked Agarwood · Atlas Cedar",
      longevity: "14–16 Hours",
    },
    {
      id: "amber-nights",
      name: "Amber Nights",
      type: "Amber",
      concentration: "Extrait 25%",
      image: "images/amber-nights.webp",
      prices: { "50 ml": 1299, "100 ml": 2199 },
      tagline: "Molten golden benzoin softened by Madagascar vanilla.",
      notes: "Mandarin Peel · Golden Benzoin · Madagascar Vanilla",
      longevity: "12–14 Hours",
    },
    {
      id: "sea-breeze",
      name: "Sea Breeze",
      type: "Fresh",
      concentration: "Extrait 22%",
      image: "images/sea-breeze.webp",
      prices: { "50 ml": 999, "100 ml": 1699 },
      tagline: "Crisp Calabrian bergamot over salted driftwood and neroli.",
      notes: "Calabrian Bergamot · Sea Salt · White Cedar",
      longevity: "9–11 Hours",
    },
    {
      id: "rose-veil",
      name: "Rose Veil",
      type: "Floral",
      concentration: "Extrait 25%",
      image: "images/rose-veil.webp",
      prices: { "50 ml": 1199, "100 ml": 1999 },
      tagline: "Dewy Damask rose petals veiled in cashmere musk.",
      notes: "Spiced Lychee · Damask Rose · Cashmere Musk",
      longevity: "11–13 Hours",
    },
    {
      id: "velvet-saffron",
      name: "Velvet Saffron",
      type: "Spiced",
      concentration: "Extrait 25%",
      image: "images/velvet-saffron.webp",
      prices: { "50 ml": 1399, "100 ml": 2349 },
      tagline: "Crimson saffron threads laced with cardamom and dark woods.",
      notes: "Red Saffron · Green Cardamom · Mysore Sandalwood",
      longevity: "13–15 Hours",
    },
    {
      id: "nocturne-musk",
      name: "Nocturne Musk",
      type: "Musk",
      concentration: "Extrait 25%",
      image: "images/nocturne-musk.webp",
      prices: { "50 ml": 1249, "100 ml": 2099 },
      tagline: "Second-skin Parisian white musk with powdery iris butter.",
      notes: "White Pear · Florentine Iris · Parisian White Musk",
      longevity: "12–14 Hours",
    },
  ],
};
