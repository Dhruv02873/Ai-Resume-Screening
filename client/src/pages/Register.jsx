import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Text,
  Link,
  Heading,
  useColorModeValue,
  Container,
  Alert,
  AlertIcon,
  IconButton,
  InputGroup,
  InputRightElement,
  Select,
  SimpleGrid,
} from "@chakra-ui/react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const { register, error, isLoading } = useAuth();
  const navigate = useNavigate();
  const bg = useColorModeValue("white", "gray.800");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(formData);
      navigate(`/${user.role}`);
    } catch (error) {
      // Error is handled by the useAuth hook
    }
  };

  return (
    <Box
      minH="100vh"
      py={12}
      px={4}
      bg={useColorModeValue("gray.50", "gray.900")}
    >
      <Container maxW="lg">
        <Box bg={bg} p={8} rounded="lg" boxShadow="lg">
          <Stack spacing={8}>
            <Stack align="center">
              <Heading fontSize="3xl">Create an account</Heading>
              <Text fontSize="lg" color="gray.600">
                Join our platform today
              </Text>
            </Stack>

            {error && (
              <Alert status="error" rounded="md">
                <AlertIcon />
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Stack spacing={4}>
                <SimpleGrid columns={2} spacing={4}>
                  <FormControl id="firstName" isRequired>
                    <FormLabel>First Name</FormLabel>
                    <Input
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                    />
                  </FormControl>

                  <FormControl id="lastName" isRequired>
                    <FormLabel>Last Name</FormLabel>
                    <Input
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                    />
                  </FormControl>
                </SimpleGrid>

                <FormControl id="email" isRequired>
                  <FormLabel>Email address</FormLabel>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </FormControl>

                <FormControl id="password" isRequired>
                  <FormLabel>Password</FormLabel>
                  <InputGroup>
                    <Input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                    />
                    <InputRightElement>
                      <IconButton
                        variant="ghost"
                        icon={showPassword ? <FiEyeOff /> : <FiEye />}
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      />
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <FormControl id="role" isRequired>
                  <FormLabel>I am a</FormLabel>
                  <Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    placeholder="Select role"
                  >
                    <option value="student">Student</option>
                    <option value="recruiter">Recruiter</option>
                  </Select>
                </FormControl>

                <Button
                  type="submit"
                  colorScheme="brand"
                  size="lg"
                  fontSize="md"
                  isLoading={isLoading}
                >
                  Create Account
                </Button>
              </Stack>
            </form>

            <Stack pt={6}>
              <Text align="center">
                Already have an account?{" "}
                <Link as={RouterLink} to="/login" color="brand.500">
                  Sign in
                </Link>
              </Text>
            </Stack>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default Register;
