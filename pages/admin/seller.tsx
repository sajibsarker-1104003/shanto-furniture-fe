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
  Switch,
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
  IconEye,
  IconPrinter,
  IconRefresh,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { StyledTextInput, StyledTextarea } from "@/shared/components";

import { useAppSelector } from "@/redux/hooks";
import axios from "@/config/axios";

/* -------------------------------------------------------------------------- */
/*  FurnitureMill theme — wood/brown                                          */
/* -------------------------------------------------------------------------- */
const FURNITURE_PRIMARY = "#6D4C41";
const FURNITURE_PRIMARY_LIGHT = "#8D6E63";
const FURNITURE_PRIMARY_DARK = "#4E342E";

/* -------------------------------------------------------------------------- */
/*  Shop info (printed in the statement header)                               */
/* -------------------------------------------------------------------------- */
const SHOP_NAME = "রিসা পোল্ট্রি";
const SHOP_OWNER = "Furniture Mill";
const SHOP_MOBILE = "01990-499875";
const SHOP_MANAGER_MOBILE = "01903-386487";
const SHOP_ADDRESS = "আড়াইওড়া, বিদ্যাসাগরপাড়, আদর্শ সদর, কুমিল্লা।";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */
interface SellerFormValues {
  name: string;
  phone?: string;
  address?: string;
  note?: string;
  isActive?: boolean;
}

interface Seller {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
  note?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: { purchases: number };
}

interface LedgerRow {
  date: string;
  type: "PURCHASE" | "PAYMENT" | "TRIP_EXPENSE";
  refNo: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  meta?: any;
}

interface SellerStatement {
  seller: {
    id: number;
    name: string;
    phone?: string | null;
    address?: string | null;
    note?: string | null;
    isActive: boolean;
    createdAt: string;
  };
  from: string | null;
  to: string | null;
  purchasesCount: number;
  ledger: LedgerRow[];
  summary: {
    totalPurchases: number;
    totalPaid: number;
    closingDue: number;
    tripExpenseRows: number;
    totalDiscount?: number; // sum of purchase.discountAmount
    totalLoss?: number; // sum of purchase.lossAmount
  };
}

