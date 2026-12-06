import { LayoutHr } from "@/layouts";
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  LoadingOverlay,
  Modal,
  ScrollArea,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip,
} from "@mantine/core";
import { useForm, isNotEmpty } from "@mantine/form";
import { showNotification } from "@mantine/notifications";
import {
  IconCash,
  IconEdit,
  IconEye,
  IconPrinter,
  IconRefresh,
  IconSearch,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  StyledSelect,
  StyledTextInput,
  StyledTextarea,
} from "@/shared/components";

import { useAppSelector } from "@/redux/hooks";
import axios from "@/config/axios";

/* -------------------------------------------------------------------------- */
/*  Theme                                                                     */
/* -------------------------------------------------------------------------- */
const FURNITURE_PRIMARY = "#6D4C41";
const FURNITURE_PRIMARY_LIGHT = "#8D6E63";
const FURNITURE_PRIMARY_DARK = "#4E342E";

/* -------------------------------------------------------------------------- */
/*  Shop info (printed in the invoice header)                                 */
/* -------------------------------------------------------------------------- */
const SHOP_NAME = "রিসা পোল্ট্রি";
const SHOP_OWNER = "Furniture Mill";
const SHOP_MOBILE = "01990-499875";
const SHOP_MANAGER_MOBILE = "01903-386487";
const SHOP_ADDRESS = "আড়াইওড়া, বিদ্যাসাগরপাড়, আদর্শ সদর, কুমিল্লা।";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */
type PayMethod = "CASH" | "BKASH" | "NAGAD" | "BANK";
type BuyerType = "PARTY" | "LOCAL" | "MARKET";

interface SaleFormValues {
  partyId: string;
  buyerType: BuyerType;
  productId: string;
  quantity: number | "";
  unit: string;
  rate: number | "";

  discountAmount: number | "";

  received: number | "";
  paymentMethod: PayMethod;
  paymentDate: string;
  reference: string;

  soldAt: string;
  note: string;
}

interface PaymentFormValues {
  amount: number | "";
  discountAmount: number | "";
  method: PayMethod;
  paidAt: string;
  reference: string;
  note: string;
}

interface Party {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
  reference?: string | null; // ✅ used in this page
}

interface Product {
  id: number;
  name: string;
  category: string;
}

interface SalePayment {
  id: number;
  amount: string | number;
  discountAmount?: string | number;
  method: PayMethod;
  type: "PARTIAL" | "FULL";
  paidAt: string;
  reference?: string | null;
  note?: string | null;
}

interface Sale {
  id: number;
  saleNo: string;
  buyerType: BuyerType;
  partyId: number;
  party?: {
    id: number;
    name: string;
    phone?: string;
    reference?: string | null;
  };
  productId: number;
  product?: { id: number; name: string; category: string };
  quantity: string | number;
  unit?: string | null;
  rate: string | number;
  amount: string | number;

  discountAmount: string | number;
  netAmount: string | number;

  received: string | number;
  due: string | number;
  soldAt: string;
  note?: string | null;
  payments?: SalePayment[];
}

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */
const METHOD_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "BANK", label: "Bank Transfer" },
];

const BUYER_TYPE_OPTIONS = [
  { value: "PARTY", label: "পার্টি (Wholesale)" },
  { value: "LOCAL", label: "লোকাল (Local)" },
  { value: "MARKET", label: "মার্কেট (Market/Arot)" },
];

const BUYER_TYPE_LABEL: Record<BuyerType, string> = {
  PARTY: "পার্টি (Wholesale)",
  LOCAL: "লোকাল (Local)",
  MARKET: "মার্কেট (Market/Arot)",
};

const UNIT_OPTIONS = [
  { value: "kg", label: "kg" },
  { value: "piece", label: "piece" },
  { value: "dozen", label: "dozen" },
];

