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
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */
type PayMethod = "CASH" | "BKASH" | "NAGAD" | "BANK";

type ExpenseCategory =
  | "WOOD"
  | "VARNISH"
  | "HARDWARE"
  | "LABOUR"
  | "SALARY"
  | "RENT"
  | "ELECTRICITY"
  | "WATER"
  | "TRANSPORT"
  | "MAINTENANCE"
  | "EQUIPMENT"
  | "TOOLS"
  | "GARIVARA"
  | "OIL"
  | "PLAZA"
  | "POLICE"
  | "BREAKFAST"
  | "OTHER";

interface ExpenseFormValues {
  category: ExpenseCategory | "";
  amount: number | "";
  method: PayMethod;
  date: string;
  payee: string;
  reference: string;
  note: string;
}

interface Expense {
  id: number;
  expenseNo: string;
  category: ExpenseCategory;
  amount: string | number;
  method: PayMethod;
  date: string;
  payee?: string | null;
  reference?: string | null;
  note?: string | null;
  createdAt?: string;
  createdBy?: { id: number; name: string; email?: string };
}

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */
const CATEGORY_OPTIONS = [
  { value: "WOOD", label: "কাঠ (Wood)" },
  { value: "VARNISH", label: "বার্নিশ / পেইন্ট (Varnish)" },
  { value: "HARDWARE", label: "হার্ডওয়্যার (Hardware)" },
  { value: "LABOUR", label: "শ্রমিক (Labour)" },
  { value: "SALARY", label: "বেতন (Salary)" },
  { value: "RENT", label: "ভাড়া (Rent)" },
  { value: "ELECTRICITY", label: "বিদ্যুৎ (Electricity)" },
  { value: "WATER", label: "পানি (Water)" },
  { value: "TRANSPORT", label: "পরিবহন (Transport)" },
  { value: "MAINTENANCE", label: "রক্ষণাবেক্ষণ (Maintenance)" },
  { value: "EQUIPMENT", label: "সরঞ্জাম (Equipment)" },
  { value: "TOOLS", label: "টুলস (Tools)" },
  { value: "GARIVARA", label: "গাড়িভাড়া (Garivara)" },
  { value: "OIL", label: "তেল (Oil)" },
  { value: "PLAZA", label: "প্লাজা (Plaza)" },
  { value: "POLICE", label: "পুলিশ (Police)" },
  { value: "BREAKFAST", label: "নাস্তা (Breakfast)" },
  { value: "OTHER", label: "অন্যান্য (Other)" },
];

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  WOOD: "কাঠ",
  VARNISH: "বার্নিশ",
  HARDWARE: "হার্ডওয়্যার",
  LABOUR: "শ্রমিক",
  SALARY: "বেতন",
  RENT: "ভাড়া",
  ELECTRICITY: "বিদ্যুৎ",
  WATER: "পানি",
  TRANSPORT: "পরিবহন",
  MAINTENANCE: "রক্ষণাবেক্ষণ",
  EQUIPMENT: "সরঞ্জাম",
  TOOLS: "টুলস",
  GARIVARA: "গাড়িভাড়া",
  OIL: "তেল",
  PLAZA: "প্লাজা",
  POLICE: "পুলিশ",
  BREAKFAST: "নাস্তা",
  OTHER: "অন্যান্য",
};

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  WOOD: "brown",
  VARNISH: "orange",
  HARDWARE: "gray",
  LABOUR: "blue",
  SALARY: "indigo",
  RENT: "violet",
  ELECTRICITY: "yellow",
  WATER: "cyan",
  TRANSPORT: "teal",
  MAINTENANCE: "green",
  EQUIPMENT: "lime",
  TOOLS: "grape",
  GARIVARA: "pink",
  OIL: "red",
  PLAZA: "dark",
  POLICE: "dark",
  BREAKFAST: "yellow",
  OTHER: "gray",
};

