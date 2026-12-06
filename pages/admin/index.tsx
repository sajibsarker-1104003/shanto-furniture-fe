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
  ScrollArea,
  SimpleGrid,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip,
} from "@mantine/core";
import { showNotification } from "@mantine/notifications";
import {
  IconArrowDown,
  IconArrowUp,
  IconCalendar,
  IconChartBar,
  IconCoin,
  IconRefresh,
  IconShoppingCart,
  IconTruck,
  IconWallet,
} from "@tabler/icons-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAppSelector } from "@/redux/hooks";
import axios from "@/config/axios";

/* -------------------------------------------------------------------------- */
/*  Theme                                                                     */
/* -------------------------------------------------------------------------- */
const POULTRY_GREEN = "#2E7D32";
const POULTRY_GREEN_LIGHT = "#43A047";
const RED = "#D32F2F";
const ORANGE = "#F57C00";
const BLUE = "#1976D2";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */
interface OverviewData {
  today: {
    purchase: {
      count: number;
      grandTotal: number;
      paid: number;
      due: number;
      expense: number;
      loss: number;
    };
    sale: {
      count: number;
      amount: number;
      received: number;
      due: number;
    };
    expense: { count: number; amount: number };
    cashIn: number;
    cashOut: number;
    netCash: number;
  };
  month: {
    purchase: {
      count: number;
      productAmount: number;
      tripExpense: number;
      grandTotal: number;
      loss: number;
    };
    sale: {
      count: number;
      amount: number;
      received: number;
      due: number;
    };
    expense: { count: number; amount: number };
    revenue: number;
    cogs: number;
    grossProfit: number;
    netProfit: number;
    cashIn: number;
    cashOut: number;
    netCash: number;
  };
  dues: {
    toSellers: number;
    fromParties: number;
    net: number;
  };
}

interface TrendDay {
  date: string;
  purchase: number;
  sale: number;
  expense: number;
  cashIn: number;
  cashOut: number;
  netCash: number;
  profit: number;
}

interface TopData {
  topParties: Array<{
    party?: { id: number; name: string; phone?: string };
    totalSale: number;
    totalDue: number;
    count: number;
  }>;
  topSellers: Array<{
    seller?: { id: number; name: string; phone?: string };
    totalPurchase: number;
    totalDue: number;
    count: number;
  }>;
  topProducts: Array<{
    product?: { id: number; name: string; category: string };
    totalSale: number;
    totalQuantity: number;
    count: number;
  }>;
}

interface Activity {
  type: "PURCHASE" | "SALE" | "EXPENSE";
  id: number;
  refNo: string;
  amount: string | number;
  date: string;
  description: string;
}