/* -------------------------------------------------------------------------- */
/*  Validator                                                                 */
/* -------------------------------------------------------------------------- */
const buildValidator = () => ({
  name: (v: string) => {
    const len = v?.trim().length ?? 0;
    if (len < 2) return "নাম কমপক্ষে ২ অক্ষরের হতে হবে";
    if (len > 150) return "নাম ১৫০ অক্ষরের বেশি হতে পারবে না";
    return null;
  },
  phone: (v?: string) =>
    !v
      ? null
      : /^[0-9+\-\s()]{6,20}$/.test(v)
        ? null
        : "সঠিক ফোন নম্বর দিন",
  address: (v?: string) =>
    !v ? null : v.length > 255 ? "ঠিকানা ২৫৫ অক্ষরের বেশি নয়" : null,
  note: (v?: string) =>
    !v ? null : v.length > 500 ? "নোট ৫০০ অক্ষরের বেশি নয়" : null,
});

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
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */
const SellerEntry = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [search, setSearch] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Seller | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Seller | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* Statement modal state */
  const [statementOpen, setStatementOpen] = useState(false);
  const [statementSeller, setStatementSeller] = useState<Seller | null>(null);
  const [statement, setStatement] = useState<SellerStatement | null>(null);
  const [statementLoading, setStatementLoading] = useState(false);
  const [statementFrom, setStatementFrom] = useState<Date | null>(null);
  const [statementTo, setStatementTo] = useState<Date | null>(null);

  /* ------------------------------------------------------------------ */
  /*  Create form                                                       */
  /* ------------------------------------------------------------------ */
  const form = useForm<SellerFormValues>({
    initialValues: {
      name: "",
      phone: "",
      address: "",
      note: "",
    },
    validate: buildValidator(),
  });

  /* ------------------------------------------------------------------ */
  /*  Edit form                                                         */
  /* ------------------------------------------------------------------ */
  const editForm = useForm<SellerFormValues>({
    initialValues: {
      name: "",
      phone: "",
      address: "",
      note: "",
      isActive: true,
    },
    validate: buildValidator(),
  });

  /* ------------------------------------------------------------------ */
  /*  Fetch                                                             */
  /* ------------------------------------------------------------------ */
  const fetchSellers = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await axios.get("/seller");
      setSellers(unwrapArray<Seller>(res?.data));
    } catch (err: any) {
      console.error("Failed to fetch sellers:", err);
      showNotification({
        title: "সেলার লোড ব্যর্থ",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "সেলার লিস্ট লোড করা যায়নি।",
        color: "red",
      });
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSellers();
  }, [fetchSellers]);

  /* ------------------------------------------------------------------ */
  /*  Create                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = async (values: SellerFormValues) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        ...(values.phone?.trim() ? { phone: values.phone.trim() } : {}),
        ...(values.address?.trim()
          ? { address: values.address.trim() }
          : {}),
        ...(values.note?.trim() ? { note: values.note.trim() } : {}),
      };

      const res = await axios.post("/seller", payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "সেলার তৈরি হয়েছে",
          message: `${payload.name} সফলভাবে যোগ করা হয়েছে।`,
          color: "green",
        });
        form.reset();
        fetchSellers();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "সেলার তৈরি ব্যর্থ",
        message: serverMsg || err?.message || "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Open edit                                                         */
  /* ------------------------------------------------------------------ */
  const openEdit = (seller: Seller) => {
    setEditTarget(seller);
    editForm.setValues({
      name: seller.name ?? "",
      phone: seller.phone ?? "",
      address: seller.address ?? "",
      note: seller.note ?? "",
      isActive: seller.isActive ?? true,
    });
    editForm.resetDirty();
    setEditOpen(true);
  };

  /* ------------------------------------------------------------------ */
  /*  Update                                                            */
  /* ------------------------------------------------------------------ */
  const handleUpdate = async (values: SellerFormValues) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        phone: values.phone?.trim() ?? "",
        address: values.address?.trim() ?? "",
        note: values.note?.trim() ?? "",
        isActive: values.isActive,
      };

      const res = await axios.patch(`/seller/${editTarget.id}`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "সেলার আপডেট হয়েছে",
          message: `${payload.name} সফলভাবে আপডেট হয়েছে।`,
          color: "green",
        });
        setEditOpen(false);
        setEditTarget(null);
        fetchSellers();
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
  const openDelete = (seller: Seller) => {
    setDeleteTarget(seller);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.delete(`/seller/${deleteTarget.id}`);
      if (res.status === 200 || res.status === 204) {
        showNotification({
          title: "সেলার ডিলিট হয়েছে",
          message: `${deleteTarget.name} সফলভাবে মুছে ফেলা হয়েছে।`,
          color: "green",
        });
        setDeleteOpen(false);
        setDeleteTarget(null);
        fetchSellers();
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
  /*  Statement                                                         */
  /* ------------------------------------------------------------------ */
  const loadStatement = useCallback(
    async (sellerId: number, from?: Date | null, to?: Date | null) => {
      setStatementLoading(true);
      try {
        const params: Record<string, string> = {};
        if (from) params.from = toISO(from)!;
        if (to) params.to = toISO(to)!;
        const res = await axios.get(`/seller/${sellerId}/statement`, {
          params,
        });
        const raw = res?.data;
        const data = raw?.data ?? raw;
        setStatement(data as SellerStatement);
      } catch (err: any) {
        showNotification({
          title: "Statement লোড ব্যর্থ",
          message:
            err?.response?.data?.message ||
            err?.message ||
            "লোড করা যায়নি।",
          color: "red",
        });
      } finally {
        setStatementLoading(false);
      }
    },
    [],
  );

  const openStatement = (seller: Seller) => {
    setStatementSeller(seller);
    setStatement(null);
    setStatementFrom(null);
    setStatementTo(null);
    setStatementOpen(true);
    loadStatement(seller.id);
  };

  const applyStatementFilter = () => {
    if (!statementSeller) return;
    loadStatement(statementSeller.id, statementFrom, statementTo);
  };

  const clearStatementFilter = () => {
    setStatementFrom(null);
    setStatementTo(null);
    if (statementSeller) loadStatement(statementSeller.id, null, null);
  };

  const handlePrintStatement = () => {
    if (typeof window === "undefined") return;
    window.print();
  };

  /* ------------------------------------------------------------------ */
  /*  Filtered                                                          */
  /* ------------------------------------------------------------------ */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sellers;
    return sellers.filter((s) =>
      [s.name, s.phone, s.address, s.note]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [sellers, search]);

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <LayoutHr both>
      {/* Print styles — A4 portrait, high-contrast for B&W printers */}

<style jsx global>{`
  @import url("https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@500;600;700;800;900&display=swap");

  /* Screen + print: bold amounts */
  #printable-seller-statement td[style*="text-align: right"] {
    font-weight: 800 !important;
    white-space: nowrap;
    word-break: normal;
    color: #000 !important;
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
    #printable-seller-statement {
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

    #printable-seller-statement,
    #printable-seller-statement * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 700 !important;
      text-shadow: none !important;
      opacity: 1 !important;
    }

    /* HEADER */
    #printable-seller-statement .stmt-header {
      border-bottom: 4px solid #000 !important;
      padding-bottom: 8px !important;
      margin-bottom: 12px !important;
    }

    #printable-seller-statement .stmt-shop-name {
      font-size: 30px !important;
      font-weight: 900 !important;
      -webkit-text-stroke: 0.5px #000 !important;
    }

    /* SELLER / PARTY BOX */
    #printable-seller-statement .stmt-party-box {
      background: #fff !important;
      border: 3px solid #000 !important;
      border-radius: 0 !important;
      padding: 8px 12px !important;
      margin-bottom: 12px !important;
    }

    /* PARTY NAME */
    #printable-seller-statement .stmt-party-box strong,
    #printable-seller-statement .stmt-party-box .mantine-Text-root {
      color: #000 !important;
      font-weight: 800 !important;
    }

    /* STATUS BADGES */
    #printable-seller-statement .mantine-Badge-root {
      background: #fff !important;
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      border: 2px solid #000 !important;
      border-radius: 4px !important;
      font-size: 13px !important;
      font-weight: 900 !important;
      height: auto !important;
      padding: 3px 9px !important;
      text-transform: none !important;
    }

    /* LEDGER */
    #printable-seller-statement .stmt-ledger-box {
      border: 3px solid #000 !important;
      border-radius: 0 !important;
      margin-bottom: 12px !important;
    }

    #printable-seller-statement table {
      width: 100% !important;
      border-collapse: collapse !important;
      table-layout: auto !important;
      font-size: 13.5px !important;
    }

    #printable-seller-statement th,
    #printable-seller-statement td {
      background: #fff !important;
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      border: 1.5px solid #000 !important;
      padding: 5px 7px !important;
      font-weight: 700 !important;
      word-break: break-word;
    }

    /* TABLE HEADER: BLACK BACKGROUND + WHITE TEXT */
    #printable-seller-statement thead th {
      background: #000 !important;
      color: #fff !important;
      -webkit-text-fill-color: #fff !important;
      font-weight: 900 !important;
      font-size: 14px !important;
      -webkit-text-stroke: 0.3px #fff !important;
    }

    /* AMOUNT COLUMNS */
    #printable-seller-statement tbody td:nth-child(n + 5),
    #printable-seller-statement thead th:nth-child(n + 5) {
      white-space: nowrap !important;
      word-break: normal !important;
      padding-left: 12px !important;
      padding-right: 12px !important;
    }

    #printable-seller-statement tbody td:nth-child(n + 5) {
      font-weight: 900 !important;
      font-size: 14.5px !important;
      -webkit-text-stroke: 0.25px #000 !important;
    }

    /* TOTAL ROW */
    #printable-seller-statement tfoot td {
      background: #fff !important;
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 900 !important;
      font-size: 15px !important;
      border: 1.5px solid #000 !important;
      border-top: 3px solid #000 !important;
      white-space: nowrap !important;
      word-break: normal !important;
      -webkit-text-stroke: 0.35px #000 !important;
    }

    #printable-seller-statement tfoot td * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 900 !important;
    }

    #printable-seller-statement tfoot td.stmt-total-amount {
      padding: 8px 16px !important;
      min-width: 110px;
    }

    /* SUMMARY BOXES */
    #printable-seller-statement .stmt-summary-box {
      background: #fff !important;
      border: 3px solid #000 !important;
      border-radius: 0 !important;
      padding: 10px 12px !important;
    }

    #printable-seller-statement .stmt-summary-box,
    #printable-seller-statement .stmt-summary-box * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      opacity: 1 !important;
      text-shadow: none !important;
    }

    /* SUMMARY LABELS */
    #printable-seller-statement .stmt-summary-label {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-size: 15px !important;
      font-weight: 900 !important;
      -webkit-text-stroke: 0.3px #000 !important;
    }

    /* SUMMARY VALUES: EXTRA DEEP BLACK */
    #printable-seller-statement .stmt-summary-value {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-size: 24px !important;
      font-weight: 900 !important;
      white-space: nowrap !important;
      opacity: 1 !important;
      -webkit-text-stroke: 0.7px #000 !important;
      text-shadow: none !important;
    }

    /* FOOTER */
    #printable-seller-statement .stmt-footer {
      margin-top: 18px !important;
      padding-top: 8px !important;
      border-top: 2px dashed #000 !important;
    }

    #printable-seller-statement .stmt-footer * {
      color: #000 !important;
      -webkit-text-fill-color: #000 !important;
      font-weight: 700 !important;
    }

    /* PRINT PAGE BREAK */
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


      <Title order={2}>সেলার এন্ট্রি</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? "inherit" : "gray"} mb={16}>
          সাপ্লায়ার / ডিলার যোগ করুন, যাদের থেকে কাঠ বা আসবাবপত্র কেনা হয়।
        </Text>
      </Box>

      {/* ================================================================= */}
      {/* Entry Form                                                        */}
      {/* ================================================================= */}
      <Box mt={20} mb={8}>
        <Text fw={500}>সেলার এন্ট্রি ফর্ম</Text>
      </Box>

      <Card p={16} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <LoadingOverlay visible={loading} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={12}>
              <StyledTextInput
                label="সেলার নাম"
                placeholder="যেমন: করিম পাইকারি"
                required
                {...form.getInputProps("name")}
              />
            </Grid.Col>
          </Grid>

          <Grid>
            <Grid.Col span={6}>
              <StyledTextInput
                label="ফোন নম্বর"
                placeholder="01711-000000"
                mt="md"
                {...form.getInputProps("phone")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <StyledTextInput
                label="ঠিকানা"
                placeholder="সাভার, ঢাকা"
                mt="md"
                {...form.getInputProps("address")}
              />
            </Grid.Col>
          </Grid>

          <StyledTextarea
            label="নোট"
            placeholder="অতিরিক্ত তথ্য (optional)"
            mt="md"
            minRows={2}
            {...form.getInputProps("note")}
          />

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

      {/* ================================================================= */}
      {/* Seller List                                                       */}
      {/* ================================================================= */}
      <Box mt={40} mb={8}>
        <Group position="apart" align="center">
          <Text fw={500}>
            সেলার লিস্ট{" "}
            <Text component="span" c="dimmed" fz="sm">
              ({filtered.length})
            </Text>
          </Text>

          <Group spacing="xs">
            <TextInput
              placeholder="নাম, ফোন, ঠিকানা খুঁজুন…"
              icon={<IconSearch size={14} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              size="xs"
              sx={{ width: 260 }}
            />
            <Tooltip label="রিফ্রেশ">
              <ActionIcon
                variant="default"
                size="lg"
                onClick={fetchSellers}
                loading={listLoading}
              >
                <IconRefresh size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </Box>

      <Card p={0} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={listLoading} />

          <ScrollArea>
            <Table
              striped
              highlightOnHover
              verticalSpacing="sm"
              horizontalSpacing="md"
              sx={{ minWidth: 950 }}
            >
              <thead>
                <tr>
                  <th style={{ width: 50, textAlign: "center" }}>#</th>
                  <th>নাম</th>
                  <th>ফোন</th>
                  <th>ঠিকানা</th>
                  <th>নোট</th>
                  <th style={{ textAlign: "center" }}>স্ট্যাটাস</th>
                  <th style={{ textAlign: "center", width: 130 }}>
                    অ্যাকশন
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <Text align="center" c="dimmed" py="lg">
                        {listLoading
                          ? "লোড হচ্ছে…"
                          : sellers.length === 0
                            ? "এখনো কোনো সেলার নেই। উপরের ফর্ম থেকে যোগ করুন।"
                            : "সার্চের সাথে কিছু মিলেনি।"}
                      </Text>
                    </td>
                  </tr>
                ) : (
                  filtered.map((s, index) => (
                    <tr key={s.id}>
                      <td style={{ textAlign: "center" }}>
                        <Text fz="sm" c="dimmed">
                          {index + 1}
                        </Text>
                      </td>
                      <td>
                        <Text fw={500} fz="sm">
                          {s.name}
                        </Text>
                      </td>
                      <td>
                        <Text fz="sm">{s.phone || "—"}</Text>
                      </td>
                      <td>
                        <Text fz="sm" lineClamp={1}>
                          {s.address || "—"}
                        </Text>
                      </td>
                      <td>
                        <Text fz="sm" lineClamp={1}>
                          {s.note || "—"}
                        </Text>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <Badge
                          color={s.isActive ? "green" : "gray"}
                          variant={isDark ? "light" : "filled"}
                          size="sm"
                        >
                          {s.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </Badge>
                      </td>
                      <td>
                        <Group spacing={4} position="center" noWrap>
                          <Tooltip label="Statement / বিবরণ">
                            <ActionIcon
                              color="grape"
                              variant="subtle"
                              onClick={() => openStatement(s)}
                            >
                              <IconEye size={16} />
                            </ActionIcon>
                          </Tooltip>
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
                  ))
                )}
              </tbody>
            </Table>
          </ScrollArea>
        </Box>
      </Card>

      {/* ================================================================= */}
      {/* Edit Modal                                                        */}
      {/* ================================================================= */}
      <Modal
        opened={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditTarget(null);
        }}
        title={`এডিট সেলার — ${editTarget?.name ?? ""}`}
        size="lg"
        centered
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={editLoading} />

          <form onSubmit={editForm.onSubmit(handleUpdate)}>
            <Grid>
              <Grid.Col span={12}>
                <StyledTextInput
                  label="সেলার নাম"
                  placeholder="যেমন: করিম পাইকারি"
                  required
                  {...editForm.getInputProps("name")}
                />
              </Grid.Col>
            </Grid>

            <Grid>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="ফোন নম্বর"
                  placeholder="01711-000000"
                  mt="md"
                  {...editForm.getInputProps("phone")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="ঠিকানা"
                  placeholder="সাভার, ঢাকা"
                  mt="md"
                  {...editForm.getInputProps("address")}
                />
              </Grid.Col>
            </Grid>

            <StyledTextarea
              label="নোট"
              placeholder="অতিরিক্ত তথ্য (optional)"
              mt="md"
              minRows={2}
              {...editForm.getInputProps("note")}
            />

            <Box mt="md">
              <Switch
                label="সক্রিয়"
                checked={editForm.values.isActive ?? true}
                onChange={(e) =>
                  editForm.setFieldValue("isActive", e.currentTarget.checked)
                }
              />
            </Box>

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

      {/* ================================================================= */}
      {/* Delete Modal                                                      */}
      {/* ================================================================= */}
      <Modal
        opened={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        title="সেলার ডিলিট"
        centered
        size="sm"
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={deleteLoading} />

          <Text fz="sm" mb="lg">
            আপনি কি নিশ্চিত{" "}
            <Text component="span" fw={600}>
              {deleteTarget?.name}
            </Text>{" "}
            কে ডিলিট করতে চান? এই কাজটি ফিরিয়ে আনা যাবে না।
          </Text>

          <Text fz="xs" c="dimmed" mb="lg">
            <strong>নোট:</strong> পারচেজ হিস্ট্রি থাকলে সেলার ডিলিট হবে না,
            শুধু নিষ্ক্রিয় হবে।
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

      {/* ================================================================= */}
      {/* Seller Statement Modal                                            */}
      {/* ================================================================= */}
      <Modal
        opened={statementOpen}
        onClose={() => {
          setStatementOpen(false);
          setStatementSeller(null);
          setStatement(null);
        }}
        title={`Seller Statement — ${statementSeller?.name ?? ""}`}
        size="xl"
        centered
        styles={{ body: { padding: 0 } }}
      >
        <Box>
          {/* Filter + Print bar (hidden when printing) */}
          <Box
            className="no-print"
            p="md"
            sx={{ borderBottom: "1px solid #E0E0E0" }}
          >
            <Grid align="flex-end">
              <Grid.Col span={3}>
                <Text fz="xs" c="dimmed" mb={4}>
                  শুরু
                </Text>
                <TextInput
                  type="date"
                  size="sm"
                  value={statementFrom ? toISO(statementFrom) ?? "" : ""}
                  onChange={(e) =>
                    setStatementFrom(
                      e.currentTarget.value
                        ? new Date(e.currentTarget.value)
                        : null,
                    )
                  }
                />
              </Grid.Col>
              <Grid.Col span={3}>
                <Text fz="xs" c="dimmed" mb={4}>
                  শেষ
                </Text>
                <TextInput
                  type="date"
                  size="sm"
                  value={statementTo ? toISO(statementTo) ?? "" : ""}
                  onChange={(e) =>
                    setStatementTo(
                      e.currentTarget.value
                        ? new Date(e.currentTarget.value)
                        : null,
                    )
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Group position="right" spacing="xs">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={clearStatementFilter}
                  >
                    Clear
                  </Button>
                  <Button
                    size="sm"
                    onClick={applyStatementFilter}
                    sx={{
                      backgroundColor: FURNITURE_PRIMARY,
                      "&:hover": { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                    }}
                  >
                    Apply
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={<IconPrinter size={14} />}
                    onClick={handlePrintStatement}
                    variant="default"
                  >
                    Print
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      setStatementOpen(false);
                      setStatementSeller(null);
                      setStatement(null);
                    }}
                  >
                    Close
                  </Button>
                </Group>
              </Grid.Col>
            </Grid>
          </Box>

          {/* Printable area */}
          <Box sx={{ position: "relative" }}>
            <LoadingOverlay visible={statementLoading} />

            {statement && (
              <Box
                id="printable-seller-statement"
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
                        Seller Statement / Account Ledger
                      </Text>
                    </Box>
                    <Box style={{ textAlign: "right" }}>
                      <Text fz="xs" c="dimmed">
                        Generated
                      </Text>
                      <Text fw={600} fz="sm">
                        {new Date().toLocaleDateString()}
                      </Text>
                      {(statement.from || statement.to) && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          Period: {statement.from ?? "…"} →{" "}
                          {statement.to ?? "…"}
                        </Text>
                      )}
                    </Box>
                  </Group>
                </Box>

                {/* Seller info — address made prominent for print */}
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
                        {statement.seller.name}
                      </Text>

                      {statement.seller.phone && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          ফোন: {statement.seller.phone}
                        </Text>
                      )}

                      {/* Seller address — prominent on print */}
                      <Text fz="xs" mt={2} style={{ color: "#000" }}>
                        <strong>ঠিকানা:</strong>{" "}
                        {statement.seller.address?.trim() ||
                          statementSeller?.address?.trim() ||
                          "—"}
                      </Text>

                      {statement.seller.note && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          নোট: {statement.seller.note}
                        </Text>
                      )}
                    </Grid.Col>

                    <Grid.Col span={5}>
                      <Box style={{ textAlign: "right" }}>
                        <Text fz="xs" tt="uppercase" c="dimmed" fw={600}>
                          Status
                        </Text>
                        <Badge
                          color={statement.seller.isActive ? "green" : "gray"}
                          variant="light"
                          mt={4}
                        >
                          {statement.seller.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Text fz="xs" c="dimmed" mt={6}>
                          মোট পারচেজ: {statement.purchasesCount}
                        </Text>
                      </Box>
                    </Grid.Col>
                  </Grid>
                </Box>

                {/* Ledger table */}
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
                    sx={{ fontSize: 12 }}
                  >
                    <thead>
                      <tr style={{ backgroundColor: "#F1F8E9" }}>
                        <th style={{ padding: "8px 10px" }}>তারিখ</th>
                        <th style={{ padding: "8px 10px" }}>ধরন</th>
                        <th style={{ padding: "8px 10px" }}>রেফারেন্স</th>
                        <th style={{ padding: "8px 10px" }}>বিবরণ</th>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "right",
                          }}
                        >
                          পারচেজ
                        </th>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "right",
                          }}
                        >
                          পেমেন্ট
                        </th>
                        <th
                          style={{
                            padding: "8px 10px",
                            textAlign: "right",
                          }}
                        >
                          ব্যালেন্স
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {statement.ledger.length === 0 ? (
                        <tr>
                          <td colSpan={7}>
                            <Text fz="xs" c="dimmed" ta="center" py="md">
                              এই পিরিয়ডে কোনো লেনদেন নেই
                            </Text>
                          </td>
                        </tr>
                      ) : (
                        statement.ledger.map((row, i) => {
                          const isTrip = row.type === "TRIP_EXPENSE";
                          const bg =
                            row.type === "PURCHASE"
                              ? "#FFFFFF"
                              : row.type === "PAYMENT"
                                ? "#F5F9FF"
                                : "#FFF8E1";
                          const badgeColor =
                            row.type === "PURCHASE"
                              ? "orange"
                              : row.type === "PAYMENT"
                                ? "green"
                                : "yellow";
                          const badgeLabel =
                            row.type === "PURCHASE"
                              ? "ক্রয়"
                              : row.type === "PAYMENT"
                                ? "পেমেন্ট"
                                : "ট্রিপ খরচ";

                          return (
                            <tr key={i} style={{ backgroundColor: bg }}>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {formatDate(row.date)}
                              </td>
                              <td style={{ padding: "6px 10px" }}>
                                <Badge
                                  size="xs"
                                  variant="light"
                                  color={badgeColor}
                                >
                                  {badgeLabel}
                                </Badge>
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  fontWeight: 500,
                                }}
                              >
                                {row.refNo}
                              </td>
                              <td style={{ padding: "6px 10px" }}>
                                {row.description}
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  textAlign: "right",
                                  color:
                                    row.debit > 0 ? "#C62828" : undefined,
                                }}
                              >
                                {row.debit > 0
                                  ? `৳ ${formatMoney(row.debit)}`
                                  : "—"}
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  textAlign: "right",
                                  color:
                                    row.credit > 0 ? "#2E7D32" : undefined,
                                }}
                              >
                                {row.credit > 0
                                  ? `৳ ${formatMoney(row.credit)}`
                                  : "—"}
                              </td>
                              <td
                                style={{
                                  padding: "6px 10px",
                                  textAlign: "right",
                                  fontWeight: 600,
                                }}
                              >
                                {isTrip
                                  ? "—"
                                  : `৳ ${formatMoney(row.balance)}`}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    <tfoot>
                      <tr
                        className="stmt-total-row"
                        style={{
                          backgroundColor: "#fff",
                          borderTop: "3px solid #000",
                        }}
                      >
                        <td
                          colSpan={4}
                          className="stmt-total-label"
                          style={{
                            padding: "12px 14px",
                            textAlign: "right",
                            whiteSpace: "nowrap",
                            color: "#000",
                            fontWeight: 900,
                          }}
                        >
                          সর্বমোট
                        </td>
                        <td
                          className="stmt-total-amount"
                          style={{
                            padding: "12px 16px",
                            textAlign: "right",
                            whiteSpace: "nowrap",
                            color: "#000",
                            fontWeight: 900,
                          }}
                        >
                          ৳ {formatMoney(statement.summary.totalPurchases)}
                        </td>
                        <td
                          className="stmt-total-amount"
                          style={{
                            padding: "12px 16px",
                            textAlign: "right",
                            whiteSpace: "nowrap",
                            color: "#000",
                            fontWeight: 900,
                          }}
                        >
                          ৳ {formatMoney(statement.summary.totalPaid)}
                        </td>
                        <td
                          className="stmt-total-amount"
                          style={{
                            padding: "12px 16px",
                            textAlign: "right",
                            whiteSpace: "nowrap",
                            color: "#000",
                            fontWeight: 900,
                          }}
                        >
                          ৳ {formatMoney(statement.summary.closingDue)}
                        </td>
                      </tr>
                    </tfoot>
                  </Table>
                </Box>

                {/* Summary cards — WHITE background, DEEP BLACK bold text */}
                <Grid mt="lg">
                  <Grid.Col span={4}>
                    <Box
                      className="stmt-summary-box"
                      sx={{
                        backgroundColor: "#fff",
                        border: "3px solid #000",
                        borderRadius: 0,
                        padding: 12,
                      }}
                    >
                      <Text
                        className="stmt-summary-label"
                        fz="sm"
                        tt="uppercase"
                        style={{ color: "#000", fontWeight: 800, opacity: 1 }}
                      >
                        মোট পারচেজ
                      </Text>
                      <Text
                        className="stmt-summary-value"
                        fz={24}
                        style={{ color: "#000", fontWeight: 900, opacity: 1 }}
                      >
                        ৳ {formatMoney(statement.summary.totalPurchases)}
                      </Text>
                    </Box>
                  </Grid.Col>

                  <Grid.Col span={4}>
                    <Box
                      className="stmt-summary-box"
                      sx={{
                        backgroundColor: "#fff",
                        border: "3px solid #000",
                        borderRadius: 0,
                        padding: 12,
                      }}
                    >
                      <Text
                        className="stmt-summary-label"
                        fz="sm"
                        tt="uppercase"
                        style={{ color: "#000", fontWeight: 800, opacity: 1 }}
                      >
                        পরিশোধিত
                      </Text>
                      <Text
                        className="stmt-summary-value"
                        fz={24}
                        style={{ color: "#000", fontWeight: 900, opacity: 1 }}
                      >
                        ৳ {formatMoney(statement.summary.totalPaid)}
                      </Text>
                    </Box>
                  </Grid.Col>

                  <Grid.Col span={4}>
                    <Box
                      className="stmt-summary-box"
                      sx={{
                        backgroundColor: "#fff",
                        border: "3px solid #000",
                        borderRadius: 0,
                        padding: 12,
                      }}
                    >
                      <Text
                        className="stmt-summary-label"
                        fz="sm"
                        tt="uppercase"
                        style={{ color: "#000", fontWeight: 800, opacity: 1 }}
                      >
                        বাকি (Closing Due)
                      </Text>
                      <Text
                        className="stmt-summary-value"
                        fz={24}
                        style={{ color: "#000", fontWeight: 900, opacity: 1 }}
                      >
                        ৳ {formatMoney(statement.summary.closingDue)}
                      </Text>
                    </Box>
                  </Grid.Col>
                </Grid>

                {/* Discount / Loss breakdown — only when there is any.
                    "মোট পারচেজ" above is already NET of these. */}
                {(toNumber(statement.summary.totalDiscount) > 0 ||
                  toNumber(statement.summary.totalLoss) > 0) && (
                  <Grid mt="sm">
                    {toNumber(statement.summary.totalDiscount) > 0 && (
                      <Grid.Col span={4}>
                        <Box
                          className="stmt-summary-box"
                          sx={{
                            backgroundColor: "#fff",
                            border: "3px solid #000",
                            borderRadius: 0,
                            padding: 12,
                          }}
                        >
                          <Text
                            className="stmt-summary-label"
                            fz="sm"
                            tt="uppercase"
                            style={{
                              color: "#000",
                              fontWeight: 800,
                              opacity: 1,
                            }}
                          >
                            ছাড় (Discount)
                          </Text>
                          <Text
                            className="stmt-summary-value"
                            fz={24}
                            style={{
                              color: "#000",
                              fontWeight: 900,
                              opacity: 1,
                            }}
                          >
                            ৳ {formatMoney(statement.summary.totalDiscount)}
                          </Text>
                        </Box>
                      </Grid.Col>
                    )}

                    {toNumber(statement.summary.totalLoss) > 0 && (
                      <Grid.Col span={4}>
                        <Box
                          className="stmt-summary-box"
                          sx={{
                            backgroundColor: "#fff",
                            border: "3px solid #000",
                            borderRadius: 0,
                            padding: 12,
                          }}
                        >
                          <Text
                            className="stmt-summary-label"
                            fz="sm"
                            tt="uppercase"
                            style={{
                              color: "#000",
                              fontWeight: 800,
                              opacity: 1,
                            }}
                          >
                            লস (Loss)
                          </Text>
                          <Text
                            className="stmt-summary-value"
                            fz={24}
                            style={{
                              color: "#000",
                              fontWeight: 900,
                              opacity: 1,
                            }}
                          >
                            ৳ {formatMoney(statement.summary.totalLoss)}
                          </Text>
                        </Box>
                      </Grid.Col>
                    )}
                  </Grid>
                )}

                {/* Footer */}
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
                    এটি একটি কম্পিউটার-জেনারেটেড বিবরণ — {SHOP_NAME}
                  </Text>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Modal>
    </LayoutHr>
  );
};

export default SellerEntry;