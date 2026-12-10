import React, { useMemo, useState } from 'react';
import type { BusinessDivision, FinancialRecord, PaymentStatus } from './FinancialCentre';

export type ProductStage = 'Researching' | 'Testing' | 'Winner' | 'Paused' | 'Archived';

export type SupplierStatus = 'Quoted' | 'Sample ordered' | 'Approved' | 'Backup';

export type FulfilmentStatus =
  | 'Pending'
  | 'Ordered from supplier'
  | 'Shipped'
  | 'Delivered'
  | 'Returned'
  | 'Refunded';

export interface ProductCandidateItem {
  id: string;
  name: string;
  niche: string;
  sourceUrl: string;
  unitCostMyr: number;
  shippingEstMyr: number;
  sellingPriceMyr: number;
  platformFeePct: number;
  stage: ProductStage;
  notes: string;
}

export interface SupplierQuoteItem {
  id: string;
  supplierName: string;
  productFocus: string;
  platform: string;
  url: string;
  moq: number;
  unitCostMyr: number;
  shippingCostMyr: number;
  leadTimeDays: number;
  paymentTerms: string;
  status: SupplierStatus;
}

export interface StoreOrderItem {
  id: string;
  orderRef: string;
  productName: string;
  channel: string;
  quantity: number;
  revenueMyr: number;
  supplierCostMyr: number;
  shippingCostMyr: number;
  refundAmountMyr: number;
  fulfilmentStatus: FulfilmentStatus;
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  trackingNumber: string;
  orderDate: string;
}

interface EcommerceCommandProps {
  onAddFinancialRecord: (record: FinancialRecord) => void;
  darkMode: boolean;
}

const INITIAL_PRODUCTS: ProductCandidateItem[] = [
  {
    id: 'PRD-001',
    name: 'Magnetic Clip-On Creator Light',
    niche: 'Creator & Desk Gear',
    sourceUrl: 'https://www.aliexpress.com',
    unitCostMyr: 14.5,
    shippingEstMyr: 6.0,
    sellingPriceMyr: 49.0,
    platformFeePct: 6,
    stage: 'Winner',
    notes: 'Strong hook potential in short-form lighting clips; compact parcel.',
  },
  {
    id: 'PRD-002',
    name: 'Foldable Phone Tripod Stand',
    niche: 'Mobile Video Accessories',
    sourceUrl: 'https://cjdropshipping.com',
    unitCostMyr: 9.2,
    shippingEstMyr: 5.5,
    sellingPriceMyr: 34.0,
    platformFeePct: 6,
    stage: 'Testing',
    notes: 'Low unit cost; verify hinge durability before scaling spend.',
  },
];

const INITIAL_SUPPLIERS: SupplierQuoteItem[] = [
  {
    id: 'SUP-001',
    supplierName: 'Shenzhen Lumina Tech',
    productFocus: 'Magnetic Clip-On Creator Light',
    platform: '1688 / Sourcing Agent',
    url: 'https://www.1688.com',
    moq: 1,
    unitCostMyr: 14.5,
    shippingCostMyr: 6.0,
    leadTimeDays: 9,
    paymentTerms: 'Pay per order (MYR via FX)',
    status: 'Approved',
  },
  {
    id: 'SUP-002',
    supplierName: 'Guangzhou FlexMount Co.',
    productFocus: 'Foldable Phone Tripod Stand',
    platform: 'CJdropshipping',
    url: 'https://cjdropshipping.com',
    moq: 1,
    unitCostMyr: 9.2,
    shippingCostMyr: 5.5,
    leadTimeDays: 11,
    paymentTerms: 'Prepaid order settlement',
    status: 'Quoted',
  },
];

