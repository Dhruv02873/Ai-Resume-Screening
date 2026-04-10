import {
  Box,
  Stack,
  Text,
  Heading,
  useColorModeValue,
  Container,
  Card,
  CardBody,
  Badge,
  SimpleGrid,
  Icon,
  Divider,
  Progress,
} from "@chakra-ui/react";
import {
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiMapPin,
  FiCalendar,
} from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const StudentApplications = () => {
  const bg = useColorModeValue("white", "gray.800");

  // Fetch student applications
  const { data: applications = [] } = useQuery(["applications"], async () => {
    const response = await axios.get("/students/applications");
    return response.data;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "yellow";
      case "shortlisted":
        return "green";
      case "rejected":
        return "red";
      default:
        return "gray";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return FiClock;
      case "shortlisted":
        return FiCheckCircle;
      case "rejected":
        return FiXCircle;
      default:
        return FiClock;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Group applications by status
  const groupedApplications = applications.reduce(
    (acc, app) => {
      acc[app.status].push(app);
      return acc;
    },
    { pending: [], shortlisted: [], rejected: [] }
  );

  // Calculate statistics
  const totalApplications = applications.length;
  const stats = {
    pending:
      (groupedApplications.pending.length / totalApplications) * 100 || 0,
    shortlisted:
      (groupedApplications.shortlisted.length / totalApplications) * 100 || 0,
    rejected:
      (groupedApplications.rejected.length / totalApplications) * 100 || 0,
  };

  return (
    <Container maxW="6xl">
      <Stack spacing={8}>
        <Stack>
          <Heading>My Applications</Heading>
          <Text color="gray.600">
            Track the status of your job applications
          </Text>
        </Stack>

        {/* Statistics */}
        <Card bg={bg}>
          <CardBody>
            <Stack spacing={4}>
              <Heading size="md">Application Statistics</Heading>
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                <Box>
                  <Text color="gray.600" mb={2}>
                    Pending
                  </Text>
                  <Progress
                    value={stats.pending}
                    colorScheme="yellow"
                    borderRadius="full"
                    size="sm"
                    mb={1}
                  />
                  <Text fontSize="sm">
                    {groupedApplications.pending.length} applications
                  </Text>
                </Box>
                <Box>
                  <Text color="gray.600" mb={2}>
                    Shortlisted
                  </Text>
                  <Progress
                    value={stats.shortlisted}
                    colorScheme="green"
                    borderRadius="full"
                    size="sm"
                    mb={1}
                  />
                  <Text fontSize="sm">
                    {groupedApplications.shortlisted.length} applications
                  </Text>
                </Box>
                <Box>
                  <Text color="gray.600" mb={2}>
                    Rejected
                  </Text>
                  <Progress
                    value={stats.rejected}
                    colorScheme="red"
                    borderRadius="full"
                    size="sm"
                    mb={1}
                  />
                  <Text fontSize="sm">
                    {groupedApplications.rejected.length} applications
                  </Text>
                </Box>
              </SimpleGrid>
            </Stack>
          </CardBody>
        </Card>

        {/* Applications List */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {applications.map((application) => (
            <Card
              key={application._id}
              bg={bg}
              borderTop="4px"
              borderColor={`${getStatusColor(application.status)}.500`}
            >
              <CardBody>
                <Stack spacing={4}>
                  <Stack direction="row" justify="space-between" align="center">
                    <Badge
                      colorScheme={getStatusColor(application.status)}
                      display="flex"
                      alignItems="center"
                      px={3}
                      py={1}
                      borderRadius="full"
                    >
                      <Icon as={getStatusIcon(application.status)} mr={2} />
                      {application.status.charAt(0).toUpperCase() +
                        application.status.slice(1)}
                    </Badge>
                    <Text fontSize="sm" color="gray.500">
                      <Icon as={FiCalendar} mr={1} />
                      {formatDate(application.appliedAt)}
                    </Text>
                  </Stack>

                  <Stack spacing={1}>
                    <Heading size="md">{application.jobId.title}</Heading>
                    <Text color="brand.500" fontWeight="bold">
                      {application.jobId.company}
                    </Text>
                  </Stack>

                  <Stack spacing={2}>
                    <Text display="flex" alignItems="center" color="gray.600">
                      <Icon as={FiMapPin} mr={2} />
                      {application.jobId.location}
                    </Text>
                  </Stack>

                  <Divider />

                  <Stack direction="row" flexWrap="wrap" spacing={2}>
                    {application.jobId.skills
                      .slice(0, 3)
                      .map((skill, index) => (
                        <Badge
                          key={index}
                          colorScheme="brand"
                          variant="subtle"
                          rounded="full"
                        >
                          {skill}
                        </Badge>
                      ))}
                    {application.jobId.skills.length > 3 && (
                      <Badge colorScheme="gray" rounded="full">
                        +{application.jobId.skills.length - 3} more
                      </Badge>
                    )}
                  </Stack>
                </Stack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>

        {applications.length === 0 && (
          <Card bg={bg}>
            <CardBody>
              <Stack align="center" spacing={4} py={8}>
                <Icon as={FiClock} boxSize={12} color="gray.400" />
                <Stack align="center" spacing={1}>
                  <Text fontSize="lg" fontWeight="bold">
                    No Applications Yet
                  </Text>
                  <Text color="gray.500">
                    Start applying for jobs to track your applications here
                  </Text>
                </Stack>
              </Stack>
            </CardBody>
          </Card>
        )}
      </Stack>
    </Container>
  );
};

export default StudentApplications;
