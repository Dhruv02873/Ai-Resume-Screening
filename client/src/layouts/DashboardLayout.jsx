import React, { useEffect } from "react";
import {
  Box,
  Flex,
  Icon,
  IconButton,
  Text,
  useColorModeValue,
  useDisclosure,
  VStack,
  HStack,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  DrawerHeader,
  DrawerBody,
  Button,
} from "@chakra-ui/react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  FiMenu,
  FiHome,
  FiBriefcase,
  FiFileText,
  FiLogOut,
  FiUser,
  FiUserCheck,
} from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";
import {
  MdDashboard,
  MdWork,
  MdDescription,
  MdArrowDropDown,
  MdPerson,
  MdAnalytics,
} from "react-icons/md";
import { MdMenu } from "react-icons/md";

const SidebarButton = ({ icon: Icon, name, path }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive =
    location.pathname === path || location.pathname.startsWith(`${path}/`);
  const bgColor = useColorModeValue("white", "gray.800");

  return (
    <Button
      w="full"
      variant="ghost"
      justifyContent="flex-start"
      leftIcon={<Icon size={20} />}
      bg={isActive ? "blue.100" : bgColor}
      color={isActive ? "blue.600" : "gray.700"}
      _hover={{
        bg: "blue.50",
        color: "blue.500",
      }}
      onClick={() => navigate(path)}
      mb={2}
      fontSize="md"
      fontWeight="medium"
      shadow={isActive ? "sm" : "none"}
    >
      {name}
    </Button>
  );
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  if (!user) return null;

  const displayName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "User";

  const menuItems =
    user.role === "recruiter"
      ? [
          { name: "Dashboard", icon: MdDashboard, path: "/recruiter" },
          { name: "Jobs", icon: MdWork, path: "/recruiter/jobs" },
          {
            name: "Applications",
            icon: MdDescription,
            path: "/recruiter/applications",
          },
          {
            name: "Shortlisted",
            icon: MdAnalytics,
            path: "/recruiter/shortlisted",
          },
          { name: "Profile", icon: MdPerson, path: "/recruiter/profile" },
        ]
      : [
          { name: "Dashboard", icon: MdDashboard, path: "/student" },
          { name: "Jobs", icon: MdWork, path: "/student/jobs" },
          {
            name: "Applications",
            icon: MdDescription,
            path: "/student/applications",
          },
          { name: "Profile", icon: MdPerson, path: "/student/profile" },
        ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleProfileNavigation = () => {
    const profilePath =
      user.role === "recruiter" ? "/recruiter/profile" : "/student/profile";
    navigate(profilePath);
  };

  return (
    <Box minH="100vh" bg={useColorModeValue("gray.50", "gray.900")}>
      {/* Mobile nav */}
      <Box
        display={{ base: "flex", md: "none" }}
        alignItems="center"
        justifyContent="space-between"
        bg={bgColor}
        px={4}
        py={2}
        borderBottomWidth="1px"
        borderBottomColor={borderColor}
        shadow="sm"
      >
        <IconButton
          aria-label="Open menu"
          icon={<MdMenu />}
          onClick={onOpen}
          variant="ghost"
          color="gray.600"
        />
        <Text fontSize="2xl" fontWeight="bold" color="blue.500">
          JobPortal
        </Text>
      </Box>

      {/* Sidebar */}
      <Box
        as="nav"
        pos="fixed"
        top="0"
        left="0"
        h="100vh"
        w={{ base: "full", md: 60 }}
        bg={bgColor}
        borderRightWidth="1px"
        borderRightColor={borderColor}
        display={{ base: "none", md: "block" }}
        zIndex={10}
        shadow="md"
      >
        <VStack align="stretch" p={4} spacing={4}>
          <Text fontSize="2xl" fontWeight="bold" color="blue.500" mb={8}>
            JobPortal
          </Text>
          {menuItems.map((item) => (
            <SidebarButton
              key={item.name}
              icon={item.icon}
              name={item.name}
              path={item.path}
            />
          ))}
        </VStack>
      </Box>

      {/* Mobile drawer */}
      <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent bg={bgColor}>
          <DrawerHeader borderBottomWidth="1px" borderBottomColor={borderColor}>
            <Text fontSize="2xl" fontWeight="bold" color="blue.500">
              JobPortal
            </Text>
          </DrawerHeader>
          <DrawerBody>
            <VStack align="stretch" spacing={4}>
              {menuItems.map((item) => (
                <SidebarButton
                  key={item.name}
                  icon={item.icon}
                  name={item.name}
                  path={item.path}
                />
              ))}
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      {/* Main content */}
      <Box
        ml={{ base: 0, md: 60 }}
        p={4}
        bg={useColorModeValue("gray.50", "gray.900")}
        minH="100vh"
      >
        <Flex
          mb={8}
          align="center"
          justify="flex-end"
          borderBottomWidth="1px"
          borderBottomColor={borderColor}
          pb={4}
        >
          <Menu>
            <MenuButton
              as={Button}
              variant="ghost"
              rightIcon={<MdArrowDropDown />}
              leftIcon={
                <Avatar
                  size="sm"
                  name={displayName}
                  bg="blue.500"
                  color="white"
                />
              }
              bg={bgColor}
              _hover={{ bg: "blue.50" }}
              px={2}
            >
              <Text ml={2}>{displayName}</Text>
            </MenuButton>
            <MenuList bg={bgColor} borderColor={borderColor} shadow="lg">
              <MenuItem
                onClick={handleProfileNavigation}
                _hover={{ bg: "blue.50" }}
                icon={<FiUser />}
              >
                Profile
              </MenuItem>
              <MenuItem
                onClick={handleLogout}
                _hover={{ bg: "blue.50" }}
                icon={<FiLogOut />}
              >
                Logout
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;
