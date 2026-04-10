import { Box, VStack, Button, Icon, useColorModeValue } from "@chakra-ui/react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiBriefcase, FiFileText } from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = user?.role;

  const getNavItems = () => {
    const baseRole = role === "recruiter" ? "recruiter" : "student";
    return [
      {
        label: "Dashboard",
        icon: FiHome,
        path: `/${baseRole}/dashboard`,
      },
      {
        label: "Jobs",
        icon: FiBriefcase,
        path: `/${baseRole}/jobs`,
      },
      {
        label: "Applications",
        icon: FiFileText,
        path: `/${baseRole}/applications`,
      },
    ];
  };

  const navItems = getNavItems();

  return (
    <Box
      as="nav"
      pos="fixed"
      top="0"
      left="0"
      h="100vh"
      w="240px"
      bg={useColorModeValue("white", "gray.800")}
      borderRight="1px"
      borderColor={useColorModeValue("gray.200", "gray.700")}
      pt="80px"
    >
      <VStack spacing={2} align="stretch" px={4}>
        {navItems.map((item) => (
          <Button
            key={item.path}
            leftIcon={<Icon as={item.icon} />}
            variant={
              location.pathname.startsWith(item.path) ? "solid" : "ghost"
            }
            colorScheme={
              location.pathname.startsWith(item.path) ? "blue" : "gray"
            }
            justifyContent="flex-start"
            w="full"
            onClick={() => navigate(item.path)}
            size="lg"
            fontWeight="medium"
          >
            {item.label}
          </Button>
        ))}
      </VStack>
    </Box>
  );
};

export default Sidebar;
