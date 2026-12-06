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
  IconRefresh,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { StyledSelect, StyledTextInput } from "@/shared/components";

import { useAppSelector } from "@/redux/hooks";
import axios from "@/config/axios";

/* -------------------------------------------------------------------------- */
/*  FurnitureMill theme — wood/brown                                          */
/* -------------------------------------------------------------------------- */
const FURNITURE_PRIMARY = "#6D4C41";
const FURNITURE_PRIMARY_LIGHT = "#8D6E63";
const FURNITURE_PRIMARY_DARK = "#4E342E";

/* -------------------------------------------------------------------------- */
/*  Types — tomar schema onujayi                                            */
/* -------------------------------------------------------------------------- */
type ProductCategory =
  | "SOFA"
  | "BED"
  | "CHAIR"
  | "TABLE"
  | "CABINET"
  | "WARDROBE"
  | "DINING_SET"
  | "DOOR"
  | "WINDOW"
  | "SHELF"
  | "OTHER";

interface ProductCreateForm {
  name: string;
  category: ProductCategory | "";
}

interface ProductEditForm {
  name: string;
  category: ProductCategory;
  isActive: boolean;
}

interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */
const CATEGORY_OPTIONS = [
  { value: "SOFA", label: "সোফা (Sofa)" },
  { value: "BED", label: "খাট / বেড (Bed)" },
  { value: "CHAIR", label: "চেয়ার (Chair)" },
  { value: "TABLE", label: "টেবিল (Table)" },
  { value: "CABINET", label: "ক্যাবিনেট / আলমারি (Cabinet)" },
  { value: "WARDROBE", label: "ওয়ারড্রোব (Wardrobe)" },
  { value: "DINING_SET", label: "ডাইনিং সেট (Dining Set)" },
  { value: "DOOR", label: "দরজা (Door)" },
  { value: "WINDOW", label: "জানালা (Window)" },
  { value: "SHELF", label: "শেল্ফ / র‍্যাক (Shelf)" },
  { value: "OTHER", label: "অন্যান্য (Other)" },
];

const CATEGORY_COLORS: Record<ProductCategory, string> = {
  SOFA: "#8D6E63",
  BED: "#6D4C41",
  CHAIR: "#A1887F",
  TABLE: "#5D4037",
  CABINET: "#795548",
  WARDROBE: "#4E342E",
  DINING_SET: "#3E2723",
  DOOR: "#BF360C",
  WINDOW: "#E65100",
  SHELF: "#FF8A65",
  OTHER: "#757575",
};

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  SOFA: "সোফা",
  BED: "খাট / বেড",
  CHAIR: "চেয়ার",
  TABLE: "টেবিল",
  CABINET: "ক্যাবিনেট",
  WARDROBE: "ওয়ারড্রোব",
  DINING_SET: "ডাইনিং সেট",
  DOOR: "দরজা",
  WINDOW: "জানালা",
  SHELF: "শেল্ফ",
  OTHER: "অন্যান্য",
};

/* -------------------------------------------------------------------------- */
/*  Validators                                                                */
/* -------------------------------------------------------------------------- */
const nameValidator = (v: string) => {
  const len = v?.trim().length ?? 0;
  if (len < 2) return "নাম কমপক্ষে ২ অক্ষরের হতে হবে";
  if (len > 150) return "নাম ১৫০ অক্ষরের বেশি হতে পারবে না";
  return null;
};

const createValidator = {
  name: nameValidator,
  category: isNotEmpty("ক্যাটাগরি নির্বাচন করুন"),
};