const PAGE_SIZE_OPTIONS = [
  { value: "10", label: "10 / page" },
  { value: "20", label: "20 / page" },
  { value: "50", label: "50 / page" },
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */
const toNumber = (v: any): number => {
  if (v === "" || v === undefined || v === null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const formatMoney = (v: any): string =>
  toNumber(v).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (v?: string): string => {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
};

const todayISO = (): string => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const toISO = (d: Date | null): string | undefined => {
  if (!d) return undefined;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const unwrapArray = <T,>(raw: any): T[] => {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.data?.data)) return raw.data.data;
  return [];
};

/* -------------------------------------------------------------------------- */
/*  Reference filter — this page only works with "Shanzid" reference parties  */
/* -------------------------------------------------------------------------- */
const SHANZID_REFERENCE = "shanzid"; // compared case-insensitively

const isShanzidRef = (ref?: string | null): boolean =>
  (ref?.trim() || "").toLowerCase() === SHANZID_REFERENCE;

/* -------------------------------------------------------------------------- */
/*  Validators                                                                */
/* -------------------------------------------------------------------------- */
const numValidator = (v: any) =>
  v === "" || v === undefined || v === null
    ? "Required"
    : !Number.isFinite(Number(v)) || Number(v) <= 0
      ? "Must be > 0"
      : null;

const optionalNum = (v: any) => {
  if (v === "" || v === undefined || v === null) return null;
  return !Number.isFinite(Number(v)) || Number(v) < 0 ? "Must be ≥ 0" : null;
};

const createValidator = {
  partyId: isNotEmpty("পার্টি নির্বাচন করুন"),
  productId: isNotEmpty("প্রোডাক্ট নির্বাচন করুন"),
  quantity: numValidator,
  rate: numValidator,
  discountAmount: optionalNum,
  received: optionalNum,
  paymentMethod: isNotEmpty("Payment method required"),
  paymentDate: (v: any) => (!v ? "Date required" : null),
  soldAt: (v: any) => (!v ? "Date required" : null),
};

const paymentValidator = {
  amount: numValidator,
  discountAmount: optionalNum,
  method: isNotEmpty("Method required"),
  paidAt: (v: any) => (!v ? "Date required" : null),
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */
const SaleEntry = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  const [sales, setSales] = useState<Sale[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  /* Filters */
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [partyFilter, setPartyFilter] = useState<string | null>("");
  const [productFilter, setProductFilter] = useState<string | null>("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  /* Modals */
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Sale | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Sale | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [payOpen, setPayOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<Sale | null>(null);
  const [payLoading, setPayLoading] = useState(false);

  /* View / Invoice */
  const [viewOpen, setViewOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<Sale | null>(null);

  /* ✅ Full party detail for the invoice (includes address + reference) */
  const [viewParty, setViewParty] = useState<Party | null>(null);
  const [viewPartyLoading, setViewPartyLoading] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  Forms                                                             */
  /* ------------------------------------------------------------------ */
  const form = useForm<SaleFormValues>({
    initialValues: {
      partyId: "",
      buyerType: "PARTY",
      productId: "",
      quantity: "",
      unit: "kg",
      rate: "",
      discountAmount: "",
      received: "",
      paymentMethod: "CASH",
      paymentDate: todayISO(),
      reference: "",
      soldAt: todayISO(),
      note: "",
    },
    validate: createValidator,
  });

  const editForm = useForm<SaleFormValues>({
    initialValues: {
      partyId: "",
      buyerType: "PARTY",
      productId: "",
      quantity: "",
      unit: "kg",
      rate: "",
      discountAmount: "",
      received: "",
      paymentMethod: "CASH",
      paymentDate: todayISO(),
      reference: "",
      soldAt: todayISO(),
      note: "",
    },
    validate: createValidator,
  });

  const payForm = useForm<PaymentFormValues>({
    initialValues: {
      amount: "",
      discountAmount: "",
      method: "CASH",
      paidAt: todayISO(),
      reference: "",
      note: "",
    },
    validate: paymentValidator,
  });

  /* ------------------------------------------------------------------ */
  /*  Live totals — create form                                         */
  /* ------------------------------------------------------------------ */
  const liveTotals = useMemo(() => {
    const v = form.values;
    const amount = toNumber(v.quantity) * toNumber(v.rate);
    const discountAmount = toNumber(v.discountAmount);
    const netAmount = Math.max(0, amount - discountAmount);
    const received = toNumber(v.received);
    const due = netAmount - received;

    return { amount, discountAmount, netAmount, received, due };
  }, [form.values]);

  /* ------------------------------------------------------------------ */
  /*  Live totals — Add Payment modal                                   */
  /* ------------------------------------------------------------------ */
  const payLiveTotals = useMemo(() => {
    if (!payTarget) {
      return {
        oldNetAmount: 0,
        extraDiscount: 0,
        newNetAmount: 0,
        payAmount: 0,
        newReceivedTotal: 0,
        newDue: 0,
        overpay: false,
      };
    }

    // ✅ Fallback: netAmount যদি 0/undefined হয়, gross amount - existing discount থেকে হিসাব করো
    const grossAmount = toNumber(payTarget.amount);
    const existingDiscount = toNumber(payTarget.discountAmount);
    const rawNetAmount = toNumber(payTarget.netAmount);
    const oldNetAmount =
      rawNetAmount > 0
        ? rawNetAmount
        : Math.max(0, grossAmount - existingDiscount);

    const oldReceived = toNumber(payTarget.received);
    const extraDiscount = toNumber(payForm.values.discountAmount);
    const payAmount = toNumber(payForm.values.amount);

    const newNetAmount = Math.max(0, oldNetAmount - extraDiscount);
    const newReceivedTotal = oldReceived + payAmount;
    const newDue = newNetAmount - newReceivedTotal;

    return {
      oldNetAmount,
      extraDiscount,
      newNetAmount,
      payAmount,
      newReceivedTotal,
      newDue,
      overpay: newReceivedTotal > newNetAmount,
    };
  }, [payTarget, payForm.values]);

  /* ------------------------------------------------------------------ */
  /*  Debounce search                                                   */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [fromDate, toDate, partyFilter, productFilter, limit]);

  /* ------------------------------------------------------------------ */
  /*  Fetch masters                                                     */
  /* ------------------------------------------------------------------ */
  const fetchMasters = useCallback(async () => {
    try {
      const [pRes, prRes] = await Promise.all([
        axios.get("/party"),
        axios.get("/product"),
      ]);
      setParties(unwrapArray<Party>(pRes?.data));
      setProducts(unwrapArray<Product>(prRes?.data));
    } catch (err: any) {
      console.error("Failed to load masters:", err);
    }
  }, []);

  useEffect(() => {
    fetchMasters();
  }, [fetchMasters]);

  /* ------------------------------------------------------------------ */
  /*  Fetch sales                                                       */
  /* ------------------------------------------------------------------ */
  const fetchSales = useCallback(async () => {
    setListLoading(true);
    try {
      // ✅ Backend filters by party reference; frontend filter stays as a safety net
      const params: Record<string, string> = { reference: SHANZID_REFERENCE };
      if (fromDate) params.from = toISO(fromDate)!;
      if (toDate) params.to = toISO(toDate)!;
      if (partyFilter) params.partyId = partyFilter;
      if (productFilter) params.productId = productFilter;

      const res = await axios.get("/sale", { params });
      setSales(unwrapArray<Sale>(res?.data));
    } catch (err: any) {
      console.error("Failed to fetch sales:", err);
      showNotification({
        title: "সেল লোড ব্যর্থ",
        message: err?.response?.data?.message || "লিস্ট লোড করা যায়নি।",
        color: "red",
      });
    } finally {
      setListLoading(false);
    }
  }, [fromDate, toDate, partyFilter, productFilter]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  /* ------------------------------------------------------------------ */
  /*  Create                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = async (values: SaleFormValues) => {
    setLoading(true);
    try {
      const payload = {
        partyId: Number(values.partyId),
        buyerType: values.buyerType,
        productId: Number(values.productId),
        quantity: toNumber(values.quantity),
        unit: values.unit || undefined,
        rate: toNumber(values.rate),
        discountAmount: toNumber(values.discountAmount),
        received: toNumber(values.received),
        paymentMethod: values.paymentMethod,
        paymentDate: values.paymentDate,
        reference: values.reference?.trim() || undefined,
        soldAt: values.soldAt,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.post("/sale", payload);
      if (res.status === 200 || res.status === 201) {
        const created = res?.data?.data ?? res?.data ?? {};
        showNotification({
          title: "সেল তৈরি হয়েছে",
          message: `${created?.saleNo ?? ""} — ৳${formatMoney(
            created?.netAmount ?? payload.quantity * payload.rate,
          )} রেকর্ড হয়েছে।`,
          color: "green",
        });
        form.reset();
        fetchSales();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "সেল তৈরি ব্যর্থ",
        message: serverMsg || err?.message || "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Edit                                                              */
  /* ------------------------------------------------------------------ */
  const openEdit = (s: Sale) => {
    setEditTarget(s);
    editForm.setValues({
      partyId: String(s.partyId),
      buyerType: s.buyerType,
      productId: String(s.productId),
      quantity: toNumber(s.quantity),
      unit: s.unit ?? "kg",
      rate: toNumber(s.rate),
      discountAmount: toNumber(s.discountAmount),
      received: toNumber(s.received),
      paymentMethod: "CASH",
      paymentDate: todayISO(),
      reference: "",
      soldAt: s.soldAt.slice(0, 10),
      note: s.note ?? "",
    });
    editForm.resetDirty();
    setEditOpen(true);
  };

  const handleUpdate = async (values: SaleFormValues) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload = {
        partyId: Number(values.partyId),
        buyerType: values.buyerType,
        productId: Number(values.productId),
        quantity: toNumber(values.quantity),
        unit: values.unit || undefined,
        rate: toNumber(values.rate),
        discountAmount: toNumber(values.discountAmount),
        soldAt: values.soldAt,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.patch(`/sale/${editTarget.id}`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "সেল আপডেট হয়েছে",
          message: `${editTarget.saleNo} আপডেট হয়েছে।`,
          color: "green",
        });
        setEditOpen(false);
        setEditTarget(null);
        fetchSales();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "আপডেট ব্যর্থ",
        message: serverMsg || err?.message || "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setEditLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Delete                                                            */
  /* ------------------------------------------------------------------ */
  const openDelete = (s: Sale) => {
    setDeleteTarget(s);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.delete(`/sale/${deleteTarget.id}`);
      if (res.status === 200 || res.status === 204) {
        showNotification({
          title: "সেল ডিলিট হয়েছে",
          message: `${deleteTarget.saleNo} মুছে ফেলা হয়েছে।`,
          color: "green",
        });
        setDeleteOpen(false);
        setDeleteTarget(null);
        fetchSales();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "ডিলিট ব্যর্থ",
        message: serverMsg || err?.message || "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Add payment                                                       */
  /* ------------------------------------------------------------------ */
  const openPay = (s: Sale) => {
    setPayTarget(s);
    payForm.setValues({
      amount: toNumber(s.due),
      discountAmount: "",
      method: "CASH",
      paidAt: todayISO(),
      reference: "",
      note: "",
    });
    payForm.resetDirty();
    setPayOpen(true);
  };

  const handleAddPayment = async (values: PaymentFormValues) => {
    if (!payTarget) return;

    if (payLiveTotals.overpay) {
      showNotification({
        title: "Overpayment",
        message: `New received (৳${formatMoney(
          payLiveTotals.newReceivedTotal,
        )}) exceeds new net amount (৳${formatMoney(
          payLiveTotals.newNetAmount,
        )}).`,
        color: "red",
      });
      return;
    }

    setPayLoading(true);
    try {
      const payload = {
        amount: toNumber(values.amount),
        discountAmount: toNumber(values.discountAmount),
        method: values.method,
        paidAt: values.paidAt,
        reference: values.reference?.trim() || undefined,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.post(`/sale/${payTarget.id}/payment`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "পেমেন্ট যোগ হয়েছে",
          message: `৳${formatMoney(payload.amount)} রেকর্ড হয়েছে ${payTarget.saleNo} এর জন্য।${payload.discountAmount > 0
              ? ` Discount ৳${formatMoney(payload.discountAmount)} applied.`
              : ""
            }`,
          color: "green",
        });
        setPayOpen(false);
        setPayTarget(null);
        fetchSales();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "পেমেন্ট ব্যর্থ",
        message: serverMsg || err?.message || "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setPayLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  View / Print                                                      */
  /* ------------------------------------------------------------------ */
  const fetchPartyForView = useCallback(async (partyId: number) => {
    setViewPartyLoading(true);
    try {
      const res = await axios.get(`/party/${partyId}`);
      const raw = res?.data;
      const data = raw?.data ?? raw;
      setViewParty((data as Party) ?? null);
    } catch (err) {
      // silent fallback — the invoice will show "—" for address
      setViewParty(null);
    } finally {
      setViewPartyLoading(false);
    }
  }, []);

  const openView = (s: Sale) => {
    setViewTarget(s);
    setViewOpen(true);
    // ✅ fetch full party (includes address + reference) for the invoice
    if (s.partyId) {
      fetchPartyForView(s.partyId);
    } else {
      setViewParty(null);
    }
  };

  const handlePrintInvoice = () => {
    if (typeof window === "undefined") return;
    window.print();
  };

  /* ------------------------------------------------------------------ */
  /*  ✅ Party reference lookup (sale row → party master fallback)       */
  /* ------------------------------------------------------------------ */
  const getPartyRef = useCallback(
    (s: Sale): string =>
      s.party?.reference?.trim() ||
      parties.find((p) => p.id === s.partyId)?.reference?.trim() ||
      "",
    [parties],
  );

  /* ------------------------------------------------------------------ */
  /*  ✅ Only sales whose party reference is "Shanzid"                   */
  /* ------------------------------------------------------------------ */
  const shanzidSales = useMemo(
    () => sales.filter((s) => isShanzidRef(getPartyRef(s))),
    [sales, getPartyRef],
  );

  /* ------------------------------------------------------------------ */
  /*  Filtered (search on top of Shanzid-only list)                     */
  /* ------------------------------------------------------------------ */
  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return shanzidSales;
    return shanzidSales.filter((s) =>
      [
        s.saleNo,
        s.party?.name,
        s.product?.name,
        s.note,
        // ✅ search by party reference too
        getPartyRef(s),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [shanzidSales, debouncedSearch, getPartyRef]);

  /* ------------------------------------------------------------------ */
  /*  Totals                                                            */
  /* ------------------------------------------------------------------ */
  const totals = useMemo(() => {
    let amount = 0,
      discountTotal = 0,
      netAmount = 0,
      received = 0,
      due = 0;
    for (const s of filtered) {
      amount += toNumber(s.amount);
      discountTotal += toNumber(s.discountAmount);
      netAmount += toNumber(s.netAmount);
      received += toNumber(s.received);
      due += toNumber(s.due);
    }
    return {
      amount,
      discountTotal,
      netAmount,
      received,
      due,
      count: filtered.length,
    };
  }, [filtered]);

  /* ------------------------------------------------------------------ */
  /*  Pagination                                                        */
  /* ------------------------------------------------------------------ */
  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * limit, safePage * limit);

  const clearFilters = () => {
    setFromDate(null);
    setToDate(null);
    setPartyFilter("");
    setProductFilter("");
    setSearch("");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    fromDate || toDate || partyFilter || productFilter || search.trim(),
  );

  /* ✅ Party dropdown — only Shanzid reference parties */
  const partyOptions = useMemo(
    () =>
      parties
        .filter((p) => isShanzidRef(p.reference))
        .map((p) => {
          const ref = p.reference?.trim();
          return {
            value: String(p.id),
            label: ref ? `${p.name} — REF: ${ref}` : p.name,
          };
        }),
    [parties],
  );

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: String(p.id),
        label: `${p.name} (${p.category})`,
      })),
    [products],
  );

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <LayoutHr both>
      {/* Print styles — A4 portrait, high-contrast for B&W printers */}

      <style jsx global>{`
  @import url("https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@500;600;700;800;900&display=swap");

  /* Screen + print: bold invoice amounts */
  #printable-sale-invoice td[style*="text-align: right"] {
    color: #000 !important;
    font-weight: 900 !important;
    white-space: nowrap;
    word-break: normal;
  }

  #printable-sale-invoice .stmt-summary > div > :last-child {
    color: #000 !important;
    font-weight: 900 !important;
    white-space: nowrap;
  }

  @media print {
    @page {
      size: A4 portrait;
      margin: 10mm;
    }

    html,
    body {
      width: auto !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      background: #fff !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    #__next {
      display: none !important;
    }

    .mantine-Modal-root,
    .mantine-Modal-inner,
    .mantine-Modal-modal,
    .mantine-Modal-content,
    .mantine-Modal-body {
      position: static !important;
      display: block !important;
      width: 100% !important;
      max-width: none !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      transform: none !important;
      box-shadow: none !important;
      border: 0 !important;
      overflow: visible !important;
      background: #fff !important;
    }

    .mantine-Modal-overlay,
    .mantine-Modal-header,
    .mantine-Modal-title,
    .mantine-Modal-close,
    .no-print,
    .no-print * {
      display: none !important;
    }

    /* BASE: PURE BLACK */
    #printable-sale-invoice {
      position: static !important;
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #fff !important;
      color: #000 !important;
      box-sizing: border-box !important;
      font-family: "Noto Sans Bengali", "Kalpurush",
        "SolaimanLipi", Arial, sans-serif !important;
      font-size: 14px !important;
      line-height: 1.5 !important;
      font-weight: 700 !important;
    }

    #printable-sale-invoice,
    #printable-sale-invoice * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 700 !important;
      text-shadow: none !important;
      opacity: 1 !important;
    }

    /* HEADER */
    #printable-sale-invoice .stmt-header {
      border-bottom: 4px solid #000 !important;
      padding-bottom: 8px !important;
      margin-bottom: 12px !important;
    }

    #printable-sale-invoice .stmt-shop-name {
      font-size: 30px !important;
      font-weight: 900 !important;
      -webkit-text-stroke: 0.5px #000 !important;
    }

    /* PARTY BOX */
    #printable-sale-invoice .stmt-party-box {
      background: #fff !important;
      border: 3px solid #000 !important;
      border-radius: 0 !important;
      padding: 8px 12px !important;
      margin-bottom: 12px !important;
    }

    #printable-sale-invoice .stmt-party-box * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 800 !important;
    }

    /* TABLE BOXES */
    #printable-sale-invoice .stmt-ledger-box,
    #printable-sale-invoice .stmt-box {
      border: 3px solid #000 !important;
      border-radius: 0 !important;
      margin-bottom: 12px !important;
    }

    #printable-sale-invoice .stmt-section {
      margin-bottom: 12px !important;
    }

    /* TABLE */
    #printable-sale-invoice table {
      width: 100% !important;
      border-collapse: collapse !important;
      table-layout: auto !important;
      font-size: 13.5px !important;
    }

    #printable-sale-invoice th,
    #printable-sale-invoice td {
      background: #fff !important;
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      border: 1.5px solid #000 !important;
      padding: 5px 7px !important;
      font-weight: 800 !important;
      word-break: break-word;
    }

    /* TABLE HEADER: BLACK + WHITE */
    #printable-sale-invoice thead th {
      background: #000 !important;
      color: #fff !important;
      -webkit-text-fill-color: #fff !important;
      font-weight: 900 !important;
      font-size: 14px !important;
      -webkit-text-stroke: 0.3px #fff !important;
    }

    /* AMOUNT CELLS: EXTRA BOLD */
    #printable-sale-invoice td[style*="text-align: right"] {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 900 !important;
      font-size: 14.5px !important;
      white-space: nowrap !important;
      word-break: normal !important;
      padding-left: 10px !important;
      padding-right: 10px !important;
      -webkit-text-stroke: 0.25px #000 !important;
    }

    /* SUMMARY */
    #printable-sale-invoice .stmt-summary {
      min-width: 280px !important;
      margin-top: 8px !important;
    }

    #printable-sale-invoice .stmt-summary * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-size: 14px !important;
      opacity: 1 !important;
    }

    #printable-sale-invoice .stmt-sum-row {
      background: #fff !important;
      border-bottom: 1.5px solid #000 !important;
      padding: 5px 4px !important;
    }

    #printable-sale-invoice .stmt-sum-row * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 800 !important;
    }

    #printable-sale-invoice .stmt-sum-row > :last-child {
      font-weight: 900 !important;
      white-space: nowrap !important;
      padding-left: 12px !important;
      -webkit-text-stroke: 0.3px #000 !important;
    }

    /* GRAND TOTAL */
    #printable-sale-invoice .stmt-sum-grand {
      background: #fff !important;
      border-top: 3px solid #000 !important;
      border-bottom: 4px solid #000 !important;
      padding: 8px 4px !important;
    }

    #printable-sale-invoice .stmt-sum-grand,
    #printable-sale-invoice .stmt-sum-grand * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-size: 17px !important;
      font-weight: 900 !important;
      -webkit-text-stroke: 0.4px #000 !important;
    }

    /* DUE ROW: DEEP BLACK BACKGROUND + WHITE TEXT */
    #printable-sale-invoice .stmt-sum-due {
      background: #000 !important;
      border: 3px solid #000 !important;
      padding: 9px 10px !important;
      margin-top: 8px !important;
    }

    #printable-sale-invoice .stmt-sum-due,
    #printable-sale-invoice .stmt-sum-due * {
      background: #000 !important;
      color: #fff !important;
      -webkit-text-fill-color: #fff !important;
      font-size: 18px !important;
      font-weight: 900 !important;
      opacity: 1 !important;
      -webkit-text-stroke: 0.3px #fff !important;
    }

    #printable-sale-invoice .stmt-sum-due > :last-child {
      white-space: nowrap !important;
      padding-left: 12px !important;
    }

    /* FOOTER */
    #printable-sale-invoice .stmt-footer {
      margin-top: 18px !important;
      padding-top: 8px !important;
      border-top: 2px dashed #000 !important;
    }

    #printable-sale-invoice .stmt-footer * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 800 !important;
    }

    /* PAGE BREAK */
    tr,
    td,
    th {
      page-break-inside: avoid !important;
    }

    thead {
      display: table-header-group !important;
    }

    tfoot {
      display: table-row-group !important;
    }
  }
`}</style>


      <Title order={2}>সেল এন্ট্রি</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? "inherit" : "gray"} mb={16}>
          কাস্টমারকে বিক্রি রেকর্ড করুন — পার্টি, প্রোডাক্ট, ডিসকাউন্ট ও পেমেন্ট এক সাথে।
        </Text>
      </Box>

      {/* Create Form */}
      <Card p={16} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <LoadingOverlay visible={loading} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={4}>
              <StyledSelect
                label="পার্টি"
                placeholder="পার্টি নির্বাচন করুন"
                required
                searchable
                data={partyOptions}
                {...form.getInputProps("partyId")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledSelect
                label="বায়ার টাইপ"
                data={BUYER_TYPE_OPTIONS}
                {...form.getInputProps("buyerType")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="সেল তারিখ"
                type="date"
                required
                {...form.getInputProps("soldAt")}
              />
            </Grid.Col>
          </Grid>

          <Grid mt="sm">
            <Grid.Col span={4}>
              <StyledSelect
                label="প্রোডাক্ট"
                placeholder="প্রোডাক্ট নির্বাচন করুন"
                required
                searchable
                data={productOptions}
                {...form.getInputProps("productId")}
              />
            </Grid.Col>
            <Grid.Col span={2}>
              <StyledTextInput
                label="পরিমাণ"
                type="number"
                step="0.01"
                required
                {...form.getInputProps("quantity")}
              />
            </Grid.Col>
            <Grid.Col span={2}>
              <StyledSelect
                label="ইউনিট"
                data={UNIT_OPTIONS}
                {...form.getInputProps("unit")}
              />
            </Grid.Col>
            <Grid.Col span={2}>
              <StyledTextInput
                label="রেট"
                type="number"
                step="0.01"
                required
                {...form.getInputProps("rate")}
              />
            </Grid.Col>
            <Grid.Col span={2}>
              <StyledTextInput
                label="মোট (Gross)"
                value={formatMoney(liveTotals.amount)}
                readOnly
                styles={{ input: { fontWeight: 600, color: FURNITURE_PRIMARY } }}
              />
            </Grid.Col>
          </Grid>

          <Divider my="md" label="ডিসকাউন্ট (ঐচ্ছিক)" labelPosition="left" />
          <Grid>
            <Grid.Col span={4}>
              <StyledTextInput
                label="ডিসকাউন্ট (৳)"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("discountAmount")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="ডিসকাউন্ট"
                value={`৳ ${formatMoney(liveTotals.discountAmount)}`}
                readOnly
                styles={{ input: { fontWeight: 600, color: "#C62828" } }}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="নেট (Net)"
                value={formatMoney(liveTotals.netAmount)}
                readOnly
                styles={{ input: { fontWeight: 600, color: FURNITURE_PRIMARY } }}
              />
            </Grid.Col>
          </Grid>

          <Divider my="md" label="পেমেন্ট (ঐচ্ছিক)" labelPosition="left" />
          <Grid>
            <Grid.Col span={3}>
              <StyledTextInput
                label="পেয়েছি"
                type="number"
                step="0.01"
                {...form.getInputProps("received")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledSelect
                label="পেমেন্ট মেথড"
                data={METHOD_OPTIONS}
                {...form.getInputProps("paymentMethod")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="পেমেন্ট তারিখ"
                type="date"
                {...form.getInputProps("paymentDate")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="বাকি"
                value={formatMoney(liveTotals.due)}
                readOnly
                styles={{
                  input: {
                    fontWeight: 600,
                    color: liveTotals.due > 0 ? "#C62828" : FURNITURE_PRIMARY,
                  },
                }}
              />
            </Grid.Col>
          </Grid>

          <StyledTextarea
            label="নোট"
            mt="md"
            minRows={2}
            {...form.getInputProps("note")}
          />

          <Card
            p="sm"
            mt="md"
            sx={{ backgroundColor: isDark ? "#1B5E2022" : "#E8F5E9" }}
          >
            <Group position="apart">
              <Text fz="sm">
                <b>মোট:</b> ৳ {formatMoney(liveTotals.amount)}
              </Text>
              <Text fz="sm">
                <b>ডিসকাউন্ট:</b> ৳ {formatMoney(liveTotals.discountAmount)}
              </Text>
              <Text fz="sm">
                <b>নেট:</b> ৳ {formatMoney(liveTotals.netAmount)}
              </Text>
              <Text fz="sm">
                <b>পেয়েছি:</b> ৳ {formatMoney(liveTotals.received)}
              </Text>
              <Text fz="sm" c={liveTotals.due > 0 ? "red" : "green"}>
                <b>বাকি:</b> ৳ {formatMoney(liveTotals.due)}
              </Text>
            </Group>
          </Card>

          <Group position="right" mt="lg">
            <Button
              variant="default"
              type="button"
              onClick={() => form.reset()}
              disabled={loading}
            >
              রিসেট
            </Button>
            <Button
              type="submit"
              loading={loading}
              sx={{
                backgroundColor: FURNITURE_PRIMARY,
                "&:hover": { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                "&:active": { backgroundColor: FURNITURE_PRIMARY_DARK },
              }}
            >
              সাবমিট
            </Button>
          </Group>
        </form>
      </Card>

      {/* Summary cards */}
      <Grid mt={40} mb="sm">
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              মোট সেল
            </Text>
            <Text fz="xl" fw={700} style={{ color: FURNITURE_PRIMARY }}>
              ৳ {formatMoney(totals.amount)}
            </Text>
            <Text fz="xs" c="dimmed">
              {totals.count} টি বিক্রি
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              ডিসকাউন্ট
            </Text>
            <Text fz="xl" fw={700} c="orange">
              ৳ {formatMoney(totals.discountTotal)}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              পেয়েছি
            </Text>
            <Text fz="xl" fw={700} c="green">
              ৳ {formatMoney(totals.received)}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              বাকি
            </Text>
            <Text fz="xl" fw={700} color="red">
              ৳ {formatMoney(totals.due)}
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Filters */}
      <Card p="md" mt="md" mb="sm" sx={{ border: "1px solid #DADCE0" }}>
        <Grid align="flex-end">
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              শুরু
            </Text>
            <TextInput
              type="date"
              value={fromDate ? toISO(fromDate) ?? "" : ""}
              onChange={(e) =>
                setFromDate(
                  e.currentTarget.value
                    ? new Date(e.currentTarget.value)
                    : null,
                )
              }
              size="sm"
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              শেষ
            </Text>
            <TextInput
              type="date"
              value={toDate ? toISO(toDate) ?? "" : ""}
              onChange={(e) =>
                setToDate(
                  e.currentTarget.value
                    ? new Date(e.currentTarget.value)
                    : null,
                )
              }
              size="sm"
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              পার্টি
            </Text>
            <StyledSelect
              placeholder="সব পার্টি"
              clearable
              searchable
              data={partyOptions}
              value={partyFilter}
              onChange={(v) => setPartyFilter(v ?? "")}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              প্রোডাক্ট
            </Text>
            <StyledSelect
              placeholder="সব প্রোডাক্ট"
              clearable
              searchable
              data={productOptions}
              value={productFilter}
              onChange={(v) => setProductFilter(v ?? "")}
            />
          </Grid.Col>
        </Grid>

        <Grid mt="sm" align="flex-end">
          <Grid.Col span={6}>
            <TextInput
              placeholder="সেল নং, পার্টি, প্রোডাক্ট, রেফারেন্স খুঁজুন…"
              icon={<IconSearch size={14} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              size="sm"
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <StyledSelect
              data={PAGE_SIZE_OPTIONS}
              value={String(limit)}
              onChange={(v) => setLimit(Number(v) || 20)}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <Group position="right" spacing="xs">
              {hasActiveFilters && (
                <Button
                  variant="subtle"
                  color="gray"
                  size="sm"
                  leftIcon={<IconX size={14} />}
                  onClick={clearFilters}
                >
                  Clear
                </Button>
              )}
              <Tooltip label="Refresh">
                <ActionIcon
                  variant="default"
                  size={36}
                  onClick={fetchSales}
                  loading={listLoading}
                >
                  <IconRefresh size={16} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Grid.Col>
        </Grid>
      </Card>

      {/* Table */}
      <Card p={0} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={listLoading} />

          <ScrollArea>
            <Table
              striped
              highlightOnHover
              verticalSpacing="sm"
              horizontalSpacing="md"
              sx={{ minWidth: 1550 }}
            >
              <thead>
                <tr>
                  <th style={{ width: 50, textAlign: "center" }}>#</th>
                  <th>সেল নং</th>
                  <th>তারিখ</th>
                  <th>পার্টি</th>
                  <th>রেফারেন্স</th>
                  <th>প্রোডাক্ট</th>
                  <th style={{ textAlign: "right" }}>পরিমাণ</th>
                  <th style={{ textAlign: "right" }}>রেট</th>
                  <th style={{ textAlign: "right" }}>মোট</th>
                  <th style={{ textAlign: "right" }}>ডিসকাউন্ট</th>
                  <th style={{ textAlign: "right" }}>নেট</th>
                  <th style={{ textAlign: "right" }}>পেয়েছি</th>
                  <th style={{ textAlign: "right" }}>বাকি</th>
                  <th style={{ textAlign: "center", width: 170 }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={14}>
                      <Text align="center" c="dimmed" py="lg">
                        {listLoading
                          ? "লোড হচ্ছে…"
                          : hasActiveFilters
                            ? "ফিল্টারে কিছু মিলেনি।"
                            : "Shanzid রেফারেন্সের কোনো সেল নেই।"}
                      </Text>
                    </td>
                  </tr>
                ) : (
                  pageItems.map((s, index) => {
                    const partyRef = getPartyRef(s);
                    return (
                      <tr key={s.id}>
                        <td style={{ textAlign: "center" }}>
                          <Text fz="sm" c="dimmed">
                            {(safePage - 1) * limit + index + 1}
                          </Text>
                        </td>
                        <td>
                          <Text fw={500} fz="sm">
                            {s.saleNo}
                          </Text>
                        </td>
                        <td>
                          <Text fz="sm">{formatDate(s.soldAt)}</Text>
                        </td>
                        <td>
                          <Text fz="sm">{s.party?.name ?? "—"}</Text>
                        </td>
                        <td>
                          {partyRef ? (
                            <Badge variant="light" color="gray" size="sm">
                              {partyRef}
                            </Badge>
                          ) : (
                            <Text fz="sm" c="dimmed">
                              —
                            </Text>
                          )}
                        </td>
                        <td>
                          <Text fz="sm">
                            {s.product?.name ?? "—"}{" "}
                            <Text component="span" fz="xs" c="dimmed">
                              ({s.product?.category ?? ""})
                            </Text>
                          </Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text fz="sm">
                            {formatMoney(s.quantity)} {s.unit ?? ""}
                          </Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text fz="sm">{formatMoney(s.rate)}</Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text fz="sm" fw={600}>
                            {formatMoney(s.amount)}
                          </Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text
                            fz="sm"
                            c={
                              toNumber(s.discountAmount) > 0
                                ? "orange"
                                : undefined
                            }
                          >
                            {formatMoney(s.discountAmount)}
                          </Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text fz="sm" fw={600}>
                            {formatMoney(s.netAmount)}
                          </Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text fz="sm" c="green">
                            {formatMoney(s.received)}
                          </Text>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Text
                            fz="sm"
                            fw={toNumber(s.due) > 0 ? 700 : 400}
                            c={toNumber(s.due) > 0 ? "red" : "green"}
                          >
                            {formatMoney(s.due)}
                          </Text>
                        </td>
                        <td>
                          <Group spacing={4} position="center" noWrap>
                            <Tooltip label="ভিউ / ইনভয়েস">
                              <ActionIcon
                                color="grape"
                                variant="subtle"
                                onClick={() => openView(s)}
                              >
                                <IconEye size={16} />
                              </ActionIcon>
                            </Tooltip>
                            {toNumber(s.due) > 0 && (
                              <Tooltip label="পেমেন্ট যোগ">
                                <ActionIcon
                                  color="green"
                                  variant="subtle"
                                  onClick={() => openPay(s)}
                                >
                                  <IconCash size={16} />
                                </ActionIcon>
                              </Tooltip>
                            )}
                            <Tooltip label="এডিট">
                              <ActionIcon
                                color="blue"
                                variant="subtle"
                                onClick={() => openEdit(s)}
                              >
                                <IconEdit size={16} />
                              </ActionIcon>
                            </Tooltip>
                            <Tooltip label="ডিলিট">
                              <ActionIcon
                                color="red"
                                variant="subtle"
                                onClick={() => openDelete(s)}
                              >
                                <IconTrash size={16} />
                              </ActionIcon>
                            </Tooltip>
                          </Group>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </Table>
          </ScrollArea>
        </Box>

        {totalPages > 1 && (
          <Group position="apart" p="md">
            <Text fz="xs" c="dimmed">
              পৃষ্ঠা {safePage} / {totalPages} · {filtered.length} রেকর্ড
            </Text>
            <Group spacing="xs">
              <Button
                size="xs"
                variant="default"
                disabled={safePage <= 1 || listLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Prev
              </Button>
              <Text fz="sm" fw={600} px="sm">
                {safePage}
              </Text>
              <Button
                size="xs"
                variant="default"
                disabled={safePage >= totalPages || listLoading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </Button>
            </Group>
          </Group>
        )}
      </Card>

      {/* Edit Modal */}
      <Modal
        opened={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditTarget(null);
        }}
        title={`সেল এডিট — ${editTarget?.saleNo ?? ""}`}
        size="xl"
        centered
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={editLoading} />

          <form onSubmit={editForm.onSubmit(handleUpdate)}>
            <Grid>
              <Grid.Col span={4}>
                <StyledSelect
                  label="পার্টি"
                  required
                  searchable
                  data={partyOptions}
                  {...editForm.getInputProps("partyId")}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <StyledSelect
                  label="বায়ার টাইপ"
                  data={BUYER_TYPE_OPTIONS}
                  {...editForm.getInputProps("buyerType")}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <StyledTextInput
                  label="সেল তারিখ"
                  type="date"
                  required
                  {...editForm.getInputProps("soldAt")}
                />
              </Grid.Col>
            </Grid>

            <Grid mt="sm">
              <Grid.Col span={4}>
                <StyledSelect
                  label="প্রোডাক্ট"
                  required
                  searchable
                  data={productOptions}
                  {...editForm.getInputProps("productId")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="পরিমাণ"
                  type="number"
                  step="0.01"
                  required
                  {...editForm.getInputProps("quantity")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="রেট"
                  type="number"
                  step="0.01"
                  required
                  {...editForm.getInputProps("rate")}
                />
              </Grid.Col>
              <Grid.Col span={2}>
                <StyledTextInput
                  label="ডিসকাউন্ট (৳)"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("discountAmount")}
                />
              </Grid.Col>
            </Grid>

            <StyledTextarea
              label="নোট"
              mt="md"
              minRows={2}
              {...editForm.getInputProps("note")}
            />

            <Group position="right" mt="lg">
              <Button
                variant="default"
                type="button"
                onClick={() => {
                  setEditOpen(false);
                  setEditTarget(null);
                }}
                disabled={editLoading}
              >
                বাতিল
              </Button>
              <Button
                type="submit"
                loading={editLoading}
                sx={{
                  backgroundColor: FURNITURE_PRIMARY,
                  "&:hover": { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                  "&:active": { backgroundColor: FURNITURE_PRIMARY_DARK },
                }}
              >
                সেভ করুন
              </Button>
            </Group>
          </form>
        </Box>
      </Modal>

      {/* Add Payment Modal */}
      <Modal
        opened={payOpen}
        onClose={() => {
          setPayOpen(false);
          setPayTarget(null);
        }}
        title={`পেমেন্ট যোগ — ${payTarget?.saleNo ?? ""}`}
        size="lg"
        centered
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={payLoading} />

          {payTarget && (
            <Card
              p="sm"
              mb="md"
              sx={{ backgroundColor: isDark ? "#1B5E2022" : "#E8F5E9" }}
            >
              <Group position="apart">
                <Text fz="sm">
                  <b>মোট (Gross):</b> ৳ {formatMoney(payTarget.amount)}
                </Text>
                <Text fz="sm">
                  <b>ডিসকাউন্ট:</b> ৳ {formatMoney(payTarget.discountAmount)}
                </Text>
                <Text fz="sm" fw={600} c={FURNITURE_PRIMARY}>
                  <b>নেট:</b> ৳{" "}
                  {formatMoney(
                    toNumber(payTarget.netAmount) > 0
                      ? payTarget.netAmount
                      : toNumber(payTarget.amount) -
                      toNumber(payTarget.discountAmount),
                  )}
                </Text>
              </Group>
              <Group position="apart" mt={4}>
                <Text fz="sm">
                  <b>পেয়েছি:</b> ৳ {formatMoney(payTarget.received)}
                </Text>
                <Text fz="sm" fw={600} c="red">
                  <b>বাকি:</b> ৳ {formatMoney(payTarget.due)}
                </Text>
              </Group>
            </Card>
          )}

          <form onSubmit={payForm.onSubmit(handleAddPayment)}>
            <Grid>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="পরিমাণ (৳)"
                  type="number"
                  step="0.01"
                  required
                  {...payForm.getInputProps("amount")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="Extra Discount (৳)"
                  placeholder="0.00 (optional)"
                  type="number"
                  step="0.01"
                  description="Party কে মাফ করলে এখানে দাও"
                  {...payForm.getInputProps("discountAmount")}
                />
              </Grid.Col>
            </Grid>
            <Grid mt="sm">
              <Grid.Col span={6}>
                <StyledSelect
                  label="মেথড"
                  required
                  data={METHOD_OPTIONS}
                  {...payForm.getInputProps("method")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="পেমেন্ট তারিখ"
                  type="date"
                  required
                  {...payForm.getInputProps("paidAt")}
                />
              </Grid.Col>
            </Grid>
            <Grid mt="sm">
              <Grid.Col span={12}>
                <StyledTextInput
                  label="রেফারেন্স"
                  placeholder="TrxID (ঐচ্ছিক)"
                  {...payForm.getInputProps("reference")}
                />
              </Grid.Col>
            </Grid>
            <StyledTextarea
              label="নোট"
              mt="md"
              minRows={2}
              {...payForm.getInputProps("note")}
            />

            <Card
              p="sm"
              mt="md"
              sx={{
                backgroundColor: payLiveTotals.overpay
                  ? isDark
                    ? "#D32F2F22"
                    : "#FFEBEE"
                  : isDark
                    ? "#1976D222"
                    : "#E3F2FD",
              }}
            >
              <Group position="apart">
                <Text fz="xs">
                  New Net: ৳ {formatMoney(payLiveTotals.newNetAmount)}
                </Text>
                <Text fz="xs">
                  New Received: ৳ {formatMoney(payLiveTotals.newReceivedTotal)}
                </Text>
                <Text
                  fz="xs"
                  fw={700}
                  c={payLiveTotals.newDue > 0 ? "red" : "green"}
                >
                  New Due: ৳ {formatMoney(payLiveTotals.newDue)}
                </Text>
              </Group>
              {payLiveTotals.overpay && (
                <Text fz="xs" c="red" mt={4} fw={600}>
                  ⚠️ Overpayment — amount too high!
                </Text>
              )}
            </Card>

            <Group position="right" mt="lg">
              <Button
                variant="default"
                type="button"
                onClick={() => {
                  setPayOpen(false);
                  setPayTarget(null);
                }}
                disabled={payLoading}
              >
                বাতিল
              </Button>
              <Button
                type="submit"
                loading={payLoading}
                disabled={payLiveTotals.overpay}
                sx={{
                  backgroundColor: FURNITURE_PRIMARY,
                  "&:hover": { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                  "&:active": { backgroundColor: FURNITURE_PRIMARY_DARK },
                }}
              >
                যোগ করুন
              </Button>
            </Group>
          </form>
        </Box>
      </Modal>

      {/* Delete Modal */}
      <Modal
        opened={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        title="সেল ডিলিট"
        centered
        size="sm"
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={deleteLoading} />

          <Text fz="sm" mb="lg">
            আপনি কি নিশ্চিত{" "}
            <Text component="span" fw={600}>
              {deleteTarget?.saleNo}
            </Text>{" "}
            ({deleteTarget?.party?.name} — ৳{formatMoney(deleteTarget?.amount)}
            ) ডিলিট করতে চান? এই কাজ ফিরিয়ে আনা যাবে না।
          </Text>

          <Group position="right">
            <Button
              variant="default"
              type="button"
              onClick={() => {
                setDeleteOpen(false);
                setDeleteTarget(null);
              }}
              disabled={deleteLoading}
            >
              বাতিল
            </Button>
            <Button color="red" onClick={handleDelete} loading={deleteLoading}>
              ডিলিট
            </Button>
          </Group>
        </Box>
      </Modal>

      {/* View / Invoice Modal */}
      <Modal
        opened={viewOpen}
        onClose={() => {
          setViewOpen(false);
          setViewTarget(null);
          setViewParty(null);
        }}
        title={`সেল ইনভয়েস — ${viewTarget?.saleNo ?? ""}`}
        size="xl"
        centered
        styles={{ body: { padding: 0 } }}
      >
        {viewTarget && (
          <Box>
            <Group
              position="right"
              p="md"
              className="no-print"
              sx={{ borderBottom: "1px solid #E0E0E0" }}
            >
              <Button
                variant="default"
                onClick={() => {
                  setViewOpen(false);
                  setViewTarget(null);
                  setViewParty(null);
                }}
              >
                বন্ধ করুন
              </Button>
              <Button
                leftIcon={<IconPrinter size={16} />}
                onClick={handlePrintInvoice}
                sx={{
                  backgroundColor: FURNITURE_PRIMARY,
                  "&:hover": { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                }}
              >
                প্রিন্ট
              </Button>
            </Group>

            <Box
              id="printable-sale-invoice"
              p="xl"
              sx={{
                backgroundColor: "#fff",
                color: "#000",
                fontFamily:
                  "'Noto Sans Bengali', 'Kalpurush', 'SolaimanLipi', 'Segoe UI', Tahoma, sans-serif",
              }}
            >
              {/* Header */}
              <Box
                className="stmt-header"
                sx={{
                  borderBottom: `2px solid ${FURNITURE_PRIMARY}`,
                  paddingBottom: 12,
                  marginBottom: 20,
                }}
              >
                <Group position="apart" align="flex-start" noWrap>
                  <Box>
                    <Text
                      className="stmt-shop-name"
                      fw={800}
                      fz={24}
                      sx={{ color: FURNITURE_PRIMARY, letterSpacing: 0.5 }}
                    >
                      {SHOP_NAME}
                    </Text>

                    {/* Shop owner / mobile / address */}
                    <Text fz="xs" fw={600} mt={2} style={{ color: "#000" }}>
                      {SHOP_OWNER}
                    </Text>
                    <Text fz="xs" mt={1} style={{ color: "#000" }}>
                      মোবাঃ {SHOP_MOBILE} | (ম্যানেজার) {SHOP_MANAGER_MOBILE}
                    </Text>
                    <Text fz="xs" mt={1} style={{ color: "#000" }}>
                      {SHOP_ADDRESS}
                    </Text>

                    <Text fz="xs" c="dimmed" mt={4}>
                      Sales Invoice
                    </Text>
                  </Box>
                  <Box style={{ textAlign: "right" }}>
                    <Text fw={700} fz="sm">
                      {viewTarget.saleNo}
                    </Text>
                    <Text fz="xs" c="dimmed">
                      {formatDate(viewTarget.soldAt)}
                    </Text>
                  </Box>
                </Group>
              </Box>

              {/* ✅ Customer block with reference + address for print */}
              <Box
                className="stmt-party-box"
                sx={{
                  border: "1px solid #CCCCCC",
                  borderRadius: 6,
                  padding: "10px 14px",
                  marginBottom: 16,
                  backgroundColor: "#FAFAFA",
                }}
              >
                <Grid gutter="xs">
                  <Grid.Col span={7}>
                    <Text fz="xs" tt="uppercase" c="dimmed" fw={600}>
                      কাস্টমার (Party)
                    </Text>
                    <Text fw={700} fz="md" mt={2}>
                      {viewTarget.party?.name ?? "—"}
                    </Text>

                    {/* Party reference — displayed as Shanzid */}
                    {(viewParty?.reference?.trim() ||
                      getPartyRef(viewTarget)) && (
                        <Text fz="xs" mt={2} style={{ color: "#000" }}>
                          <strong>Shanzid:</strong>{" "}
                          {viewParty?.reference?.trim() ||
                            getPartyRef(viewTarget)}
                        </Text>
                      )}

                    {(viewTarget.party?.phone || viewParty?.phone) && (
                      <Text fz="xs" c="dimmed" mt={2}>
                        ফোন: {viewTarget.party?.phone ?? viewParty?.phone}
                      </Text>
                    )}

                    {/* Customer address — prominent on print */}
                    <Text fz="xs" mt={2} style={{ color: "#000" }}>
                      <strong>ঠিকানা:</strong>{" "}
                      {viewParty?.address?.trim() ||
                        parties.find((p) => p.id === viewTarget.partyId)
                          ?.address?.trim() ||
                        "—"}
                    </Text>

                    <Text fz="xs" c="dimmed" mt={2}>
                      টাইপ:{" "}
                      {BUYER_TYPE_LABEL[viewTarget.buyerType] ??
                        viewTarget.buyerType}
                    </Text>
                  </Grid.Col>

                  <Grid.Col span={5}>
                    <Box style={{ textAlign: "right" }}>
                      <Text fz="xs" tt="uppercase" c="dimmed" fw={600}>
                        প্রোডাক্ট
                      </Text>
                      <Text fw={700} fz="sm" mt={2}>
                        {viewTarget.product?.name ?? "—"}
                      </Text>
                      {viewTarget.product?.category && (
                        <Text fz="xs" c="dimmed">
                          {viewTarget.product.category}
                        </Text>
                      )}
                    </Box>
                  </Grid.Col>
                </Grid>
                {viewPartyLoading && (
                  <Text fz="xs" c="dimmed" mt={4} className="no-print">
                    ঠিকানা লোড হচ্ছে…
                  </Text>
                )}
              </Box>

              <Box
                className="stmt-ledger-box"
                sx={{
                  border: "1px solid #CCCCCC",
                  borderRadius: 4,
                  overflow: "hidden",
                  marginBottom: 20,
                }}
              >
                <Table
                  verticalSpacing="xs"
                  horizontalSpacing="sm"
                  sx={{ fontSize: 13 }}
                >
                  <thead>
                    <tr style={{ backgroundColor: "#F1F8E9" }}>
                      <th style={{ padding: "8px 12px" }}>Description</th>
                      <th style={{ padding: "8px 12px", textAlign: "right" }}>
                        Qty
                      </th>
                      <th style={{ padding: "8px 12px", textAlign: "right" }}>
                        Unit
                      </th>
                      <th style={{ padding: "8px 12px", textAlign: "right" }}>
                        Rate
                      </th>
                      <th style={{ padding: "8px 12px", textAlign: "right" }}>
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: "8px 12px" }}>
                        {viewTarget.product?.name ?? "Product"}
                        {viewTarget.note && (
                          <Text fz="xs" c="dimmed" mt={2}>
                            {viewTarget.note}
                          </Text>
                        )}
                      </td>
                      <td style={{ padding: "8px 12px", textAlign: "right" }}>
                        {formatMoney(viewTarget.quantity)}
                      </td>
                      <td style={{ padding: "8px 12px", textAlign: "right" }}>
                        {viewTarget.unit ?? "—"}
                      </td>
                      <td style={{ padding: "8px 12px", textAlign: "right" }}>
                        ৳ {formatMoney(viewTarget.rate)}
                      </td>
                      <td
                        style={{
                          padding: "8px 12px",
                          textAlign: "right",
                          fontWeight: 600,
                        }}
                      >
                        ৳ {formatMoney(viewTarget.amount)}
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </Box>

              {(viewTarget.payments ?? []).length > 0 && (
                <Box mb="lg" className="stmt-section">
                  <Text fw={700} fz="sm" mb="xs" sx={{ color: FURNITURE_PRIMARY }}>
                    Payment History
                  </Text>
                  <Box
                    className="stmt-box"
                    sx={{
                      border: "1px solid #CCCCCC",
                      borderRadius: 4,
                      overflow: "hidden",
                    }}
                  >
                    <Table
                      verticalSpacing="xs"
                      horizontalSpacing="sm"
                      sx={{ fontSize: 13 }}
                    >
                      <thead>
                        <tr style={{ backgroundColor: "#E3F2FD" }}>
                          <th style={{ padding: "6px 12px" }}>Date</th>
                          <th style={{ padding: "6px 12px" }}>Method</th>
                          <th style={{ padding: "6px 12px" }}>Reference</th>
                          <th
                            style={{ padding: "6px 12px", textAlign: "right" }}
                          >
                            Discount
                          </th>
                          <th
                            style={{ padding: "6px 12px", textAlign: "right" }}
                          >
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(viewTarget.payments ?? []).map((pm) => (
                          <tr key={pm.id}>
                            <td style={{ padding: "6px 12px" }}>
                              {formatDate(pm.paidAt)}
                            </td>
                            <td style={{ padding: "6px 12px" }}>
                              {pm.method}
                            </td>
                            <td style={{ padding: "6px 12px" }}>
                              {pm.reference ?? "—"}
                            </td>
                            <td
                              style={{
                                padding: "6px 12px",
                                textAlign: "right",
                                color:
                                  toNumber(pm.discountAmount) > 0
                                    ? "#F57C00"
                                    : undefined,
                              }}
                            >
                              {toNumber(pm.discountAmount) > 0
                                ? `৳ ${formatMoney(pm.discountAmount)}`
                                : "—"}
                            </td>
                            <td
                              style={{
                                padding: "6px 12px",
                                textAlign: "right",
                              }}
                            >
                              ৳ {formatMoney(pm.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Box>
                </Box>
              )}

              {/* Summary */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: 20,
                }}
              >
                <Box className="stmt-summary" sx={{ minWidth: 280 }}>
                  <Box
                    className="stmt-sum-row"
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                      borderBottom: "1px solid #E0E0E0",
                    }}
                  >
                    <Text fz="sm">Amount (Gross)</Text>
                    <Text fz="sm" fw={600}>
                      ৳ {formatMoney(viewTarget.amount)}
                    </Text>
                  </Box>
                  {toNumber(viewTarget.discountAmount) > 0 && (
                    <Box
                      className="stmt-sum-row"
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "6px 0",
                        borderBottom: "1px solid #E0E0E0",
                      }}
                    >
                      <Text fz="sm" c="orange">
                        Discount
                      </Text>
                      <Text fz="sm" fw={600} c="orange">
                        ৳ {formatMoney(viewTarget.discountAmount)}
                      </Text>
                    </Box>
                  )}
                  <Box
                    className="stmt-sum-row stmt-sum-grand"
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "8px 0",
                      borderBottom: `2px solid ${FURNITURE_PRIMARY}`,
                    }}
                  >
                    <Text fz="sm" fw={700}>
                      Net Total
                    </Text>
                    <Text fz="sm" fw={700} sx={{ color: FURNITURE_PRIMARY }}>
                      ৳ {formatMoney(viewTarget.netAmount)}
                    </Text>
                  </Box>
                  <Box
                    className="stmt-sum-row"
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                    }}
                  >
                    <Text fz="sm">Paid (Received)</Text>
                    <Text fz="sm" fw={600} c="green">
                      ৳ {formatMoney(viewTarget.received)}
                    </Text>
                  </Box>
                  <Box
                    className="stmt-sum-due"
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "8px 0",
                      borderTop: "1px solid #E0E0E0",
                    }}
                  >
                    <Text fz="sm" fw={700}>
                      Due
                    </Text>
                    <Text
                      fz="sm"
                      fw={700}
                      c={toNumber(viewTarget.due) > 0 ? "red" : "green"}
                    >
                      ৳ {formatMoney(viewTarget.due)}
                    </Text>
                  </Box>
                </Box>
              </Box>

              <Box
                className="stmt-footer"
                sx={{
                  marginTop: 40,
                  paddingTop: 16,
                  borderTop: "1px dashed #CCCCCC",
                  textAlign: "center",
                }}
              >
                <Text fz="xs" c="dimmed">
                  Thank you for your business — {SHOP_NAME}
                </Text>
                <Text fz="xs" c="dimmed" mt={2}>
                  Generated on {new Date().toLocaleString()}
                </Text>
              </Box>
            </Box>
          </Box>
        )}
      </Modal>
    </LayoutHr>
  );
};

export default SaleEntry;