const METHOD_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "BANK", label: "Bank Transfer" },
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
/*  Validators                                                                */
/* -------------------------------------------------------------------------- */
const createValidator = {
  category: isNotEmpty("ক্যাটাগরি নির্বাচন করুন"),
  amount: (v: any) =>
    v === "" || v === undefined || v === null
      ? "টাকার পরিমাণ দিন"
      : !Number.isFinite(Number(v)) || Number(v) <= 0
      ? "টাকা ০ এর বেশি হতে হবে"
      : null,
  method: isNotEmpty("পেমেন্ট মেথড নির্বাচন করুন"),
  date: (v: any) => (!v ? "তারিখ দিন" : null),
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */
const ExpenseEntry = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  /* Loading */
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);

  /* Data */
  const [expenses, setExpenses] = useState<Expense[]>([]);

  /* Filters */
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  /* Edit */
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  /* Delete */
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  Forms                                                             */
  /* ------------------------------------------------------------------ */
  const form = useForm<ExpenseFormValues>({
    initialValues: {
      category: "",
      amount: "",
      method: "CASH",
      date: todayISO(),
      payee: "",
      reference: "",
      note: "",
    },
    validate: createValidator,
  });

  const editForm = useForm<ExpenseFormValues>({
    initialValues: {
      category: "",
      amount: "",
      method: "CASH",
      date: todayISO(),
      payee: "",
      reference: "",
      note: "",
    },
    validate: createValidator,
  });

  /* ------------------------------------------------------------------ */
  /*  Debounce                                                          */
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
  }, [fromDate, toDate, categoryFilter, limit]);

  /* ------------------------------------------------------------------ */
  /*  Fetch                                                             */
  /* ------------------------------------------------------------------ */
  const fetchExpenses = useCallback(async () => {
    setListLoading(true);
    try {
      const params: Record<string, string> = {};
      if (fromDate) params.from = toISO(fromDate)!;
      if (toDate) params.to = toISO(toDate)!;
      if (categoryFilter) params.category = categoryFilter;

      const res = await axios.get("/expense", { params });
      setExpenses(unwrapArray<Expense>(res?.data));
    } catch (err: any) {
      console.error("Failed to fetch expenses:", err);
      showNotification({
        title: "খরচ লোড ব্যর্থ",
        message: err?.response?.data?.message || "লিস্ট লোড করা যায়নি।",
        color: "red",
      });
    } finally {
      setListLoading(false);
    }
  }, [fromDate, toDate, categoryFilter]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  /* ------------------------------------------------------------------ */
  /*  Create                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = async (values: ExpenseFormValues) => {
    setLoading(true);
    try {
      const payload = {
        category: values.category as ExpenseCategory,
        amount: toNumber(values.amount),
        method: values.method,
        date: values.date,
        payee: values.payee?.trim() || undefined,
        reference: values.reference?.trim() || undefined,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.post("/expense", payload);
      if (res.status === 200 || res.status === 201) {
        const created = res?.data?.data ?? res?.data ?? {};
        showNotification({
          title: "খরচ তৈরি হয়েছে",
          message: `${
            created?.expenseNo ?? ""
          } — ৳${formatMoney(payload.amount)} রেকর্ড হয়েছে।`,
          color: "green",
        });
        form.reset();
        fetchExpenses();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "খরচ তৈরি ব্যর্থ",
        message: serverMsg || err?.message || "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Edit open                                                         */
  /* ------------------------------------------------------------------ */
  const openEdit = (e: Expense) => {
    setEditTarget(e);
    editForm.setValues({
      category: e.category,
      amount: toNumber(e.amount),
      method: e.method,
      date: e.date.slice(0, 10),
      payee: e.payee ?? "",
      reference: e.reference ?? "",
      note: e.note ?? "",
    });
    editForm.resetDirty();
    setEditOpen(true);
  };

  /* ------------------------------------------------------------------ */
  /*  Update                                                            */
  /* ------------------------------------------------------------------ */
  const handleUpdate = async (values: ExpenseFormValues) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload = {
        category: values.category as ExpenseCategory,
        amount: toNumber(values.amount),
        method: values.method,
        date: values.date,
        payee: values.payee?.trim() || undefined,
        reference: values.reference?.trim() || undefined,
        note: values.note?.trim() || undefined,
      };

      const res = await axios.patch(`/expense/${editTarget.id}`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "খরচ আপডেট হয়েছে",
          message: `${editTarget.expenseNo} আপডেট হয়েছে।`,
          color: "green",
        });
        setEditOpen(false);
        setEditTarget(null);
        fetchExpenses();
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
  const openDelete = (e: Expense) => {
    setDeleteTarget(e);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.delete(`/expense/${deleteTarget.id}`);
      if (res.status === 200 || res.status === 204) {
        showNotification({
          title: "খরচ ডিলিট হয়েছে",
          message: `${deleteTarget.expenseNo} মুছে ফেলা হয়েছে।`,
          color: "green",
        });
        setDeleteOpen(false);
        setDeleteTarget(null);
        fetchExpenses();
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
  /*  Filtered                                                          */
  /* ------------------------------------------------------------------ */
  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter((e) =>
      [e.expenseNo, e.payee, e.reference, e.note, e.category]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [expenses, debouncedSearch]);

  /* ------------------------------------------------------------------ */
  /*  Totals                                                            */
  /* ------------------------------------------------------------------ */
  const totals = useMemo(() => {
    let amount = 0;
    for (const e of filtered) amount += toNumber(e.amount);
    return { amount, count: filtered.length };
  }, [filtered]);

  /* ------------------------------------------------------------------ */
  /*  Category breakdown                                                */
  /* ------------------------------------------------------------------ */
  const categoryBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, { total: number; count: number }>();
    for (const e of filtered) {
      const entry = map.get(e.category) ?? { total: 0, count: 0 };
      entry.total += toNumber(e.amount);
      entry.count += 1;
      map.set(e.category, entry);
    }
    return Array.from(map.entries())
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.total - a.total);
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
    setCategoryFilter("");
    setSearch("");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    fromDate || toDate || categoryFilter || search.trim(),
  );

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <LayoutHr both>
      <Title order={2}>খরচ এন্ট্রি</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? "inherit" : "gray"} mb={16}>
          ফার্মের সাধারণ খরচ রেকর্ড করুন — বেতন, খাদ্য, ঔষধ, বিদ্যুৎ বিল,
          ভাড়া ইত্যাদি।
        </Text>
      </Box>

      {/* ================================================================= */}
      {/* Entry Form                                                        */}
      {/* ================================================================= */}
      <Box mt={20} mb={8}>
        <Text fw={500}>খরচ এন্ট্রি ফর্ম</Text>
      </Box>

      <Card p={16} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <LoadingOverlay visible={loading} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={4}>
              <StyledSelect
                label="ক্যাটাগরি"
                placeholder="ক্যাটাগরি নির্বাচন করুন"
                required
                searchable
                data={CATEGORY_OPTIONS}
                {...form.getInputProps("category")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="টাকার পরিমাণ"
                placeholder="0.00"
                type="number"
                step="0.01"
                min="0.01"
                required
                {...form.getInputProps("amount")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="তারিখ"
                type="date"
                required
                {...form.getInputProps("date")}
              />
            </Grid.Col>
          </Grid>

          <Grid mt="sm">
            <Grid.Col span={4}>
              <StyledSelect
                label="পেমেন্ট মেথড"
                required
                data={METHOD_OPTIONS}
                {...form.getInputProps("method")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="পেই (Payee)"
                placeholder="যেমন: করিম মিয়া (worker)"
                {...form.getInputProps("payee")}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="রেফারেন্স"
                placeholder="বিল / ইনভয়েস নং (ঐচ্ছিক)"
                {...form.getInputProps("reference")}
              />
            </Grid.Col>
          </Grid>

          <StyledTextarea
            label="নোট"
            placeholder="অতিরিক্ত তথ্য (ঐচ্ছিক)"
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
      {/* Summary cards                                                     */}
      {/* ================================================================= */}
      <Grid mt={40} mb="sm">
        <Grid.Col span={6}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              মোট খরচ
            </Text>
            <Text fz="xl" fw={700} style={{ color: "#C62828" }}>
              ৳ {formatMoney(totals.amount)}
            </Text>
            <Text fz="xs" c="dimmed">
              {totals.count} টি এন্ট্রি
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={6}>
          <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              ক্যাটাগরি
            </Text>
            <Text fz="xl" fw={700}>
              {categoryBreakdown.length} টি
            </Text>
            <Text fz="xs" c="dimmed">
              ভিন্ন ধরনের খরচ
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Category breakdown */}
      {categoryBreakdown.length > 0 && (
        <Card p="md" mt="sm" mb="sm" sx={{ border: "1px solid #DADCE0" }}>
          <Text fw={500} mb="sm" fz="sm">
            ক্যাটাগরি ব্রেকডাউন
          </Text>
          <Grid>
            {categoryBreakdown.map((c) => {
              const pct = totals.amount
                ? (c.total / totals.amount) * 100
                : 0;
              return (
                <Grid.Col span={4} key={c.category}>
                  <Card p="sm" sx={{ border: "1px solid #DADCE0" }}>
                    <Group position="apart" noWrap>
                      <Badge
                        color={CATEGORY_COLORS[c.category] ?? "gray"}
                        variant="light"
                        size="sm"
                      >
                        {CATEGORY_LABELS[c.category] ?? c.category}
                      </Badge>
                      <Text fz="xs" c="dimmed">
                        {c.count} টি
                      </Text>
                    </Group>
                    <Text fz="lg" fw={700} mt={6}>
                      ৳ {formatMoney(c.total)}
                    </Text>
                    <Text fz="xs" c="dimmed">
                      {pct.toFixed(1)}% of total
                    </Text>
                  </Card>
                </Grid.Col>
              );
            })}
          </Grid>
        </Card>
      )}

      {/* ================================================================= */}
      {/* Filters                                                           */}
      {/* ================================================================= */}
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
              ক্যাটাগরি
            </Text>
            <StyledSelect
              placeholder="সব ক্যাটাগরি"
              clearable
              searchable
              data={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(v) => setCategoryFilter(v ?? "")}
            />
          </Grid.Col>
          <Grid.Col span={3}>
            <Text fz="xs" c="dimmed" mb={4}>
              সার্চ
            </Text>
            <TextInput
              placeholder="খরচ নং, পেই, রেফারেন্স…"
              icon={<IconSearch size={14} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              size="sm"
            />
          </Grid.Col>
        </Grid>

        <Grid mt="sm" align="flex-end">
          <Grid.Col span={9} />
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
                  onClick={fetchExpenses}
                  loading={listLoading}
                >
                  <IconRefresh size={16} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Grid.Col>
        </Grid>
      </Card>

      {/* ================================================================= */}
      {/* Table                                                             */}
      {/* ================================================================= */}
      <Card p={0} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={listLoading} />

          <ScrollArea>
            <Table
              striped
              highlightOnHover
              verticalSpacing="sm"
              horizontalSpacing="md"
              sx={{ minWidth: 1150 }}
            >
              <thead>
                <tr>
                  <th style={{ width: 50, textAlign: "center" }}>#</th>
                  <th>খরচ নং</th>
                  <th>তারিখ</th>
                  <th>ক্যাটাগরি</th>
                  <th style={{ textAlign: "right" }}>টাকা</th>
                  <th>মেথড</th>
                  <th>পেই</th>
                  <th>রেফারেন্স</th>
                  <th>নোট</th>
                  <th style={{ textAlign: "center", width: 100 }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={10}>
                      <Text align="center" c="dimmed" py="lg">
                        {listLoading
                          ? "লোড হচ্ছে…"
                          : hasActiveFilters
                          ? "ফিল্টারে কিছু মিলেনি।"
                          : "এখনো কোনো খরচ নেই। উপরের ফর্ম থেকে যোগ করুন।"}
                      </Text>
                    </td>
                  </tr>
                ) : (
                  pageItems.map((e, index) => (
                    <tr key={e.id}>
                      <td style={{ textAlign: "center" }}>
                        <Text fz="sm" c="dimmed">
                          {(safePage - 1) * limit + index + 1}
                        </Text>
                      </td>
                      <td>
                        <Text fw={500} fz="sm">
                          {e.expenseNo}
                        </Text>
                      </td>
                      <td>
                        <Text fz="sm">{formatDate(e.date)}</Text>
                      </td>
                      <td>
                        <Badge
                          color={CATEGORY_COLORS[e.category] ?? "gray"}
                          variant="light"
                          size="sm"
                        >
                          {CATEGORY_LABELS[e.category] ?? e.category}
                        </Badge>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Text fz="sm" fw={600}>
                          ৳ {formatMoney(e.amount)}
                        </Text>
                      </td>
                      <td>
                        <Badge
                          color={METHOD_COLORS[e.method] ?? "gray"}
                          variant={isDark ? "light" : "filled"}
                          size="sm"
                        >
                          {e.method}
                        </Badge>
                      </td>
                      <td>
                        <Text fz="sm">{e.payee || "—"}</Text>
                      </td>
                      <td>
                        <Text fz="sm">{e.reference || "—"}</Text>
                      </td>
                      <td>
                        <Text fz="sm" lineClamp={1}>
                          {e.note || "—"}
                        </Text>
                      </td>
                      <td>
                        <Group spacing={4} position="center" noWrap>
                          <Tooltip label="এডিট">
                            <ActionIcon
                              color="blue"
                              variant="subtle"
                              onClick={() => openEdit(e)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="ডিলিট">
                            <ActionIcon
                              color="red"
                              variant="subtle"
                              onClick={() => openDelete(e)}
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

      {/* ================================================================= */}
      {/* Edit Modal                                                        */}
      {/* ================================================================= */}
      <Modal
        opened={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditTarget(null);
        }}
        title={`খরচ এডিট — ${editTarget?.expenseNo ?? ""}`}
        size="lg"
        centered
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={editLoading} />

          <form onSubmit={editForm.onSubmit(handleUpdate)}>
            <Grid>
              <Grid.Col span={6}>
                <StyledSelect
                  label="ক্যাটাগরি"
                  required
                  searchable
                  data={CATEGORY_OPTIONS}
                  {...editForm.getInputProps("category")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="টাকার পরিমাণ"
                  type="number"
                  step="0.01"
                  required
                  {...editForm.getInputProps("amount")}
                />
              </Grid.Col>
            </Grid>

            <Grid mt="sm">
              <Grid.Col span={6}>
                <StyledSelect
                  label="পেমেন্ট মেথড"
                  required
                  data={METHOD_OPTIONS}
                  {...editForm.getInputProps("method")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="তারিখ"
                  type="date"
                  required
                  {...editForm.getInputProps("date")}
                />
              </Grid.Col>
            </Grid>

            <Grid mt="sm">
              <Grid.Col span={6}>
                <StyledTextInput
                  label="পেই"
                  placeholder="যেমন: করিম মিয়া"
                  {...editForm.getInputProps("payee")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="রেফারেন্স"
                  placeholder="বিল / ইনভয়েস"
                  {...editForm.getInputProps("reference")}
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

      {/* ================================================================= */}
      {/* Delete Modal                                                      */}
      {/* ================================================================= */}
      <Modal
        opened={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteTarget(null);
        }}
        title="খরচ ডিলিট"
        centered
        size="sm"
      >
        <Box sx={{ position: "relative" }}>
          <LoadingOverlay visible={deleteLoading} />

          <Text fz="sm" mb="lg">
            আপনি কি নিশ্চিত{" "}
            <Text component="span" fw={600}>
              {deleteTarget?.expenseNo}
            </Text>{" "}
            (
            {deleteTarget
              ? CATEGORY_LABELS[deleteTarget.category] ?? deleteTarget.category
              : ""}{" "}
            — ৳{formatMoney(deleteTarget?.amount)}) ডিলিট করতে চান? এই কাজ
            ফিরিয়ে আনা যাবে না।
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
    </LayoutHr>
  );
};

export default ExpenseEntry;