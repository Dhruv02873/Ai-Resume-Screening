import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Stack,
  Heading,
  Text,
  Avatar,
  Badge,
  Button,
  Divider,
  useToast,
  Container,
  Flex,
  IconButton,
  Spinner,
  Alert,
  AlertIcon,
} from "@chakra-ui/react";
import { FiArrowLeft, FiCheck, FiX, FiUser } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

const ApplicationDetails = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  // Fetch application details
  const {
    data: application,
    isLoading,
    error,
  } = useQuery(
    ["application", applicationId],
    async () => {
      try {
        const response = await axios.get(`/applications/${applicationId}`);
        return response.data;
      } catch (error) {
        console.error("Error fetching application:", error);
        throw error;
      }
    },
    {
      retry: 1,
      refetchOnWindowFocus: false,
    }
  );

  // Update application status mutation
  const updateStatus = useMutation(
    async ({ status }) => {
      if (!application?.job?._id) {
        throw new Error("Job ID not found");
      }
      await axios.put(
        `/api/jobs/${application.job._id}/applications/${applicationId}`,
        {
          status,
        }
      );
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["application", applicationId]);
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
          description: error.message,
          status: "error",
          duration: 3000,
        });
      },
    }
  );

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <Container maxW="4xl" py={8}>
        <Stack direction="row" align="center" spacing={4}>
          <IconButton
            icon={<FiArrowLeft />}
            onClick={() => navigate("/recruiter/applications")}
            variant="ghost"
          />
          <Heading size="lg">Loading Application Details</Heading>
        </Stack>
        <Flex justify="center" align="center" h="50vh">
          <Spinner size="xl" />
        </Flex>
      </Container>
    );
  }

  if (error || !application) {
    return (
      <Container maxW="4xl" py={8}>
        <Stack spacing={6}>
          <Stack direction="row" align="center" spacing={4}>
            <IconButton
              icon={<FiArrowLeft />}
              onClick={() => navigate("/recruiter/applications")}
              variant="ghost"
            />
            <Heading size="lg">Application Details</Heading>
          </Stack>
          <Alert status="error">
            <AlertIcon />
            {error?.message || "Application not found"}
          </Alert>
        </Stack>
      </Container>
    );
  }

  return (
    <Container maxW="4xl" py={8}>
      <Stack spacing={6}>
        <Stack direction="row" align="center" spacing={4}>
          <IconButton
            icon={<FiArrowLeft />}
            onClick={() => navigate("/recruiter/applications")}
            variant="ghost"
          />
          <Heading size="lg">Application Details</Heading>
        </Stack>

        <Stack spacing={8}>
          <Stack direction="row" spacing={4} align="center">
            <Avatar
              size="xl"
              icon={<FiUser />}
              name={`${application.student.firstName} ${application.student.lastName}`}
            />
            <Stack spacing={1}>
              <Heading size="md">
                {application.student.firstName} {application.student.lastName}
              </Heading>
              <Text color="gray.500">Applied for: {application.job.title}</Text>
              <Badge
                colorScheme={
                  application.status === "shortlisted"
                    ? "green"
                    : application.status === "rejected"
                    ? "red"
                    : "yellow"
                }
                alignSelf="flex-start"
              >
                {application.status}
              </Badge>
            </Stack>
          </Stack>

          <Stack spacing={2}>
            <Text fontWeight="bold">Match Score</Text>
            <Badge
              colorScheme={
                application.matchScore >= 70
                  ? "green"
                  : application.matchScore >= 40
                  ? "orange"
                  : "blue"
              }
              fontSize="md"
              alignSelf="flex-start"
            >
              {Math.round(application.matchScore)}% Match
            </Badge>
          </Stack>

          <Stack spacing={2}>
            <Text fontWeight="bold">Contact Information</Text>
            <Text>Email: {application.student.email}</Text>
            <Text>Phone: {application.student.phone}</Text>
          </Stack>

          <Stack spacing={2}>
            <Text fontWeight="bold">Education</Text>
            {application.student.education.map((edu, index) => (
              <Box key={index}>
                <Text fontWeight="medium">{edu.degree}</Text>
                <Text fontSize="sm">{edu.institution}</Text>
                <Text fontSize="sm" color="gray.500">
                  {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                </Text>
              </Box>
            ))}
          </Stack>

          <Stack spacing={2}>
            <Text fontWeight="bold">Experience</Text>
            {application.student.experience.map((exp, index) => (
              <Box key={index}>
                <Text fontWeight="medium">{exp.position}</Text>
                <Text fontSize="sm">{exp.company}</Text>
                <Text fontSize="sm" color="gray.500">
                  {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                </Text>
                <Text fontSize="sm" mt={1}>
                  {exp.description}
                </Text>
              </Box>
            ))}
          </Stack>

          <Stack spacing={2}>
            <Text fontWeight="bold">Skills</Text>
            <Flex wrap="wrap" gap={2}>
              {application.student.skills.map((skill, index) => (
                <Badge key={index} colorScheme="blue">
                  {skill}
                </Badge>
              ))}
            </Flex>
          </Stack>

          {application.status === "pending" && (
            <>
              <Divider />
              <Stack direction="row" spacing={4} justify="flex-end">
                <Button
                  leftIcon={<FiCheck />}
                  colorScheme="green"
                  onClick={() =>
                    updateStatus.mutate({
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
                      status: "rejected",
                    })
                  }
                >
                  Reject
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      </Stack>
    </Container>
  );
};

export default ApplicationDetails;
