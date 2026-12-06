import { LayoutHr } from "@/layouts";
import {
  Box,
  Card,
  Divider,
  Grid,
  Group,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { useRouter } from "next/router";

import {
  IconUsers,
  IconBox,
  IconTruck,
  IconUserPlus,
  IconCash,
  IconShoppingCart,
} from "@tabler/icons-react";

import { useAppSelector } from "@/redux/hooks";

/* -------------------------------------------------------------------------- */
/*  Menu data (inlined — no separate file needed)                             */
/* -------------------------------------------------------------------------- */
interface MenuItem {
  title: string;
  link: string;
  icon: React.ReactNode;
  access?: string;
}

const adminMenu: MenuItem[] = [
  {
    title: "Seller Entry",
    link: "/admin/seller",
    icon: <IconUsers size={22} stroke={1.6} />,
    access: "user_profile",
  },
  {
    title: "Product Entry",
    link: "/admin/product",
    icon: <IconBox size={22} stroke={1.6} />,
    access: "user_profile",
  },
  {
    title: "Indoor Entry",
    link: "/admin/purchase",
    icon: <IconTruck size={22} stroke={1.6} />,
    access: "user_profile",
  },
  {
    title: "Party Entry",
    link: "/admin/party",
    icon: <IconUserPlus size={22} stroke={1.6} />,
    access: "user_profile",
  },
  {
    title: "Expense Entry",
    link: "/admin/expense",
    icon: <IconCash size={22} stroke={1.6} />,
    access: "user_profile",
  },
  {
    title: "Sales Entry",
    link: "/admin/sales",
    icon: <IconShoppingCart size={22} stroke={1.6} />,
    access: "user_profile",
  },
];

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */
const POULTRY_GREEN = "#2E7D32";

const AdminMenuPage = () => {
  const router = useRouter();
  const colorScheme = useAppSelector((state) => state.theme.colorScheme);
  const isDark = colorScheme === "dark";

  return (
    <LayoutHr both>
      <Title order={2}>Admin Panel</Title>
      <Divider my="sm" />

      <Box mt={20} mb={30}>
        <Text color={isDark ? "inherit" : "gray"}>
          নিচের যেকোনো কার্ডে ক্লিক করে সেই সেকশনে যান।
        </Text>
      </Box>

      <Grid gutter="lg">
        {adminMenu.map((item) => (
          <Grid.Col key={item.link} xs={12} sm={6} md={4} lg={3}>
            <Card
              p="lg"
              radius="md"
              withBorder
              onClick={() => router.push(item.link)}
              sx={{
                cursor: "pointer",
                height: "100%",
                transition: "transform 150ms ease, box-shadow 150ms ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: isDark
                    ? "0 8px 20px rgba(0,0,0,0.45)"
                    : "0 8px 20px rgba(46,125,50,0.18)",
                  borderColor: POULTRY_GREEN,
                },
              }}
            >
              <Group position="apart" align="flex-start" noWrap>
                <ThemeIcon
                  size={48}
                  radius="md"
                  variant="light"
                  sx={{
                    backgroundColor: isDark
                      ? "rgba(46,125,50,0.22)"
                      : "rgba(46,125,50,0.10)",
                    color: POULTRY_GREEN,
                  }}
                >
                  {item.icon}
                </ThemeIcon>
              </Group>

              <Text fw={700} fz="md" mt="md">
                {item.title}
              </Text>
              <Text fz="xs" c="dimmed" mt={4}>
                {item.link}
              </Text>

              <Divider my="sm" />

              <Text fz="xs" c={POULTRY_GREEN} fw={600}>
                Open →
              </Text>
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </LayoutHr>
  );
};

export default AdminMenuPage;