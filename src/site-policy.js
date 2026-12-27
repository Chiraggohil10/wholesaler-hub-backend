export const canSeePrices = (site, customer) =>
  site.presentation?.showPrices !== false &&
  (!site.presentation?.showPricesOnlyAfterLogin || !!customer);
export const cartEnabled = (site) =>
  site.presentation?.enableCartAndCheckout !== false;
export const publicProduct = (p, site, customer) => {
  const visible = canSeePrices(site, customer);
  return {
    ...p,
    ...(!visible
      ? {
          mrp: undefined,
          variants: p.variants.map((v) => {
            const { price, tiers, ...rest } = v;
            return { ...rest, price: null };
          }),
        }
      : {}),
    ...(site.presentation?.enableMeeshoFlipkartLinks === false
      ? { marketplaceLinks: [] }
      : {}),
  };
};
export const publicBill = (bill, site) =>
  site.presentation?.showPrices === false || bill.showPrices === false
    ? {
        ...bill,
        showPrices: false,
        total: undefined,
        balance: undefined,
        payable: undefined,
        lines: bill.lines.map(({ rate, total, ...r }) => r),
      }
    : bill;
