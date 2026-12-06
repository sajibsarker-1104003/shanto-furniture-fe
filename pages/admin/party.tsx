import { LayoutHr } from '@/layouts';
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
  Tooltip
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { showNotification } from '@mantine/notifications';
import {
  IconEdit,
  IconEye,
  IconPrinter,
  IconRefresh,
  IconSearch,
  IconTrash
} from '@tabler/icons-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { StyledTextInput, StyledTextarea } from '@/shared/components';

import { useAppSelector } from '@/redux/hooks';
import axios from '@/config/axios';

/* -------------------------------------------------------------------------- */
/*  FurnitureMill theme — wood/brown                                          */
/* -------------------------------------------------------------------------- */
const FURNITURE_PRIMARY = '#2E7D32';
const FURNITURE_PRIMARY_LIGHT = '#43A047';
const FURNITURE_PRIMARY_DARK = '#1B5E20';

/* -------------------------------------------------------------------------- */
/*  Shop info (printed in the statement header)                               */
/* -------------------------------------------------------------------------- */
const SHOP_NAME = 'রিসা পোল্ট্রি';
const SHOP_OWNER = 'Furniture Shop';
const SHOP_MOBILE = '01990-499875';
const SHOP_MANAGER_MOBILE = '01903-386487';
const SHOP_ADDRESS = 'আড়াইওড়া, বিদ্যাসাগরপাড়, আদর্শ সদর, কুমিল্লা।';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */
interface PartyFormValues {
  name: string;
  phone?: string;
  address?: string;
  reference?: string;
  note?: string;
  isActive?: boolean;
}

interface Party {
  id: number;
  name: string;
  phone?: string | null;
  address?: string | null;
  reference?: string | null;
  note?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  totalSale?: number;
  totalReceived?: number;
  totalDue?: number;
  _count?: { sales: number };
}

interface LedgerRow {
  date: string;
  type: 'SALE' | 'PAYMENT' | 'DISCOUNT';
  refNo: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  meta?: any;
}

interface PartyStatement {
  party: {
    id: number;
    name: string;
    phone?: string | null;
    address?: string | null;
    reference?: string | null;
    note?: string | null;
    isActive: boolean;
    createdAt: string;
  };
  from: string | null;
  to: string | null;
  salesCount: number;
  ledger: LedgerRow[];
  summary: {
    totalSales: number;
    totalDiscount?: number; // sum of sale.discountAmount
    totalReceived: number;
    closingDue: number;
  };
}

