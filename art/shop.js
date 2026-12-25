const { ordersEnabled, whatsapp } = window.DASE_ART;
const data = window.DASEArtData;
const products = data.listWorks();
const artists = data.listArtists();
const canContact = /^[1-9][0-9]{9,14}$/.test(whatsapp);
const canOrder = ordersEnabled && /^[1-9][0-9]{9,14}$/.test(whatsapp);
const copy = {
  tr: {
    coffee: "KAHVE", books: "KİTAPLAR", art: "SANAT", visit: "ZİYARET",
    nav: "Ana menü", language: "Dil seçimi", basket: "Sepet", close: "Kapat",
    headline: "bir kahve.<br>biraz sanat.", intro: "Beyza’nın suluboyaları ve İrem’in mozaikleri. DASE’de yakından keşfet.",
    description: "DASE’de Beyza ve İrem’den özgün eserler. Yeni üreticiler ve workshoplar yakında.",
    collectionLink: "Koleksiyona bak", illustration: "Mozaik illüstrasyonu",
    collection: "eserleri keşfet.", coming: "Eserlerin fotoğrafları ve satış bilgileri hazırlanıyor.", piece: "Eser",
    photoSoon: "Fotoğraf yakında", sold: "Tükendi", add: "Sepete ekle",
    added: "Sepete eklendi", empty: "Sepetin boş.", subtotal: "Ürün toplamı",
    orderNote: "Stok, teslimat ve toplam tutarı WhatsApp’ta teyit ediyoruz. Ardından Tosla İşim ödeme linkini gönderiyoruz.",
    order: "WhatsApp’ta sipariş iste", decrease: "Adedi azalt", increase: "Adedi artır",
    size: "Ölçü", message: "Merhaba DASE, şu eserler için sipariş vermek istiyorum:",
    confirm: "Stok ve teslimat seçeneklerini teyit edebilir misiniz?"
  },
  en: {
    coffee: "COFFEE", books: "BOOKS", art: "ART", visit: "VISIT",
    nav: "Main navigation", language: "Language selection", basket: "Basket", close: "Close",
    headline: "a coffee.<br>a little art.", intro: "Watercolours by Beyza and mosaics by İrem. Discover them in person at DASE.",
    description: "Original works by Beyza and İrem at DASE. New makers and workshops coming soon.",
    collectionLink: "View the collection", illustration: "Mosaic illustration",
    collection: "explore the works.", coming: "Photographs and sales details are being prepared.", piece: "Artwork",
    photoSoon: "Photo coming soon", sold: "Sold out", add: "Add to basket",
    added: "Added to basket", empty: "Your basket is empty.", subtotal: "Item subtotal",
    orderNote: "We confirm availability, delivery and the total on WhatsApp, then send you a Tosla İşim payment link.",
    order: "Request order on WhatsApp", decrease: "Decrease quantity", increase: "Increase quantity",
    size: "Size", message: "Hello DASE, I’d like to order these artworks:",
    confirm: "Could you confirm availability and delivery options?"
  }
};

