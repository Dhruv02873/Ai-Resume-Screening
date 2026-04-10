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
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  useToast,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Divider,
  Flex,
} from "@chakra-ui/react";
import {
  FiMoreVertical,
  FiEdit2,
  FiTrash2,
  FiUsers,
  FiPlus,
} from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const JobCard = ({ job, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const bg = useColorModeValue("gray.800", "gray.800");
  const color = useColorModeValue("gray.100", "gray.100");

  return (
    <Box bg={bg} p={6} rounded="md" color={color}>
      <Stack spacing={4}>
        <Flex justify="space-between" align="start">
          <Stack spacing={1}>
            <Heading size="md">{job.title}</Heading>
            <Text fontSize="sm" opacity={0.7}>
              {job.location}
            </Text>
          </Stack>
          <Menu>
            <MenuButton
              as={IconButton}
              icon={<FiMoreVertical />}
              variant="ghost"
              size="sm"
              color="gray.400"
            />
            <MenuList bg="gray.700">
              <MenuItem
                icon={<FiUsers />}
                onClick={() =>
                  navigate(`/recruiter/jobs/${job._id}/applications`)
                }
                _hover={{ bg: "gray.600" }}
              >
                View Applications
              </MenuItem>
              <MenuItem
                icon={<FiEdit2 />}
                onClick={() => onEdit(job)}
                _hover={{ bg: "gray.600" }}
              >
                Edit
              </MenuItem>
              <MenuItem
                icon={<FiTrash2 />}
                onClick={() => onDelete(job._id)}
                color="red.300"
                _hover={{ bg: "gray.600" }}
              >
                Delete
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>

        <Stack spacing={3}>
          <Badge
            colorScheme={job.type === "FULL-TIME" ? "blue" : "purple"}
            alignSelf="flex-start"
            px={3}
            py={1}
            rounded="full"
          >
            {job.type}
          </Badge>

          <Stack spacing={1}>
            <Text fontSize="sm">
              {job.applications?.length || 0} applications
            </Text>
            <Text fontSize="sm">{job.shortlisted || 0} shortlisted</Text>
          </Stack>

          <Flex gap={2} flexWrap="wrap">
            {job.skills?.slice(0, 3).map((skill, index) => (
              <Badge
                key={index}
                colorScheme="gray"
                px={2}
                py={1}
                rounded="full"
                fontSize="xs"
              >
                {skill}
              </Badge>
            ))}
            {job.skills?.length > 3 && (
              <Badge
                colorScheme="gray"
                px={2}
                py={1}
                rounded="full"
                fontSize="xs"
              >
                +{job.skills.length - 3} more
              </Badge>
            )}
          </Flex>
        </Stack>
      </Stack>
    </Box>
  );
};

const Jobs = () => {
  const [selectedJob, setSelectedJob] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const bg = useColorModeValue("white", "gray.800");

  // Fetch recruiter's jobs
  const { data: jobs = [], isLoading } = useQuery(
    ["recruiter-jobs"],
    async () => {
      const response = await axios.get("/recruiters/jobs");
      return response.data;
    }
  );

  // Create job mutation
  const createJob = useMutation(
    async (data) => {
      const response = await axios.post("/jobs", data);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recruiter-jobs"]);
        toast({
          title: "Job posted successfully",
          status: "success",
          duration: 3000,
        });
        onClose();
      },
      onError: (error) => {
        toast({
          title: "Error posting job",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 3000,
        });
      },
    }
  );

  // Update job mutation
  const updateJob = useMutation(
    async ({ id, data }) => {
      const response = await axios.put(`/jobs/${id}`, data);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recruiter-jobs"]);
        toast({
          title: "Job updated successfully",
          status: "success",
          duration: 3000,
        });
        onClose();
      },
      onError: (error) => {
        toast({
          title: "Error updating job",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 3000,
        });
      },
    }
  );

  // Delete job mutation
  const deleteJob = useMutation(
    async (id) => {
      await axios.delete(`/jobs/${id}`);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["recruiter-jobs"]);
        toast({
          title: "Job deleted successfully",
          status: "success",
          duration: 3000,
        });
      },
      onError: (error) => {
        toast({
          title: "Error deleting job",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 3000,
        });
      },
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      title: formData.get("title"),
      company: formData.get("company"),
      location: formData.get("location"),
      type: formData.get("type"),
      description: formData.get("description"),
      requirements: formData.get("requirements").split("\n").filter(Boolean),
      responsibilities: formData
        .get("responsibilities")
        .split("\n")
        .filter(Boolean),
      skills: formData
        .get("skills")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      salary: {
        min: parseInt(formData.get("salaryMin")),
        max: parseInt(formData.get("salaryMax")),
        currency: formData.get("salaryCurrency"),
      },
    };

    if (selectedJob) {
      updateJob.mutate({ id: selectedJob._id, data });
    } else {
      createJob.mutate(data);
    }
  };

  const handleEdit = (job) => {
    setSelectedJob(job);
    onOpen();
  };

  const handleDelete = async (jobId) => {
    if (window.confirm("Are you sure you want to delete this job?")) {
      await deleteJob.mutate(jobId);
    }
  };

  return (
    <Box minH="100vh" bg="gray.900" color="gray.100">
      <Container maxW="container.xl" py={8}>
        <Stack spacing={8}>
          <Flex justify="space-between" align="center">
            <Stack spacing={3}>
              <Heading size="lg">Jobs</Heading>
              <Text opacity={0.7}>
                Manage your job postings and view applications
              </Text>
            </Stack>
            <Button
              leftIcon={<FiPlus />}
              colorScheme="blue"
              onClick={() => {
                setSelectedJob(null);
                onOpen();
              }}
              size="md"
              rounded="md"
            >
              Post New Job
            </Button>
          </Flex>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </SimpleGrid>
        </Stack>

        {/* Job Form Modal */}
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent bg={bg}>
            <form onSubmit={handleSubmit}>
              <ModalHeader>
                {selectedJob ? "Edit Job" : "Post New Job"}
              </ModalHeader>
              <ModalCloseButton />

              <ModalBody>
                <Stack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Job Title</FormLabel>
                    <Input
                      name="title"
                      defaultValue={selectedJob?.title}
                      placeholder="e.g. Senior Software Engineer"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Company</FormLabel>
                    <Input
                      name="company"
                      defaultValue={selectedJob?.company}
                      placeholder="Your company name"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Location</FormLabel>
                    <Input
                      name="location"
                      defaultValue={selectedJob?.location}
                      placeholder="e.g. New York, NY"
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Job Type</FormLabel>
                    <Select
                      name="type"
                      defaultValue={selectedJob?.type}
                      placeholder="Select job type"
                    >
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Description</FormLabel>
                    <Textarea
                      name="description"
                      defaultValue={selectedJob?.description}
                      placeholder="Job description"
                      rows={4}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Requirements (one per line)</FormLabel>
                    <Textarea
                      name="requirements"
                      defaultValue={selectedJob?.requirements.join("\n")}
                      placeholder="- Bachelor's degree in Computer Science
- 5+ years of experience
- Strong problem-solving skills"
                      rows={4}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Responsibilities (one per line)</FormLabel>
                    <Textarea
                      name="responsibilities"
                      defaultValue={selectedJob?.responsibilities.join("\n")}
                      placeholder="- Design and implement new features
- Collaborate with cross-functional teams
- Write clean, maintainable code"
                      rows={4}
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Skills (comma-separated)</FormLabel>
                    <Input
                      name="skills"
                      defaultValue={selectedJob?.skills.join(", ")}
                      placeholder="e.g. JavaScript, React, Node.js"
                    />
                  </FormControl>

                  <SimpleGrid columns={3} spacing={4}>
                    <FormControl>
                      <FormLabel>Salary Min</FormLabel>
                      <Input
                        name="salaryMin"
                        type="number"
                        defaultValue={selectedJob?.salary?.min}
                        placeholder="e.g. 50000"
                      />
                    </FormControl>

                    <FormControl>
                      <FormLabel>Salary Max</FormLabel>
                      <Input
                        name="salaryMax"
                        type="number"
                        defaultValue={selectedJob?.salary?.max}
                        placeholder="e.g. 80000"
                      />
                    </FormControl>

                    <FormControl>
                      <FormLabel>Currency</FormLabel>
                      <Input
                        name="salaryCurrency"
                        defaultValue={selectedJob?.salary?.currency || "USD"}
                        placeholder="e.g. USD"
                      />
                    </FormControl>
                  </SimpleGrid>
                </Stack>
              </ModalBody>

              <ModalFooter>
                <Button variant="ghost" mr={3} onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  colorScheme="brand"
                  isLoading={createJob.isLoading || updateJob.isLoading}
                >
                  {selectedJob ? "Update Job" : "Post Job"}
                </Button>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
      </Container>
    </Box>
  );
};

export default Jobs;