/* -------------------------------------------------------------------------- */
/*  Validator                                                                 */
/* -------------------------------------------------------------------------- */
const buildValidator = () => ({
  name: (v: string) => {
    const len = v?.trim().length ?? 0;
    if (len < 2) return 'নাম কমপক্ষে ২ অক্ষরের হতে হবে';
    if (len > 150) return 'নাম ১৫০ অক্ষরের বেশি হতে পারবে না';
    return null;
  },
  phone: (v?: string) => (!v ? null : /^[0-9+\-\s()]{6,20}$/.test(v) ? null : 'সঠিক ফোন নম্বর দিন'),
  address: (v?: string) => (!v ? null : v.length > 255 ? 'ঠিকানা ২৫৫ অক্ষরের বেশি নয়' : null),
  reference: (v?: string) => (!v ? null : v.length > 100 ? 'রেফারেন্স ১০০ অক্ষরের বেশি নয়' : null),
  note: (v?: string) => (!v ? null : v.length > 500 ? 'নোট ৫০০ অক্ষরের বেশি নয়' : null)
});

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */
const toNumber = (v: any): number => {
  if (v === '' || v === undefined || v === null) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const formatMoney = (v: any): string =>
  toNumber(v).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const formatDate = (v?: string): string => {
  if (!v) return '—';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
};

const toISO = (d: Date | null): string | undefined => {
  if (!d) return undefined;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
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
const PartyEntry = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === 'dark';

  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [parties, setParties] = useState<Party[]>([]);
  const [search, setSearch] = useState('');
  const [referenceFilter, setReferenceFilter] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Party | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Party | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* Statement modal state */
  const [statementOpen, setStatementOpen] = useState(false);
  const [statementParty, setStatementParty] = useState<Party | null>(null);
  const [statement, setStatement] = useState<PartyStatement | null>(null);
  const [statementLoading, setStatementLoading] = useState(false);
  const [statementFrom, setStatementFrom] = useState<Date | null>(null);
  const [statementTo, setStatementTo] = useState<Date | null>(null);

  /* ------------------------------------------------------------------ */
  /*  Create form                                                       */
  /* ------------------------------------------------------------------ */
  const form = useForm<PartyFormValues>({
    initialValues: {
      name: '',
      phone: '',
      address: '',
      reference: '',
      note: ''
    },
    validate: buildValidator()
  });

  /* ------------------------------------------------------------------ */
  /*  Edit form                                                         */
  /* ------------------------------------------------------------------ */
  const editForm = useForm<PartyFormValues>({
    initialValues: {
      name: '',
      phone: '',
      address: '',
      reference: '',
      note: '',
      isActive: true
    },
    validate: buildValidator()
  });

  /* ------------------------------------------------------------------ */
  /*  Fetch                                                             */
  /* ------------------------------------------------------------------ */
  const fetchParties = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await axios.get('/party');
      setParties(unwrapArray<Party>(res?.data));
    } catch (err: any) {
      console.error('Failed to fetch parties:', err);
      showNotification({
        title: 'পার্টি লোড ব্যর্থ',
        message: err?.response?.data?.message || err?.message || 'পার্টি লিস্ট লোড করা যায়নি।',
        color: 'red'
      });
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParties();
  }, [fetchParties]);

  /* ------------------------------------------------------------------ */
  /*  Create                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = async (values: PartyFormValues) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        ...(values.phone?.trim() ? { phone: values.phone.trim() } : {}),
        ...(values.address?.trim() ? { address: values.address.trim() } : {}),
        ...(values.reference?.trim() ? { reference: values.reference.trim() } : {}),
        ...(values.note?.trim() ? { note: values.note.trim() } : {})
      };

      const res = await axios.post('/party', payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: 'পার্টি তৈরি হয়েছে',
          message: `${payload.name} সফলভাবে যোগ করা হয়েছে।`,
          color: 'green'
        });
        form.reset();
        fetchParties();
      } else {
        throw new Error('Unexpected response');
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(', ')
        : err?.response?.data?.message;
      showNotification({
        title: 'পার্টি তৈরি ব্যর্থ',
        message: serverMsg || err?.message || 'আবার চেষ্টা করুন।',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Open edit                                                         */
  /* ------------------------------------------------------------------ */
  const openEdit = (party: Party) => {
    setEditTarget(party);
    editForm.setValues({
      name: party.name ?? '',
      phone: party.phone ?? '',
      address: party.address ?? '',
      reference: party.reference ?? '',
      note: party.note ?? '',
      isActive: party.isActive ?? true
    });
    editForm.resetDirty();
    setEditOpen(true);
  };

  /* ------------------------------------------------------------------ */
  /*  Update                                                            */
  /* ------------------------------------------------------------------ */
  const handleUpdate = async (values: PartyFormValues) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        phone: values.phone?.trim() ?? '',
        address: values.address?.trim() ?? '',
        reference: values.reference?.trim() ?? '',
        note: values.note?.trim() ?? '',
        isActive: values.isActive
      };

      const res = await axios.patch(`/party/${editTarget.id}`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: 'পার্টি আপডেট হয়েছে',
          message: `${payload.name} সফলভাবে আপডেট হয়েছে।`,
          color: 'green'
        });
        setEditOpen(false);
        setEditTarget(null);
        fetchParties();
      } else {
        throw new Error('Unexpected response');
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(', ')
        : err?.response?.data?.message;
      showNotification({
        title: 'আপডেট ব্যর্থ',
        message: serverMsg || err?.message || 'আবার চেষ্টা করুন।',
        color: 'red'
      });
    } finally {
      setEditLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Delete                                                            */
  /* ------------------------------------------------------------------ */
  const openDelete = (party: Party) => {
    setDeleteTarget(party);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.delete(`/party/${deleteTarget.id}`);
      if (res.status === 200 || res.status === 204) {
        showNotification({
          title: 'পার্টি ডিলিট হয়েছে',
          message: `${deleteTarget.name} সফলভাবে মুছে ফেলা হয়েছে।`,
          color: 'green'
        });
        setDeleteOpen(false);
        setDeleteTarget(null);
        fetchParties();
      } else {
        throw new Error('Unexpected response');
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(', ')
        : err?.response?.data?.message;
      showNotification({
        title: 'ডিলিট ব্যর্থ',
        message: serverMsg || err?.message || 'আবার চেষ্টা করুন।',
        color: 'red'
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Statement                                                         */
  /* ------------------------------------------------------------------ */
  const loadStatement = useCallback(
    async (partyId: number, from?: Date | null, to?: Date | null) => {
      setStatementLoading(true);
      try {
        const params: Record<string, string> = {};
        if (from) params.from = toISO(from)!;
        if (to) params.to = toISO(to)!;
        const res = await axios.get(`/party/${partyId}/statement`, {
          params
        });
        const raw = res?.data;
        const data = raw?.data ?? raw;
        setStatement(data as PartyStatement);
      } catch (err: any) {
        showNotification({
          title: 'Statement লোড ব্যর্থ',
          message: err?.response?.data?.message || err?.message || 'লোড করা যায়নি।',
          color: 'red'
        });
      } finally {
        setStatementLoading(false);
      }
    },
    []
  );

  const openStatement = (party: Party) => {
    setStatementParty(party);
    setStatement(null);
    setStatementFrom(null);
    setStatementTo(null);
    setStatementOpen(true);
    loadStatement(party.id);
  };

  const applyStatementFilter = () => {
    if (!statementParty) return;
    loadStatement(statementParty.id, statementFrom, statementTo);
  };

  const clearStatementFilter = () => {
    setStatementFrom(null);
    setStatementTo(null);
    if (statementParty) loadStatement(statementParty.id, null, null);
  };

  const handlePrintStatement = () => {
    if (typeof window === 'undefined') return;
    window.print();
  };

  /* ------------------------------------------------------------------ */
  /*  Filtered                                                          */
  /* ------------------------------------------------------------------ */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const ref = referenceFilter.trim().toLowerCase();

    return parties.filter((p) => {
      if (ref) {
        const partyRef = (p.reference ?? '').toLowerCase();
        if (!partyRef.includes(ref)) return false;
      }

      if (q) {
        const hay = [p.name, p.phone, p.address, p.reference, p.note]
          .filter(Boolean)
          .map((v) => String(v).toLowerCase());
        if (!hay.some((v) => v.includes(q))) return false;
      }

      return true;
    });
  }, [parties, search, referenceFilter]);

  /* ------------------------------------------------------------------ */
  /*  Totals                                                            */
  /* ------------------------------------------------------------------ */
  const totals = useMemo(() => {
    let totalSale = 0;
    let totalReceived = 0;
    let totalDue = 0;
    for (const p of filtered) {
      totalSale += toNumber(p.totalSale);
      totalReceived += toNumber(p.totalReceived);
      totalDue += toNumber(p.totalDue);
    }
    return { totalSale, totalReceived, totalDue, count: filtered.length };
  }, [filtered]);

  /* ------------------------------------------------------------------ */
  /*  Statement totals (discount-aware)                                 */
  /*  Falls back to summing DISCOUNT ledger rows if the API did not     */
  /*  send summary.totalDiscount.                                       */
  /* ------------------------------------------------------------------ */
  const stmtTotals = useMemo(() => {
    if (!statement) {
      return { totalDiscount: 0, creditTotal: 0, hasDiscount: false };
    }
    const fromRows = statement.ledger
      .filter((r) => r.type === 'DISCOUNT')
      .reduce((s, r) => s + toNumber(r.credit), 0);
    const totalDiscount =
      statement.summary.totalDiscount !== undefined
        ? toNumber(statement.summary.totalDiscount)
        : fromRows;
    return {
      totalDiscount,
      // credit column = payments + discounts, so it reconciles with balance
      creditTotal: toNumber(statement.summary.totalReceived) + totalDiscount,
      hasDiscount: totalDiscount > 0
    };
  }, [statement]);

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <LayoutHr both>
      {/* Print styles — A4 portrait, high-contrast for B&W printers */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@500;600;700;800;900&display=swap');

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
          #printable-statement {
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            box-sizing: border-box !important;
            font-family: 'Noto Sans Bengali', 'Kalpurush', 'SolaimanLipi', Arial, sans-serif !important;
            font-size: 14px !important;
            line-height: 1.5 !important;
          }

          #printable-statement,
          #printable-statement * {
            color: #000 !important;
            font-weight: 600 !important;
            text-shadow: none !important;
            opacity: 1 !important;
          }

          /* ---------- Header ---------- */
          #printable-statement .stmt-header {
            border-bottom: 4px solid #000 !important;
            padding-bottom: 8px !important;
            margin-bottom: 12px !important;
          }
          #printable-statement .stmt-shop-name {
            font-size: 30px !important;
            font-weight: 800 !important;
          }

          /* ---------- Party box ---------- */
          #printable-statement .stmt-party-box {
            background: #fff !important;
            border: 3px solid #000 !important;
            border-radius: 0 !important;
            padding: 8px 12px !important;
            margin-bottom: 12px !important;
          }

          /* ---------- Badges ---------- */
          #printable-statement .mantine-Badge-root {
            background: #fff !important;
            border: 2px solid #000 !important;
            border-radius: 4px !important;
            font-size: 13px !important;
            font-weight: 800 !important;
            height: auto !important;
            padding: 2px 8px !important;
            text-transform: none !important;
          }

          /* ---------- Ledger table ---------- */
          #printable-statement .stmt-ledger-box {
            border: 3px solid #000 !important;
            border-radius: 0 !important;
            margin-bottom: 12px !important;
          }

          #printable-statement table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: auto !important;
            font-size: 13.5px !important;
          }

          #printable-statement th,
          #printable-statement td {
            background: #fff !important;
            border: 1.5px solid #000 !important;
            padding: 5px 7px !important;
            word-break: break-word;
          }

          /* Header row: BLACK background, WHITE text */
          #printable-statement thead th {
            background: #000 !important;
            color: #fff !important;
            font-weight: 800 !important;
            font-size: 14px !important;
          }

          /* Amount columns: big + extra bold */
          #printable-statement tbody td:nth-child(n + 5) {
            font-weight: 800 !important;
            font-size: 14.5px !important;
          }

          /* Total row: BLACK background, WHITE text */
          #printable-statement tfoot td {
            background: #000 !important;
            color: #fff !important;
            font-weight: 800 !important;
            font-size: 15px !important;
            border: 1.5px solid #000 !important;
          }
          #printable-statement tfoot td * {
            color: #fff !important;
          }

          /* ---------- Summary boxes: BLACK background, WHITE text ---------- */
          #printable-statement .stmt-summary-box {
            background: #000 !important;
            border: 3px solid #000 !important;
            border-radius: 0 !important;
            padding: 10px 12px !important;
          }
          #printable-statement .stmt-summary-box,
          #printable-statement .stmt-summary-box * {
            color: #fff !important;
          }
          #printable-statement .stmt-summary-label {
            font-size: 14px !important;
            font-weight: 800 !important;
          }
          #printable-statement .stmt-summary-value {
            font-size: 24px !important;
            font-weight: 900 !important;
          }

          /* ---------- Footer ---------- */
          #printable-statement .stmt-footer {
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

      <Title order={2}>পার্টি এন্ট্রি</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? 'inherit' : 'gray'} mb={16}>
          কাস্টমার / পার্টি যোগ করুন — যাদের কাছে আসবাবপত্র বিক্রি করা হয়।
        </Text>
      </Box>

      {/* ================================================================= */}
      {/* Entry Form                                                        */}
      {/* ================================================================= */}
      <Box mt={20} mb={8}>
        <Text fw={500}>পার্টি এন্ট্রি ফর্ম</Text>
      </Box>

      <Card p={16} sx={{ position: 'unset', border: '1px solid #DADCE0' }}>
        <LoadingOverlay visible={loading} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={12}>
              <StyledTextInput
                label="পার্টি নাম"
                placeholder="যেমন: রহিম ট্রেডার্স"
                required
                {...form.getInputProps('name')}
              />
            </Grid.Col>
          </Grid>

          <Grid mt="sm">
            <Grid.Col span={4}>
              <StyledTextInput
                label="ফোন নম্বর"
                placeholder="01711-000000"
                {...form.getInputProps('phone')}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="ঠিকানা"
                placeholder="মিরপুর, ঢাকা"
                {...form.getInputProps('address')}
              />
            </Grid.Col>
            <Grid.Col span={4}>
              <StyledTextInput
                label="রেফারেন্স"
                placeholder="REF-2026-0001"
                {...form.getInputProps('reference')}
              />
            </Grid.Col>
          </Grid>

          <StyledTextarea
            label="নোট"
            placeholder="অতিরিক্ত তথ্য (ঐচ্ছিক)"
            mt="md"
            minRows={2}
            {...form.getInputProps('note')}
          />

          <Group position="right" mt="lg">
            <Button variant="default" type="button" onClick={() => form.reset()} disabled={loading}>
              রিসেট
            </Button>
            <Button
              type="submit"
              loading={loading}
              sx={{
                backgroundColor: FURNITURE_PRIMARY,
                '&:hover': { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                '&:active': { backgroundColor: FURNITURE_PRIMARY_DARK }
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
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: '1px solid #DADCE0' }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              মোট পার্টি
            </Text>
            <Text fz="xl" fw={700} style={{ color: FURNITURE_PRIMARY }}>
              {totals.count}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: '1px solid #DADCE0' }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              মোট সেল
            </Text>
            <Text fz="xl" fw={700}>
              ৳ {formatMoney(totals.totalSale)}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: '1px solid #DADCE0' }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              মোট পেয়েছি
            </Text>
            <Text fz="xl" fw={700} c="green">
              ৳ {formatMoney(totals.totalReceived)}
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={3}>
          <Card p="md" sx={{ border: '1px solid #DADCE0' }}>
            <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>
              মোট বাকি
            </Text>
            <Text fz="xl" fw={700} color="red">
              ৳ {formatMoney(totals.totalDue)}
            </Text>
          </Card>
        </Grid.Col>
      </Grid>

      {/* ================================================================= */}
      {/* Party List                                                        */}
      {/* ================================================================= */}
      <Box mt={20} mb={8}>
        <Group position="apart" align="center">
          <Text fw={500}>
            পার্টি লিস্ট{' '}
            <Text component="span" c="dimmed" fz="sm">
              ({filtered.length})
            </Text>
          </Text>

          <Group spacing="xs">
            <TextInput
              placeholder="রেফারেন্স দিয়ে ফিল্টার…"
              value={referenceFilter}
              onChange={(e) => setReferenceFilter(e.currentTarget.value)}
              size="xs"
              sx={{ width: 180 }}
            />
            <TextInput
              placeholder="নাম, ফোন, ঠিকানা খুঁজুন…"
              icon={<IconSearch size={14} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              size="xs"
              sx={{ width: 260 }}
            />
            <Tooltip label="রিফ্রেশ">
              <ActionIcon variant="default" size="lg" onClick={fetchParties} loading={listLoading}>
                <IconRefresh size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </Box>

      <Card p={0} sx={{ position: 'unset', border: '1px solid #DADCE0' }}>
        <Box sx={{ position: 'relative' }}>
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
                  <th style={{ width: 50, textAlign: 'center' }}>#</th>
                  <th>নাম</th>
                  <th>রেফারেন্স</th>
                  <th>ফোন</th>
                  <th>ঠিকানা</th>
                  <th style={{ textAlign: 'right' }}>মোট সেল</th>
                  <th style={{ textAlign: 'right' }}>পেয়েছি</th>
                  <th style={{ textAlign: 'right' }}>বাকি</th>
                  <th style={{ textAlign: 'center' }}>স্ট্যাটাস</th>
                  <th style={{ textAlign: 'center', width: 130 }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10}>
                      <Text align="center" c="dimmed" py="lg">
                        {listLoading
                          ? 'লোড হচ্ছে…'
                          : parties.length === 0
                          ? 'এখনো কোনো পার্টি নেই। উপরের ফর্ম থেকে যোগ করুন।'
                          : 'সার্চের সাথে কিছু মিলেনি।'}
                      </Text>
                    </td>
                  </tr>
                ) : (
                  filtered.map((p, index) => (
                    <tr key={p.id}>
                      <td style={{ textAlign: 'center' }}>
                        <Text fz="sm" c="dimmed">
                          {index + 1}
                        </Text>
                      </td>
                      <td>
                        <Text fw={500} fz="sm">
                          {p.name}
                        </Text>
                        {p.note && (
                          <Text fz="xs" c="dimmed" lineClamp={1}>
                            {p.note}
                          </Text>
                        )}
                      </td>
                      <td>
                        {p.reference ? (
                          <Badge variant="light" color="gray" size="sm">
                            {p.reference}
                          </Badge>
                        ) : (
                          <Text fz="sm" c="dimmed">
                            —
                          </Text>
                        )}
                      </td>
                      <td>
                        <Text fz="sm">{p.phone || '—'}</Text>
                      </td>
                      <td>
                        <Text fz="sm" lineClamp={1}>
                          {p.address || '—'}
                        </Text>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Text fz="sm">৳ {formatMoney(p.totalSale ?? 0)}</Text>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Text fz="sm" c="green">
                          ৳ {formatMoney(p.totalReceived ?? 0)}
                        </Text>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Badge
                          color={toNumber(p.totalDue) > 0 ? 'red' : 'green'}
                          variant="light"
                          size="sm"
                        >
                          ৳ {formatMoney(p.totalDue ?? 0)}
                        </Badge>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <Badge
                          color={p.isActive ? 'green' : 'gray'}
                          variant={isDark ? 'light' : 'filled'}
                          size="sm"
                        >
                          {p.isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </Badge>
                      </td>
                      <td>
                        <Group spacing={4} position="center" noWrap>
                          <Tooltip label="Statement / বিবরণ">
                            <ActionIcon
                              color="grape"
                              variant="subtle"
                              onClick={() => openStatement(p)}
                            >
                              <IconEye size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="এডিট">
                            <ActionIcon color="blue" variant="subtle" onClick={() => openEdit(p)}>
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="ডিলিট">
                            <ActionIcon color="red" variant="subtle" onClick={() => openDelete(p)}>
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
        title={`এডিট পার্টি — ${editTarget?.name ?? ''}`}
        size="lg"
        centered
      >
        <Box sx={{ position: 'relative' }}>
          <LoadingOverlay visible={editLoading} />

          <form onSubmit={editForm.onSubmit(handleUpdate)}>
            <Grid>
              <Grid.Col span={12}>
                <StyledTextInput
                  label="পার্টি নাম"
                  placeholder="যেমন: রহিম ট্রেডার্স"
                  required
                  {...editForm.getInputProps('name')}
                />
              </Grid.Col>
            </Grid>

            <Grid mt="sm">
              <Grid.Col span={4}>
                <StyledTextInput
                  label="ফোন নম্বর"
                  placeholder="01711-000000"
                  {...editForm.getInputProps('phone')}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <StyledTextInput
                  label="ঠিকানা"
                  placeholder="মিরপুর, ঢাকা"
                  {...editForm.getInputProps('address')}
                />
              </Grid.Col>
              <Grid.Col span={4}>
                <StyledTextInput
                  label="রেফারেন্স"
                  placeholder="REF-2026-0001"
                  {...editForm.getInputProps('reference')}
                />
              </Grid.Col>
            </Grid>

            <StyledTextarea
              label="নোট"
              placeholder="অতিরিক্ত তথ্য (ঐচ্ছিক)"
              mt="md"
              minRows={2}
              {...editForm.getInputProps('note')}
            />

            <Box mt="md">
              <Switch
                label="সক্রিয়"
                checked={editForm.values.isActive ?? true}
                onChange={(e) => editForm.setFieldValue('isActive', e.currentTarget.checked)}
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
                  '&:hover': { backgroundColor: FURNITURE_PRIMARY_LIGHT },
                  '&:active': { backgroundColor: FURNITURE_PRIMARY_DARK }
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
        title="পার্টি ডিলিট"
        centered
        size="sm"
      >
        <Box sx={{ position: 'relative' }}>
          <LoadingOverlay visible={deleteLoading} />

          <Text fz="sm" mb="lg">
            আপনি কি নিশ্চিত{' '}
            <Text component="span" fw={600}>
              {deleteTarget?.name}
            </Text>{' '}
            কে ডিলিট করতে চান? এই কাজ ফিরিয়ে আনা যাবে না।
          </Text>

          <Text fz="xs" c="dimmed" mb="lg">
            <strong>নোট:</strong> সেলস হিস্ট্রি থাকলে পার্টি ডিলিট হবে না, শুধু নিষ্ক্রিয় হবে।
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
      {/* Statement Modal                                                   */}
      {/* ================================================================= */}
      <Modal
        opened={statementOpen}
        onClose={() => {
          setStatementOpen(false);
          setStatementParty(null);
          setStatement(null);
        }}
        title={`Party Statement — ${statementParty?.name ?? ''}`}
        size="xl"
        centered
        styles={{ body: { padding: 0 } }}
      >
        <Box>
          {/* Filter + Print bar (hidden when printing) */}
          <Box className="no-print" p="md" sx={{ borderBottom: '1px solid #E0E0E0' }}>
            <Grid align="flex-end">
              <Grid.Col span={3}>
                <Text fz="xs" c="dimmed" mb={4}>
                  শুরু
                </Text>
                <TextInput
                  type="date"
                  size="sm"
                  value={statementFrom ? toISO(statementFrom) ?? '' : ''}
                  onChange={(e) =>
                    setStatementFrom(e.currentTarget.value ? new Date(e.currentTarget.value) : null)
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
                  value={statementTo ? toISO(statementTo) ?? '' : ''}
                  onChange={(e) =>
                    setStatementTo(e.currentTarget.value ? new Date(e.currentTarget.value) : null)
                  }
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <Group position="right" spacing="xs">
                  <Button variant="default" size="sm" onClick={clearStatementFilter}>
                    Clear
                  </Button>
                  <Button
                    size="sm"
                    onClick={applyStatementFilter}
                    sx={{
                      backgroundColor: FURNITURE_PRIMARY,
                      '&:hover': { backgroundColor: FURNITURE_PRIMARY_LIGHT }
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
                      setStatementParty(null);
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
          <Box sx={{ position: 'relative' }}>
            <LoadingOverlay visible={statementLoading} />

            {statement && (
              <Box
                id="printable-statement"
                p="xl"
                sx={{
                  backgroundColor: '#fff',
                  color: '#000',
                  fontFamily:
                    "'Noto Sans Bengali', 'Kalpurush', 'SolaimanLipi', 'Segoe UI', Tahoma, sans-serif"
                }}
              >
                {/* Header */}
                <Box
                  className="stmt-header"
                  sx={{
                    borderBottom: `2px solid ${FURNITURE_PRIMARY}`,
                    paddingBottom: 12,
                    marginBottom: 20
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

                      <Text fz="xs" fw={600} mt={2} style={{ color: '#000' }}>
                        {SHOP_OWNER}
                      </Text>
                      <Text fz="xs" mt={1} style={{ color: '#000' }}>
                        মোবাঃ {SHOP_MOBILE} | (ম্যানেজার) {SHOP_MANAGER_MOBILE}
                      </Text>
                      <Text fz="xs" mt={1} style={{ color: '#000' }}>
                        {SHOP_ADDRESS}
                      </Text>

                      <Text fz="xs" c="dimmed" mt={4}>
                        Party Statement / Account Ledger
                      </Text>
                    </Box>
                    <Box style={{ textAlign: 'right' }}>
                      <Text fz="xs" c="dimmed">
                        Generated
                      </Text>
                      <Text fw={600} fz="sm">
                        {new Date().toLocaleDateString()}
                      </Text>
                      {(statement.from || statement.to) && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          Period: {statement.from ?? '…'} → {statement.to ?? '…'}
                        </Text>
                      )}
                    </Box>
                  </Group>
                </Box>

                {/* Party info */}
                <Box
                  className="stmt-party-box"
                  sx={{
                    border: '1px solid #CCCCCC',
                    borderRadius: 6,
                    padding: '10px 14px',
                    marginBottom: 16,
                    backgroundColor: '#FAFAFA'
                  }}
                >
                  <Grid gutter="xs">
                    <Grid.Col span={7}>
                      <Text fz="xs" tt="uppercase" c="dimmed" fw={600}>
                        পার্টি / Party
                      </Text>
                      <Text fw={700} fz="md" mt={2}>
                        {statement.party.name}
                      </Text>

                      {statement.party.reference && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          রেফারেন্স: <strong>{statement.party.reference}</strong>
                        </Text>
                      )}

                      {statement.party.phone && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          ফোন: {statement.party.phone}
                        </Text>
                      )}

                      <Text fz="xs" mt={2} style={{ color: '#000' }}>
                        <strong>ঠিকানা:</strong>{' '}
                        {statement.party.address?.trim() || statementParty?.address?.trim() || '—'}
                      </Text>

                      {statement.party.note && (
                        <Text fz="xs" c="dimmed" mt={2}>
                          নোট: {statement.party.note}
                        </Text>
                      )}
                    </Grid.Col>

                    <Grid.Col span={5}>
                      <Box style={{ textAlign: 'right' }}>
                        <Text fz="xs" tt="uppercase" c="dimmed" fw={600}>
                          Status
                        </Text>
                        <Badge
                          color={statement.party.isActive ? 'green' : 'gray'}
                          variant="light"
                          mt={4}
                        >
                          {statement.party.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Text fz="xs" c="dimmed" mt={6}>
                          মোট সেল: {statement.salesCount}
                        </Text>
                      </Box>
                    </Grid.Col>
                  </Grid>
                </Box>

                {/* Ledger table */}
                <Box
                  className="stmt-ledger-box"
                  sx={{
                    border: '1px solid #CCCCCC',
                    borderRadius: 4,
                    overflow: 'hidden',
                    marginBottom: 20
                  }}
                >
                  <Table verticalSpacing="xs" horizontalSpacing="sm" sx={{ fontSize: 12 }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F1F8E9' }}>
                        <th style={{ padding: '8px 10px' }}>তারিখ</th>
                        <th style={{ padding: '8px 10px' }}>ধরন</th>
                        <th style={{ padding: '8px 10px' }}>রেফারেন্স</th>
                        <th style={{ padding: '8px 10px' }}>বিবরণ</th>
                        <th
                          style={{
                            padding: '8px 10px',
                            textAlign: 'right'
                          }}
                        >
                          ডেবিট
                        </th>
                        <th
                          style={{
                            padding: '8px 10px',
                            textAlign: 'right'
                          }}
                        >
                          ক্রেডিট
                        </th>
                        <th
                          style={{
                            padding: '8px 10px',
                            textAlign: 'right'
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
                        statement.ledger.map((row, i) => (
                          <tr
                            key={i}
                            style={{
                              backgroundColor:
                                row.type === 'SALE'
                                  ? '#FFFFFF'
                                  : row.type === 'DISCOUNT'
                                  ? '#FFF8E1'
                                  : '#F5F9FF'
                            }}
                          >
                            <td
                              style={{
                                padding: '6px 10px',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {formatDate(row.date)}
                            </td>
                            <td style={{ padding: '6px 10px' }}>
                              <Badge
                                size="xs"
                                variant="light"
                                color={
                                  row.type === 'SALE'
                                    ? 'orange'
                                    : row.type === 'DISCOUNT'
                                    ? 'yellow'
                                    : 'green'
                                }
                              >
                                {row.type === 'SALE'
                                  ? 'বিক্রি'
                                  : row.type === 'DISCOUNT'
                                  ? 'ছাড়'
                                  : 'পেমেন্ট'}
                              </Badge>
                            </td>
                            <td style={{ padding: '6px 10px', fontWeight: 500 }}>{row.refNo}</td>
                            <td style={{ padding: '6px 10px' }}>{row.description}</td>
                            <td
                              style={{
                                padding: '6px 10px',
                                textAlign: 'right',
                                fontWeight: 700,
                                color: row.debit > 0 ? '#C62828' : undefined
                              }}
                            >
                              {row.debit > 0 ? `৳ ${formatMoney(row.debit)}` : '—'}
                            </td>
                            <td
                              style={{
                                padding: '6px 10px',
                                textAlign: 'right',
                                fontWeight: 700,
                                color: row.credit > 0 ? '#2E7D32' : undefined
                              }}
                            >
                              {row.credit > 0 ? `৳ ${formatMoney(row.credit)}` : '—'}
                            </td>
                            <td
                              style={{
                                padding: '6px 10px',
                                textAlign: 'right',
                                fontWeight: 700
                              }}
                            >
                              ৳ {formatMoney(row.balance)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot>
                      <tr
                        style={{
                          backgroundColor: '#E8F5E9',
                          fontWeight: 700,
                          borderTop: `2px solid ${FURNITURE_PRIMARY}`
                        }}
                      >
                        <td
                          colSpan={4}
                          style={{
                            padding: '10px 10px',
                            textAlign: 'right'
                          }}
                        >
                          সর্বমোট
                        </td>
                        <td
                          style={{
                            padding: '10px 10px',
                            textAlign: 'right',
                            color: '#C62828'
                          }}
                        >
                          ৳ {formatMoney(statement.summary.totalSales)}
                        </td>
                        <td
                          style={{
                            padding: '10px 10px',
                            textAlign: 'right',
                            color: '#2E7D32'
                          }}
                        >
                          ৳ {formatMoney(stmtTotals.creditTotal)}
                        </td>
                        <td
                          style={{
                            padding: '10px 10px',
                            textAlign: 'right',
                            color: FURNITURE_PRIMARY
                          }}
                        >
                          ৳ {formatMoney(statement.summary.closingDue)}
                        </td>
                      </tr>
                    </tfoot>
                  </Table>
                </Box>

                {/* Summary cards — BLACK background, WHITE bold text */}
                <Grid mt="lg">
                  <Grid.Col span={stmtTotals.hasDiscount ? 3 : 4}>
                    <Box
                      className="stmt-summary-box"
                      sx={{
                        backgroundColor: '#fff',
                        border: '3px solid #000',
                        borderRadius: 0,
                        padding: 12
                      }}
                    >
                      <Text
                        className="stmt-summary-label"
                        fz="sm"
                        tt="uppercase"
                        style={{ color: '#000', fontWeight: 800, opacity: 1 }}
                      >
                        মোট বিক্রি
                      </Text>
                      <Text
                        className="stmt-summary-value"
                        fz={24}
                        style={{ color: '#0e0c0c', fontWeight: 900, opacity: 1 }}
                      >
                        ৳ {formatMoney(statement.summary.totalSales)}
                      </Text>
                    </Box>
                  </Grid.Col>

                  {stmtTotals.hasDiscount && (
                    <Grid.Col span={3}>
                      <Box
                        className="stmt-summary-box"
                        sx={{
                          backgroundColor: '#000',
                          border: '3px solid #000',
                          borderRadius: 0,
                          padding: 12
                        }}
                      >
                        <Text
                          className="stmt-summary-label"
                          fz="sm"
                          tt="uppercase"
                          style={{ color: '#fff', fontWeight: 800 }}
                        >
                          ছাড় (Discount)
                        </Text>
                        <Text
                          className="stmt-summary-value"
                          fz={22}
                          style={{ color: '#fff', fontWeight: 900 }}
                        >
                          ৳ {formatMoney(stmtTotals.totalDiscount)}
                        </Text>
                      </Box>
                    </Grid.Col>
                  )}

                  <Grid.Col span={stmtTotals.hasDiscount ? 3 : 4}>
                    <Box
                      className="stmt-summary-box"
                      sx={{
                        backgroundColor: '#000',
                        border: '3px solid #000',
                        borderRadius: 0,
                        padding: 12
                      }}
                    >
                      <Text
                        className="stmt-summary-label"
                        fz="sm"
                        tt="uppercase"
                        style={{ color: '#fff', fontWeight: 800 }}
                      >
                        পেয়েছি
                      </Text>
                      <Text
                        className="stmt-summary-value"
                        fz={22}
                        style={{ color: '#fff', fontWeight: 900 }}
                      >
                        ৳ {formatMoney(statement.summary.totalReceived)}
                      </Text>
                    </Box>
                  </Grid.Col>

                  <Grid.Col span={stmtTotals.hasDiscount ? 3 : 4}>
                    <Box
                      className="stmt-summary-box"
                      sx={{
                        backgroundColor: '#000',
                        border: '3px solid #000',
                        borderRadius: 0,
                        padding: 12
                      }}
                    >
                      <Text
                        className="stmt-summary-label"
                        fz="sm"
                        tt="uppercase"
                        style={{ color: '#fff', fontWeight: 800 }}
                      >
                        বাকি (Closing Due)
                      </Text>
                      <Text
                        className="stmt-summary-value"
                        fz={22}
                        style={{ color: '#fff', fontWeight: 900 }}
                      >
                        ৳ {formatMoney(statement.summary.closingDue)}
                      </Text>
                    </Box>
                  </Grid.Col>
                </Grid>

                {/* Footer */}
                <Box
                  className="stmt-footer"
                  sx={{
                    marginTop: 40,
                    paddingTop: 16,
                    borderTop: '1px dashed #CCCCCC',
                    textAlign: 'center'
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

export default PartyEntry;