const editValidator = {
  name: nameValidator,
  category: isNotEmpty("ক্যাটাগরি নির্বাচন করুন"),
};

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */
const unwrapArray = <T,>(raw: any): T[] => {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.data?.data)) return raw.data.data;
  return [];
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */
const ProductEntry = () => {
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Product | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* ------------------------------------------------------------------ */
  /*  Forms                                                             */
  /* ------------------------------------------------------------------ */
  const form = useForm<ProductCreateForm>({
    initialValues: {
      name: "",
      category: "",
    },
    validate: createValidator,
  });

  const editForm = useForm<ProductEditForm>({
    initialValues: {
      name: "",
      category: "SOFA",
      isActive: true,
    },
    validate: editValidator,
  });

  /* ------------------------------------------------------------------ */
  /*  Fetch products                                                    */
  /* ------------------------------------------------------------------ */
  const fetchProducts = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await axios.get("/product");
      setProducts(unwrapArray<Product>(res?.data));
    } catch (err: any) {
      console.error("Failed to fetch products:", err);
      showNotification({
        title: "প্রোডাক্ট লোড ব্যর্থ",
        message:
          err?.response?.data?.message ||
          err?.message ||
          "প্রোডাক্ট লিস্ট লোড করা যায়নি।",
        color: "red",
      });
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  /* ------------------------------------------------------------------ */
  /*  Create                                                            */
  /* ------------------------------------------------------------------ */
  const handleSubmit = async (values: ProductCreateForm) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        category: values.category as ProductCategory,
      };

      const res = await axios.post("/product", payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "প্রোডাক্ট তৈরি হয়েছে",
          message: `${payload.name} সফলভাবে যোগ করা হয়েছে।`,
          color: "green",
        });
        form.reset();
        fetchProducts();
      } else {
        throw new Error("Unexpected response");
      }
    } catch (err: any) {
      const serverMsg = Array.isArray(err?.response?.data?.message)
        ? err.response.data.message.join(", ")
        : err?.response?.data?.message;
      showNotification({
        title: "প্রোডাক্ট তৈরি ব্যর্থ",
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
  const openEdit = (product: Product) => {
    setEditTarget(product);
    editForm.setValues({
      name: product.name ?? "",
      category: product.category ?? "SOFA",
      isActive: product.isActive ?? true,
    });
    editForm.resetDirty();
    setEditOpen(true);
  };

  /* ------------------------------------------------------------------ */
  /*  Update                                                            */
  /* ------------------------------------------------------------------ */
  const handleUpdate = async (values: ProductEditForm) => {
    if (!editTarget) return;
    setEditLoading(true);
    try {
      const payload = {
        name: values.name.trim(),
        category: values.category,
        isActive: values.isActive,
      };

      const res = await axios.patch(`/product/${editTarget.id}`, payload);
      if (res.status === 200 || res.status === 201) {
        showNotification({
          title: "প্রোডাক্ট আপডেট হয়েছে",
          message: `${payload.name} সফলভাবে আপডেট হয়েছে।`,
          color: "green",
        });
        setEditOpen(false);
        setEditTarget(null);
        fetchProducts();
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
  const openDelete = (product: Product) => {
    setDeleteTarget(product);
    setDeleteOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await axios.delete(`/product/${deleteTarget.id}`);
      if (res.status === 200 || res.status === 204) {
        showNotification({
          title: "প্রোডাক্ট ডিলিট হয়েছে",
          message: `${deleteTarget.name} সফলভাবে মুছে ফেলা হয়েছে।`,
          color: "green",
        });
        setDeleteOpen(false);
        setDeleteTarget(null);
        fetchProducts();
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
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.category]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [products, search]);

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  return (
    <LayoutHr both>
      <Title order={2}>প্রোডাক্ট এন্ট্রি</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? "inherit" : "gray"} mb={16}>
          আসবাবপত্র / প্রোডাক্ট যোগ করুন। ক্যাটাগরি নির্বাচন করুন, তারপর নাম
          লিখুন।
        </Text>
      </Box>

      {/* ================================================================= */}
      {/* Entry Form                                                        */}
      {/* ================================================================= */}
      <Box mt={20} mb={8}>
        <Text fw={500}>প্রোডাক্ট এন্ট্রি ফর্ম</Text>
      </Box>

      <Card p={16} sx={{ position: "unset", border: "1px solid #DADCE0" }}>
        <LoadingOverlay visible={loading} />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Grid>
            <Grid.Col span={6}>
              <StyledSelect
                label="ক্যাটাগরি"
                placeholder="ক্যাটাগরি নির্বাচন করুন"
                required
                searchable
                data={CATEGORY_OPTIONS}
                {...form.getInputProps("category")}
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <StyledTextInput
                label="প্রোডাক্টের নাম"
                placeholder="যেমন: ডাবল খাট / সোফা সেট"
                required
                {...form.getInputProps("name")}
              />
            </Grid.Col>
          </Grid>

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
      {/* Product List                                                      */}
      {/* ================================================================= */}
      <Box mt={40} mb={8}>
        <Group position="apart" align="center">
          <Text fw={500}>
            প্রোডাক্ট লিস্ট{" "}
            <Text component="span" c="dimmed" fz="sm">
              ({filtered.length})
            </Text>
          </Text>

          <Group spacing="xs">
            <TextInput
              placeholder="নাম বা ক্যাটাগরি খুঁজুন…"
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
                onClick={fetchProducts}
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
              sx={{ minWidth: 750 }}
            >
              <thead>
                <tr>
                  <th style={{ width: 50, textAlign: "center" }}>#</th>
                  <th>নাম</th>
                  <th>ক্যাটাগরি</th>
                  <th style={{ textAlign: "center" }}>স্ট্যাটাস</th>
                  <th style={{ textAlign: "center", width: 100 }}>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <Text align="center" c="dimmed" py="lg">
                        {listLoading
                          ? "লোড হচ্ছে…"
                          : products.length === 0
                          ? "এখনো কোনো প্রোডাক্ট নেই। উপরের ফর্ম থেকে যোগ করুন।"
                          : "সার্চের সাথে কিছু মিলেনি।"}
                      </Text>
                    </td>
                  </tr>
                ) : (
                  filtered.map((p, index) => (
                    <tr key={p.id}>
                      <td style={{ textAlign: "center" }}>
                        <Text fz="sm" c="dimmed">
                          {index + 1}
                        </Text>
                      </td>
                      <td>
                        <Text fw={500} fz="sm">
                          {p.name}
                        </Text>
                      </td>
                      <td>
                        <Badge
                          color={CATEGORY_COLORS[p.category] ?? "gray"}
                          variant="light"
                          size="sm"
                        >
                          {CATEGORY_LABELS[p.category] ?? p.category}
                        </Badge>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <Badge
                          color={p.isActive ? "green" : "gray"}
                          variant={isDark ? "light" : "filled"}
                          size="sm"
                        >
                          {p.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                        </Badge>
                      </td>
                      <td>
                        <Group spacing={4} position="center" noWrap>
                          <Tooltip label="এডিট">
                            <ActionIcon
                              color="blue"
                              variant="subtle"
                              onClick={() => openEdit(p)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="ডিলিট">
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
        title={`এডিট প্রোডাক্ট — ${editTarget?.name ?? ""}`}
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
                  placeholder="ক্যাটাগরি নির্বাচন করুন"
                  required
                  searchable
                  data={CATEGORY_OPTIONS}
                  {...editForm.getInputProps("category")}
                />
              </Grid.Col>
              <Grid.Col span={6}>
                <StyledTextInput
                  label="প্রোডাক্টের নাম"
                  placeholder="যেমন: ডাবল খাট / সোফা সেট"
                  required
                  {...editForm.getInputProps("name")}
                />
              </Grid.Col>
            </Grid>

            <Box mt="md">
              <Switch
                label="সক্রিয়"
                checked={editForm.values.isActive}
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
        title="প্রোডাক্ট ডিলিট"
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
            ({deleteTarget?.category ? CATEGORY_LABELS[deleteTarget.category] : ""})
            ডিলিট করতে চান? এই কাজটি ফিরিয়ে আনা যাবে না।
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

export default ProductEntry;