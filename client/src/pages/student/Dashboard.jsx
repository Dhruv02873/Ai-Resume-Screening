import { useMemo } from "react";
import {
  Box,
  Stack,
  Text,
  Heading,
  useColorModeValue,
  Container,
  SimpleGrid,
  Card,
  CardBody,
  Progress,
  Button,
  Badge,
  Icon,
  List,
  ListItem,
  Divider,
  Stat,
} from "@chakra-ui/react";
import {
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiTrendingUp,
  FiStar,
} from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import StatTile from "../../components/ui/StatTile";
import EmptyState from "../../components/ui/EmptyState";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const bg = useColorModeValue("white", "gray.800");

  // Fetch student's applications
  const { data: applications = [] } = useQuery(
    ["student-applications"],
    async () => {
      const response = await axios.get("/students/applications");
      return response.data;
    }
  );

  // Fetch recommended jobs
  const { data: recommendedJobs = [] } = useQuery(
    ["recommended-jobs"],
    async () => {
      const response = await axios.get("/students/recommended-jobs");
      return response.data;
    }
  );

  // Fetch student profile
  const { data: profile } = useQuery(["profile"], async () => {
    const response = await axios.get("/students/profile");
    return response.data;
  });

  // Calculate statistics
  const stats = useMemo(() => {
    const totalApplications = applications.length;
    const pendingApplications = applications.filter(
      (app) => app.status === "pending"
    ).length;
    const shortlistedApplications = applications.filter(
      (app) => app.status === "shortlisted"
    ).length;
    const rejectedApplications = applications.filter(
      (app) => app.status === "rejected"
    ).length;

    return {
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      rejectedApplications,
    };
  }, [applications]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Container maxW="6xl">
      <Stack spacing={8}>
        <Stack>
          <Heading>Dashboard</Heading>
          <Text color="gray.600">Track your job applications and matches</Text>
        </Stack>

        {/* Profile Completion */}
        <Card bg={bg}>
          <CardBody>
            <Stack spacing={4}>
              <Stack direction="row" justify="space-between" align="center">
                <Stack spacing={1}>
                  <Heading size="md">Profile Completion</Heading>
                  <Text color="gray.600">
                    Complete your profile to improve job matches
                  </Text>
                </Stack>
                <Button
                  variant="ghost"
                  colorScheme="brand"
                  size="sm"
                  onClick={() => navigate("/student/profile")}
                >
                  Update Profile
                </Button>
              </Stack>
              <Progress
                value={profile?.profileCompletionPercentage || 0}
                size="sm"
                colorScheme="brand"
                rounded="full"
              />
              <Text fontSize="sm" color="gray.600">
                {profile?.profileCompletionPercentage || 0}% complete
              </Text>
            </Stack>
          </CardBody>
        </Card>

        {/* Application Statistics */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <StatTile
            label="Total Applications"
            value={stats.totalApplications}
            helpText="Jobs applied to"
            icon={<Icon as={FiBriefcase} />}
          />
          <StatTile
            label="Pending"
            value={stats.pendingApplications}
            helpText="Under review"
            icon={<Icon as={FiClock} />}
            color="orange.500"
          />
          <StatTile
            label="Shortlisted"
            value={stats.shortlistedApplications}
            helpText="Selected for next steps"
            icon={<Icon as={FiCheckCircle} />}
            color="green.500"
          />
          <StatTile
            label="Success Rate"
            value={`${
              stats.totalApplications
                ? Math.round(
                    (stats.shortlistedApplications / stats.totalApplications) *
                      100
                  )
                : 0
            }%`}
            helpText="Shortlist ratio"
            icon={<Icon as={FiTrendingUp} />}
          />
        </SimpleGrid>

        {/* Recent Activity */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
          {/* Recommended Jobs */}
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Stack direction="row" justify="space-between" align="center">
                  <Heading size="md">Recommended Jobs</Heading>
                  <Button
                    variant="ghost"
                    colorScheme="brand"
                    size="sm"
                    onClick={() => navigate("/student/jobs")}
                  >
                    View All Jobs
                  </Button>
                </Stack>

                <List spacing={4}>
                  {recommendedJobs.slice(0, 5).map((job) => (
                    <ListItem key={job._id}>
                      <Stack>
                        <Stack
                          direction="row"
                          justify="space-between"
                          align="center"
                        >
                          <Stack spacing={0}>
                            <Text fontWeight="bold">{job.title}</Text>
                            <Text fontSize="sm" color="gray.500">
                              {job.recruiterId?.companyName}
                            </Text>
                          </Stack>
                          <Badge
                            colorScheme={
                              job.matchScore >= 70
                                ? "green"
                                : job.matchScore >= 40
                                ? "orange"
                                : "blue"
                            }
                          >
                            {Math.round(job.matchScore)}% Match
                          </Badge>
                        </Stack>
                        <Text fontSize="sm" color="gray.600">
                          {job.location} • {job.type}
                        </Text>
                        <Stack direction="row" flexWrap="wrap" spacing={2}>
                          {job.matchingSkills.map((skill, index) => (
                            <Badge
                              key={index}
                              colorScheme="brand"
                              variant="subtle"
                            >
                              {skill}
                            </Badge>
                          ))}
                        </Stack>
                        <Button
                          size="sm"
                          variant="outline"
                          colorScheme="brand"
                          onClick={() => navigate(`/student/jobs/${job._id}`)}
                          leftIcon={<FiStar />}
                        >
                          View Job
                        </Button>
                      </Stack>
                      <Divider mt={4} />
                    </ListItem>
                  ))}
                  {recommendedJobs.length === 0 && (
                    <ListItem>
                      <EmptyState
                        title="No recommended jobs found"
                        description="Complete your profile to improve matching quality."
                        actionLabel="Update Skills"
                        onAction={() => navigate("/student/profile")}
                      />
                    </ListItem>
                  )}
                </List>
              </Stack>
            </CardBody>
          </Card>

          {/* Recent Applications */}
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Stack direction="row" justify="space-between" align="center">
                  <Heading size="md">Recent Applications</Heading>
                  <Button
                    variant="ghost"
                    colorScheme="brand"
                    size="sm"
                    onClick={() => navigate("/student/applications")}
                  >
                    View All
                  </Button>
                </Stack>

                <List spacing={4}>
                  {applications.slice(0, 5).map((application) => (
                    <ListItem key={application._id}>
                      <Stack>
                        <Stack
                          direction="row"
                          justify="space-between"
                          align="center"
                        >
                          <Stack spacing={0}>
                            <Text fontWeight="bold">
                              {application.jobId.title}
                            </Text>
                            <Text fontSize="sm" color="gray.500">
                              {application.jobId.company}
                            </Text>
                          </Stack>
                          <Badge
                            colorScheme={
                              application.status === "shortlisted"
                                ? "green"
                                : application.status === "rejected"
                                ? "red"
                                : "yellow"
                            }
                          >
                            {application.status}
                          </Badge>
                        </Stack>
                        <Text fontSize="sm" color="gray.600">
                          Applied on {formatDate(application.appliedAt)}
                        </Text>
                      </Stack>
                      <Divider mt={4} />
                    </ListItem>
                  ))}
                </List>
              </Stack>
            </CardBody>
          </Card>
        </SimpleGrid>
      </Stack>
    </Container>
  );
};

export default StudentDashboard;
