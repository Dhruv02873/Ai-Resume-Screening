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
} from "@chakra-ui/react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, error, isLoading } = useAuth();
  const navigate = useNavigate();
  const bg = useColorModeValue("white", "gray.800");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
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
              <Heading fontSize="3xl">Welcome back</Heading>
              <Text fontSize="lg" color="gray.600">
                Sign in to your account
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
                <FormControl id="email">
                  <FormLabel>Email address</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </FormControl>

                <FormControl id="password">
                  <FormLabel>Password</FormLabel>
                  <InputGroup>
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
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

                <Button
                  type="submit"
                  colorScheme="brand"
                  size="lg"
                  fontSize="md"
                  isLoading={isLoading}
                >
                  Sign in
                </Button>
              </Stack>
            </form>

            <Stack pt={6}>
              <Text align="center">
                Don't have an account?{" "}
                <Link as={RouterLink} to="/register" color="brand.500">
                  Register
                </Link>
              </Text>
            </Stack>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
