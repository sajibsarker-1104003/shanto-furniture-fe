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
  IconEdit,
  IconRefresh,
  IconSearch,
  IconTrash,
  IconX,
  IconCash,
  IconEye,
  IconPrinter,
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
/*  FurnitureMill theme — wood/brown                                          */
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

interface PurchaseFormValues {
  sellerId: string;
  productId: string;
  quantity: number | "";
  unit: string;
  rate: number | "";

  garivara: number | "";
  oil: number | "";
  tools: number | "";
  plaza: number | "";
  gariGb: number | "";
  police: number | "";
  breakfast: number | "";
  labour: number | "";
  otherExpense: number | "";

  lossQuantity: number | "";
  lossRate: number | "";

  discountAmount: number | "";

  paidAmount: number | "";
  paymentMethod: PayMethod;
  paymentDate: string;

  purchasedAt: string;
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

interface Seller {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
}

interface Product {
  id: number;
  name: string;
  category: string;
}

interface Payment {
  id: number;
  amount: string | number;
  discountAmount?: string | number;
  method: PayMethod;
  type: "PARTIAL" | "FULL";
  paidAt: string;
  reference?: string | null;
  note?: string | null;
}

interface ExpenseRow {
  id: number;
  expenseNo: string;
  category: string;
  amount: string | number;
  method?: PayMethod;
  date?: string;
  note?: string | null;
  purchaseId?: number | null;
}

interface Purchase {
  id: number;
  purchaseNo: string;
  purchasedAt: string;
  sellerId: number;
  productId: number;
  seller?: { id: number; name: string; phone?: string };
  product?: { id: number; name: string; category: string };
  quantity: string | number;
  unit?: string | null;
  rate: string | number;
  productAmount: string | number;

  lossQuantity: string | number;
  lossAmount: string | number;

  discountAmount: string | number;

  grandTotal: string | number;
  paidAmount: string | number;
  dueAmount: string | number;