interface RangeData {
  from: string;
  to: string;
  purchase: {
    count: number;
    productAmount: number;
    discountAmount: number;
    lossAmount: number;
    grandTotal: number;
    paidAmount: number;
    dueAmount: number;
    tripExpense: number;
    tripBreakdown: Record<string, number>;
  };
  sale: {
    count: number;
    amount: number;
    discountAmount: number;
    netAmount: number;
    received: number;
    due: number;
  };
  expense: {
    total: number;
    breakdown: Array<{ category: string; amount: number; count: number }>;
  };
  cash: {
    cashIn: number;
    cashOut: number;
    netCash: number;
  };
  summary: {
    totalSale: number;
    totalPurchase: number;
    totalExpense: number;
    totalLoss: number;
    profit: number;
  };
  purchases: any[];
  sales: any[];
  expenses: any[];
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */
const toNumber = (v: any): number => {
  if (v === "" || v === undefined || v === null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const formatMoney = (v: any): string =>
  toNumber(v).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatMoneyShort = (v: any): string => {
  const n = toNumber(v);
  if (Math.abs(n) >= 10_000_000) return `৳${(n / 10_000_000).toFixed(2)}Cr`;
  if (Math.abs(n) >= 100_000) return `৳${(n / 100_000).toFixed(2)}L`;
  return `৳${formatMoney(n)}`;
};

const formatDateShort = (v?: string): string => {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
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

/* -------------------------------------------------------------------------- */
/*  Stat card                                                                 */
/* -------------------------------------------------------------------------- */
interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  icon?: React.ReactNode;
}

const StatCard = ({ label, value, sub, color, icon }: StatCardProps) => (
  <Card
    p="md"
    sx={{ border: "1px solid #DADCE0", height: "100%" }}
    radius="md"
  >
    <Group position="apart" align="flex-start">
      <Box>
        <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
          {label}
        </Text>
        <Text fz="xl" fw={700} mt={6} style={{ color }}>
          {value}
        </Text>
        {sub && (
          <Text fz="xs" c="dimmed" mt={4}>
            {sub}
          </Text>
        )}
      </Box>
      {icon && (
        <Box
          sx={{
            background: color ? `${color}15` : "#EEE",
            padding: 8,
            borderRadius: 8,
            color,
          }}
        >
          {icon}
        </Box>
      )}
    </Group>
  </Card>
);

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */
const Dashboard = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [trend, setTrend] = useState<TrendDay[]>([]);
  const [top, setTop] = useState<TopData | null>(null);
  const [recent, setRecent] = useState<Activity[]>([]);
  const [trendDays, setTrendDays] = useState(7);

  /* ---- Date range filter state ---- */
  const [rangeFrom, setRangeFrom] = useState<string>(todayISO());
  const [rangeTo, setRangeTo] = useState<string>(todayISO());
  const [rangeData, setRangeData] = useState<RangeData | null>(null);
  const [rangeLoading, setRangeLoading] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  Fetch all base data                                               */
  /* ------------------------------------------------------------------ */
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, trRes, topRes, recRes] = await Promise.all([
        axios.get("/dashboard/overview"),
        axios.get(`/dashboard/trend?days=${trendDays}`),
        axios.get("/dashboard/top?limit=5"),
        axios.get("/dashboard/recent?limit=10"),
      ]);

      const ovRaw = ovRes?.data;
      const ovData = ovRaw?.data ?? ovRaw;
      if (
        ovData &&
        typeof ovData === "object" &&
        ovData.today &&
        ovData.month &&
        ovData.dues
      ) {
        setOverview(ovData as OverviewData);
      } else {
        console.warn("Overview response invalid:", ovRaw);
        setOverview(null);
      }

      const trRaw = trRes?.data;
      const trData = trRaw?.data ?? trRaw;
      setTrend(Array.isArray(trData?.trend) ? trData.trend : []);

      const topRaw = topRes?.data;
      const topData = topRaw?.data ?? topRaw;
      if (
        topData &&
        typeof topData === "object" &&
        Array.isArray(topData.topParties)
      ) {
        setTop(topData as TopData);
      } else {
        setTop(null);
      }

      const recRaw = recRes?.data;
      const recData = recRaw?.data ?? recRaw;
      setRecent(Array.isArray(recData) ? recData : []);
    } catch (err: any) {
      console.error("Dashboard fetch error:", err);
      showNotification({
        title: "ড্যাশবোর্ড লোড ব্যর্থ",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "ডাটা লোড করা যায়নি।",
        color: "red",
      });
    } finally {
      setLoading(false);
    }
  }, [trendDays]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  /* ------------------------------------------------------------------ */
  /*  Fetch range data                                                  */
  /* ------------------------------------------------------------------ */
  const fetchRange = useCallback(async () => {
    if (!rangeFrom) {
      showNotification({
        title: "তারিখ দিন",
        message: "শুরুর তারিখ নির্বাচন করুন।",
        color: "orange",
      });
      return;
    }
    setRangeLoading(true);
    try {
      const params: Record<string, string> = { from: rangeFrom };
      if (rangeTo) params.to = rangeTo;

      const res = await axios.get("/dashboard/range", { params });
      const raw = res?.data;
      const data = raw?.data ?? raw;
      if (data && data.purchase && data.sale) {
        setRangeData(data as RangeData);
      } else {
        setRangeData(null);
      }
    } catch (err: any) {
      console.error("Range fetch error:", err);
      showNotification({
        title: "রেঞ্জ ডাটা লোড ব্যর্থ",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "আবার চেষ্টা করুন।",
        color: "red",
      });
    } finally {
      setRangeLoading(false);
    }
  }, [rangeFrom, rangeTo]);

  /* Auto-fetch range for today on first load */
  useEffect(() => {
    fetchRange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------------------------------------------ */
  /*  Trend chart                                                       */
  /* ------------------------------------------------------------------ */
  const trendMax = useMemo(() => {
    if (trend.length === 0) return 1;
    return Math.max(
      ...trend.map((t) => Math.max(t.sale, t.purchase, t.expense)),
      1,
    );
  }, [trend]);

  const dataReady =
    overview && overview.today && overview.month && overview.dues;

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <LayoutHr both>
      <Group position="apart" align="center" mb="sm">
        <Title order={2}>ড্যাশবোর্ড</Title>
        <Tooltip label="রিফ্রেশ">
          <ActionIcon
            variant="default"
            size={36}
            onClick={fetchAll}
            loading={loading}
          >
            <IconRefresh size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
      <Divider my="sm" />

      <Box sx={{ position: "relative" }}>
        <LoadingOverlay visible={loading && !overview} />

        {/* ============================================================= */}
        {/* DATE RANGE FILTER — always visible                            */}
        {/* ============================================================= */}
        <Card p="md" mb="lg" sx={{ border: "1px solid #DADCE0" }}>
          <Group position="apart" mb="sm">
            <Text fw={600} fz="sm" tt="uppercase" c="dimmed">
              <IconCalendar size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
              নির্দিষ্ট তারিখ অনুযায়ী দেখুন
            </Text>
            <Button
              size="xs"
              variant="subtle"
              leftIcon={<IconRefresh size={14} />}
              onClick={fetchRange}
              loading={rangeLoading}
            >
              রিফ্রেশ
            </Button>
          </Group>

          <Grid align="flex-end">
            <Grid.Col span={4}>
              <Text fz="xs" c="dimmed" mb={4}>
                শুরুর তারিখ
              </Text>
              <TextInput
                type="date"
                value={rangeFrom}
                onChange={(e) => setRangeFrom(e.currentTarget.value)}
                size="sm"
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <Text fz="xs" c="dimmed" mb={4}>
                শেষ তারিখ (ঐচ্ছিক)
              </Text>
              <TextInput
                type="date"
                value={rangeTo}
                onChange={(e) => setRangeTo(e.currentTarget.value)}
                size="sm"
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <Button
                fullWidth
                loading={rangeLoading}
                onClick={fetchRange}
                sx={{
                  backgroundColor: POULTRY_GREEN,
                  "&:hover": { backgroundColor: POULTRY_GREEN_LIGHT },
                }}
              >
                ডাটা দেখুন
              </Button>
            </Grid.Col>
          </Grid>

          {rangeData && (
            <>
              <Text fz="xs" c="dimmed" mt="md" mb="xs">
                {rangeData.from === rangeData.to
                  ? `তারিখ: ${rangeData.from}`
                  : `রেঞ্জ: ${rangeData.from} → ${rangeData.to}`}
              </Text>
              <SimpleGrid cols={4}>
                <StatCard
                  label="মোট সেল"
                  value={formatMoneyShort(rangeData.sale.netAmount)}
                  sub={`${rangeData.sale.count} টি · Discount ৳${formatMoney(
                    rangeData.sale.discountAmount,
                  )}`}
                  color={POULTRY_GREEN}
                  icon={<IconShoppingCart size={22} />}
                />
                <StatCard
                  label="মোট কেনা"
                  value={formatMoneyShort(rangeData.purchase.grandTotal)}
                  sub={`${rangeData.purchase.count} টি · Trip ৳${formatMoney(
                    rangeData.purchase.tripExpense,
                  )}`}
                  color={ORANGE}
                  icon={<IconTruck size={22} />}
                />
                <StatCard
                  label="মোট খরচ"
                  value={formatMoneyShort(rangeData.summary.totalExpense)}
                  sub={`General ৳${formatMoney(
                    rangeData.expense.total,
                  )} · Trip ৳${formatMoney(rangeData.purchase.tripExpense)}`}
                  color={RED}
                  icon={<IconCoin size={22} />}
                />
                <StatCard
                  label="লাভ / ক্ষতি"
                  value={formatMoneyShort(rangeData.summary.profit)}
                  sub={`Cash ৳${formatMoney(rangeData.cash.netCash)}`}
                  color={rangeData.summary.profit >= 0 ? POULTRY_GREEN : RED}
                  icon={
                    rangeData.summary.profit >= 0 ? (
                      <IconArrowUp size={22} />
                    ) : (
                      <IconArrowDown size={22} />
                    )
                  }
                />
              </SimpleGrid>

              {/* Extra breakdown */}
              <Grid mt="sm">
                <Grid.Col md={4}>
                  <Card p="sm" sx={{ backgroundColor: isDark ? "#1B5E2022" : "#E8F5E9" }}>
                    <Text fz="xs" c="dimmed" fw={600} tt="uppercase">
                      সেল বিস্তারিত
                    </Text>
                    <Group position="apart" mt={6}>
                      <Text fz="xs">Gross</Text>
                      <Text fz="xs" fw={600}>
                        ৳ {formatMoney(rangeData.sale.amount)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="orange">
                        Discount
                      </Text>
                      <Text fz="xs" fw={600} c="orange">
                        ৳ {formatMoney(rangeData.sale.discountAmount)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="green">
                        Received
                      </Text>
                      <Text fz="xs" fw={600} c="green">
                        ৳ {formatMoney(rangeData.sale.received)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="red">
                        Due
                      </Text>
                      <Text fz="xs" fw={600} c="red">
                        ৳ {formatMoney(rangeData.sale.due)}
                      </Text>
                    </Group>
                  </Card>
                </Grid.Col>
                <Grid.Col md={4}>
                  <Card p="sm" sx={{ backgroundColor: isDark ? "#F57C0022" : "#FFF3E0" }}>
                    <Text fz="xs" c="dimmed" fw={600} tt="uppercase">
                      কেনা বিস্তারিত
                    </Text>
                    <Group position="apart" mt={6}>
                      <Text fz="xs">Product</Text>
                      <Text fz="xs" fw={600}>
                        ৳ {formatMoney(rangeData.purchase.productAmount)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="orange">
                        Discount
                      </Text>
                      <Text fz="xs" fw={600} c="orange">
                        ৳ {formatMoney(rangeData.purchase.discountAmount)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="red">
                        Loss
                      </Text>
                      <Text fz="xs" fw={600} c="red">
                        ৳ {formatMoney(rangeData.purchase.lossAmount)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="green">
                        Paid
                      </Text>
                      <Text fz="xs" fw={600} c="green">
                        ৳ {formatMoney(rangeData.purchase.paidAmount)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="red">
                        Due
                      </Text>
                      <Text fz="xs" fw={600} c="red">
                        ৳ {formatMoney(rangeData.purchase.dueAmount)}
                      </Text>
                    </Group>
                  </Card>
                </Grid.Col>
                <Grid.Col md={4}>
                  <Card p="sm" sx={{ backgroundColor: isDark ? "#1976D222" : "#E3F2FD" }}>
                    <Text fz="xs" c="dimmed" fw={600} tt="uppercase">
                      ক্যাশ ফ্লো
                    </Text>
                    <Group position="apart" mt={6}>
                      <Text fz="xs" c="green">
                        Cash In
                      </Text>
                      <Text fz="xs" fw={600} c="green">
                        ৳ {formatMoney(rangeData.cash.cashIn)}
                      </Text>
                    </Group>
                    <Group position="apart">
                      <Text fz="xs" c="red">
                        Cash Out
                      </Text>
                      <Text fz="xs" fw={600} c="red">
                        ৳ {formatMoney(rangeData.cash.cashOut)}
                      </Text>
                    </Group>
                    <Divider my={6} />
                    <Group position="apart">
                      <Text fz="xs" fw={700}>
                        Net Cash
                      </Text>
                      <Text
                        fz="sm"
                        fw={700}
                        c={rangeData.cash.netCash >= 0 ? "green" : "red"}
                      >
                        ৳ {formatMoney(rangeData.cash.netCash)}
                      </Text>
                    </Group>
                  </Card>
                </Grid.Col>
              </Grid>
            </>
          )}
        </Card>

        {/* ============================================================= */}
        {/* NOT READY — loading / error                                    */}
        {/* ============================================================= */}
        {!dataReady ? (
          <Card p="xl" sx={{ border: "1px solid #DADCE0" }}>
            <Text align="center" c="dimmed">
              {loading
                ? "লোড হচ্ছে…"
                : "ড্যাশবোর্ড ডাটা লোড করা যায়নি। রিফ্রেশ করুন বা ব্যাকএন্ড লগ দেখুন।"}
            </Text>
          </Card>
        ) : (
          <>
            {/* ========================================================= */}
            {/* আজকের হিসাব                                               */}
            {/* ========================================================= */}
            <Text fw={600} fz="sm" mb="xs" tt="uppercase" c="dimmed">
              আজকের হিসাব
            </Text>
            <SimpleGrid cols={4} mb="lg">
              <StatCard
                label="আজ কিনেছি"
                value={formatMoneyShort(overview.today.purchase.grandTotal)}
                sub={`${overview.today.purchase.count} টি লেনদেন · Paid ৳${formatMoney(
                  overview.today.purchase.paid,
                )}`}
                color={ORANGE}
                icon={<IconTruck size={22} />}
              />
              <StatCard
                label="আজ বিক্রি"
                value={formatMoneyShort(overview.today.sale.amount)}
                sub={`${
                  overview.today.sale.count
                } টি লেনদেন · পেয়েছি ৳${formatMoney(
                  overview.today.sale.received,
                )}`}
                color={POULTRY_GREEN}
                icon={<IconShoppingCart size={22} />}
              />
              <StatCard
                label="আজ খরচ"
                value={formatMoneyShort(overview.today.expense.amount)}
                sub={`${overview.today.expense.count} টি এন্ট্রি`}
                color={RED}
                icon={<IconCoin size={22} />}
              />
              <StatCard
                label="আজ নগদ"
                value={formatMoneyShort(overview.today.netCash)}
                sub={`In ৳${formatMoney(
                  overview.today.cashIn,
                )} · Out ৳${formatMoney(overview.today.cashOut)}`}
                color={overview.today.netCash >= 0 ? POULTRY_GREEN : RED}
                icon={<IconWallet size={22} />}
              />
            </SimpleGrid>

            {/* ========================================================= */}
            {/* মাসিক SUMMARY                                              */}
            {/* ========================================================= */}
            <Text fw={600} fz="sm" mb="xs" tt="uppercase" c="dimmed">
              এ মাসের হিসাব
            </Text>
            <SimpleGrid cols={4} mb="lg">
              <StatCard
                label="মাসিক বিক্রি"
                value={formatMoneyShort(overview.month.revenue)}
                sub={`${overview.month.sale.count} টি বিক্রি`}
                color={POULTRY_GREEN}
                icon={<IconChartBar size={22} />}
              />
              <StatCard
                label="মাসিক কেনা (COGS)"
                value={formatMoneyShort(overview.month.cogs)}
                sub={`${overview.month.purchase.count} টি ক্রয়`}
                color={ORANGE}
                icon={<IconTruck size={22} />}
              />
              <StatCard
                label="মোট খরচ"
                value={formatMoneyShort(
                  overview.month.purchase.tripExpense +
                    overview.month.expense.amount,
                )}
                sub={`Trip ৳${formatMoneyShort(
                  overview.month.purchase.tripExpense,
                )} + General ৳${formatMoneyShort(
                  overview.month.expense.amount,
                )}`}
                color={RED}
                icon={<IconCoin size={22} />}
              />
              <StatCard
                label="নিট লাভ/ক্ষতি"
                value={formatMoneyShort(overview.month.netProfit)}
                sub={
                  overview.month.revenue > 0
                    ? `Margin ${(
                        (overview.month.netProfit / overview.month.revenue) *
                        100
                      ).toFixed(1)}%`
                    : "—"
                }
                color={overview.month.netProfit >= 0 ? POULTRY_GREEN : RED}
                icon={
                  overview.month.netProfit >= 0 ? (
                    <IconArrowUp size={22} />
                  ) : (
                    <IconArrowDown size={22} />
                  )
                }
              />
            </SimpleGrid>

            {/* ========================================================= */}
            {/* DUE                                                        */}
            {/* ========================================================= */}
            <Text fw={600} fz="sm" mb="xs" tt="uppercase" c="dimmed">
              বাকি (Due)
            </Text>
            <SimpleGrid cols={3} mb="lg">
              <StatCard
                label="সেলার কে দিতে হবে"
                value={formatMoneyShort(overview.dues.toSellers)}
                sub="Purchase er baki"
                color={RED}
                icon={<IconArrowUp size={22} />}
              />
              <StatCard
                label="পার্টি থেকে পাবো"
                value={formatMoneyShort(overview.dues.fromParties)}
                sub="Sale er baki"
                color={POULTRY_GREEN}
                icon={<IconArrowDown size={22} />}
              />
              <StatCard
                label="নিট পজিশন"
                value={formatMoneyShort(overview.dues.net)}
                sub={
                  overview.dues.net >= 0
                    ? "পাবো > দিতে হবে"
                    : "দিতে হবে > পাবো"
                }
                color={overview.dues.net >= 0 ? POULTRY_GREEN : RED}
                icon={<IconWallet size={22} />}
              />
            </SimpleGrid>

            {/* ========================================================= */}
            {/* TREND CHART                                                */}
            {/* ========================================================= */}
            <Card p="md" mb="lg" sx={{ border: "1px solid #DADCE0" }}>
              <Group position="apart" mb="md">
                <Text fw={600} fz="sm" tt="uppercase" c="dimmed">
                  সাম্প্রতিক ট্রেন্ড
                </Text>
                <Group spacing={4}>
                  <Button
                    size="xs"
                    variant={trendDays === 7 ? "filled" : "default"}
                    onClick={() => setTrendDays(7)}
                    sx={
                      trendDays === 7
                        ? { backgroundColor: POULTRY_GREEN }
                        : undefined
                    }
                  >
                    ৭ দিন
                  </Button>
                  <Button
                    size="xs"
                    variant={trendDays === 15 ? "filled" : "default"}
                    onClick={() => setTrendDays(15)}
                    sx={
                      trendDays === 15
                        ? { backgroundColor: POULTRY_GREEN }
                        : undefined
                    }
                  >
                    ১৫ দিন
                  </Button>
                  <Button
                    size="xs"
                    variant={trendDays === 30 ? "filled" : "default"}
                    onClick={() => setTrendDays(30)}
                    sx={
                      trendDays === 30
                        ? { backgroundColor: POULTRY_GREEN }
                        : undefined
                    }
                  >
                    ৩০ দিন
                  </Button>
                </Group>
              </Group>

              {trend.length === 0 ? (
                <Text fz="xs" c="dimmed" ta="center" py="xl">
                  এখনো কোনো ট্রেন্ড ডাটা নেই
                </Text>
              ) : (
                <>
                  <ScrollArea>
                    <Box sx={{ minWidth: trendDays * 60 }}>
                      <Group align="flex-end" spacing="xs" noWrap>
                        {trend.map((t) => {
                          const saleH = (t.sale / trendMax) * 120;
                          const purchaseH = (t.purchase / trendMax) * 120;
                          const expenseH = (t.expense / trendMax) * 120;

                          return (
                            <Box
                              key={t.date}
                              sx={{ flex: 1, textAlign: "center" }}
                            >
                              <Group
                                spacing={2}
                                align="flex-end"
                                position="center"
                                noWrap
                                sx={{ height: 120 }}
                              >
                                <Tooltip
                                  label={`বিক্রি: ৳${formatMoney(t.sale)}`}
                                  withArrow
                                >
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: Math.max(2, saleH),
                                      background: POULTRY_GREEN,
                                      borderRadius: 2,
                                    }}
                                  />
                                </Tooltip>
                                <Tooltip
                                  label={`কেনা: ৳${formatMoney(t.purchase)}`}
                                  withArrow
                                >
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: Math.max(2, purchaseH),
                                      background: ORANGE,
                                      borderRadius: 2,
                                    }}
                                  />
                                </Tooltip>
                                <Tooltip
                                  label={`খরচ: ৳${formatMoney(t.expense)}`}
                                  withArrow
                                >
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: Math.max(2, expenseH),
                                      background: RED,
                                      borderRadius: 2,
                                    }}
                                  />
                                </Tooltip>
                              </Group>
                              <Text fz="xs" c="dimmed" mt={4}>
                                {formatDateShort(t.date)}
                              </Text>
                            </Box>
                          );
                        })}
                      </Group>
                    </Box>
                  </ScrollArea>

                  <Group spacing="md" mt="md" position="center">
                    <Group spacing={6}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          background: POULTRY_GREEN,
                          borderRadius: 2,
                        }}
                      />
                      <Text fz="xs">বিক্রি</Text>
                    </Group>
                    <Group spacing={6}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          background: ORANGE,
                          borderRadius: 2,
                        }}
                      />
                      <Text fz="xs">কেনা</Text>
                    </Group>
                    <Group spacing={6}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          background: RED,
                          borderRadius: 2,
                        }}
                      />
                      <Text fz="xs">খরচ</Text>
                    </Group>
                  </Group>
                </>
              )}
            </Card>

            {/* ========================================================= */}
            {/* TOP LISTS                                                  */}
            {/* ========================================================= */}
            {top && (
              <Grid mb="lg">
                <Grid.Col md={4}>
                  <Card
                    p="md"
                    sx={{ border: "1px solid #DADCE0", height: "100%" }}
                  >
                    <Text fw={600} fz="sm" mb="sm" tt="uppercase" c="dimmed">
                      টপ পার্টি
                    </Text>
                    {top.topParties.length === 0 ? (
                      <Text fz="xs" c="dimmed">
                        এখনো কোনো ডাটা নেই
                      </Text>
                    ) : (
                      top.topParties.map((p, i) => (
                        <Box key={i} mb="xs">
                          <Group position="apart">
                            <Text fz="sm" fw={500}>
                              {i + 1}. {p.party?.name ?? "—"}
                            </Text>
                            <Text fz="sm" fw={600} c={POULTRY_GREEN}>
                              {formatMoneyShort(p.totalSale)}
                            </Text>
                          </Group>
                          {toNumber(p.totalDue) > 0 && (
                            <Text fz="xs" c="red">
                              বাকি: {formatMoneyShort(p.totalDue)}
                            </Text>
                          )}
                        </Box>
                      ))
                    )}
                  </Card>
                </Grid.Col>

                <Grid.Col md={4}>
                  <Card
                    p="md"
                    sx={{ border: "1px solid #DADCE0", height: "100%" }}
                  >
                    <Text fw={600} fz="sm" mb="sm" tt="uppercase" c="dimmed">
                      টপ সেলার
                    </Text>
                    {top.topSellers.length === 0 ? (
                      <Text fz="xs" c="dimmed">
                        এখনো কোনো ডাটা নেই
                      </Text>
                    ) : (
                      top.topSellers.map((s, i) => (
                        <Box key={i} mb="xs">
                          <Group position="apart">
                            <Text fz="sm" fw={500}>
                              {i + 1}. {s.seller?.name ?? "—"}
                            </Text>
                            <Text fz="sm" fw={600} c={ORANGE}>
                              {formatMoneyShort(s.totalPurchase)}
                            </Text>
                          </Group>
                          {toNumber(s.totalDue) > 0 && (
                            <Text fz="xs" c="red">
                              বাকি: {formatMoneyShort(s.totalDue)}
                            </Text>
                          )}
                        </Box>
                      ))
                    )}
                  </Card>
                </Grid.Col>

                <Grid.Col md={4}>
                  <Card
                    p="md"
                    sx={{ border: "1px solid #DADCE0", height: "100%" }}
                  >
                    <Text fw={600} fz="sm" mb="sm" tt="uppercase" c="dimmed">
                      টপ প্রোডাক্ট
                    </Text>
                    {top.topProducts.length === 0 ? (
                      <Text fz="xs" c="dimmed">
                        এখনো কোনো ডাটা নেই
                      </Text>
                    ) : (
                      top.topProducts.map((p, i) => (
                        <Box key={i} mb="xs">
                          <Group position="apart">
                            <Text fz="sm" fw={500}>
                              {i + 1}. {p.product?.name ?? "—"}
                            </Text>
                            <Text fz="sm" fw={600} c={BLUE}>
                              {formatMoneyShort(p.totalSale)}
                            </Text>
                          </Group>
                          <Text fz="xs" c="dimmed">
                            {toNumber(p.totalQuantity).toLocaleString()} unit ·{" "}
                            {p.count} বিক্রি
                          </Text>
                        </Box>
                      ))
                    )}
                  </Card>
                </Grid.Col>
              </Grid>
            )}

            {/* ========================================================= */}
            {/* RECENT ACTIVITY                                            */}
            {/* ========================================================= */}
            <Card p="md" sx={{ border: "1px solid #DADCE0" }}>
              <Text fw={600} fz="sm" mb="sm" tt="uppercase" c="dimmed">
                সাম্প্রতিক লেনদেন
              </Text>
              <ScrollArea>
                <Table verticalSpacing="xs" horizontalSpacing="sm">
                  <thead>
                    <tr>
                      <th style={{ width: 90 }}>ধরন</th>
                      <th>রেফারেন্স</th>
                      <th>বিবরণ</th>
                      <th style={{ textAlign: "right" }}>টাকা</th>
                      <th>তারিখ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <Text fz="xs" c="dimmed" ta="center" py="md">
                            এখনো কোনো লেনদেন নেই
                          </Text>
                        </td>
                      </tr>
                    ) : (
                      recent.map((a) => {
                        const isPurchase = a.type === "PURCHASE";
                        const isSale = a.type === "SALE";
                        const color = isPurchase
                          ? ORANGE
                          : isSale
                          ? POULTRY_GREEN
                          : RED;
                        const label = isPurchase
                          ? "কেনা"
                          : isSale
                          ? "বিক্রি"
                          : "খরচ";

                        return (
                          <tr key={`${a.type}-${a.id}`}>
                            <td>
                              <Badge
                                color={
                                  isPurchase
                                    ? "orange"
                                    : isSale
                                    ? "green"
                                    : "red"
                                }
                                variant="light"
                                size="sm"
                              >
                                {label}
                              </Badge>
                            </td>
                            <td>
                              <Text fz="xs" fw={500}>
                                {a.refNo}
                              </Text>
                            </td>
                            <td>
                              <Text fz="xs">{a.description}</Text>
                            </td>
                            <td style={{ textAlign: "right" }}>
                              <Text fz="xs" fw={600} c={color}>
                                {formatMoney(a.amount)}
                              </Text>
                            </td>
                            <td>
                              <Text fz="xs" c="dimmed">
                                {formatDateShort(a.date)}
                              </Text>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </Table>
              </ScrollArea>
            </Card>
          </>
        )}
      </Box>
    </LayoutHr>
  );
};

export default Dashboard;