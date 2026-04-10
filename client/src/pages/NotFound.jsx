import { Box, Heading, Text, Button, Container, Stack } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Container maxW="lg" py={20}>
      <Stack align="center" spacing={6} textAlign="center">
        <Heading size="4xl" color="blue.500">
          404
        </Heading>
        <Heading size="lg">Page Not Found</Heading>
        <Text color="gray.600">
          The page you're looking for doesn't exist or has been moved.
        </Text>
        <Button colorScheme="blue" onClick={() => navigate("/")}>
          Go Home
        </Button>
      </Stack>
    </Container>
  );
};

export default NotFound;
