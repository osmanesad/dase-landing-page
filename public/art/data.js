/* Public catalog adapter. Private sales, reservations and commissions belong
   on an authenticated server, never in this browser-delivered snapshot. */
(() => {
  const snapshot = window.DASE_ART;
  const isPublished = work => work?.publicationStatus === 'published';
  const hasPrice = work => work?.priceApproved === true && Number.isSafeInteger(work.priceKurus) && work.priceKurus > 0;
  const canRequestPurchase = work => isPublished(work) && ['available', 'open-to-offers'].includes(work.status) &&
    work.saleApproved === true && hasPrice(work) && Number.isSafeInteger(work.stock) && work.stock > 0 &&
    Boolean(work.image && (work.name?.tr?.trim() || work.name?.en?.trim()));
  const canOffer = work => isPublished(work) && work.status === 'open-to-offers' &&
    work.saleApproved === true && Number.isSafeInteger(work.stock) && work.stock > 0 &&
    Boolean(work.image && (work.name?.tr?.trim() || work.name?.en?.trim()));
  window.DASEArtData = Object.freeze({
    // A future backend can supply the same public snapshot before this adapter.
    // Reads are synchronous for this static release; no database is contacted.
    listWorks: () => snapshot.products.filter(isPublished),
    getWork: id => snapshot.products.find(work => work.id === id && isPublished(work)),
    listArtists: () => snapshot.artists,
    isPublished, hasPrice, canRequestPurchase, canOffer,
    isAvailable: work => isPublished(work) && (work.status === 'in-store' || canOffer(work) || canRequestPurchase(work))
  });
})();
