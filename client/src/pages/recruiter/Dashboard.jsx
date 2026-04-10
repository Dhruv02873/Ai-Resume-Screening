import { useState, useMemo } from "react";
import {
  Box,
  Container,
  SimpleGrid,
  Heading,
  Text,
  Stack,
  Badge,
  useColorModeValue,
  Flex,
  Icon,
  Button,
  Avatar,
  Spinner,
  Card,
  CardBody,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Alert,
  AlertIcon,
  Progress,
  ButtonGroup,
  Divider,
  Link,
  useToast,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  FiBriefcase,
  FiUsers,
  FiUserCheck,
  FiClock,
  FiTrendingUp,
  FiArrowRight,
  FiSearch,
  FiCheck,
  FiX,
  FiMail,
  FiPhone,
  FiCalendar,
  FiFileText,
  FiMoreVertical,
} from "react-icons/fi";

const RecruiterDashboard = () => {
  const navigate = useNavigate();
  const bg = useColorModeValue("white", "gray.800");
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [jobFilter, setJobFilter] = useState("all");

  // Fetch dashboard statistics
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery(
    ["dashboard-stats"],
    async () => {
      const response = await axios.get("/recruiters/dashboard");
      return response.data;
    },
    {
      retry: 1,
      onError: (error) => {
        toast({
          title: "Error loading dashboard",
          description:
            error.response?.data?.message || "Failed to load dashboard stats",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Fetch all jobs
  const {
    data: jobs = [],
    isLoading: jobsLoading,
    error: jobsError,
  } = useQuery(
    ["recruiter-jobs"],
    async () => {
      const response = await axios.get("/recruiters/jobs");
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
    ["recruiter-applications"],
    async () => {
      const response = await axios.get("/applications");
      return response.data;
    },
    {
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
      await axios.put(`/applications/${applicationId}/status`, {
        status,
        jobId,
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recruiter-applications"]);
        toast({
          title: "Application updated",
          status: "success",
          duration: 3000,
        });
      },
      onError: (error) => {
        toast({
          title: "Error updating application",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 3000,
        });
      },
    }
  );

  // Add delete job mutation
  const deleteJob = useMutation(
    async (jobId) => {
      try {
        const response = await axios.delete(`/jobs/${jobId}`);
        return response.data;
      } catch (error) {
        throw new Error(
          error.response?.data?.message || "Failed to delete job"
        );
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recruiter-jobs"]);
        queryClient.invalidateQueries(["dashboard-stats"]);
        toast({
          title: "Job deleted successfully",
          status: "success",
          duration: 3000,
        });
      },
      onError: (error) => {
        toast({
          title: "Error deleting job",
          description: error.message || "Failed to delete job",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Filter and sort applications - MUST be above early returns (Rules of Hooks)
  const filteredApplications = useMemo(
    () =>
      (applications || [])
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
        .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt)),
    [applications, searchTerm, jobFilter]
  );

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

  if (statsLoading || jobsLoading || applicationsLoading) {
    return (
      <Flex justify="center" align="center" minH="60vh">
        <Spinner size="xl" thickness="4px" color="blue.500" />
      </Flex>
    );
  }

  if (statsError || jobsError || applicationsError) {
    return (
      <Container maxW="container.xl" py={8}>
        <Alert status="error">
          <AlertIcon />
          Failed to load dashboard data. Please try again later.
        </Alert>
      </Container>
    );
  }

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
        {/* Header */}
        <Stack>
          <Heading size="lg">Dashboard</Heading>
          <Text color="gray.600">Overview of your recruitment activities</Text>
        </Stack>

        {/* Statistics */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box p={2} bg="blue.50" rounded="md" color="blue.500" mr={4}>
                    <Icon as={FiBriefcase} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Active Jobs</StatLabel>
                </Flex>
                <StatNumber>{stats?.activeJobs || 0}</StatNumber>
                <StatHelpText>
                  <Flex align="center" color="green.500">
                    <Icon as={FiTrendingUp} mr={1} />
                    {stats?.jobsGrowth || 0}% from last month
                  </Flex>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box
                    p={2}
                    bg="purple.50"
                    rounded="md"
                    color="purple.500"
                    mr={4}
                  >
                    <Icon as={FiUsers} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Total Applications</StatLabel>
                </Flex>
                <StatNumber>{stats?.totalApplications || 0}</StatNumber>
                <StatHelpText>
                  <Text color="gray.500">
                    {stats?.applicationsToday || 0} new today
                  </Text>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box
                    p={2}
                    bg="green.50"
                    rounded="md"
                    color="green.500"
                    mr={4}
                  >
                    <Icon as={FiUserCheck} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Shortlisted</StatLabel>
                </Flex>
                <StatNumber>{stats?.shortlistedCandidates || stats?.shortlisted || 0}</StatNumber>
                <StatHelpText>
                  <Text color="gray.500">
                    {(
                      ((stats?.shortlistedCandidates || stats?.shortlisted || 0) /
                        (stats?.totalApplications || 1)) *
                      100
                    ).toFixed(1)}
                    % success rate
                  </Text>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box
                    p={2}
                    bg="orange.50"
                    rounded="md"
                    color="orange.500"
                    mr={4}
                  >
                    <Icon as={FiClock} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Pending Review</StatLabel>
                </Flex>
                <StatNumber>{stats?.pendingApplications || 0}</StatNumber>
                <StatHelpText>
                  <Text color="gray.500">Requires your attention</Text>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Active Jobs */}
        <Card bg={bg}>
          <CardBody>
            <Stack spacing={6}>
              <Flex justify="space-between" align="center">
                <Heading size="md">Active Job Postings</Heading>
                <Button
                  rightIcon={<FiArrowRight />}
                  variant="ghost"
                  colorScheme="blue"
                  size="sm"
                  onClick={() => navigate("/recruiter/jobs")}
                >
                  View All Jobs
                </Button>
              </Flex>

              <Stack spacing={4}>
                {jobs.slice(0, 3).map((job) => (
                  <Box
                    key={job._id}
                    p={4}
                    bg={useColorModeValue("gray.50", "gray.700")}
                    rounded="md"
                  >
                    <Flex justify="space-between" align="start">
                      <Stack spacing={1}>
                        <Heading size="sm">{job.title}</Heading>
                        <Text fontSize="sm" color="gray.500">
                          {job.location}
                        </Text>
                      </Stack>
                      <Flex gap={2}>
                        <Badge colorScheme="blue" rounded="full" px={2}>
                          {job.applications?.length || 0} applicants
                        </Badge>
                        <Menu>
                          <MenuButton
                            as={IconButton}
                            icon={<FiMoreVertical />}
                            variant="ghost"
                            size="sm"
                            isLoading={deleteJob.isLoading}
                          />
                          <MenuList>
                            <MenuItem
                              icon={<FiX />}
                              color="red.500"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Are you sure you want to delete this job? This action cannot be undone."
                                  )
                                ) {
                                  deleteJob.mutate(job._id);
                                }
                              }}
                              isDisabled={deleteJob.isLoading}
                            >
                              Delete Job
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      </Flex>
                    </Flex>
                    <Progress
                      mt={4}
                      value={
                        ((job.applications?.length || 0) /
                          (job.targetApplications || 10)) *
                        100
                      }
                      colorScheme="blue"
                      size="sm"
                      rounded="full"
                    />
                  </Box>
                ))}
              </Stack>
            </Stack>
          </CardBody>
        </Card>

        {/* Applications Section */}
        <Card bg={bg}>
          <CardBody>
            <Stack spacing={6}>
              <Flex justify="space-between" align="center">
                <Stack>
                  <Heading size="md">Applications</Heading>
                  <Text color="gray.600">Manage candidate applications</Text>
                </Stack>
                <Button
                  rightIcon={<FiArrowRight />}
                  variant="ghost"
                  colorScheme="blue"
                  size="sm"
                  onClick={() => navigate("/recruiter/applications")}
                >
                  View All Applications
                </Button>
              </Flex>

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
                        filteredApplications
                          .slice(0, 5)
                          .map((application) => (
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
                        shortlistedApplications
                          .slice(0, 5)
                          .map((application) => (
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
                        pendingApplications
                          .slice(0, 5)
                          .map((application) => (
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
                        rejectedApplications
                          .slice(0, 5)
                          .map((application) => (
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
          </CardBody>
        </Card>
      </Stack>
    </Container>
  );
};

export default RecruiterDashboard;
