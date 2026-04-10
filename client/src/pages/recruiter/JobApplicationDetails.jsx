import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Stack,
  Heading,
  Text,
  Badge,
  Button,
  IconButton,
  Avatar,
  useToast,
  Spinner,
  Alert,
  AlertIcon,
  Card,
  CardBody,
  Link,
  HStack,
} from "@chakra-ui/react";
import {
  FiArrowLeft,
  FiMail,
  FiPhone,
  FiCheck,
  FiX,
  FiUser,
} from "react-icons/fi";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const JobApplicationDetails = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  // Fetch application details
  const {
    data: application,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["application", applicationId],
    queryFn: async () => {
      try {
        const response = await axios.get(
          `/jobs/applications/${applicationId}`
        );
        return response.data;
      } catch (err) {
        console.error("Error fetching application:", err);
        throw new Error(
          err.response?.data?.message || "Failed to fetch application details"
        );
      }
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: err.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    },
  });

  // Loading state
  if (isLoading) {
    return (
      <Container maxW="6xl" py={8}>
        <Box textAlign="center" py={10}>
          <Spinner size="xl" />
          <Text mt={4}>Loading application details...</Text>
        </Box>
      </Container>
    );
  }

  // Error state
  if (error || !application) {
    return (
      <Container maxW="6xl" py={8}>
        <HStack spacing={4} mb={8}>
          <IconButton
            icon={<FiArrowLeft />}
            onClick={() => navigate("/recruiter/applications")}
            aria-label="Back"
          />
          <Heading size="lg">Error</Heading>
        </HStack>
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          <Text>
            Unable to load application details. Please try again later.
          </Text>
        </Alert>
      </Container>
    );
  }

  // Ensure we have the required data
  const student = application.student || {};
  const job = application.job || {};

  return (
    <Container maxW="6xl" py={8}>
      {/* Header */}
      <HStack spacing={4} mb={8}>
        <IconButton
          icon={<FiArrowLeft />}
          onClick={() => navigate("/recruiter/applications")}
          aria-label="Back"
        />
        <Heading size="lg">Application Details</Heading>
      </HStack>

      {/* Main Content */}
      <Stack spacing={6}>
        {/* Basic Info */}
        <Card>
          <CardBody>
            <Stack spacing={4}>
              <HStack spacing={4} align="flex-start">
                <Avatar
                  size="xl"
                  name={`${student.firstName || ""} ${student.lastName || ""}`}
                  icon={<FiUser />}
                />
                <Stack spacing={2}>
                  <Heading size="md">
                    {student.firstName || ""} {student.lastName || ""}
                  </Heading>
                  <Text color="gray.600">
                    Applied for: {job.title || "Unknown Position"}
                  </Text>
                  <Badge
                    colorScheme={
                      application.status === "shortlisted"
                        ? "green"
                        : application.status === "rejected"
                        ? "red"
                        : "yellow"
                    }
                  >
                    {application.status || "Pending"}
                  </Badge>
                </Stack>
              </HStack>

              {/* Contact Info */}
              {(student.email || student.phone) && (
                <Stack spacing={2}>
                  <Heading size="sm">Contact Information</Heading>
                  <Stack>
                    {student.email && (
                      <HStack>
                        <FiMail />
                        <Link href={`mailto:${student.email}`}>
                          {student.email}
                        </Link>
                      </HStack>
                    )}
                    {student.phone && (
                      <HStack>
                        <FiPhone />
                        <Link href={`tel:${student.phone}`}>
                          {student.phone}
                        </Link>
                      </HStack>
                    )}
                  </Stack>
                </Stack>
              )}
            </Stack>
          </CardBody>
        </Card>

        {/* Education */}
        {student.education && student.education.length > 0 && (
          <Card>
            <CardBody>
              <Stack spacing={4}>
                <Heading size="md">Education</Heading>
                {student.education.map((edu, index) => (
                  <Box key={index} p={4} borderWidth="1px" borderRadius="md">
                    <Stack spacing={2}>
                      <Heading size="sm">{edu.degree || "Degree"}</Heading>
                      <Text>{edu.institution}</Text>
                      <Text fontSize="sm" color="gray.600">
                        {edu.startDate && new Date(edu.startDate).getFullYear()}{" "}
                        - {edu.endDate && new Date(edu.endDate).getFullYear()}
                      </Text>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </CardBody>
          </Card>
        )}

        {/* Experience */}
        {student.experience && student.experience.length > 0 && (
          <Card>
            <CardBody>
              <Stack spacing={4}>
                <Heading size="md">Experience</Heading>
                {student.experience.map((exp, index) => (
                  <Box key={index} p={4} borderWidth="1px" borderRadius="md">
                    <Stack spacing={2}>
                      <Heading size="sm">{exp.position || "Position"}</Heading>
                      <Text>{exp.company}</Text>
                      <Text fontSize="sm" color="gray.600">
                        {exp.startDate && new Date(exp.startDate).getFullYear()}{" "}
                        - {exp.endDate && new Date(exp.endDate).getFullYear()}
                      </Text>
                      {exp.description && (
                        <Text fontSize="sm">{exp.description}</Text>
                      )}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </CardBody>
          </Card>
        )}

        {/* Skills */}
        {student.skills && student.skills.length > 0 && (
          <Card>
            <CardBody>
              <Stack spacing={4}>
                <Heading size="md">Skills</Heading>
                <HStack spacing={2} flexWrap="wrap">
                  {student.skills.map((skill, index) => (
                    <Badge key={index} colorScheme="blue">
                      {skill}
                    </Badge>
                  ))}
                </HStack>
              </Stack>
            </CardBody>
          </Card>
        )}

        {/* Actions */}
        {application.status === "pending" && (
          <Card>
            <CardBody>
              <HStack spacing={4} justify="flex-end">
                <Button
                  leftIcon={<FiCheck />}
                  colorScheme="green"
                  onClick={() => {
                    axios
                      .put(
                        `/api/jobs/${job._id}/applications/${applicationId}`,
                        {
                          status: "shortlisted",
                        }
                      )
                      .then(() => {
                        toast({
                          title: "Application shortlisted",
                          status: "success",
                          duration: 3000,
                        });
                        navigate("/recruiter/applications");
                      })
                      .catch((err) => {
                        toast({
                          title: "Error",
                          description:
                            err.response?.data?.message ||
                            "Failed to update status",
                          status: "error",
                          duration: 5000,
                        });
                      });
                  }}
                >
                  Shortlist
                </Button>
                <Button
                  leftIcon={<FiX />}
                  colorScheme="red"
                  onClick={() => {
                    axios
                      .put(
                        `/api/jobs/${job._id}/applications/${applicationId}`,
                        {
                          status: "rejected",
                        }
                      )
                      .then(() => {
                        toast({
                          title: "Application rejected",
                          status: "success",
                          duration: 3000,
                        });
                        navigate("/recruiter/applications");
                      })
                      .catch((err) => {
                        toast({
                          title: "Error",
                          description:
                            err.response?.data?.message ||
                            "Failed to update status",
                          status: "error",
                          duration: 5000,
                        });
                      });
                  }}
                >
                  Reject
                </Button>
              </HStack>
            </CardBody>
          </Card>
        )}
      </Stack>
    </Container>
  );
};

export default JobApplicationDetails;