const INITIAL_ORDERS: StoreOrderItem[] = [
  {
    id: 'ORD-001',
    orderRef: '#1042',
    productName: 'Magnetic Clip-On Creator Light',
    channel: 'Direct Storefront',
    quantity: 4,
    revenueMyr: 196.0,
    supplierCostMyr: 58.0,
    shippingCostMyr: 24.0,
    refundAmountMyr: 0,
    fulfilmentStatus: 'Delivered',
    paymentStatus: 'Paid',
    trackingNumber: 'MYTRK882104',
    orderDate: '2026-12-08',
  },
  {
    id: 'ORD-002',
    orderRef: '#1045',
    productName: 'Foldable Phone Tripod Stand',
    channel: 'TikTok Shop / Store',
    quantity: 3,
    revenueMyr: 102.0,
    supplierCostMyr: 27.6,
    shippingCostMyr: 16.5,
    refundAmountMyr: 34.0,
    fulfilmentStatus: 'Returned',
    paymentStatus: 'Refunded',
    trackingNumber: 'MYTRK882490',
    orderDate: '2026-12-09',
  },
];

function formatMyr(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function calcEstimatedUnitProfit(p: ProductCandidateItem): number {
  const fee = p.sellingPriceMyr * (p.platformFeePct / 100);
  return Number((p.sellingPriceMyr - p.unitCostMyr - p.shippingEstMyr - fee).toFixed(2));
}

export const EcommerceCommand: React.FC<EcommerceCommandProps> = ({
  onAddFinancialRecord,
  darkMode,
}) => {
  const [products, setProducts] = useState<ProductCandidateItem[]>(INITIAL_PRODUCTS);
  const [suppliers, setSuppliers] = useState<SupplierQuoteItem[]>(INITIAL_SUPPLIERS);
  const [orders, setOrders] = useState<StoreOrderItem[]>(INITIAL_ORDERS);

  // Product Form
  const [prodName, setProdName] = useState('');
  const [prodNiche, setProdNiche] = useState('Creator & Desk Gear');
  const [prodUrl, setProdUrl] = useState('');
  const [prodUnitCost, setProdUnitCost] = useState('');
  const [prodShipping, setProdShipping] = useState('5.00');
  const [prodPrice, setProdPrice] = useState('');
  const [prodFeePct, setProdFeePct] = useState('6');
  const [prodStage, setProdStage] = useState<ProductStage>('Researching');
  const [prodNotes, setProdNotes] = useState('');

  // Supplier Form
  const [supName, setSupName] = useState('');
  const [supFocus, setSupFocus] = useState('');
  const [supPlatform, setSupPlatform] = useState('CJdropshipping');
  const [supUrl, setSupUrl] = useState('');
  const [supMoq, setSupMoq] = useState('1');
  const [supUnitCost, setSupUnitCost] = useState('');
  const [supShippingCost, setSupShippingCost] = useState('5.00');
  const [supLeadDays, setSupLeadDays] = useState('10');
  const [supStatus, setSupStatus] = useState<SupplierStatus>('Quoted');

  // Order Form
  const [orderRef, setOrderRef] = useState('');
  const [orderProductName, setOrderProductName] = useState(INITIAL_PRODUCTS[0].name);
  const [orderChannel, setOrderChannel] = useState('Direct Storefront');
  const [orderQty, setOrderQty] = useState('1');
  const [orderRevenue, setOrderRevenue] = useState('');
  const [orderSupplierCost, setOrderSupplierCost] = useState('');
  const [orderShippingCost, setOrderShippingCost] = useState('5.00');
  const [orderRefund, setOrderRefund] = useState('0');
  const [orderTracking, setOrderTracking] = useState('');
  const [orderFulfilment, setOrderFulfilment] = useState<FulfilmentStatus>('Pending');
  const [orderPayStatus, setOrderPayStatus] = useState<'Pending' | 'Paid' | 'Refunded'>('Pending');

  // Ledger Sync Bridge
  const [ledgerEntryType, setLedgerEntryType] = useState<'income' | 'expense'>('expense');
  const [ledgerCategory, setLedgerCategory] = useState('Supplier payments');
  const [ledgerDesc, setLedgerDesc] = useState('');
  const [ledgerAmount, setLedgerAmount] = useState('');
  const [ledgerStatus, setLedgerStatus] = useState<PaymentStatus>('Paid');
  const [ledgerNotice, setLedgerNotice] = useState('');

  const cardClass = darkMode
    ? 'bg-slate-900/90 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const boxClass = darkMode
    ? 'bg-slate-950/70 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputClass = darkMode
    ? 'bg-slate-950 border-slate-700 text-white'
    : 'bg-white border-slate-300 text-slate-900';
  const mutedClass = darkMode ? 'text-slate-400' : 'text-slate-600';

  function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    const cost = parseFloat(prodUnitCost);
    const ship = parseFloat(prodShipping) || 0;
    const sell = parseFloat(prodPrice);
    const fee = parseFloat(prodFeePct) || 0;
    if (!prodName.trim() || Number.isNaN(cost) || Number.isNaN(sell)) return;

    const item: ProductCandidateItem = {
      id: `PRD-${String(products.length + 1).padStart(3, '0')}`,
      name: prodName.trim(),
      niche: prodNiche.trim() || 'General E-commerce',
      sourceUrl: prodUrl.trim() || 'Pending supplier link',
      unitCostMyr: cost,
      shippingEstMyr: ship,
      sellingPriceMyr: sell,
      platformFeePct: fee,
      stage: prodStage,
      notes: prodNotes.trim() || 'Added to research tracker.',
    };
    setProducts((prev) => [item, ...prev]);
    setProdName('');
    setProdUrl('');
    setProdUnitCost('');
    setProdPrice('');
    setProdNotes('');
  }

  function handleUpdateProductStage(id: string, nextStage: ProductStage) {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stage: nextStage } : p)));
  }

  function handleAddSupplier(e: React.FormEvent) {
    e.preventDefault();
    const unit = parseFloat(supUnitCost);
    const ship = parseFloat(supShippingCost) || 0;
    const moq = Math.max(1, parseInt(supMoq, 10) || 1);
    const days = Math.max(1, parseInt(supLeadDays, 10) || 7);
    if (!supName.trim() || Number.isNaN(unit)) return;

    const item: SupplierQuoteItem = {
      id: `SUP-${String(suppliers.length + 1).padStart(3, '0')}`,
      supplierName: supName.trim(),
      productFocus: supFocus.trim() || 'General catalog item',
      platform: supPlatform.trim() || 'Supplier',
      url: supUrl.trim() || 'https://www.aliexpress.com',
      moq,
      unitCostMyr: unit,
      shippingCostMyr: ship,
      leadTimeDays: days,
      paymentTerms: 'Manual quote record',
      status: supStatus,
    };
    setSuppliers((prev) => [item, ...prev]);
    setSupName('');
    setSupFocus('');
    setSupUrl('');
    setSupUnitCost('');
  }

  function handleAddOrder(e: React.FormEvent) {
    e.preventDefault();
    const qty = Math.max(1, parseInt(orderQty, 10) || 1);
    const rev = parseFloat(orderRevenue);
    const supCost = parseFloat(orderSupplierCost) || 0;
    const shipCost = parseFloat(orderShippingCost) || 0;
    const refundAmt = parseFloat(orderRefund) || 0;
    if (!orderRef.trim() || Number.isNaN(rev)) return;

    const newOrder: StoreOrderItem = {
      id: `ORD-${String(orders.length + 1).padStart(3, '0')}`,
      orderRef: orderRef.trim(),
      productName: orderProductName,
      channel: orderChannel.trim() || 'Storefront',
      quantity: qty,
      revenueMyr: rev,
      supplierCostMyr: supCost,
      shippingCostMyr: shipCost,
      refundAmountMyr: refundAmt,
      fulfilmentStatus: orderFulfilment,
      paymentStatus: orderPayStatus,
      trackingNumber: orderTracking.trim() || 'Pending tracking',
      orderDate: '2026-12-11',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setOrderRef('');
    setOrderRevenue('');
    setOrderSupplierCost('');
    setOrderRefund('0');
    setOrderTracking('');
  }

  function handleUpdateOrderFulfilment(id: string, nextStatus: FulfilmentStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, fulfilmentStatus: nextStatus } : o))
    );
  }

  function handleSyncToFinance(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(ledgerAmount);
    if (!ledgerDesc.trim() || Number.isNaN(amt) || amt <= 0) return;

    const record: FinancialRecord = {
      id: `FIN-EC-${Date.now().toString().slice(-4)}`,
      entryType: ledgerEntryType,
      division: 'ecommerce' as BusinessDivision,
      category: ledgerCategory,
      sourcePlatform: 'E-commerce Command',
      referenceCode: `EC-${Date.now().toString().slice(-4)}`,
      description: ledgerDesc.trim(),
      originalCurrency: 'MYR',
      originalAmount: Number(amt.toFixed(2)),
      exchangeRateToMyr: 1.0,
      myrAmount: Number(amt.toFixed(2)),
      paymentStatus: ledgerStatus,
      transactionDate: '2026-12-11',
      actualPaymentDate: ledgerStatus === 'Paid' ? '2026-12-11' : undefined,
    };

    onAddFinancialRecord(record);
    setLedgerDesc('');
    setLedgerAmount('');
    setLedgerNotice(`Recorded ${formatMyr(record.myrAmount)} (${record.paymentStatus}) in Financial Centre.`);
  }

  const orderSummary = useMemo(() => {
    const paidOrderRevenue = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.revenueMyr, 0);
    const pendingOrderRevenue = orders
      .filter((o) => o.paymentStatus === 'Pending')
      .reduce((sum, o) => sum + o.revenueMyr, 0);
    const totalRefunds = orders.reduce((sum, o) => sum + o.refundAmountMyr, 0);
    const netOrderProfit = orders.reduce(
      (sum, o) =>
        sum +
        (o.paymentStatus === 'Refunded' ? 0 : o.revenueMyr) -
        o.supplierCostMyr -
        o.shippingCostMyr -
        o.refundAmountMyr,
      0
    );

    return {
      paidOrderRevenue,
      pendingOrderRevenue,
      totalRefunds,
      netOrderProfit,
    };
  }, [orders]);

  return (
    <div className="space-y-5">
      {/* E-commerce KPIs */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Paid Order Revenue</p>
          <p className="mt-1 text-lg font-bold text-emerald-400">
            {formatMyr(orderSummary.paidOrderRevenue)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Cleared order cash</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Pending Order Revenue</p>
          <p className="mt-1 text-lg font-bold text-amber-400">
            {formatMyr(orderSummary.pendingOrderRevenue)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Awaiting settlement</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Refunds / Returns</p>
          <p className="mt-1 text-lg font-bold text-rose-400">
            {formatMyr(orderSummary.totalRefunds)}
          </p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>Tracked separately</p>
        </div>

        <div className={`rounded-xl border p-4 ${cardClass}`}>
          <p className={`text-xs ${mutedClass}`}>Order Net Margin</p>
          <p className="mt-1 text-lg font-bold">{formatMyr(orderSummary.netOrderProfit)}</p>
          <p className={`mt-1 text-[11px] ${mutedClass}`}>After cost, ship &amp; refunds</p>
        </div>
      </section>

      {/* 5.1 Product Research & Winner Tracker */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleAddProduct} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Product Research &amp; Profit Calculator (MYR)</h3>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Product Name</label>
              <input
                type="text"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="e.g., Mini Ring Light Clip"
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Niche / Category</label>
              <input
                type="text"
                value={prodNiche}
                onChange={(e) => setProdNiche(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Unit Cost (RM)</label>
              <input
                type="number"
                step="0.01"
                value={prodUnitCost}
                onChange={(e) => setProdUnitCost(e.target.value)}
                placeholder="12.00"
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              />
            </div>
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Est. Ship (RM)</label>
              <input
                type="number"
                step="0.01"
                value={prodShipping}
                onChange={(e) => setProdShipping(e.target.value)}
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              />
            </div>
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Sell Price (RM)</label>
              <input
                type="number"
                step="0.01"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                placeholder="39.00"
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              />
            </div>
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Fee %</label>
              <input
                type="number"
                step="0.5"
                value={prodFeePct}
                onChange={(e) => setProdFeePct(e.target.value)}
                className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Stage</label>
              <select
                value={prodStage}
                onChange={(e) => setProdStage(e.target.value as ProductStage)}
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              >
                <option value="Researching">Researching</option>
                <option value="Testing">Testing</option>
                <option value="Winner">Winner</option>
                <option value="Paused">Paused</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div>
              <label className={`block text-xs mb-1 ${mutedClass}`}>Source URL</label>
              <input
                type="text"
                value={prodUrl}
                onChange={(e) => setProdUrl(e.target.value)}
                placeholder="https://..."
                className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs mb-1 ${mutedClass}`}>Research Notes</label>
            <input
              type="text"
              value={prodNotes}
              onChange={(e) => setProdNotes(e.target.value)}
              placeholder="Competitor angles, shipping speed, or hook notes"
              className={`w-full rounded-lg border px-3 py-2 text-xs ${inputClass}`}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Add Product Candidate
          </button>
        </form>

        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Tracked Products ({products.length})</h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {products.map((p) => {
              const estProfit = calcEstimatedUnitProfit(p);
              return (
                <div key={p.id} className={`rounded-lg border p-3 text-xs space-y-1.5 ${boxClass}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className={mutedClass}>
                        {p.niche} · Sell {formatMyr(p.sellingPriceMyr)} · Cost{' '}
                        {formatMyr(p.unitCostMyr)} + Ship {formatMyr(p.shippingEstMyr)}
                      </p>
                    </div>
                    <select
                      value={p.stage}
                      onChange={(e) =>
                        handleUpdateProductStage(p.id, e.target.value as ProductStage)
                      }
                      aria-label={`Stage for ${p.name}`}
                      className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                    >
                      <option value="Researching">Researching</option>
                      <option value="Testing">Testing</option>
                      <option value="Winner">Winner</option>
                      <option value="Paused">Paused</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                  <p className="font-semibold text-emerald-400">
                    Est. Net Profit / Unit: {formatMyr(estProfit)}
                  </p>
                  <p className={mutedClass}>{p.notes}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5.2 Suppliers & Quotes + 5.3 Orders & Fulfilment */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Suppliers &amp; Quotes ({suppliers.length})</h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {suppliers.map((s) => (
              <div key={s.id} className={`rounded-lg border p-2.5 text-xs ${boxClass}`}>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">
                    {s.supplierName} · <span className="text-emerald-400">{s.status}</span>
                  </p>
                  <span className="font-semibold">{formatMyr(s.unitCostMyr)}/unit</span>
                </div>
                <p className={mutedClass}>
                  Item: {s.productFocus} · {s.platform} · Ship {formatMyr(s.shippingCostMyr)} ·
                  MOQ {s.moq} · ~{s.leadTimeDays}d
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddSupplier} className="space-y-2 pt-2 border-t border-slate-800/60">
            <p className="text-xs font-semibold">Log Supplier Quote</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                placeholder="Supplier name"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="text"
                value={supFocus}
                onChange={(e) => setSupFocus(e.target.value)}
                placeholder="Product focus"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                step="0.01"
                value={supUnitCost}
                onChange={(e) => setSupUnitCost(e.target.value)}
                placeholder="Unit RM"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="number"
                step="0.01"
                value={supShippingCost}
                onChange={(e) => setSupShippingCost(e.target.value)}
                placeholder="Ship RM"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <select
                value={supStatus}
                onChange={(e) => setSupStatus(e.target.value as SupplierStatus)}
                className={`rounded-lg border px-2 py-1.5 text-xs ${inputClass}`}
              >
                <option value="Quoted">Quoted</option>
                <option value="Sample ordered">Sample ordered</option>
                <option value="Approved">Approved</option>
                <option value="Backup">Backup</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-slate-950"
            >
              Save Supplier Quote
            </button>
          </form>
        </div>

        {/* Orders & Fulfilment */}
        <div className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
          <h3 className="text-sm font-bold">Orders &amp; Fulfilment ({orders.length})</h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {orders.map((o) => {
              const orderProfit =
                (o.paymentStatus === 'Refunded' ? 0 : o.revenueMyr) -
                o.supplierCostMyr -
                o.shippingCostMyr -
                o.refundAmountMyr;
              return (
                <div key={o.id} className={`rounded-lg border p-2.5 text-xs space-y-1.5 ${boxClass}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {o.orderRef} — {o.productName} ({o.quantity}x)
                      </p>
                      <p className={mutedClass}>
                        {o.channel} · Pay: {o.paymentStatus} · Track: {o.trackingNumber}
                      </p>
                    </div>
                    <select
                      value={o.fulfilmentStatus}
                      onChange={(e) =>
                        handleUpdateOrderFulfilment(o.id, e.target.value as FulfilmentStatus)
                      }
                      aria-label={`Fulfilment status for ${o.orderRef}`}
                      className={`rounded border px-2 py-1 text-[11px] ${inputClass}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Ordered from supplier">Ordered from supplier</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Returned">Returned</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={mutedClass}>
                      Rev {formatMyr(o.revenueMyr)} · Refund {formatMyr(o.refundAmountMyr)}
                    </span>
                    <span className="font-semibold text-emerald-400">
                      Net: {formatMyr(orderProfit)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddOrder} className="space-y-2 pt-2 border-t border-slate-800/60">
            <p className="text-xs font-semibold">Add Store Order</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="Order # (e.g. #1048)"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <select
                value={orderProductName}
                onChange={(e) => setOrderProductName(e.target.value)}
                className={`rounded-lg border px-2 py-1.5 text-xs ${inputClass}`}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                value={orderQty}
                onChange={(e) => setOrderQty(e.target.value)}
                placeholder="Qty"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="number"
                step="0.01"
                value={orderRevenue}
                onChange={(e) => setOrderRevenue(e.target.value)}
                placeholder="Revenue RM"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
              <input
                type="number"
                step="0.01"
                value={orderSupplierCost}
                onChange={(e) => setOrderSupplierCost(e.target.value)}
                placeholder="Supplier RM"
                className={`rounded-lg border px-2.5 py-1.5 text-xs ${inputClass}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={orderFulfilment}
                onChange={(e) => setOrderFulfilment(e.target.value as FulfilmentStatus)}
                className={`rounded-lg border px-2 py-1.5 text-xs ${inputClass}`}
              >
                <option value="Pending">Pending</option>
                <option value="Ordered from supplier">Ordered from supplier</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Returned">Returned</option>
                <option value="Refunded">Refunded</option>
              </select>
              <select
                value={orderPayStatus}
                onChange={(e) =>
                  setOrderPayStatus(e.target.value as 'Pending' | 'Paid' | 'Refunded')
                }
                className={`rounded-lg border px-2 py-1.5 text-xs ${inputClass}`}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-500 py-1.5 text-xs font-semibold text-slate-950"
            >
              Record Order
            </button>
          </form>
        </div>
      </section>

      {/* Sync E-commerce Entry to Shared Financial Centre */}
      <form onSubmit={handleSyncToFinance} className={`rounded-xl border p-4 space-y-3 ${cardClass}`}>
        <h3 className="text-sm font-bold">Send E-commerce Income / Expense to Financial Centre (MYR)</h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <select
            value={ledgerEntryType}
            onChange={(e) => {
              const next = e.target.value as 'income' | 'expense';
              setLedgerEntryType(next);
              setLedgerCategory(next === 'income' ? 'Product sales' : 'Supplier payments');
            }}
            className={`rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <select
            value={ledgerCategory}
            onChange={(e) => setLedgerCategory(e.target.value)}
            className={`rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
          >
            {ledgerEntryType === 'income' ? (
              <>
                <option value="Product sales">Product sales</option>
                <option value="Dropshipping">Dropshipping</option>
                <option value="Other business income">Other business income</option>
              </>
            ) : (
              <>
                <option value="Supplier payments">Supplier payments</option>
                <option value="Product sourcing">Product sourcing</option>
                <option value="Shipping">Shipping</option>
                <option value="Refunds">Refunds</option>
                <option value="Returns">Returns</option>
              </>
            )}
          </select>

          <input
            type="text"
            value={ledgerDesc}
            onChange={(e) => setLedgerDesc(e.target.value)}
            placeholder="Description"
            className={`rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
          />

          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              value={ledgerAmount}
              onChange={(e) => setLedgerAmount(e.target.value)}
              placeholder="Amount RM"
              className={`w-full rounded-lg border px-2.5 py-2 text-xs ${inputClass}`}
            />
            <select
              value={ledgerStatus}
              onChange={(e) => setLedgerStatus(e.target.value as PaymentStatus)}
              className={`rounded-lg border px-2 py-2 text-xs ${inputClass}`}
            >
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
        >
          Sync to Financial Centre
        </button>
        {ledgerNotice && (
          <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-400">
            {ledgerNotice}
          </p>
        )}
      </form>
    </div>
  );
};