const byId = (id) => document.getElementById(id);
Object.assign(copy.tr, {
  welcomeLabel: "SOFT OPENING · KAPIMIZ AÇIK", welcomeCopy: "Soft opening dönemindeyiz. Bir kahveye gel, fikrini paylaş.",
  welcomeDays: "Hafta içi ve cumartesi", welcomeSunday: "Pazar şimdilik kapalı.", hoursUpdates: "Güncel saatler Instagram’da ↗",
  preparationLabel: "DASE’DE SANAT", preparationTitle: "Sanat, el emeği ve yeni buluşmalar.",
  preparationCopy: "Beyza’nın suluboyaları ve İrem’in mozaikleri DASE’de. İrem’in mozaikleri dükkânda 300 TL. Handmade seçkimiz ve workshop takvimimiz yakında.",
  onDisplay: "DASE’de sergileniyor · Satılık değil", priceInStore: "Dükkânda satın al · Fiyat için ziyaret et",
  inStoreSale: "Dükkânda satın al", inStoreSaleNote: "Eseri DASE’de görebilir ve dükkândan satın alabilirsin. Gelmeden önce uygunluğunu sor.",
  pricedStoreInquiry: "Merhaba DASE, bu eseri dükkândan almak istiyorum. Hâlâ mevcut mu?",
  displayNote: "Bu eser satılık değil. DASE’de görebilir, benzer bir çalışma için bize yazabilirsin.",
  priceInquiryNote: "Fiyatı dükkânda öğrenebilir, eseri yerinde satın alabilirsin.",
  commissionSimilar: "Benzer bir çalışma için yaz", similarInquiry: "Merhaba DASE, bu eser gibi bana özel bir çalışma yaptırmak istiyorum:",
  watercolorInquiry: "Merhaba DASE, bu suluboya eserini dükkânda görmek ve fiyatını öğrenmek istiyorum:",
  moreOnInstagram: "Instagram’da diğer çalışmalar", visitDase: "DASE’de yakından gör",
  artistLabel: "İKİ SANATÇI, FARKLI DÜNYALAR",
  pay: "Ödeme linkiyle satın al", askProduct: "WhatsApp’tan bilgi al", photoUnavailable: "Görsel yüklenemedi. Fotoğraf için bize yazabilirsin.",
  related: "Diğer eserlere göz at", allProducts: "Genel seçkiye dön", collectionOverview: "Her sanatçıdan iki eser. Tümünü görmek için sanatçı seç.", preview: "Temsili çizim · Eser fotoğrafları yakında.",
  detailsSoon: "Eser bilgileri yakında. Ayrıntılar için bize yaz.",
  paymentSoon: "Online ödeme kapalı. Bilgi için bize yaz.",
  paymentReady: "Ödeme, bağlantıda açılan sağlayıcının sayfasında tamamlanır. Stok ve teslimat bilgilerini satın almadan önce teyit et.",
  askMessage: "Merhaba DASE, bu eser hakkında bilgi alabilir miyim?", image: "Görsel",
  illustration: "Beyza · İrem — DASE’den bir seçki", meetArtists: "Sanatçıları keşfet", artistsTitle: "üretenlerle tanış.", artistsIntro: "Sanatçıyı tanı. Eserlerini keşfet.",
  viewWorks: "Eserlerini keşfet", commissionLink: "Sana özel bir resim", allArtists: "Tüm sanatçılar", artistPrefix: "Sanatçı: ", worksSuffix: " · eserleri",
  emptyWorks: "Bu seçkide henüz eser yok. Diğer sanatçılara göz at.",
  commissionLabel: "BİRLİKTE BİR FİKİRDEN BAŞLAYALIM", commissionTitle: "senin için, sana özel.",
  commissionIntro: "Ölçüyü, renkleri ve aklındaki fikri paylaş. Sana özel bir eser için birlikte planlayalım.",
  commissionNote: "Fiyat ve teslim süresi görüşme sonrasında netleşir.",
  commissionMessage: "Merhaba DASE, sipariş üzerine bir resim yaptırmak istiyorum. Sanatçı: ", commissionPrompt: "Konu / renkler: \nDüşündüğüm ölçü: \nTercih ettiğim tarih: ", anyArtist: "Birlikte seçelim", filterLabel: "Sanatçıya göre eserler",
  listPrice: "Liste fiyatı", storePrice: "DASE Coffee’de",
  storeNote: "Bu fiyat dükkândan alım içindir. Gelmeden önce uygunluğunu sor.",
  storeInquiry: "Merhaba DASE, bu mozaiği dükkândan almak istiyorum. Eser hâlâ mevcut mu?",
  askAvailability: "WhatsApp’tan uygunluğunu sor",
  mosaic: "Mozaik", watercolor: "Suluboya", canvas: "Tuval resmi"
});
Object.assign(copy.en, {
  welcomeLabel: "SOFT OPENING · OUR DOOR IS OPEN", welcomeCopy: "We’re in our soft opening. Come for a coffee and tell us what you think.",
  welcomeDays: "Weekdays and Saturday", welcomeSunday: "Closed on Sundays for now.", hoursUpdates: "Latest hours on Instagram ↗",
  preparationLabel: "ART AT DASE", preparationTitle: "Art, handmade work and new encounters.",
  preparationCopy: "Beyza’s watercolours and İrem’s mosaics are at DASE. İrem’s mosaics: 300 TL in store. A handmade collection and workshop programme are coming soon.",
  onDisplay: "On display at DASE · Not for sale", priceInStore: "Purchase in store · Visit for prices",
  inStoreSale: "Purchase in store", inStoreSaleNote: "See this work at DASE and purchase in store. Check availability before visiting.",
  pricedStoreInquiry: "Hello DASE, I would like to buy this artwork in store. Is it still available?",
  displayNote: "This work is not for sale. See it at DASE or ask us about a similar commission.",
  priceInquiryNote: "Visit DASE for the price and to purchase in store.",
  commissionSimilar: "Ask about a similar commission", similarInquiry: "Hello DASE, I would like to commission a work like this:",
  watercolorInquiry: "Hello DASE, I would like to see this watercolour in store and ask for its price:",
  moreOnInstagram: "Explore more on Instagram", visitDase: "See it in person at DASE",
  artistLabel: "TWO ARTISTS, DIFFERENT WORLDS",
  pay: "Buy with payment link", askProduct: "Ask on WhatsApp", photoUnavailable: "The image could not be loaded. Contact us for a photograph.",
  related: "Explore other works", allProducts: "Back to the selection", collectionOverview: "Two works per artist. Choose an artist to see them all.", preview: "Illustrative drawing · Artwork photographs coming soon.",
  detailsSoon: "Artwork details coming soon. Contact us for more.",
  paymentSoon: "Online payment is closed. Contact us for details.",
  paymentReady: "Payment is completed on the provider’s linked page. Confirm availability and delivery before purchasing.",
  askMessage: "Hello DASE, could you tell me more about this artwork?", image: "Image",
  illustration: "Beyza · İrem — A selection at DASE", meetArtists: "Meet the artists", artistsTitle: "meet the makers.", artistsIntro: "Meet the artists. Discover their work.",
  viewWorks: "Explore their works", commissionLink: "A painting for you", allArtists: "All artists", artistPrefix: "Artist: ", worksSuffix: " · works",
  emptyWorks: "No works in this selection yet. Explore the other artists.",
  commissionLabel: "LET’S START WITH AN IDEA", commissionTitle: "made for you.",
  commissionIntro: "Share a size, a colour palette and an idea. Let’s plan a work just for you.",
  commissionNote: "Price and timing are agreed after discussing your request.",
  commissionMessage: "Hello DASE, I would like to commission a painting. Artist: ", commissionPrompt: "Subject / colours: \nPreferred size: \nPreferred date: ", anyArtist: "Help me choose", filterLabel: "Works by artist",
  listPrice: "List price", storePrice: "At DASE Coffee",
  storeNote: "The in-store price applies. Check availability before visiting.",
  storeInquiry: "Hi DASE, I’d like to buy this mosaic in store. Is it still available?",
  askAvailability: "Check availability on WhatsApp",
  mosaic: "Mosaic", watercolor: "Watercolour", canvas: "Canvas painting"
});

function whatsappLink(message) {
  return "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message);
}