  note?: string | null;
  payments?: Payment[];
  expenses?: ExpenseRow[];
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

const UNIT_OPTIONS = [
  { value: "kg", label: "kg" },
  { value: "piece", label: "piece" },
  { value: "bag", label: "bag" },
  { value: "litre", label: "litre" },
];

const METHOD_COLORS: Record<PayMethod, string> = {
  CASH: "green",
  BKASH: "pink",
  NAGAD: "orange",
  BANK: "blue",
};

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
/*  Trip-expense helpers                                                      */
/* -------------------------------------------------------------------------- */
const TRIP_CATEGORIES = [
  "GARIVARA",
  "OIL",
  "TOOLS",
  "PLAZA",
  "GARI_GB",
  "POLICE",
  "BREAKFAST",
  "LABOUR",
  "OTHER",
] as const;

const TRIP_CAT_LABEL: Record<string, string> = {
  GARIVARA: "Garivara",
  OIL: "Oil",
  TOOLS: "Tools",
  PLAZA: "Plaza",
  GARI_GB: "Gari GB",
  POLICE: "Police",
  BREAKFAST: "Breakfast",
  LABOUR: "Labour",
  OTHER: "Other",
};

const pickTripExpense = (p: Purchase, cat: string): number => {
  const row = p.expenses?.find((e) => e.category === cat);
  return toNumber(row?.amount);
};

const sumTripExpenses = (p: Purchase): number =>
  (p.expenses ?? [])
    .filter((e) => (TRIP_CATEGORIES as readonly string[]).includes(e.category))
    .reduce((s, e) => s + toNumber(e.amount), 0);

const tripExpenseTooltip = (p: Purchase): string => {
  const rows = (p.expenses ?? []).filter((e) =>
    (TRIP_CATEGORIES as readonly string[]).includes(e.category),
  );
  if (rows.length === 0) return "No trip expenses";
  return rows
    .map(
      (e) =>
        `${TRIP_CAT_LABEL[e.category] ?? e.category}: ৳${formatMoney(e.amount)}`,
    )
    .join(" · ");
};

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
  sellerId: isNotEmpty("Seller is required"),
  productId: isNotEmpty("Product is required"),
  quantity: numValidator,
  rate: numValidator,
  garivara: optionalNum,
  oil: optionalNum,
  tools: optionalNum,
  plaza: optionalNum,
  gariGb: optionalNum,
  police: optionalNum,
  breakfast: optionalNum,
  labour: optionalNum,
  otherExpense: optionalNum,
  lossQuantity: optionalNum,
  lossRate: optionalNum,
  discountAmount: optionalNum,
  paidAmount: optionalNum,
  paymentMethod: isNotEmpty("Payment method is required"),
  paymentDate: (v: any) => (!v ? "Date is required" : null),
  purchasedAt: (v: any) => (!v ? "Purchase date is required" : null),
};

const paymentValidator = {
  amount: numValidator,
  discountAmount: optionalNum,
  method: isNotEmpty("Method is required"),
  paidAt: (v: any) => (!v ? "Date is required" : null),
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */
const PurchaseEntry = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  /* -------------------- Loading -------------------- */
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  /* -------------------- Data -------------------- */
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  /* -------------------- Filters -------------------- */
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [sellerFilter, setSellerFilter] = useState<string | null>("");
  const [productFilter, setProductFilter] = useState<string | null>("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  /* -------------------- Edit -------------------- */
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Purchase | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  /* -------------------- Delete -------------------- */
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Purchase | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* -------------------- Add Payment -------------------- */
  const [payOpen, setPayOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<Purchase | null>(null);
  const [payLoading, setPayLoading] = useState(false);

  /* -------------------- View / Invoice -------------------- */
  const [viewOpen, setViewOpen] = useState(false);
  const [viewTarget, setViewTarget] = useState<Purchase | null>(null);

  /* ✅ Full seller detail for the invoice (includes address) */
  const [viewSeller, setViewSeller] = useState<Seller | null>(null);
  const [viewSellerLoading, setViewSellerLoading] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  Forms                                                             */
  /* ------------------------------------------------------------------ */
  const form = useForm<PurchaseFormValues>({
    initialValues: {
      sellerId: "",
      productId: "",
      quantity: "",
      unit: "kg",
      rate: "",

      garivara: "",
      oil: "",
      tools: "",
      plaza: "",
      gariGb: "",
      police: "",
      breakfast: "",
      labour: "",
      otherExpense: "",

      lossQuantity: "",
      lossRate: "",

      discountAmount: "",

      paidAmount: "",
      paymentMethod: "CASH",
      paymentDate: todayISO(),

      purchasedAt: todayISO(),
      note: "",
    },
    validate: createValidator,
  });

  const editForm = useForm<PurchaseFormValues>({
    initialValues: {
      sellerId: "",
      productId: "",
      quantity: "",
      unit: "kg",
      rate: "",
      garivara: "",
      oil: "",
      tools: "",
      plaza: "",
      gariGb: "",
      police: "",
      breakfast: "",
      labour: "",
      otherExpense: "",
      lossQuantity: "",
      lossRate: "",
      discountAmount: "",
      paidAmount: "",
      paymentMethod: "CASH",
      paymentDate: todayISO(),
      purchasedAt: todayISO(),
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
  /*  Live totals (create form)                                         */
  /* ------------------------------------------------------------------ */
  const liveTotals = useMemo(() => {
    const v = form.values;
    const productAmount = toNumber(v.quantity) * toNumber(v.rate);

    const expenseTotal =
      toNumber(v.garivara) +
      toNumber(v.oil) +
      toNumber(v.tools) +
      toNumber(v.plaza) +
      toNumber(v.gariGb) +
      toNumber(v.police) +
      toNumber(v.breakfast) +
      toNumber(v.labour) +
      toNumber(v.otherExpense);

    const lossRate = toNumber(v.lossRate) || toNumber(v.rate);
    const lossAmount = toNumber(v.lossQuantity) * lossRate;

    const discountAmount = toNumber(v.discountAmount);

    // ✅ grand total = product - loss - discount
    const grandTotal = Math.max(
      0,
      productAmount - lossAmount - discountAmount,
    );
    const paidAmount = toNumber(v.paidAmount);
    const dueAmount = grandTotal - paidAmount;

    return {
      productAmount,
      expenseTotal,
      lossAmount,
      discountAmount,
      grandTotal,
      paidAmount,
      dueAmount,
    };
  }, [form.values]);

  /* ------------------------------------------------------------------ */
  /*  Live totals — Add Payment modal                                   */
  /* ------------------------------------------------------------------ */
  const payLiveTotals = useMemo(() => {
    if (!payTarget) {
      return {
        oldGrandTotal: 0,
        extraDiscount: 0,
        newGrandTotal: 0,
        payAmount: 0,
        newPaidTotal: 0,
        newDue: 0,
        overpay: false,
      };
    }
    const oldGrandTotal = toNumber(payTarget.grandTotal);
    const oldPaid = toNumber(payTarget.paidAmount);
    const extraDiscount = toNumber(payForm.values.discountAmount);
    const payAmount = toNumber(payForm.values.amount);

    const newGrandTotal = Math.max(0, oldGrandTotal - extraDiscount);
    const newPaidTotal = oldPaid + payAmount;
    const newDue = newGrandTotal - newPaidTotal;

    return {
      oldGrandTotal,
      extraDiscount,
      newGrandTotal,
      payAmount,
      newPaidTotal,
      newDue,
      overpay: newPaidTotal > newGrandTotal,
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
  }, [fromDate, toDate, sellerFilter, productFilter, limit]);

  /* ------------------------------------------------------------------ */
  /*  Fetch masters                                                     */
  /* ------------------------------------------------------------------ */
  const fetchMasters = useCallback(async () => {
    try {
      const [sRes, pRes] = await Promise.all([
        axios.get("/seller"),
        axios.get("/product"),
      ]);
      setSellers(unwrapArray<Seller>(sRes?.data));
      setProducts(unwrapArray<Product>(pRes?.data));
    } catch (err: any) {
      console.error("Failed to load masters:", err);
    }
  }, []);

  useEffect(() => {
    fetchMasters();
  }, [fetchMasters]);

  /* ------------------------------------------------------------------ */
  /*  Fetch purchases                                                   */
  /* ------------------------------------------------------------------ */
  const fetchPurchases = useCallback(async () => {
    setListLoading(true);
    try {
      const params: Record<string, string> = {};
      if (fromDate) params.from = toISO(fromDate)!;
      if (toDate) params.to = toISO(toDate)!;
      if (sellerFilter) params.sellerId = sellerFilter;
      if (productFilter) params.productId = productFilter;

      const res = await axios.get("/purchase", { params });
      setPurchases(unwrapArray<Purchase>(res?.data));
    } catch (err: any) {
      console.error("Failed to fetch purchases:", err);
      showNotification({
        title: "Failed to load purchases",
        message: err?.response?.data?.message || "Could not load list.",
        color: "red",
      });
    } finally {
      setListLoading(false);
    }
  }, [fromDate, toDate, sellerFilter, productFilter]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  /* ------------------------------------------------------------------ */
  /*  Create                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = async (values: PurchaseFormValues) => {
    setLoading(true);
    try {
      const payload = {
        sellerId: Number(values.sellerId),
        productId: Number(values.productId),
        quantity: toNumber(values.quantity),
        unit: values.unit || undefined,
        rate: toNumber(values.rate),

        garivara: toNumber(values.garivara),
        oil: toNumber(values.oil),
        tools: toNumber(values.tools),
        plaza: toNumber(values.plaza),
        gariGb: toNumber(values.gariGb),
        police: toNumber(values.police),
        breakfast: toNumber(values.breakfast),
        labour: toNumber(values.labour),
        otherExpense: toNumber(values.otherExpense),

        lossQuantity: toNumber(values.lossQuantity),
        lossRate: values.lossRate ? toNumber(values.lossRate) : undefined,

        discountAmount: toNumber(values.discountAmount),

        paidAmount: toNumber(values.paidAmount),
        paymentMethod: values.paymentMethod,
        paymentDate: values.paymentDate,

        purchasedAt: values.purchasedAt,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.post("/purchase", payload);
      if (res.status === 200 || res.status === 201) {
        const created = res?.data?.data ?? res?.data ?? {};
        showNotification({
          title: "Purchase created",
          message: `${created?.purchaseNo ?? ""} — ৳${formatMoney(
            created?.grandTotal ?? payload.quantity * payload.rate,
          )} recorded.`,
          color: "green",
        });
        form.reset();
        fetchPurchases();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "Failed to create purchase",
        message: serverMsg || err?.message || "Please try again.",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Edit                                                              */
  /* ------------------------------------------------------------------ */
  const openEdit = (p: Purchase) => {
    setEditTarget(p);
    editForm.setValues({
      sellerId: String(p.sellerId),
      productId: String(p.productId),
      quantity: toNumber(p.quantity),
      unit: p.unit ?? "kg",
      rate: toNumber(p.rate),

      garivara: pickTripExpense(p, "GARIVARA"),
      oil: pickTripExpense(p, "OIL"),
      tools: pickTripExpense(p, "TOOLS"),
      plaza: pickTripExpense(p, "PLAZA"),
      gariGb: pickTripExpense(p, "GARI_GB"),
      police: pickTripExpense(p, "POLICE"),
      breakfast: pickTripExpense(p, "BREAKFAST"),
      labour: pickTripExpense(p, "LABOUR"),
      otherExpense: pickTripExpense(p, "OTHER"),

      lossQuantity: toNumber(p.lossQuantity),
      lossRate: "",

      discountAmount: toNumber(p.discountAmount),

      paidAmount: toNumber(p.paidAmount),
      paymentMethod: "CASH",
      paymentDate: todayISO(),

      purchasedAt: p.purchasedAt.slice(0, 10),
      note: p.note ?? "",
    });
    editForm.resetDirty();
    setEditOpen(true);
  };

  const handleUpdate = async (values: PurchaseFormValues) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload = {
        sellerId: Number(values.sellerId),
        productId: Number(values.productId),
        quantity: toNumber(values.quantity),
        unit: values.unit || undefined,
        rate: toNumber(values.rate),

        garivara: toNumber(values.garivara),
        oil: toNumber(values.oil),
        tools: toNumber(values.tools),
        plaza: toNumber(values.plaza),
        gariGb: toNumber(values.gariGb),
        police: toNumber(values.police),
        breakfast: toNumber(values.breakfast),
        labour: toNumber(values.labour),
        otherExpense: toNumber(values.otherExpense),

        lossQuantity: toNumber(values.lossQuantity),
        lossRate: values.lossRate ? toNumber(values.lossRate) : undefined,

        discountAmount: toNumber(values.discountAmount),

        purchasedAt: values.purchasedAt,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.patch(`/purchase/${editTarget.id}`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "Purchase updated",
          message: `${editTarget.purchaseNo} updated.`,
          color: "green",
        });
        setEditOpen(false);
        setEditTarget(null);
        fetchPurchases();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "Failed to update",
        message: serverMsg || err?.message || "Please try again.",
        color: "red",
      });
    } finally {
      setEditLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Delete                                                            */
  /* ------------------------------------------------------------------ */
  const openDelete = (p: Purchase) => {
    setDeleteTarget(p);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.delete(`/purchase/${deleteTarget.id}`);
      if (res.status === 200 || res.status === 204) {
        showNotification({
          title: "Purchase deleted",
          message: `${deleteTarget.purchaseNo} removed.`,
          color: "green",
        });
        setDeleteOpen(false);
        setDeleteTarget(null);
        fetchPurchases();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "Failed to delete",
        message: serverMsg || err?.message || "Please try again.",
        color: "red",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Add Payment                                                       */
  /* ------------------------------------------------------------------ */
  const openPay = (p: Purchase) => {
    setPayTarget(p);
    payForm.setValues({
      amount: toNumber(p.dueAmount),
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

    // ✅ Frontend safety check
    if (payLiveTotals.overpay) {
      showNotification({
        title: "Overpayment",
        message: `New paid (৳${formatMoney(
          payLiveTotals.newPaidTotal,
        )}) exceeds new grand total (৳${formatMoney(
          payLiveTotals.newGrandTotal,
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

      const res = await axios.post(`/purchase/${payTarget.id}/payment`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "Payment added",
          message: `৳${formatMoney(payload.amount)} recorded for ${payTarget.purchaseNo}.${
            payload.discountAmount > 0
              ? ` Discount ৳${formatMoney(payload.discountAmount)} applied.`
              : ""
          }`,
          color: "green",
        });
        setPayOpen(false);
        setPayTarget(null);
        fetchPurchases();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "Failed to add payment",
        message: serverMsg || err?.message || "Please try again.",
        color: "red",
      });
    } finally {
      setPayLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  View / Print                                                      */
  /* ------------------------------------------------------------------ */
  const fetchSellerForView = useCallback(async (sellerId: number) => {
    setViewSellerLoading(true);
    try {
      const res = await axios.get(`/seller/${sellerId}`);
      const raw = res?.data;
      const data = raw?.data ?? raw;
      setViewSeller((data as Seller) ?? null);
    } catch (err) {
      // silent fallback — invoice will show "—" for address
      setViewSeller(null);
    } finally {
      setViewSellerLoading(false);
    }
  }, []);

  const openView = (p: Purchase) => {
    setViewTarget(p);
    setViewOpen(true);
    // ✅ fetch full seller (includes address) for the invoice
    if (p.sellerId) {
      fetchSellerForView(p.sellerId);
    } else {
      setViewSeller(null);
    }
  };

  const handlePrintInvoice = () => {
    if (typeof window === "undefined") return;
    window.print();
  };

  /* ------------------------------------------------------------------ */
  /*  Client-side filter                                                */
  /* ------------------------------------------------------------------ */
  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return purchases;
    return purchases.filter((p) =>
      [p.purchaseNo, p.seller?.name, p.product?.name, p.note]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [purchases, debouncedSearch]);

  /* ------------------------------------------------------------------ */
  /*  Totals                                                            */
  /* ------------------------------------------------------------------ */
  const totals = useMemo(() => {
    if (filtered.length === 0) {
      return {
        grandTotal: 0,
        paidAmount: 0,
        dueAmount: 0,
        expenseTotal: 0,
        lossAmount: 0,
        discountTotal: 0,
        count: 0,
      };
    }
    let grandTotal = 0,
      paidAmount = 0,
      dueAmount = 0,
      expenseTotal = 0,
      lossAmount = 0,
      discountTotal = 0;

    for (const p of filtered) {
      grandTotal += toNumber(p.grandTotal);
      paidAmount += toNumber(p.paidAmount);
      dueAmount += toNumber(p.dueAmount);
      expenseTotal += sumTripExpenses(p);
      lossAmount += toNumber(p.lossAmount);
      discountTotal += toNumber(p.discountAmount);
    }
    return {
      grandTotal,
      paidAmount,
      dueAmount,
      expenseTotal,
      lossAmount,
      discountTotal,
      count: filtered.length,
    };
  }, [filtered]);

  /* ------------------------------------------------------------------ */
  /*  Pagination                                                        */
  /* ------------------------------------------------------------------ */
  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * limit, safePage * limit);

  /* ------------------------------------------------------------------ */
  /*  Filters                                                           */
  /* ------------------------------------------------------------------ */
  const clearFilters = () => {
    setFromDate(null);
    setToDate(null);
    setSellerFilter("");
    setProductFilter("");
    setSearch("");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    fromDate || toDate || sellerFilter || productFilter || search.trim(),
  );

  const sellerOptions = useMemo(
    () => sellers.map((s) => ({ value: String(s.id), label: s.name })),
    [sellers],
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

        /* Invoice amounts: bold + single line (screen + print). */
        #printable-invoice td[style*="text-align: right"] {
          font-weight: 700 !important;
          white-space: nowrap;
          word-break: normal;
        }

        #printable-invoice .stmt-summary > div > :last-child {
          font-weight: 700 !important;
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

          /* ---------- Base: pure black, readable size ---------- */
          #printable-invoice {
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            box-sizing: border-box !important;
            font-family: "Noto Sans Bengali", "Kalpurush", "SolaimanLipi",
              Arial, sans-serif !important;
            font-size: 13px !important;
            line-height: 1.5 !important;
          }

          #printable-invoice,
          #printable-invoice * {
            color: #000 !important;
            font-weight: 600 !important;
            text-shadow: none !important;
            opacity: 1 !important;
          }

          /* ---------- Header ---------- */
          #printable-invoice .stmt-header {
            border-bottom: 4px solid #000 !important;
            padding-bottom: 8px !important;
            margin-bottom: 12px !important;
          }
          #printable-invoice .stmt-shop-name {
            font-size: 30px !important;
            font-weight: 800 !important;
          }

          /* ---------- Seller box ---------- */
          #printable-invoice .stmt-party-box {
            background: #fff !important;
            border: 3px solid #000 !important;
            border-radius: 0 !important;
            padding: 8px 12px !important;
            margin-bottom: 12px !important;
          }

          /* ---------- Tables ---------- */
          #printable-invoice .stmt-ledger-box,
          #printable-invoice .stmt-box {
            border: 3px solid #000 !important;
            border-radius: 0 !important;
            margin-bottom: 12px !important;
          }

          #printable-invoice .stmt-section {
            margin-bottom: 12px !important;
          }

          #printable-invoice table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: auto !important;
            font-size: 13px !important;
          }

          #printable-invoice th,
          #printable-invoice td {
            background: #fff !important;
            border: 1.5px solid #000 !important;
            padding: 5px 7px !important;
            word-break: break-word;
          }

          /* Header row: BLACK background, WHITE text */
          #printable-invoice thead th {
            background: #000 !important;
            color: #fff !important;
            font-weight: 800 !important;
            font-size: 13.5px !important;
          }

          /* Amount cells: bigger + extra bold, single line */
          #printable-invoice td[style*="text-align: right"] {
            font-weight: 800 !important;
            font-size: 14px !important;
            white-space: nowrap !important;
            word-break: normal !important;
            padding-left: 10px !important;
            padding-right: 10px !important;
          }

          /* Expense Total row: BLACK background, WHITE text */
          #printable-invoice tr.stmt-total-row td {
            background: #000 !important;
            color: #fff !important;
            font-weight: 800 !important;
            font-size: 14px !important;
            border: 1.5px solid #000 !important;
          }
          #printable-invoice tr.stmt-total-row td * {
            color: #fff !important;
          }

          /* ---------- Summary rows ---------- */
          #printable-invoice .stmt-summary {
            min-width: 280px !important;
            margin-top: 8px !important;
          }
          #printable-invoice .stmt-summary * {
            font-size: 14px !important;
          }
          #printable-invoice .stmt-sum-row {
            border-bottom: 1.5px solid #000 !important;
            padding: 5px 4px !important;
          }
          #printable-invoice .stmt-sum-row > :last-child {
            font-weight: 800 !important;
            white-space: nowrap !important;
            padding-left: 12px !important;
          }
          #printable-invoice .stmt-sum-grand {
            border-top: 2px solid #000 !important;
            border-bottom: 3px solid #000 !important;
            padding: 7px 4px !important;
          }
          #printable-invoice .stmt-sum-grand * {
            font-size: 16px !important;
            font-weight: 900 !important;
          }

          /* Due row: BLACK background, WHITE text */
          #printable-invoice .stmt-sum-due {
            background: #000 !important;
            border: 3px solid #000 !important;
            padding: 8px 10px !important;
            margin-top: 6px !important;
          }
          #printable-invoice .stmt-sum-due,
          #printable-invoice .stmt-sum-due * {
            color: #fff !important;
            font-size: 17px !important;
            font-weight: 900 !important;
          }

          /* ---------- Footer ---------- */
          #printable-invoice .stmt-footer {
            margin-top: 18px !important;
            padding-top: 8px !important;
            border-top: 2px dashed #000 !important;
          }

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

      <Title order={2}>Purchase Entry</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? "inherit" : "gray"} mb={16}>
          Record product purchase from seller along with trip expenses,
          discount, and payment. Purchase number is generated automatically.
        </Text>
      </Box>

      {/* Create form */}
      <Card p={16} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <LoadingOverlay visible={loading} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={4}>
              <StyledSelect
                label="Seller"
                placeholder="Select Seller"
                required
                searchable
                data={sellerOptions}
                {...form.getInputProps("sellerId")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledSelect
                label="Product"
                placeholder="Select Product"
                required
                searchable
                data={productOptions}
                {...form.getInputProps("productId")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="Purchase Date"
                type="date"
                required
                {...form.getInputProps("purchasedAt")}
              />
            </Grid.Col>
          </Grid>

          <Grid mt="sm">
            <Grid.Col span={3}>
              <StyledTextInput
                label="Quantity"
                placeholder="0"
                type="number"
                step="0.01"
                required
                {...form.getInputProps("quantity")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledSelect
                label="Unit"
                data={UNIT_OPTIONS}
                {...form.getInputProps("unit")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Rate (per unit)"
                placeholder="0.00"
                type="number"
                step="0.01"
                required
                {...form.getInputProps("rate")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Product Amount"
                value={formatMoney(liveTotals.productAmount)}
                readOnly
                styles={{ input: { fontWeight: 600, color: FURNITURE_PRIMARY } }}
              />
            </Grid.Col>
          </Grid>

          <Divider
            my="md"
            label="Trip Expenses (optional)"
            labelPosition="left"
          />
          <Grid>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Garivara"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("garivara")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Oil"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("oil")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Tools"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("tools")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Plaza"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("plaza")}
              />
            </Grid.Col>
          </Grid>
          <Grid mt="sm">
            <Grid.Col span={3}>
              <StyledTextInput
                label="Gari GB"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("gariGb")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Police"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("police")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Breakfast"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("breakfast")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Labour"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("labour")}
              />
            </Grid.Col>
          </Grid>
          <Grid mt="sm">
            <Grid.Col span={3}>
              <StyledTextInput
                label="Other Expense"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("otherExpense")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Expense Total"
                value={formatMoney(liveTotals.expenseTotal)}
                readOnly
                styles={{ input: { fontWeight: 600 } }}
              />
            </Grid.Col>
          </Grid>

          <Divider my="md" label="Loss (optional)" labelPosition="left" />
          <Grid>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Loss Quantity"
                placeholder="0"
                type="number"
                step="0.01"
                {...form.getInputProps("lossQuantity")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Loss Rate"
                placeholder="Default = product rate"
                type="number"
                step="0.01"
                {...form.getInputProps("lossRate")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Loss Amount"
                value={formatMoney(liveTotals.lossAmount)}
                readOnly
                styles={{ input: { fontWeight: 600, color: "#C62828" } }}
              />
            </Grid.Col>
          </Grid>

          <Divider my="md" label="Discount (optional)" labelPosition="left" />
          <Grid>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Discount Amount (৳)"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("discountAmount")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Discount"
                value={`৳ ${formatMoney(liveTotals.discountAmount)}`}
                readOnly
                styles={{ input: { fontWeight: 600, color: "#C62828" } }}
              />
            </Grid.Col>
          </Grid>

          <Divider my="md" label="Payment (optional)" labelPosition="left" />
          <Grid>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Paid Amount"
                placeholder="0.00"
                type="number"
                step="0.01"
                {...form.getInputProps("paidAmount")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledSelect
                label="Payment Method"
                required
                data={METHOD_OPTIONS}
                {...form.getInputProps("paymentMethod")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Payment Date"
                type="date"
                required
                {...form.getInputProps("paymentDate")}
              />
            </Grid.Col>
            <Grid.Col span={3}>
              <StyledTextInput
                label="Due Amount"
                value={formatMoney(liveTotals.dueAmount)}
                readOnly
                styles={{
                  input: {
                    fontWeight: 600,
                    color: liveTotals.dueAmount > 0 ? "#C62828" : FURNITURE_PRIMARY,
                  },
                }}
              />
            </Grid.Col>
          </Grid>

          <StyledTextarea
            label="Note"
            placeholder="Optional note…"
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
                <b>Grand Total:</b> ৳ {formatMoney(liveTotals.grandTotal)}
              </Text>
              <Text fz="sm">
                <b>Paid:</b> ৳ {formatMoney(liveTotals.paidAmount)}
              </Text>
              <Text fz="sm" c={liveTotals.dueAmount > 0 ? "red" : "green"}>
                <b>Due:</b> ৳ {formatMoney(liveTotals.dueAmount)}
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
              Reset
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
              Submit
            </Button>
          </Group>
        </form>
      </Card>

      {/* Summary cards */}
      <Grid mt={40} mb="sm">
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              Grand Total
            </Text>
            <Text fz="xl" fw={700} style={{ color: FURNITURE_PRIMARY }}>
              ৳ {formatMoney(totals.grandTotal)}
            </Text>
            <Text fz="xs" c="dimmed">
              {totals.count} purchase{totals.count === 1 ? "" : "s"}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              Paid
            </Text>
            <Text fz="xl" fw={700}>
              ৳ {formatMoney(totals.paidAmount)}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              Due
            </Text>
            <Text fz="xl" fw={700} color="red">
              ৳ {formatMoney(totals.dueAmount)}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              Discount
            </Text>
            <Text fz="xl" fw={700} c="orange">
              ৳ {formatMoney(totals.discountTotal)}
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Filters */}
      <Card p="md" mt="md" mb="sm" sx={{ border: "1px solid #DADCE0" }}>
        <Grid align="flex-end">
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              From Date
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
              To Date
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
              Seller
            </Text>
            <StyledSelect
              placeholder="All Sellers"
              clearable
              searchable
              data={sellerOptions}
              value={sellerFilter}
              onChange={(v) => setSellerFilter(v ?? "")}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              Product
            </Text>
            <StyledSelect
              placeholder="All Products"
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
              placeholder="Search purchase no, seller, product…"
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
                  onClick={fetchPurchases}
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
              sx={{ minWidth: 1450 }}
            >
              <thead>
                <tr>
                  <th style={{ width: 50, textAlign: "center" }}>#</th>
                  <th>Purchase No</th>
                  <th>Date</th>
                  <th>Seller</th>
                  <th>Product</th>
                  <th style={{ textAlign: "right" }}>Qty</th>
                  <th style={{ textAlign: "right" }}>Rate</th>
                  <th style={{ textAlign: "right" }}>Product Amt</th>
                  <th style={{ textAlign: "right" }}>Expense</th>
                  <th style={{ textAlign: "right" }}>Loss</th>
                  <th style={{ textAlign: "right" }}>Discount</th>
                  <th style={{ textAlign: "right" }}>Grand</th>
                  <th style={{ textAlign: "right" }}>Paid</th>
                  <th style={{ textAlign: "right" }}>Due</th>
                  <th style={{ textAlign: "center", width: 170 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={15}>
                      <Text align="center" c="dimmed" py="lg">
                        {listLoading
                          ? "Loading…"
                          : hasActiveFilters
                          ? "No purchases match the filters."
                          : "No purchases yet. Create one above."}
                      </Text>
                    </td>
                  </tr>
                ) : (
                  pageItems.map((p, index) => (
                    <tr key={p.id}>
                      <td style={{ textAlign: "center" }}>
                        <Text fz="sm" c="dimmed">
                          {(safePage - 1) * limit + index + 1}
                        </Text>
                      </td>
                      <td>
                        <Text fw={500} fz="sm">
                          {p.purchaseNo}
                        </Text>
                      </td>
                      <td>
                        <Text fz="sm">{formatDate(p.purchasedAt)}</Text>
                      </td>
                      <td>
                        <Text fz="sm">{p.seller?.name ?? "—"}</Text>
                      </td>
                      <td>
                        <Text fz="sm">
                          {p.product?.name ?? "—"}
                          {p.product?.category ? (
                            <Text component="span" fz="xs" c="dimmed">
                              {" "}
                              ({p.product.category})
                            </Text>
                          ) : null}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text fz="sm">
                          {formatMoney(p.quantity)} {p.unit ?? ""}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text fz="sm">{formatMoney(p.rate)}</Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text fz="sm" fw={500}>
                          {formatMoney(p.productAmount)}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Tooltip
                          label={tripExpenseTooltip(p)}
                          withArrow
                          multiline
                          maw={260}
                        >
                          <Text fz="sm">{formatMoney(sumTripExpenses(p))}</Text>
                        </Tooltip>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text
                          fz="sm"
                          c={toNumber(p.lossAmount) > 0 ? "red" : undefined}
                        >
                          {formatMoney(p.lossAmount)}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text
                          fz="sm"
                          c={toNumber(p.discountAmount) > 0 ? "orange" : undefined}
                        >
                          {formatMoney(p.discountAmount)}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text fz="sm" fw={700}>
                          {formatMoney(p.grandTotal)}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text fz="sm" c="green">
                          {formatMoney(p.paidAmount)}
                        </Text>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text
                          fz="sm"
                          fw={700}
                          c={toNumber(p.dueAmount) > 0 ? "red" : "green"}
                        >
                          {formatMoney(p.dueAmount)}
                        </Text>
                      </td>
                      <td>
                        <Group spacing={4} position="center" noWrap>
                          <Tooltip label="View / Invoice">
                            <ActionIcon
                              color="grape"
                              variant="subtle"
                              onClick={() => openView(p)}
                            >
                              <IconEye size={16} />
                            </ActionIcon>
                          </Tooltip>
                          {toNumber(p.dueAmount) > 0 && (
                            <Tooltip label="Add Payment">
                              <ActionIcon
                                color="green"
                                variant="subtle"
                                onClick={() => openPay(p)}
                              >
                                <IconCash size={16} />
                              </ActionIcon>
                            </Tooltip>
                          )}
                          <Tooltip label="Edit">
                            <ActionIcon
                              color="blue"
                              variant="subtle"
                              onClick={() => openEdit(p)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Delete">
                            <ActionIcon
                              color="red"
                              variant="subtle"
                              onClick={() => openDelete(p)}
                            >
                              <IconTrash size={16} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </ScrollArea>
        </Box>

        {totalPages > 1 && (
          <Group position="apart" p="md">
            <Text fz="xs" c="dimmed">
              Page {safePage} of {totalPages} · {filtered.length} record
              {filtered.length === 1 ? "" : "s"}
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
        title={`Edit Purchase — ${editTarget?.purchaseNo ?? ""}`}
        size="xl"
        centered
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={editLoading} />

          <form onSubmit={editForm.onSubmit(handleUpdate)}>
            <Grid>
              <Grid.Col span={4}>
                <StyledSelect
                  label="Seller"
                  required
                  searchable
                  data={sellerOptions}
                  {...editForm.getInputProps("sellerId")}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <StyledSelect
                  label="Product"
                  required
                  searchable
                  data={productOptions}
                  {...editForm.getInputProps("productId")}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <StyledTextInput
                  label="Purchase Date"
                  type="date"
                  required
                  {...editForm.getInputProps("purchasedAt")}
                />
              </Grid.Col>
            </Grid>

            <Grid mt="sm">
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Quantity"
                  type="number"
                  step="0.01"
                  required
                  {...editForm.getInputProps("quantity")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledSelect
                  label="Unit"
                  data={UNIT_OPTIONS}
                  {...editForm.getInputProps("unit")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Rate"
                  type="number"
                  step="0.01"
                  required
                  {...editForm.getInputProps("rate")}
                />
              </Grid.Col>
            </Grid>

            <Divider my="md" label="Expenses" labelPosition="left" />
            <Grid>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Garivara"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("garivara")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Oil"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("oil")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Tools"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("tools")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Plaza"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("plaza")}
                />
              </Grid.Col>
            </Grid>
            <Grid mt="sm">
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Gari GB"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("gariGb")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Police"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("police")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Breakfast"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("breakfast")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Labour"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("labour")}
                />
              </Grid.Col>
            </Grid>
            <Grid mt="sm">
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Other Expense"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("otherExpense")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Loss Quantity"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("lossQuantity")}
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <StyledTextInput
                  label="Discount Amount (৳)"
                  type="number"
                  step="0.01"
                  {...editForm.getInputProps("discountAmount")}
                />
              </Grid.Col>
            </Grid>

            <StyledTextarea
              label="Note"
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
                Cancel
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
                Save Changes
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
        title={`Add Payment — ${payTarget?.purchaseNo ?? ""}`}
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
                  <b>Grand:</b> ৳ {formatMoney(payTarget.grandTotal)}
                </Text>
                <Text fz="sm">
                  <b>Paid:</b> ৳ {formatMoney(payTarget.paidAmount)}
                </Text>
                <Text fz="sm" c="red">
                  <b>Due:</b> ৳ {formatMoney(payTarget.dueAmount)}
                </Text>
              </Group>
            </Card>
          )}

          <form onSubmit={payForm.onSubmit(handleAddPayment)}>
            <Grid>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="Amount (৳)"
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
                  description="Seller মাফ করলে এখানে দাও"
                  {...payForm.getInputProps("discountAmount")}
                />
              </Grid.Col>
            </Grid>
            <Grid mt="sm">
              <Grid.Col span={6}>
                <StyledSelect
                  label="Method"
                  required
                  data={METHOD_OPTIONS}
                  {...payForm.getInputProps("method")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="Payment Date"
                  type="date"
                  required
                  {...payForm.getInputProps("paidAt")}
                />
              </Grid.Col>
            </Grid>
            <Grid mt="sm">
              <Grid.Col span={12}>
                <StyledTextInput
                  label="Reference"
                  placeholder="TrxID (optional)"
                  {...payForm.getInputProps("reference")}
                />
              </Grid.Col>
            </Grid>
            <StyledTextarea
              label="Note"
              mt="md"
              minRows={2}
              {...payForm.getInputProps("note")}
            />

            {/* ✅ Live preview */}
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
                  New Grand: ৳ {formatMoney(payLiveTotals.newGrandTotal)}
                </Text>
                <Text fz="xs">
                  New Paid: ৳ {formatMoney(payLiveTotals.newPaidTotal)}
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
                Cancel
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
                Add Payment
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
        title="Delete Purchase"
        centered
        size="sm"
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={deleteLoading} />

          <Text fz="sm" mb="lg">
            Delete purchase{" "}
            <Text component="span" fw={600}>
              {deleteTarget?.purchaseNo}
            </Text>{" "}
            ({deleteTarget?.seller?.name} — ৳
            {formatMoney(deleteTarget?.grandTotal)})? This cannot be undone.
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
              Cancel
            </Button>
            <Button color="red" onClick={handleDelete} loading={deleteLoading}>
              Delete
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
          setViewSeller(null);
        }}
        title={`Purchase Invoice — ${viewTarget?.purchaseNo ?? ""}`}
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
                  setViewSeller(null);
                }}
              >
                Close
              </Button>
              <Button
                leftIcon={<IconPrinter size={16} />}
                onClick={handlePrintInvoice}
                sx={{
                  backgroundColor: FURNITURE_PRIMARY,
                  "&:hover": { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                }}
              >
                Print
              </Button>
            </Group>

            <Box
              id="printable-invoice"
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
                      Purchase Invoice
                    </Text>
                  </Box>
                  <Box style={{ textAlign: "right" }}>
                    <Text fw={700} fz="sm">
                      {viewTarget.purchaseNo}
                    </Text>
                    <Text fz="xs" c="dimmed">
                      {formatDate(viewTarget.purchasedAt)}
                    </Text>
                  </Box>
                </Group>
              </Box>

              {/* ✅ Seller block with address made prominent for print */}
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
                      সেলার / Seller
                    </Text>
                    <Text fw={700} fz="md" mt={2}>
                      {viewTarget.seller?.name ?? "—"}
                    </Text>

                    {(viewTarget.seller?.phone || viewSeller?.phone) && (
                      <Text fz="xs" c="dimmed" mt={2}>
                        ফোন: {viewTarget.seller?.phone ?? viewSeller?.phone}
                      </Text>
                    )}

                    {/* Seller address — prominent on print */}
                    <Text fz="xs" mt={2} style={{ color: "#000" }}>
                      <strong>ঠিকানা:</strong>{" "}
                      {viewSeller?.address?.trim() ||
                        sellers.find((s) => s.id === viewTarget.sellerId)
                          ?.address?.trim() ||
                        "—"}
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
                {viewSellerLoading && (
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
                        ৳ {formatMoney(viewTarget.productAmount)}
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </Box>

              {(viewTarget.expenses ?? []).length > 0 && (
                <Box mb="lg" className="stmt-section">
                  <Text fw={700} fz="sm" mb="xs" sx={{ color: FURNITURE_PRIMARY }}>
                    Trip Expenses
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
                        <tr style={{ backgroundColor: "#FFF8E1" }}>
                          <th style={{ padding: "6px 12px" }}>Category</th>
                          <th
                            style={{ padding: "6px 12px", textAlign: "right" }}
                          >
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(viewTarget.expenses ?? [])
                          .filter((e) =>
                            (
                              TRIP_CATEGORIES as readonly string[]
                            ).includes(e.category),
                          )
                          .map((e) => (
                            <tr key={e.id}>
                              <td style={{ padding: "6px 12px" }}>
                                {TRIP_CAT_LABEL[e.category] ?? e.category}
                              </td>
                              <td
                                style={{
                                  padding: "6px 12px",
                                  textAlign: "right",
                                }}
                              >
                                ৳ {formatMoney(e.amount)}
                              </td>
                            </tr>
                          ))}
                        <tr
                          className="stmt-total-row"
                          style={{
                            backgroundColor: "#FFF3E0",
                            fontWeight: 700,
                          }}
                        >
                          <td style={{ padding: "6px 12px" }}>
                            Expense Total
                          </td>
                          <td
                            style={{ padding: "6px 12px", textAlign: "right" }}
                          >
                            ৳ {formatMoney(sumTripExpenses(viewTarget))}
                          </td>
                        </tr>
                      </tbody>
                    </Table>
                  </Box>
                </Box>
              )}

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
                    <Text fz="sm">Product Amount</Text>
                    <Text fz="sm" fw={800}>
                      ৳ {formatMoney(viewTarget.productAmount)}
                    </Text>
                  </Box>
                  <Box
                    className="stmt-sum-row"
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                      borderBottom: "1px solid #E0E0E0",
                    }}
                  >
                    <Text fz="sm">Trip Expense</Text>
                    <Text fz="sm" fw={600}>
                      ৳ {formatMoney(sumTripExpenses(viewTarget))}
                    </Text>
                  </Box>
                  {toNumber(viewTarget.lossAmount) > 0 && (
                    <Box
                      className="stmt-sum-row"
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "6px 0",
                        borderBottom: "1px solid #E0E0E0",
                      }}
                    >
                      <Text fz="sm" c="red">
                        Loss
                      </Text>
                      <Text fz="sm" fw={600} c="red">
                        ৳ {formatMoney(viewTarget.lossAmount)}
                      </Text>
                    </Box>
                  )}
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
                      Grand Total
                    </Text>
                    <Text fz="sm" fw={700} sx={{ color: FURNITURE_PRIMARY }}>
                      ৳ {formatMoney(viewTarget.grandTotal)}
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
                    <Text fz="sm">Paid</Text>
                    <Text fz="sm" fw={600}>
                      ৳ {formatMoney(viewTarget.paidAmount)}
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
                      c={toNumber(viewTarget.dueAmount) > 0 ? "red" : "green"}
                    >
                      ৳ {formatMoney(viewTarget.dueAmount)}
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

export default PurchaseEntry;