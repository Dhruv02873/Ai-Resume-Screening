import { useState } from "react";
import {
  Box,
  Button,
  Stack,
  Text,
  Heading,
  useColorModeValue,
  Container,
  SimpleGrid,
  Card,
  CardBody,
  Badge,
  Input,
  InputGroup,
  InputLeftElement,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  List,
  ListItem,
  ListIcon,
} from "@chakra-ui/react";
import {
  FiSearch,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { useQuery, useMutation } from "@tanstack/react-query";
import axios from "axios";

const StudentJobs = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const toast = useToast();
  const bg = useColorModeValue("white", "gray.800");

  // Fetch all active jobs
  const { data: jobs = [] } = useQuery(["jobs"], async () => {
    const response = await axios.get("/jobs");
    return response.data;
  });

  // Fetch student profile for ATS score
  const { data: profile } = useQuery(["profile"], async () => {
    const response = await axios.get("/students/profile");
    return response.data;
  });

  // Apply for job mutation
  const applyForJob = useMutation(
    async (jobId) => {
      const response = await axios.post(`/students/apply/${jobId}`);
      return response.data;
    },
    {
      onSuccess: () => {
        toast({
          title: "Application submitted",
          description: "Your application has been submitted successfully",
          status: "success",
          duration: 5000,
        });
        setSelectedJob(null);
      },
      onError: (error) => {
        toast({
          title: "Error submitting application",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Calculate ATS score for job
  const calculateATSScore = useMutation(async (jobId) => {
    const response = await axios.post(`/resumes/calculate-score/${jobId}`);
    return response.data;
  });

  // Filter jobs based on search term
  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleJobClick = async (job) => {
    setSelectedJob(job);
    if (profile?.resumeUrl) {
      try {
        const { score } = await calculateATSScore.mutateAsync(job._id);
        setSelectedJob((prev) => ({ ...prev, atsScore: score }));
      } catch (error) {
        console.error("Error calculating ATS score:", error);
      }
    }
  };

  return (
    <Container maxW="6xl">
      <Stack spacing={8}>
        <Stack
          direction={{ base: "column", md: "row" }}
          justify="space-between"
        >
          <Heading>Available Jobs</Heading>
          <InputGroup maxW={{ base: "full", md: "300px" }}>
            <InputLeftElement pointerEvents="none">
              <FiSearch color="gray.300" />
            </InputLeftElement>
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Stack>

        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {filteredJobs.map((job) => (
            <Card
              key={job._id}
              bg={bg}
              cursor="pointer"
              onClick={() => handleJobClick(job)}
              _hover={{ transform: "translateY(-2px)", shadow: "lg" }}
              transition="all 0.2s"
            >
              <CardBody>
                <Stack spacing={4}>
                  <Stack>
                    <Heading size="md">{job.title}</Heading>
                    <Text color="brand.500" fontWeight="bold">
                      {job.company}
                    </Text>
                  </Stack>

                  <Stack spacing={2}>
                    <Text display="flex" alignItems="center" color="gray.600">
                      <FiMapPin style={{ marginRight: "8px" }} />
                      {job.location}
                    </Text>
                    {job.salary && (
                      <Text display="flex" alignItems="center" color="gray.600">
                        <FiDollarSign style={{ marginRight: "8px" }} />
                        {typeof job.salary === "object"
                          ? `${job.salary.min} - ${job.salary.max} ${job.salary.currency}`
                          : job.salary}
                      </Text>
                    )}
                    <Text display="flex" alignItems="center" color="gray.600">
                      <FiClock style={{ marginRight: "8px" }} />
                      {job.type}
                    </Text>
                  </Stack>

                  <Stack direction="row" flexWrap="wrap" spacing={2}>
                    {job.skills.slice(0, 3).map((skill, index) => (
                      <Badge
                        key={index}
                        colorScheme="brand"
                        variant="subtle"
                        rounded="full"
                      >
                        {skill}
                      </Badge>
                    ))}
                    {job.skills.length > 3 && (
                      <Badge colorScheme="gray" rounded="full">
                        +{job.skills.length - 3} more
                      </Badge>
                    )}
                  </Stack>
                </Stack>
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>

        {/* Job Details Modal */}
        <Modal
          isOpen={!!selectedJob}
          onClose={() => setSelectedJob(null)}
          size="xl"
        >
          <ModalOverlay />
          <ModalContent bg={bg}>
            <ModalHeader>
              <Stack spacing={1}>
                <Heading size="lg">{selectedJob?.title}</Heading>
                <Text color="brand.500" fontSize="lg">
                  {selectedJob?.company}
                </Text>
              </Stack>
            </ModalHeader>
            <ModalCloseButton />

            <ModalBody>
              <Stack spacing={6}>
                {selectedJob?.atsScore !== undefined && (
                  <Box
                    p={4}
                    bg={useColorModeValue("gray.50", "gray.700")}
                    rounded="md"
                  >
                    <Stack direction="row" align="center" spacing={4}>
                      <ListIcon
                        as={
                          selectedJob.atsScore >= 70
                            ? FiCheckCircle
                            : FiAlertCircle
                        }
                        color={
                          selectedJob.atsScore >= 70
                            ? "green.500"
                            : "yellow.500"
                        }
                        boxSize={8}
                      />
                      <Stack spacing={0}>
                        <Text fontWeight="bold">
                          ATS Score: {selectedJob.atsScore}%
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          {selectedJob.atsScore >= 70
                            ? "Your resume matches well with this job!"
                            : "Consider updating your resume to better match this job"}
                        </Text>
                      </Stack>
                    </Stack>
                  </Box>
                )}

                <Stack spacing={4}>
                  <Text fontWeight="bold">Job Description</Text>
                  <Text>{selectedJob?.description}</Text>

                  <Text fontWeight="bold">Requirements</Text>
                  <List spacing={2}>
                    {selectedJob?.requirements.map((req, index) => (
                      <ListItem key={index} display="flex">
                        <ListIcon as={FiCheckCircle} color="green.500" mt={1} />
                        <Text>{req}</Text>
                      </ListItem>
                    ))}
                  </List>

                  <Text fontWeight="bold">Responsibilities</Text>
                  <List spacing={2}>
                    {selectedJob?.responsibilities.map((resp, index) => (
                      <ListItem key={index} display="flex">
                        <ListIcon as={FiCheckCircle} color="green.500" mt={1} />
                        <Text>{resp}</Text>
                      </ListItem>
                    ))}
                  </List>

                  <Text fontWeight="bold">Required Skills</Text>
                  <Stack direction="row" flexWrap="wrap" spacing={2}>
                    {selectedJob?.skills.map((skill, index) => (
                      <Badge
                        key={index}
                        colorScheme="brand"
                        variant="subtle"
                        rounded="full"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </Stack>
                </Stack>
              </Stack>
            </ModalBody>

            <ModalFooter>
              <Button
                colorScheme="brand"
                isLoading={applyForJob.isLoading}
                onClick={() => applyForJob.mutate(selectedJob._id)}
              >
                Apply Now
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Stack>
    </Container>
  );
};

export default StudentJobs;
