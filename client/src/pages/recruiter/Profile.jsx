import {
  Container,
  Card,
  CardBody,
  Stack,
  Heading,
  Text,
  SimpleGrid,
  FormControl,
  FormLabel,
  Input,
  useColorModeValue,
  Alert,
  AlertIcon,
  Spinner,
  Flex,
} from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const RecruiterProfile = () => {
  const bg = useColorModeValue("white", "gray.800");

  const {
    data: profile,
    isLoading,
    error,
  } = useQuery(["recruiter-profile"], async () => {
    const response = await axios.get("/recruiters/profile");
    return response.data;
  });

  if (isLoading) {
    return (
      <Container maxW="container.lg" py={8}>
        <Flex justify="center" align="center" minH="40vh">
          <Spinner size="xl" />
        </Flex>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxW="container.lg" py={8}>
        <Alert status="error">
          <AlertIcon />
          Unable to load recruiter profile.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxW="container.lg" py={8}>
      <Stack spacing={6}>
        <Heading size="lg">Recruiter Profile</Heading>
        <Text color="gray.600">
          View your recruiter account details and company information.
        </Text>

        <Card bg={bg}>
          <CardBody>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <FormControl>
                <FormLabel>First Name</FormLabel>
                <Input value={profile?.firstName || ""} isReadOnly />
              </FormControl>
              <FormControl>
                <FormLabel>Last Name</FormLabel>
                <Input value={profile?.lastName || ""} isReadOnly />
              </FormControl>
              <FormControl>
                <FormLabel>Email</FormLabel>
                <Input value={profile?.email || ""} isReadOnly />
              </FormControl>
              <FormControl>
                <FormLabel>Role</FormLabel>
                <Input value={profile?.role || "recruiter"} isReadOnly />
              </FormControl>
            </SimpleGrid>
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
};

export default RecruiterProfile;