function paymentLink(product) {
  if (!purchasable(product) || !product.paymentUrl) return null;
  try {
    const url = new URL(product.paymentUrl);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function openProduct(product) {
  if (!data.getWork(product?.id)) return;
  activeProduct = product;
  const url = workUrl(product);
  if (window.location.hash !== new URL(url).hash) window.history.pushState(null, "", url);
  renderProduct();
  if (!productDialog.open) productDialog.showModal();
  productDialog.scrollTop = 0;
  byId("product-title").setAttribute("tabindex", "-1");
  byId("product-title").focus({ preventScroll: true });
}

function illustration(product) {
  if (product.category && product.category !== "mosaic") {
    const study = element("div", "artist-visual " + (product.category === "watercolor" ? "watercolor" : "canvas"));
    study.setAttribute("aria-hidden", "true");
    return study;
  }
  const board = element("div", "mini-mosaic");
  board.setAttribute("aria-hidden", "true");
  const palettes = [ ["#294236", "#68816b", "#e2cc9d"], ["#d37648", "#754533", "#f2e2bc"], ["#222e25", "#e2cc9d", "#d37648"] ];
  const seed = Math.max(0, products.findIndex(item => item.id === product.id));
  const palette = palettes[seed % palettes.length];
  for (let i = 0; i < 64; i++) {
    const tile = element("span", "tile");
    tile.style.setProperty("--tile", palette[(Math.floor(i / 8) + i % 8 + seed) % 3]);
    tile.style.setProperty("--turn", ((i * 17 + seed) % 7 - 3) + "deg");
    board.append(tile);
  }
  return board;
}
const catalog = new Map(products.map((product) => [product.id, product]));
const basket = new Map();
const productDialog = byId("product-dialog");
const basketDialog = byId("basket-dialog");
const basketKey = "dase-art-basket-v1";
let activeProduct;
let selectedArtist = "all";
let selectedWorks = "selection";
let language = "tr";
let labels = copy.tr;

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function formatMoney(kurus) {
  return new Intl.NumberFormat(language === "tr" ? "tr-TR" : "en-GB", {
    style: "currency", currency: "TRY"
  }).format(kurus / 100);
}

function productName(product) {
  return product.name[language] || product.name.tr || product.name.en || (labels[product.category] || labels.piece) + " " + product.id.slice(1);
}

function artistFor(product) { return artists.find(artist => artist.id === product.artistId); }
function localized(value) { return typeof value === "string" ? value : value?.[language] || value?.tr || value?.en || ""; }
function commissionLink(artist) {
  return whatsappLink(labels.commissionMessage + (artist?.name || labels.anyArtist) + "\n" + labels.commissionPrompt);
}
function scrollToSection(node) {
  window.daseShowArtSection?.(node);
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
}
function selectArtist(id, navigate = true) {
  const restoreFilterFocus = document.activeElement?.dataset.artistFilter;
  selectedArtist = artists.some(artist => artist.id === id) ? id : "all";
  if (navigate) selectedWorks = "selection";
  renderCatalog();
  if (navigate) {
    scrollToSection(byId("koleksiyon"));
    byId("collection-title").focus({ preventScroll: true });
  } else if (restoreFilterFocus) {
    byId("artist-filters").querySelector(`[data-artist-filter="${selectedArtist}"]`)?.focus({ preventScroll: true });
  }
}
function renderArtists() {
  const profiles = byId("artist-profiles");
  const commissions = byId("commission-links");
  profiles.replaceChildren();
  commissions.replaceChildren();
  const artistSelect = byId("commission-artist");
  const previousArtist = artistSelect.value;
  artistSelect.replaceChildren();
  artistSelect.append(new Option(labels.anyArtist, ""));
  artists.forEach(artist => {
    const profile = element("article", "artist-profile");
    profile.id = "sanatci-" + artist.id;
    const visual = element("div", "artist-visual " + artist.visual);
    visual.setAttribute("aria-hidden", "true");
    const featured = products.find(product => product.artistId === artist.id && product.image);
    if (featured) {
      visual.classList.add("artist-featured");
      visual.append(media(featured, true));
    } else if (artist.visual === "mosaic") visual.append(illustration({ id: "artist-irem" }));
    const content = element("div", "artist-profile-copy");
    const name = element("h3", "", artist.name);
    name.id = "artist-name-" + artist.id;
    const identity = element("div", "artist-identity");
    if (artist.profileImage) {
      const portrait = element("img", "artist-avatar");
      portrait.src = artist.profileImage;
      portrait.alt = "";
      portrait.width = 72;
      portrait.height = 72;
      portrait.loading = "lazy";
      portrait.addEventListener("error", () => portrait.remove(), { once: true });
      identity.append(portrait);
    }
    identity.append(name);
    profile.setAttribute("aria-labelledby", name.id);
    const works = element("button", "action primary", labels.viewWorks);
    works.type = "button";
    works.setAttribute("aria-label", artist.name + " · " + labels.viewWorks);
    works.addEventListener("click", () => selectArtist(artist.id));
    content.append(element("p", "eyebrow", localized(artist.medium)), identity, element("p", "artist-bio", localized(artist.bio)), works);
    const workshop = element("a", "artist-workshop", language === "tr" ? "Workshop günü iste" : "Request a workshop date");
    workshop.href = "#workshops";
    workshop.addEventListener("click", () => {
      const select = byId("workshop-interest-artist");
      if (select) { select.value = artist.id; select.dispatchEvent(new Event("input", { bubbles: true })); }
    });
    content.append(workshop);
    if (artist.instagram) {
      const instagram = element("a", "artist-instagram", "Instagram · @" + new URL(artist.instagram).pathname.split("/").filter(Boolean)[0]);
      instagram.href = artist.instagram;
      instagram.target = "_blank";
      instagram.rel = "noopener noreferrer";
      instagram.setAttribute("aria-label", artist.name + " · Instagram");
      content.append(instagram);
    }
    if (canContact && artist.commissionAvailable === true) {
      artistSelect.append(new Option(artist.name, artist.id));
      const commission = element("a", "artist-commission", labels.commissionLink);
      commission.href = commissionLink(artist);
      commission.target = "_blank";
      commission.rel = "noopener noreferrer";
      commission.setAttribute("aria-label", artist.name + " · " + labels.commissionLink);
      content.append(commission);
      const link = element("a", "action", artist.name);
      link.href = commissionLink(artist);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", artist.name + " · " + labels.commissionLink);
      commissions.append(link);
    }
    profile.append(visual, content);
    profiles.append(profile);
  });
  artistSelect.value = [...artistSelect.options].some(option => option.value === previousArtist) ? previousArtist : "";
}

function purchasable(product) {
  return canOrder && product?.status === "available" && data.canRequestPurchase(product) && Number.isSafeInteger(product.stock) &&
    product.stock > 0 && Number.isSafeInteger(product.priceKurus) && product.priceKurus > 0 &&
    Boolean(product.image && (product.name.tr || product.name.en));
}

function productStatus(product) {
  if (data.canOffer(product)) return language === "tr" ? "Teklif ver" : "Make an Offer";
  if (product.status === "open-to-offers") return product.stock === 0 ? labels.sold : labels.askProduct;
  if (product.status === "display-only") return labels.onDisplay;
  if (product.status === "sold" || (product.status === "available" && product.stock === 0)) return labels.sold;
  if (product.status === "reserved") return labels.reserved;
  if (data.canRequestPurchase(product)) return labels.available + " · " + formatMoney(product.priceKurus);
  if (product.status === "coming-soon" || product.status === "available") return labels.comingSoon;
  return product.image ? labels.coming : labels.photoSoon;
}

function media(product, lazy = false) {
  const wrapper = element("div", "product-media");
  if (product.status === "sold") {
    const badge = element("strong", "sold-badge", labels.sold.toLocaleUpperCase(language));
    badge.setAttribute("aria-hidden", "true");
    wrapper.append(badge);
  }
  const placeholder = element("span", "image-error", labels.photoUnavailable);
  if (!product.image) {
    wrapper.append(illustration(product));
    return wrapper;
  }
  wrapper.classList.add("has-photo");
  if (product.category === "canvas") wrapper.classList.add("original-work");
  if (product.presentation === "gallery-wall") wrapper.classList.add("gallery-wall");
  if (product.photoEdgeColors) {
    const [left, right] = product.photoEdgeColors;
    wrapper.style.setProperty("--photo-edge-left", left);
    wrapper.style.setProperty("--photo-edge-right", right);
  }
  if (product.photoEdgeTones) {
    const [left, right] = product.photoEdgeTones;
    wrapper.style.setProperty("--photo-left-fill", "linear-gradient(to bottom, " + left.join(", ") + ")");
    wrapper.style.setProperty("--photo-right-fill", "linear-gradient(to bottom, " + right.join(", ") + ")");
  }
  const photo = element("img");
  photo.alt = productName(product);
  if (lazy) photo.loading = "lazy";
  photo.addEventListener("error", () => {
    photo.replaceWith(placeholder);
    if (wrapper.closest("#product-image")) {
      byId("product-visual-note").textContent = labels.photoUnavailable;
      byId("product-zoom").disabled = true;
    }
  }, { once: true });
  photo.src = product.image;
  wrapper.append(photo);
  return wrapper;
}

function mixedCatalog() {
  const groups = new Map(artists.map(artist => [artist.id, []]));
  for (const product of products) {
    if (!groups.has(product.artistId)) groups.set(product.artistId, []);
    groups.get(product.artistId).push(product);
  }
  const rows = [...groups.values()];
  const result = [];
  const length = Math.max(0, ...rows.map(row => row.length));
  for (let index = 0; index < length; index++) {
    for (const row of rows) if (row[index]) result.push(row[index]);
  }
  return result;
}

function renderPrice(node, product) {
  node.classList.toggle("sold-price", product.status === "sold");
  if (data.canOffer(product) && data.canRequestPurchase(product)) {
    node.replaceChildren(
      element("strong", "sale-price", labels.salePrice + " · " + formatMoney(product.priceKurus))
    );
    return;
  }
  if (product.status !== "in-store") {
    node.textContent = productStatus(product);
    return;
  }
  if (!Number.isSafeInteger(product.storePriceKurus) || product.storePriceKurus <= 0) {
    if (data.hasPrice(product)) {
      node.replaceChildren(element("span", "", labels.inStoreSale), element("strong", "store-price", formatMoney(product.priceKurus)));
    } else node.textContent = labels.priceInStore;
    return;
  }
  node.replaceChildren(
    element("span", "", labels.listPrice + " "),
    element("s", "", formatMoney(product.priceKurus)),
    element("strong", "store-price", labels.storePrice + " " + formatMoney(product.storePriceKurus))
  );
}

function renderCatalog() {
  const grid = byId("products");
  const artist = artists.find(item => item.id === selectedArtist);
  let visible = artist ? products.filter(product => product.artistId === artist.id) : mixedCatalog();
  if (selectedWorks === "available") visible = visible.filter(data.isAvailable);
  else if (selectedWorks === "selection" && !artist) visible = visible.slice(0, artists.length * 2);
  byId("collection-title").textContent = artist ? artist.name + labels.worksSuffix : selectedWorks === "available" ? labels.availableWorks : selectedWorks === "all" ? labels.allWorks : labels.collection;
  byId("collection-context").textContent = selectedWorks === "available" ? labels.availableContext : artist ? localized(artist.medium) : selectedWorks === "all" ? labels.allContext : labels.collectionOverview;
  for (const button of document.querySelectorAll("[data-selection]")) button.setAttribute("aria-pressed", String(button.dataset.selection === selectedWorks));
  byId("all-works-link").removeAttribute("aria-current");
  byId("available-works-link").removeAttribute("aria-current");
  if (selectedWorks !== "selection") byId(selectedWorks === "all" ? "all-works-link" : "available-works-link").setAttribute("aria-current", "true");
  byId("collection-note").textContent = visible.length && visible.every(product => product.status === "draft") ? labels.coming : "";
  byId("collection-empty").hidden = visible.length > 0;
  grid.hidden = visible.length === 0;
  const inquiry = byId("collection-commission");
  inquiry.hidden = !canContact || artist?.commissionAvailable === false;
  if (canContact) inquiry.href = commissionLink(artist);
  const filters = byId("artist-filters");
  filters.setAttribute("aria-label", labels.filterLabel);
  filters.replaceChildren();
  [{ id: "all", name: labels.allArtists }, ...artists].forEach(item => {
    const button = element("button", "", item.name);
    button.type = "button";
    button.dataset.artistFilter = item.id;
    button.setAttribute("aria-pressed", String(item.id === selectedArtist));
    button.addEventListener("click", () => selectArtist(item.id, false));
    filters.append(button);
  });
  grid.replaceChildren();
  for (const product of visible) {
    const card = element("article", "product-card");
    card.dataset.productId = product.id;
    const body = element("div", "product-body");
    const heading = element("h3");
    {
      const details = element("button", "", productName(product));
      details.type = "button";
      details.setAttribute("aria-haspopup", "dialog");
      details.addEventListener("click", () => {
        openProduct(product);
      });
      heading.append(details);
    }
    const price = element("p");
    renderPrice(price, product);
    body.append(heading, element("p", "artist-credit", artistFor(product)?.name || "DASE"), price);
    card.append(media(product, true), body);
    grid.append(card);
  }
}

function renderProduct() {
  const product = activeProduct;
  const artist = artistFor(product);
  byId("product-artist").textContent = labels.artistPrefix + (artist?.name || "DASE");
  byId("product-artist").href = artist ? "#sanatci-" + artist.id : "#sanatci";
  byId("product-code").textContent = product.id;
  const photos = [...new Set([product.image, ...(product.images || [])].filter(Boolean))];
  const gallery = byId("product-gallery");
  gallery.replaceChildren();
  const showImage = (index) => {
    const image = photos[index] || "";
    byId("product-visual-note").textContent = image ? "" : labels.preview;
    const photoEdgeColors = image === product.image ? product.photoEdgeColors : undefined;
    const photoEdgeTones = image === product.image ? product.photoEdgeTones : undefined;
    byId("product-image").replaceChildren(media({ ...product, image, photoEdgeColors, photoEdgeTones }));
    byId("product-zoom").hidden = !image;
    byId("product-zoom").disabled = !image;
    byId("product-zoom").dataset.src = image;
    [...gallery.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  };
  photos.forEach((src, index) => {
    const button = element("button", "", labels.image + " " + (index + 1));
    button.type = "button";
    button.addEventListener("click", () => showImage(index));
    gallery.append(button);
  });
  gallery.hidden = photos.length < 2;
  showImage(0);
  byId("product-visual-note").textContent = photos.length ? "" : labels.preview;
  byId("product-title").textContent = productName(product);
  const description = byId("product-description");
  description.textContent = product.description[language] || product.description.tr || product.description.en || labels.detailsSoon;
  description.hidden = !description.textContent;
  const size = byId("product-size");
  size.textContent = product.size ? labels.size + " " + product.size : "";
  size.hidden = !product.size;
  const inStore = product.status === "in-store";
  const displayOnly = product.status === "display-only";
  const hasStorePrice = Number.isSafeInteger(product.storePriceKurus) && product.storePriceKurus > 0;
  const pricedInStore = inStore && !hasStorePrice && data.hasPrice(product);
  const priceOnVisit = inStore && !hasStorePrice && !data.hasPrice(product);
  renderPrice(byId("product-price"), product);
  const add = byId("product-add");
  add.hidden = !purchasable(product);
  add.disabled = (basket.get(product.id) || 0) >= product.stock;
  const payment = byId("product-payment");
  const paymentUrl = paymentLink(product);
  payment.hidden = !paymentUrl;
  payment.removeAttribute("href");
  if (paymentUrl) payment.href = paymentUrl;
  byId("product-payment-note").textContent = displayOnly ? labels.displayNote : priceOnVisit ? labels.priceInquiryNote : pricedInStore ? labels.inStoreSaleNote : inStore ? labels.storeNote : paymentUrl ? labels.paymentReady : purchasable(product) ? labels.orderNote : labels.paymentSoon;
  const contact = byId("product-whatsapp");
  contact.classList.remove("primary");
  contact.hidden = !canContact;
  contact.removeAttribute("href");
  contact.textContent = displayOnly ? labels.commissionSimilar : inStore ? labels.askAvailability : labels.askProduct;
  if (canContact) contact.href = whatsappLink((displayOnly ? labels.similarInquiry : priceOnVisit ? labels.watercolorInquiry : inStore ? labels.storeInquiry : labels.askMessage) + "\n" + product.id + " · " + productName(product) + "\n" + labels.artistPrefix + (artist?.name || "DASE"));
  if (canContact && pricedInStore) contact.href = whatsappLink([labels.pricedStoreInquiry, product.id + " · " + productName(product), labels.artistPrefix + (artist?.name || "DASE"), labels.approvedPrice + " · " + formatMoney(product.priceKurus), workUrl(product)].join("\n"));
  renderWorkDetails(product, artist);
  const instagram = byId("product-instagram");
  instagram.hidden = !artist?.instagram;
  instagram.removeAttribute("href");
  if (artist?.instagram) instagram.href = artist.instagram;
  const related = byId("related-products");
  related.replaceChildren();
  const sameArtist = products.filter(item => item.artistId === product.artistId);
  const position = sameArtist.findIndex(item => item.id === product.id);
  const others = [...sameArtist.slice(position + 1), ...sameArtist.slice(0, Math.max(0, position))];
  const suggestions = [...others, ...products.filter(item => item.artistId !== product.artistId)].slice(0, 3);
  suggestions.forEach(item => {
    const button = element("button", "related-card");
    button.type = "button";
    button.append(media(item, true), element("span", "", productName(item)));
    button.addEventListener("click", () => openProduct(item));
    related.append(button);
  });
}

function restoreBasket() {
  try {
    const saved = JSON.parse(localStorage.getItem(basketKey) || "{}");
    for (const [id, quantity] of Object.entries(saved || {})) {
      const product = catalog.get(id);
      if (purchasable(product) && Number.isSafeInteger(quantity) && quantity > 0) {
        basket.set(id, Math.min(quantity, product.stock));
      }
    }
  } catch {
    // Sepet depolama olmadan da açık sayfada çalışır.
  }
}

function setQuantity(id, quantity) {
  const product = catalog.get(id);
  if (!Number.isSafeInteger(quantity) || quantity < 0 || !purchasable(product) || quantity > product.stock) return false;
  if (quantity <= 0) basket.delete(id);
  else basket.set(id, quantity);
  try {
    localStorage.setItem(basketKey, JSON.stringify(Object.fromEntries(basket)));
  } catch {
    // Sepet açık sayfada tutulur.
  }
  renderBasket();
  return true;
}

function quantityButton(symbol, name, product, quantity, change) {
  const button = element("button", "", symbol);
  button.type = "button";
  button.setAttribute("aria-label", name + " — " + productName(product));
  button.dataset.control = product.id + (change < 0 ? "-minus" : "-plus");
  button.disabled = change > 0 && quantity >= product.stock;
  button.addEventListener("click", () => setQuantity(product.id, quantity + change));
  return button;
}

function renderBasket() {
  const items = byId("basket-items");
  const previousFocus = document.activeElement?.dataset.control;
  const messages = [];
  let count = 0;
  let total = 0;
  items.replaceChildren();
  for (const [id, quantity] of basket) {
    const product = catalog.get(id);
    const name = productName(product);
    const subtotal = quantity * product.priceKurus;
    count += quantity;
    total += subtotal;
    messages.push(id + " · " + name + " · " + (artistFor(product)?.name || "DASE") + " × " + quantity + " · " + formatMoney(subtotal));

    const row = element("li", "basket-row");
    const item = element("div");
    item.append(element("strong", "", name), element("small", "", id + " · " + formatMoney(subtotal)));
    const controls = element("div", "quantity");
    controls.append(
      quantityButton("−", labels.decrease, product, quantity, -1),
      element("span", "", quantity),
      quantityButton("+", labels.increase, product, quantity, 1)
    );
    row.append(item, controls);
    items.append(row);
  }
  byId("basket-count").textContent = count;
  byId("basket-empty").hidden = count > 0;
  byId("basket-summary").hidden = count === 0;
  byId("basket-total").textContent = formatMoney(total);
  const order = byId("order-link");
  order.removeAttribute("href");
  if (count > 0) {
    const message = [labels.message, "", ...messages, "", labels.subtotal + " · " + formatMoney(total), labels.confirm].join("\n");
    order.href = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message);
  }
  if (previousFocus && basketDialog.open) {
    const controls = [...items.querySelectorAll("button:not(:disabled)")];
    const sameRow = controls.find((button) => button.dataset.control.split("-")[0] === previousFocus.split("-")[0]);
    const target = controls.find((button) => button.dataset.control === previousFocus) || sameRow ||
      controls[0] || basketDialog.querySelector(".close");
    target.focus();
  }
}

function setLanguage(next) {
  language = next === "en" ? "en" : "tr";
  labels = copy[language];
  invalidateCommission();
  document.documentElement.lang = language;
  document.querySelector('meta[name="description"]').content = labels.description;
  for (const node of document.querySelectorAll("[data-copy]")) {
    const key = node.dataset.copy;
    if (key === "headline") node.innerHTML = labels.headline;
    else node.textContent = labels[key];
  }
  for (const node of document.querySelectorAll("[data-aria]")) {
    node.setAttribute("aria-label", labels[node.dataset.aria]);
  }
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  }
  try {
    localStorage.setItem("dase-language", language);
  } catch {
    // Dil seçimi açık sayfada çalışır.
  }
  renderCatalog();
  renderBasket();
  renderArtists();
  document.title = (language === "tr" ? "Sanat" : "Art") + " — DASE Coffee";
  byId("product-gallery").setAttribute("aria-label", language === "tr" ? "Görsel galerisi" : "Image gallery");
  if (activeProduct) renderProduct();
  if (activeProduct && byId("zoom-dialog").open) byId("zoom-image").alt = productName(activeProduct);
  document.dispatchEvent(new CustomEvent("dase-language-change"));
}

byId("product-add").addEventListener("click", () => {
  const id = activeProduct.id;
  if (!setQuantity(id, (basket.get(id) || 0) + 1)) return;
  byId("announcement").textContent = productName(activeProduct) + " · " + labels.added;
  productDialog.close();
});
byId("basket-open").hidden = !canOrder;
byId("basket-open").addEventListener("click", () => basketDialog.showModal());
byId("product-artist").addEventListener("click", (event) => {
  event.preventDefault();
  productDialog.close();
  const artist = artistFor(activeProduct);
  const profile = artist ? byId("sanatci-" + artist.id) : byId("sanatci");
  profile.setAttribute("tabindex", "-1");
  scrollToSection(profile);
  profile.focus({ preventScroll: true });
});
byId("browse-collection").addEventListener("click", () => {
  productDialog.close();
  selectArtist("all");
});
for (const button of document.querySelectorAll("[data-lang]")) {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
}
Object.assign(copy.tr, {
  allWorks: "Tüm Eserler", availableWorks: "Satıştaki Eserler", artistsNav: "Sanatçılar", commissionNav: "Özel Eser Siparişi",
  artSections: "Sanat bölümleri", workSelection: "Eser seçkisi", selection: "Seçki",
  allContext: "Sanatçıların tüm eserleri.",
  availableContext: "Dükkândaki ve satışa açık eserler. Uygunluğu DASE ile teyit et.",
  comingSoon: "Yakında", available: "Satışta", reserved: "Rezerve", sold: "Satıldı",
  comingSoonNote: "Bu eserin satış bilgileri yakında. DASE’de görebilirsin.",
  reservedNote: "Bu eser rezerve. Satın alma talebi şu an kapalı.", soldNote: "Bu eser satıldı. Sanatçının diğer eserlerini keşfet.",
  salePrice: "Satış fiyatı", purchaseRequest: "Satın alma talebi", purchaseMessage: "Merhaba DASE, bu orijinal eser için satın alma talebi göndermek istiyorum:",
  requestNote: "Uygunluk, ödeme ve teslim ayrıntılarını WhatsApp’ta netleştirelim. Talep, rezervasyon oluşturmaz.",
  approvedPrice: "Fiyat", descriptiveName: "Betimleyici başlık · Eser adı henüz onaylanmadı.",
  year: "Yapım yılı", dimensions: "Ölçüler", technique: "Teknik", materials: "Malzeme", frameStatus: "Çerçeve", signatureStatus: "İmza", authenticityCertificate: "Özgünlük belgesi",
  framed: "Çerçeveli", unframed: "Çerçevesiz", signed: "İmzalı", unsigned: "İmzasız", certificateYes: "Mevcut", certificateNo: "Yok", storyTitle: "Eserin hikâyesi",
  deliveryTitle: "Teslim ve eser bilgileri", pickup: "DASE’den teslim", istanbulDelivery: "İstanbul içi teslimat", turkeyShipping: "Türkiye geneli kargo", securePackaging: "Güvenli paketleme",
  deliveryNote: "Uygunluk ve teslim ayrıntıları görüşme sırasında teyit edilir.",
  share: "Eser bağlantısını paylaş", workUrl: "Eser bağlantısı", shared: "Eser bağlantısı kopyalandı.", shareFallback: "Bağlantıyı alttaki alandan kopyalayabilirsin.",
  zoom: "Fotoğrafı büyüt", zoomLevel: "Yakınlaştırma",
  commissionArtist: "Sanatçı", commissionSize: "Ölçü (isteğe bağlı)", commissionColors: "Renkler (isteğe bağlı)",
  commissionConcept: "Konu (isteğe bağlı)", commissionBudget: "Bütçe (isteğe bağlı)", commissionNotes: "Ek açıklamalar (isteğe bağlı)",
  sendCommission: "WhatsApp mesajını hazırla", openCommission: "WhatsApp’ta devam et", commissionReady: "Talebin hazır. WhatsApp’ta inceleyip gönder.",
  contactUnavailable: "İletişim şu anda kullanılamıyor. info@dasecoffee.co adresine yazabilirsin.",
  preparationCopy: "Beyza’nın suluboyaları ve İrem’in mozaikleri DASE’de. İrem’in mozaikleri dükkânda 300 TL. Handmade seçkimiz ve workshop takvimimiz yakında."
});
Object.assign(copy.en, {
  allWorks: "All Artworks", availableWorks: "Available Works", artistsNav: "Artists", commissionNav: "Commission a Work",
  artSections: "Art sections", workSelection: "Artwork selection", selection: "Selection",
  allContext: "All works from the artists.",
  availableContext: "Works in store and available to request. Confirm availability with DASE.",
  comingSoon: "Coming Soon", available: "Available", reserved: "Reserved", sold: "Sold",
  comingSoonNote: "Sales details are coming soon. See this work at DASE.",
  reservedNote: "This work is reserved. Purchase requests are currently closed.", soldNote: "This work has sold. Explore more by the artist.",
  salePrice: "Sale price", purchaseRequest: "Purchase Request", purchaseMessage: "Hello DASE, I would like to request the purchase of this original artwork:",
  requestNote: "Let’s confirm availability, payment and delivery on WhatsApp. A request does not reserve the work.",
  approvedPrice: "Price", descriptiveName: "Descriptive heading · Artist approval of the title is pending.",
  year: "Year", dimensions: "Dimensions", technique: "Technique", materials: "Materials", frameStatus: "Frame", signatureStatus: "Signature", authenticityCertificate: "Certificate of authenticity",
  framed: "Framed", unframed: "Unframed", signed: "Signed", unsigned: "Unsigned", certificateYes: "Included", certificateNo: "Not included", storyTitle: "The story behind the work",
  deliveryTitle: "Delivery and artwork details", pickup: "Collection from DASE", istanbulDelivery: "Delivery within Istanbul", turkeyShipping: "Shipping across Türkiye", securePackaging: "Secure packaging",
  deliveryNote: "Availability and delivery details are confirmed during your inquiry.",
  share: "Share artwork link", workUrl: "Artwork link", shared: "Artwork link copied.", shareFallback: "You can copy the link from the field below.",
  zoom: "Enlarge photograph", zoomLevel: "Zoom",
  commissionArtist: "Artist", commissionSize: "Size (optional)", commissionColors: "Colours (optional)",
  commissionConcept: "Subject (optional)", commissionBudget: "Budget (optional)", commissionNotes: "Additional notes (optional)",
  sendCommission: "Prepare WhatsApp message", openCommission: "Continue on WhatsApp", commissionReady: "Your request is ready. Review and send it on WhatsApp.",
  contactUnavailable: "Contact is currently unavailable. Email info@dasecoffee.co.",
  preparationCopy: "Beyza’s watercolours and İrem’s mosaics are at DASE. İrem’s mosaics: 300 TL in store. A handmade collection and workshop programme are coming soon."
});

function workUrl(work) {
  const url = new URL("./", window.location.href);
  url.hash = "work=" + encodeURIComponent(work.id);
  return url.href;
}
const offerForm = byId("work-offer");
const amountInput = byId("offer-amount");

function renderOffer(work, note) {
  const tr = language === "tr";
  offerForm.hidden = !canContact || !data.canOffer(work);
  if (offerForm.dataset.work !== work.id) amountInput.value = "";
  offerForm.dataset.work = work.id;
  const instagram = byId("product-instagram");
  instagram.textContent = labels.moreOnInstagram;
  if (!data.canOffer(work)) return;
  instagram.textContent = tr ? "Sanatçıya Instagram’dan yaz" : "Message the artist on Instagram";
  byId("offer-label").textContent = tr ? "Teklif ver (TL)" : "Make an Offer (TRY)";
  byId("offer-help").textContent = tr ? "Teklifini WhatsApp üzerinden ilet. DASE ekibi her teklifi ayrı ayrı değerlendirir." : "Send your offer via WhatsApp. The DASE team reviews each offer individually.";
  byId("offer-send").textContent = tr ? "WhatsApp’ta teklifi aç" : "Review offer on WhatsApp";
  note.textContent = tr
    ? "Eseri DASE’de görebilirsin. Teslim ayrıntıları görüşmede netleşir. WhatsApp’tan gönderdiğin talep veya teklif otomatik ödeme ya da rezervasyon oluşturmaz."
    : "View this work at DASE. Delivery details are agreed with DASE. WhatsApp requests and offers do not trigger payment or reserve the work.";
}

offerForm.addEventListener("submit", event => {
  event.preventDefault();
  const work = activeProduct;
  const amount = amountInput.valueAsNumber * 100;
  if (!canContact || !data.canOffer(work) || !offerForm.reportValidity() ||
      !Number.isSafeInteger(amount) || amount <= 0) return;
  const message = [
    language === "tr" ? "Merhaba DASE, bu eser için teklif vermek istiyorum." : "Hello DASE, I would like to make an offer for this work.",
    work.id + " · " + productName(work) + " · " + artistFor(work).name,
    (language === "tr" ? "Teklifim: " : "My offer: ") + formatMoney(amount),
    workUrl(work)
  ].join("\n");
  window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
});

function renderWorkDetails(work, artist) {
  const nameNote = byId("product-name-note");
  nameNote.textContent = labels.descriptiveName;
  nameNote.hidden = work.nameConfirmed === true;
  const facts = byId("product-facts");
  facts.replaceChildren();
  const addFact = (name, value) => { if (value) facts.append(element("dt", "", name), element("dd", "", value)); };
  if (Number.isInteger(work.year) && work.year > 0) addFact(labels.year, work.year);
  if (Number.isFinite(work.widthCm) && work.widthCm > 0 && Number.isFinite(work.heightCm) && work.heightCm > 0) addFact(labels.dimensions, work.widthCm + " × " + work.heightCm + " cm");
  addFact(labels.technique, localized(work.technique));
  addFact(labels.materials, localized(work.materials));
  addFact(labels.frameStatus, work.frameStatus === "framed" ? labels.framed : work.frameStatus === "unframed" ? labels.unframed : "");
  addFact(labels.signatureStatus, work.signatureStatus === "signed" ? labels.signed : work.signatureStatus === "unsigned" ? labels.unsigned : "");
  if (typeof work.authenticityCertificate === "boolean") addFact(labels.authenticityCertificate, work.authenticityCertificate ? labels.certificateYes : labels.certificateNo);
  facts.hidden = !facts.children.length;
  byId("product-story").textContent = localized(work.story);
  byId("product-story-section").hidden = !byId("product-story").textContent;
  const approvedPrice = byId("product-approved-price");
  approvedPrice.hidden = !data.canRequestPurchase(work) || data.canOffer(work);
  approvedPrice.textContent = !approvedPrice.hidden ? labels.approvedPrice + " · " + formatMoney(work.priceKurus) : "";
  if (!approvedPrice.hidden) byId("product-price").textContent = labels.available;
  const contact = byId("product-whatsapp");
  const note = byId("product-payment-note");
  const requestReady = data.canRequestPurchase(work);
  if (work.status !== "in-store") {
    // A price alone never enables a purchase request.
    contact.textContent = labels.askProduct;
    contact.hidden = !canContact;
    contact.removeAttribute("href");
    let message = [labels.askMessage, work.id + " · " + productName(work), labels.artistPrefix + (artist?.name || "DASE"), workUrl(work)].join("\n");
    contact.classList.toggle("primary", requestReady && data.canOffer(work));
    if (requestReady) {
      contact.textContent = labels.purchaseRequest;
      message = [labels.purchaseMessage, productName(work), labels.artistPrefix + (artist?.name || "DASE"), work.id, labels.approvedPrice + " · " + formatMoney(work.priceKurus), workUrl(work)].join("\n");
      if (!purchasable(work)) note.textContent = labels.requestNote;
    } else if (work.status === "reserved" || work.status === "sold" || (work.stock === 0 && work.status === "available")) {
      contact.hidden = true;
      note.textContent = work.status === "reserved" ? labels.reservedNote : labels.soldNote;
    } else if (work.status === "display-only") {
      contact.textContent = labels.commissionSimilar;
      message = [labels.similarInquiry, work.id + " · " + productName(work), labels.artistPrefix + (artist?.name || "DASE"), workUrl(work)].join("\n");
    } else note.textContent = labels.comingSoonNote;
    if (!contact.hidden) contact.href = whatsappLink(message);
  }
  renderOffer(work, note);
  const commission = byId("product-commission");
  commission.hidden = !canContact || work.commissionAvailable !== true || artist?.commissionAvailable !== true;
  if (work.status === "display-only" && commission.hidden) { contact.hidden = true; contact.removeAttribute("href"); }
  const delivery = byId("product-delivery-options");
  delivery.replaceChildren();
  for (const key of ["pickup", "istanbulDelivery", "turkeyShipping", "securePackaging"]) {
    if (work.fulfillment?.[key] === true) delivery.append(element("li", "", labels[key]));
  }
  byId("product-delivery").hidden = !delivery.children.length;
  if (delivery.children.length) delivery.append(element("li", "", labels.deliveryNote));
  byId("product-url").value = workUrl(work);
  byId("share-feedback").textContent = "";
}

function chooseWorks(selection, navigate = false) {
  selectedWorks = selection;
  renderCatalog();
  if (navigate) { scrollToSection(byId("koleksiyon")); byId("collection-title").focus({ preventScroll: true }); }
}
for (const button of document.querySelectorAll("[data-selection]")) button.addEventListener("click", () => chooseWorks(button.dataset.selection));
for (const [id, selection] of [["all-works-link", "all"], ["available-works-link", "available"]]) {
  byId(id).addEventListener("click", event => {
    if (event.currentTarget.getAttribute("role") === "tab") return;
    event.preventDefault(); selectedArtist = "all"; chooseWorks(selection, true);
  });
}
byId("product-share").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(workUrl(activeProduct));
    byId("share-feedback").textContent = labels.shared;
  } catch {
    byId("product-url").focus(); byId("product-url").select();
    byId("share-feedback").textContent = labels.shareFallback;
  }
});
byId("product-commission").addEventListener("click", event => {
  event.preventDefault();
  const artist = artistFor(activeProduct);
  productDialog.close();
  byId("commission-artist").value = artist?.id || "";
  invalidateCommission();
  scrollToSection(byId("ozel-siparis"));
  byId("commission-artist").focus({ preventScroll: true });
});
function invalidateCommission() {
  byId("commission-request").hidden = true;
  byId("commission-request").removeAttribute("href");
  byId("commission-feedback").textContent = "";
}
byId("commission-form").addEventListener("input", invalidateCommission);
byId("commission-form").addEventListener("change", invalidateCommission);
byId("commission-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!canContact) { byId("commission-feedback").textContent = labels.contactUnavailable; return; }
  const form = event.currentTarget;
  const artist = artists.find(item => item.id === form.elements.artist.value && item.commissionAvailable === true);
  const message = [labels.commissionMessage + (artist?.name || labels.anyArtist)];
  for (const [name, label] of [["size", "commissionSize"], ["colors", "commissionColors"], ["concept", "commissionConcept"], ["budget", "commissionBudget"], ["notes", "commissionNotes"]]) {
    const input = form.elements[name];
    const value = input.value.trim().slice(0, input.maxLength);
    if (value) message.push(labels[label] + ": " + value);
  }
  message.push(labels.commissionNote);
  byId("commission-request").href = whatsappLink(message.join("\n"));
  byId("commission-request").hidden = false;
  byId("commission-feedback").textContent = labels.commissionReady;
});
const zoomDialog = byId("zoom-dialog");
byId("product-zoom").addEventListener("click", () => {
  if (byId("product-zoom").disabled) return;
  const image = byId("zoom-image");
  image.alt = productName(activeProduct);
  image.hidden = false;
  byId("zoom-error").hidden = true;
  image.src = byId("product-zoom").dataset.src;
  byId("zoom-level").value = "100";
  image.style.width = "100%";
  byId("zoom-value").textContent = "100%";
  zoomDialog.showModal();
  byId("zoom-viewport").scrollTo?.(0, 0);
});
byId("zoom-level").addEventListener("input", event => {
  byId("zoom-image").style.width = event.target.value + "%";
  byId("zoom-value").textContent = event.target.value + "%";
});
byId("zoom-image").addEventListener("error", () => { byId("zoom-image").hidden = true; byId("zoom-error").hidden = false; });
productDialog.addEventListener("close", () => {
  if (zoomDialog.open) zoomDialog.close();
  if (window.location.hash.startsWith("#work=")) {
    const url = new URL(window.location.href); url.hash = "";
    window.history.replaceState(null, "", url);
  }
});
function openWorkFromUrl() {
  let id;
  try { id = decodeURIComponent(window.location.hash.replace(/^#work=/, "")); } catch { return; }
  const work = window.location.hash.startsWith("#work=") && data.getWork(id);
  if (work) openProduct(work);
  else if (productDialog.open) productDialog.close();
}
window.addEventListener("hashchange", openWorkFromUrl);
window.addEventListener("popstate", openWorkFromUrl);

const siteHeader = document.querySelector(".site-header");
function updateHeaderHeight() {
  const height = siteHeader.getBoundingClientRect().height;
  if (height > 0) document.documentElement.style.setProperty("--art-header-height", Math.ceil(height) + "px");
}
updateHeaderHeight();
if (window.ResizeObserver) new ResizeObserver(updateHeaderHeight).observe(siteHeader);
else window.addEventListener("resize", updateHeaderHeight);

let savedLanguage;
try {
  savedLanguage = localStorage.getItem("dase-language");
} catch {
  savedLanguage = "tr";
}
restoreBasket();
setLanguage(savedLanguage);
openWorkFromUrl();
