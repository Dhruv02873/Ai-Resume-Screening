import { useState } from "react";
import {
  Box,
  Button,
  Stack,
  Text,
  Heading,
  useColorModeValue,
  Container,
  Card,
  CardBody,
  Badge,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  useToast,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Flex,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  Spinner,
  Alert,
  AlertIcon,
  Divider,
  Link,
  ButtonGroup,
  Icon,
} from "@chakra-ui/react";
import {
  FiMoreVertical,
  FiMail,
  FiCheck,
  FiX,
  FiUser,
  FiFileText,
  FiSearch,
  FiCalendar,
  FiPhone,
  FiArrowLeft,
} from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const RecruiterApplications = () => {
  const { applicationId, jobId } = useParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [jobFilter, setJobFilter] = useState(jobId || "all");
  const toast = useToast();
  const queryClient = useQueryClient();
  const bg = useColorModeValue("white", "gray.800");
  const navigate = useNavigate();

  // Fetch single application if applicationId is present
  const {
    data: singleApplication,
    isLoading: singleApplicationLoading,
    error: singleApplicationError,
  } = useQuery(
    ["application", applicationId],
    async () => {
      if (!applicationId) return null;
      const response = await axios.get(`/applications/${applicationId}`);
      return response.data;
    },
    {
      enabled: !!applicationId,
      retry: 1,
      onError: (error) => {
        toast({
          title: "Error loading application",
          description:
            error.response?.data?.message ||
            "Failed to load application details",
          status: "error",
          duration: 5000,
        });
        navigate("/recruiter/applications");
      },
    }
  );

  // Fetch all jobs posted by the recruiter
  const {
    data: jobs = [],
    isLoading: jobsLoading,
    error: jobsError,
  } = useQuery(
    ["recruiter-jobs"],
    async () => {
      const response = await axios.get("/jobs");
      return response.data;
    },
    {
      retry: 1,
      onError: (error) => {
        toast({
          title: "Error loading jobs",
          description: error.response?.data?.message || "Failed to load jobs",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Fetch all applications
  const {
    data: applications = [],
    isLoading: applicationsLoading,
    error: applicationsError,
  } = useQuery(
    ["recruiter-applications", jobId],
    async () => {
      const url = jobId
        ? `/applications/job/${jobId}`
        : "/applications";
      const response = await axios.get(url);
      return response.data;
    },
    {
      enabled: !applicationId,
      retry: 1,
      onError: (error) => {
        toast({
          title: "Error loading applications",
          description:
            error.response?.data?.message || "Failed to load applications",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Update application status mutation
  const updateStatus = useMutation(
    async ({ applicationId, jobId, status }) => {
      try {
        const response = await axios.put(`/applications/${applicationId}/status`, {
          status: status.toLowerCase(),
          jobId,
        });
        return response.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || "Failed to update application status");
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recruiter-applications"]);
        queryClient.invalidateQueries(["student-applications"]);
        queryClient.invalidateQueries(["application", applicationId]);
        toast({
          title: "Application updated successfully",
          status: "success",
          duration: 3000,
        });
      },
      onError: (error) => {
        toast({
          title: "Error updating application",
          description: error.message || "Something went wrong",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  if (applicationId) {
    if (singleApplicationLoading) {
      return (
        <Container maxW="container.xl" py={8}>
          <Flex justify="center" align="center" minH="50vh">
            <Spinner size="xl" />
          </Flex>
        </Container>
      );
    }

    if (singleApplicationError || !singleApplication) {
      return (
        <Container maxW="container.xl" py={8}>
          <Alert status="error">
            <AlertIcon />
            {singleApplicationError?.message ||
              "Application not found or an error occurred"}
          </Alert>
        </Container>
      );
    }

    return (
      <Container maxW="container.xl" py={8}>
        <Stack spacing={6}>
          <Flex align="center" gap={4}>
            <IconButton
              icon={<FiArrowLeft />}
              onClick={() => navigate("/recruiter/applications")}
              variant="ghost"
            />
            <Heading size="lg">Application Details</Heading>
          </Flex>

          <Card bg={bg} shadow="md">
            <CardBody>
              <Stack spacing={6}>
                <Flex justify="space-between" align="center">
                  <Stack>
                    <Heading size="md">
                      {singleApplication.student?.firstName}{" "}
                      {singleApplication.student?.lastName}
                    </Heading>
                    <Text color="gray.500">
                      Applied for {singleApplication.job?.title}
                    </Text>
                  </Stack>
                  <Badge
                    colorScheme={
                      singleApplication.status?.toLowerCase() === "shortlisted"
                        ? "green"
                        : singleApplication.status?.toLowerCase() === "rejected"
                        ? "red"
                        : "yellow"
                    }
                    px={3}
                    py={1}
                    rounded="full"
                  >
                    {singleApplication.status}
                  </Badge>
                </Flex>

                <Divider />

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                  <Stack>
                    <Text fontWeight="bold">Contact Information</Text>
                    <Flex align="center" gap={2}>
                      <Icon as={FiMail} />
                      <Text>{singleApplication.student?.email}</Text>
                    </Flex>
                    <Flex align="center" gap={2}>
                      <Icon as={FiPhone} />
                      <Text>{singleApplication.student?.phone || "N/A"}</Text>
                    </Flex>
                  </Stack>

                  <Stack>
                    <Text fontWeight="bold">Application Details</Text>
                    <Flex align="center" gap={2}>
                      <Icon as={FiCalendar} />
                      <Text>
                        Applied on:{" "}
                        {new Date(
                          singleApplication.appliedAt
                        ).toLocaleDateString()}
                      </Text>
                    </Flex>
                    <Flex align="center" gap={2}>
                      <Icon as={FiFileText} />
                      <Link
                        href={singleApplication.resumeUrl}
                        isExternal
                        color="blue.500"
                      >
                        View Resume
                      </Link>
                    </Flex>
                  </Stack>
                </SimpleGrid>

                <Divider />

                <ButtonGroup>
                  <Button
                    leftIcon={<FiCheck />}
                    colorScheme="green"
                    onClick={() =>
                      updateStatus.mutate({
                        applicationId: singleApplication._id,
                        jobId: singleApplication.job._id,
                        status: "shortlisted",
                      })
                    }
                    isDisabled={singleApplication.status?.toLowerCase() === "shortlisted"}
                  >
                    Shortlist
                  </Button>
                  <Button
                    leftIcon={<FiX />}
                    colorScheme="red"
                    onClick={() =>
                      updateStatus.mutate({
                        applicationId: singleApplication._id,
                        jobId: singleApplication.job._id,
                        status: "rejected",
                      })
                    }
                    isDisabled={singleApplication.status?.toLowerCase() === "rejected"}
                  >
                    Reject
                  </Button>
                </ButtonGroup>
              </Stack>
            </CardBody>
          </Card>
        </Stack>
      </Container>
    );
  }

  if (applicationsLoading || jobsLoading) {
    return (
      <Container maxW="container.xl" py={8}>
        <Flex justify="center" align="center" minH="50vh">
          <Spinner size="xl" thickness="4px" color="blue.500" />
        </Flex>
      </Container>
    );
  }

  if (applicationsError || jobsError) {
    return (
      <Container maxW="container.xl" py={8}>
        <Alert status="error">
          <AlertIcon />
          Failed to load applications. Please try again later.
        </Alert>
      </Container>
    );
  }

  // Filter and sort applications
  const filteredApplications = applications
    .filter((app) => {
      if (!app) return false;

      const studentName = [
        app.student?.firstName || "",
        app.student?.lastName || "",
      ]
        .join(" ")
        .toLowerCase();

      const jobTitle = app.job?.title || "";

      const matchesSearch =
        searchTerm === "" ||
        studentName.includes(searchTerm.toLowerCase()) ||
        jobTitle.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesJobFilter =
        jobFilter === "all" || app.job?._id === jobFilter;

      return matchesSearch && matchesJobFilter;
    })
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

  // Group applications by status
  const shortlistedApplications = filteredApplications.filter(
    (app) => app.status?.toLowerCase() === "shortlisted"
  );
  const pendingApplications = filteredApplications.filter(
    (app) => app.status?.toLowerCase() === "pending"
  );
  const rejectedApplications = filteredApplications.filter(
    (app) => app.status?.toLowerCase() === "rejected"
  );

  const formatDate = (date) => {
    try {
      return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      return "Invalid Date";
    }
  };

  const ApplicationCard = ({ application }) => {
    if (!application?.student || !application?.job) {
      return null;
    }

    return (
      <Card bg={bg} shadow="sm">
        <CardBody>
          <Stack spacing={4}>
            <Flex justify="space-between" align="center">
              <Stack>
                <Heading size="sm">
                  {application.student.firstName} {application.student.lastName}
                </Heading>
                <Text color="gray.500" fontSize="sm">
                  Applied for: {application.job.title}
                </Text>
              </Stack>
              <Badge
                colorScheme={
                  application.status?.toLowerCase() === "shortlisted"
                    ? "green"
                    : application.status?.toLowerCase() === "rejected"
                    ? "red"
                    : "yellow"
                }
                px={3}
                py={1}
                rounded="full"
              >
                {application.status?.toLowerCase() || "pending"}
              </Badge>
            </Flex>

            <Divider />

            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <Stack>
                <Text fontWeight="medium">Contact Information</Text>
                <Flex align="center" gap={2}>
                  <Icon as={FiMail} />
                  <Text fontSize="sm">{application.student.email}</Text>
                </Flex>
                {application.student.phone && (
                  <Flex align="center" gap={2}>
                    <Icon as={FiPhone} />
                    <Text fontSize="sm">{application.student.phone}</Text>
                  </Flex>
                )}
              </Stack>

              <Stack>
                <Text fontWeight="medium">Application Details</Text>
                <Flex align="center" gap={2}>
                  <Icon as={FiCalendar} />
                  <Text fontSize="sm">
                    Applied on:{" "}
                    {new Date(application.appliedAt).toLocaleDateString()}
                  </Text>
                </Flex>
                {application.resumeUrl && (
                  <Link
                    href={application.resumeUrl}
                    isExternal
                    color="blue.500"
                    fontSize="sm"
                  >
                    <Flex align="center" gap={2}>
                      <Icon as={FiFileText} />
                      View Resume
                    </Flex>
                  </Link>
                )}
              </Stack>
            </SimpleGrid>

            {application.status?.toLowerCase() === "pending" && (
              <ButtonGroup spacing={3} size="sm">
                <Button
                  leftIcon={<FiCheck />}
                  colorScheme="green"
                  onClick={() =>
                    updateStatus.mutate({
                      applicationId: application._id,
                      jobId: application.job._id,
                      status: "shortlisted",
                    })
                  }
                  isLoading={updateStatus.isLoading}
                >
                  Shortlist
                </Button>
                <Button
                  leftIcon={<FiX />}
                  colorScheme="red"
                  onClick={() =>
                    updateStatus.mutate({
                      applicationId: application._id,
                      jobId: application.job._id,
                      status: "rejected",
                    })
                  }
                  isLoading={updateStatus.isLoading}
                >
                  Reject
                </Button>
              </ButtonGroup>
            )}
          </Stack>
        </CardBody>
      </Card>
    );
  };

  return (
    <Container maxW="container.xl" py={8}>
      <Stack spacing={8}>
        <Stack>
          <Heading size="lg">Applications</Heading>
          <Text color="gray.600">
            {jobId
              ? "Applications for this job posting"
              : "All job applications"}
          </Text>
        </Stack>

        {/* Statistics */}
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
          <Stat
            px={4}
            py={3}
            bg={bg}
            shadow="base"
            rounded="lg"
            textAlign="center"
          >
            <StatLabel fontSize="lg">Total Applications</StatLabel>
            <StatNumber>{filteredApplications.length}</StatNumber>
          </Stat>
          <Stat
            px={4}
            py={3}
            bg={bg}
            shadow="base"
            rounded="lg"
            textAlign="center"
          >
            <StatLabel fontSize="lg">Shortlisted</StatLabel>
            <StatNumber>{shortlistedApplications.length}</StatNumber>
          </Stat>
          <Stat
            px={4}
            py={3}
            bg={bg}
            shadow="base"
            rounded="lg"
            textAlign="center"
          >
            <StatLabel fontSize="lg">Pending</StatLabel>
            <StatNumber>{pendingApplications.length}</StatNumber>
          </Stat>
        </SimpleGrid>

        {/* Filters */}
        <Stack direction={{ base: "column", md: "row" }} spacing={4}>
          <InputGroup maxW={{ base: "100%", md: "300px" }}>
            <InputLeftElement pointerEvents="none">
              <Icon as={FiSearch} color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Search by name or job..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>

          {!jobId && (
            <Select
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              maxW={{ base: "100%", md: "200px" }}
            >
              <option value="all">All Jobs</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title}
                </option>
              ))}
            </Select>
          )}
        </Stack>

        {/* Applications Tabs */}
        <Tabs variant="enclosed" colorScheme="blue">
          <TabList>
            <Tab>All ({filteredApplications.length})</Tab>
            <Tab>Shortlisted ({shortlistedApplications.length})</Tab>
            <Tab>Pending ({pendingApplications.length})</Tab>
            <Tab>Rejected ({rejectedApplications.length})</Tab>
          </TabList>

          <TabPanels>
            <TabPanel px={0}>
              <Stack spacing={4}>
                {filteredApplications.length === 0 ? (
                  <Alert status="info">
                    <AlertIcon />
                    No applications found
                  </Alert>
                ) : (
                  filteredApplications.map((application) => (
                    <ApplicationCard
                      key={application._id}
                      application={application}
                    />
                  ))
                )}
              </Stack>
            </TabPanel>

            <TabPanel px={0}>
              <Stack spacing={4}>
                {shortlistedApplications.length === 0 ? (
                  <Alert status="info">
                    <AlertIcon />
                    No shortlisted applications
                  </Alert>
                ) : (
                  shortlistedApplications.map((application) => (
                    <ApplicationCard
                      key={application._id}
                      application={application}
                    />
                  ))
                )}
              </Stack>
            </TabPanel>

            <TabPanel px={0}>
              <Stack spacing={4}>
                {pendingApplications.length === 0 ? (
                  <Alert status="info">
                    <AlertIcon />
                    No pending applications
                  </Alert>
                ) : (
                  pendingApplications.map((application) => (
                    <ApplicationCard
                      key={application._id}
                      application={application}
                    />
                  ))
                )}
              </Stack>
            </TabPanel>

            <TabPanel px={0}>
              <Stack spacing={4}>
                {rejectedApplications.length === 0 ? (
                  <Alert status="info">
                    <AlertIcon />
                    No rejected applications
                  </Alert>
                ) : (
                  rejectedApplications.map((application) => (
                    <ApplicationCard
                      key={application._id}
                      application={application}
                    />
                  ))
                )}
              </Stack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Stack>
    </Container>
  );
};

export default RecruiterApplications;
