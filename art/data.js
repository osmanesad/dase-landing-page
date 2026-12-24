/* Public catalog adapter. Private sales, reservations and commissions belong
   on an authenticated server, never in this browser-delivered snapshot. */
(() => {
  const snapshot = window.DASE_ART;
  const isPublished = work => work?.publicationStatus === 'published';
  const hasPrice = work => work?.priceApproved === true && Number.isSafeInteger(work.priceKurus) && work.priceKurus > 0;
  const canRequestPurchase = work => isPublished(work) && work.status === 'available' &&
    work.saleApproved === true && hasPrice(work) && Number.isSafeInteger(work.stock) && work.stock > 0 &&
    Boolean(work.image && (work.name?.tr?.trim() || work.name?.en?.trim()));
  window.DASEArtData = Object.freeze({
    // A future backend can supply the same public snapshot before this adapter.
    // Reads are synchronous for this static release; no database is contacted.
    listWorks: () => snapshot.products.filter(isPublished),
    getWork: id => snapshot.products.find(work => work.id === id && isPublished(work)),
    listArtists: () => snapshot.artists,
    isPublished, hasPrice, canRequestPurchase,
    isAvailable: work => isPublished(work) && (work.status === 'in-store' || canRequestPurchase(work))
  });
})();
