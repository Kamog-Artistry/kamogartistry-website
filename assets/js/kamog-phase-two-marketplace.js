(() => {
  const key = 'kamog_cart';
  const status = document.querySelector('#cart-status');
  function cartItems() {
    const stored = localStorage.getItem(key);
    if (!stored) return [];
    const items = JSON.parse(stored);
    if (!Array.isArray(items)) throw new Error('Invalid cart');
    return items;
  }
  function updateBadges(items) {
    const count = items.reduce((sum, item) => sum + Math.max(1, Number(item?.qty) || 1), 0);
    for (const badge of document.querySelectorAll('[data-cart-count]')) badge.textContent = count;
  }
  function refreshBadges() {
    try { updateBadges(cartItems()); } catch {}
  }
  addEventListener('pageshow', refreshBadges);
  addEventListener('storage', event => { if (event.key === key) refreshBadges(); });
  refreshBadges();
  for (const button of document.querySelectorAll('[data-home-add-to-cart]')) {
    button.addEventListener('click', () => {
      const d = button.dataset;
      const qty = Math.max(1, Number(d.productQty) || 1);
      const options = d.productCategory ? { Category: d.productCategory } : {};
      const price = Number(d.productPrice);
      if (!d.productId || !Number.isFinite(price) || price < 0) return;
      try {
        const items = cartItems();
        const existing = items.find(item => item?.id === d.productId && JSON.stringify(item.options || {}) === JSON.stringify(options));
        if (existing) existing.qty = (Number(existing.qty) || 0) + qty;
        else items.push({id:d.productId,sku:d.productSku,slug:d.productSku,name:d.productName,price,qty,image:d.productImage,url:d.productUrl,description:d.productDescription,options,notes:'',currency:'UGX',category:d.productCategory});
        localStorage.setItem(key, JSON.stringify(items));
        updateBadges(items);
        status.textContent = d.productName + ' added to your cart.';
      } catch {
        status.textContent = 'This browser could not save your cart. Open the product page or contact Kamog Artistry to order.';
      }
    });
  }
})();
