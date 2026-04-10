import { useState } from "react";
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
  Card,
  CardBody,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Spinner,
  Alert,
  AlertIcon,
  Divider,
  Progress,
  Tag,
  TagLabel,
  Select,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Avatar,
} from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import {
  FiUserCheck,
  FiUsers,
  FiTrendingUp,
  FiAward,
  FiMail,
  FiPhone,
  FiStar,
} from "react-icons/fi";

const ShortlistedAnalysis = () => {
  const bg = useColorModeValue("white", "gray.800");
  const cardBg = useColorModeValue("gray.50", "gray.700");

  const {
    data: analytics,
    isLoading,
    error,
  } = useQuery(["shortlisted-analytics"], async () => {
    const response = await axios.get("/recruiters/shortlisted-analytics");
    return response.data;
  });

  if (isLoading) {
    return (
      <Container maxW="container.xl" py={8}>
        <Flex justify="center" align="center" minH="60vh">
          <Spinner size="xl" thickness="4px" color="blue.500" />
        </Flex>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxW="container.xl" py={8}>
        <Alert status="error">
          <AlertIcon />
          Failed to load shortlisted analytics. Please try again later.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxW="container.xl" py={8}>
      <Stack spacing={8}>
        {/* Header */}
        <Stack>
          <Heading size="lg">Shortlisted Candidates Analysis</Heading>
          <Text color="gray.600">
            Insights and analytics for your shortlisted candidates across all job
            postings
          </Text>
        </Stack>

        {/* Overview Stats */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box p={2} bg="green.50" rounded="md" color="green.500" mr={4}>
                    <Icon as={FiUserCheck} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Total Shortlisted</StatLabel>
                </Flex>
                <StatNumber>{analytics?.totalShortlisted || 0}</StatNumber>
                <StatHelpText>
                  Across all job postings
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box p={2} bg="blue.50" rounded="md" color="blue.500" mr={4}>
                    <Icon as={FiUsers} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Total Applications</StatLabel>
                </Flex>
                <StatNumber>{analytics?.totalApplications || 0}</StatNumber>
                <StatHelpText>
                  All received applications
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box p={2} bg="purple.50" rounded="md" color="purple.500" mr={4}>
                    <Icon as={FiTrendingUp} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Shortlist Rate</StatLabel>
                </Flex>
                <StatNumber>{analytics?.shortlistRate || 0}%</StatNumber>
                <StatHelpText>
                  Selection percentage
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card bg={bg}>
            <CardBody>
              <Stat>
                <Flex align="center" mb={2}>
                  <Box p={2} bg="orange.50" rounded="md" color="orange.500" mr={4}>
                    <Icon as={FiAward} boxSize={5} />
                  </Box>
                  <StatLabel fontSize="lg">Avg Match Score</StatLabel>
                </Flex>
                <StatNumber>{analytics?.averageMatchScore || 0}%</StatNumber>
                <StatHelpText>
                  Average skill match
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Top Skills */}
        {analytics?.topSkills && analytics.topSkills.length > 0 && (
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Heading size="md">Top Skills Among Shortlisted</Heading>
                <Text color="gray.600" fontSize="sm">
                  Most common matching skills across shortlisted candidates
                </Text>
                <Stack spacing={3}>
                  {analytics.topSkills.map((item, index) => (
                    <Box key={index}>
                      <Flex justify="space-between" mb={1}>
                        <Text fontWeight="medium">{item.skill}</Text>
                        <Text color="gray.500" fontSize="sm">
                          {item.count} candidate{item.count > 1 ? "s" : ""}
                        </Text>
                      </Flex>
                      <Progress
                        value={
                          (item.count /
                            (analytics.topSkills[0]?.count || 1)) *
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
        )}

        {/* Shortlisted By Job */}
        {analytics?.shortlistedByJob && analytics.shortlistedByJob.length > 0 ? (
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Heading size="md">Shortlisted Candidates by Job</Heading>
                <Accordion allowMultiple defaultIndex={[0]}>
                  {analytics.shortlistedByJob.map((jobGroup, idx) => (
                    <AccordionItem key={idx} border="none" mb={4}>
                      <AccordionButton
                        bg={cardBg}
                        rounded="md"
                        _hover={{ bg: useColorModeValue("gray.100", "gray.600") }}
                        px={4}
                        py={3}
                      >
                        <Box flex="1" textAlign="left">
                          <Flex align="center" gap={3}>
                            <Heading size="sm">{jobGroup.job.title}</Heading>
                            <Badge colorScheme="green" rounded="full" px={2}>
                              {jobGroup.count} shortlisted
                            </Badge>
                          </Flex>
                          <Text fontSize="sm" color="gray.500" mt={1}>
                            {jobGroup.job.company}
                          </Text>
                        </Box>
                        <AccordionIcon />
                      </AccordionButton>
                      <AccordionPanel pb={4} pt={4}>
                        <Stack spacing={4}>
                          {/* Required Skills for this job */}
                          {jobGroup.job.skills && jobGroup.job.skills.length > 0 && (
                            <Box>
                              <Text fontSize="sm" fontWeight="bold" mb={2} color="gray.500">
                                Required Skills:
                              </Text>
                              <Flex gap={2} flexWrap="wrap">
                                {jobGroup.job.skills.map((skill, i) => (
                                  <Tag key={i} size="sm" colorScheme="blue" variant="subtle" rounded="full">
                                    <TagLabel>{skill}</TagLabel>
                                  </Tag>
                                ))}
                              </Flex>
                            </Box>
                          )}

                          <Divider />

                          {/* Candidates Table */}
                          <Box overflowX="auto">
                            <Table variant="simple" size="sm">
                              <Thead>
                                <Tr>
                                  <Th>Candidate</Th>
                                  <Th>Contact</Th>
                                  <Th>Match Score</Th>
                                  <Th>Matching Skills</Th>
                                  <Th>Applied</Th>
                                </Tr>
                              </Thead>
                              <Tbody>
                                {jobGroup.candidates
                                  .sort((a, b) => b.matchScore - a.matchScore)
                                  .map((candidate, cIdx) => (
                                    <Tr key={cIdx}>
                                      <Td>
                                        <Flex align="center" gap={2}>
                                          <Avatar
                                            size="sm"
                                            name={`${candidate.firstName} ${candidate.lastName}`}
                                            bg="blue.500"
                                          />
                                          <Box>
                                            <Text fontWeight="bold" fontSize="sm">
                                              {candidate.firstName} {candidate.lastName}
                                            </Text>
                                            {candidate.education && candidate.education[0] && (
                                              <Text fontSize="xs" color="gray.500">
                                                {candidate.education[0].degree}
                                              </Text>
                                            )}
                                          </Box>
                                        </Flex>
                                      </Td>
                                      <Td>
                                        <Stack spacing={0}>
                                          <Flex align="center" gap={1}>
                                            <Icon as={FiMail} boxSize={3} color="gray.400" />
                                            <Text fontSize="xs">{candidate.email}</Text>
                                          </Flex>
                                          {candidate.phone && (
                                            <Flex align="center" gap={1}>
                                              <Icon as={FiPhone} boxSize={3} color="gray.400" />
                                              <Text fontSize="xs">{candidate.phone}</Text>
                                            </Flex>
                                          )}
                                        </Stack>
                                      </Td>
                                      <Td>
                                        <Badge
                                          colorScheme={
                                            candidate.matchScore >= 70
                                              ? "green"
                                              : candidate.matchScore >= 40
                                              ? "orange"
                                              : "red"
                                          }
                                          px={2}
                                          py={1}
                                          rounded="full"
                                          fontSize="xs"
                                        >
                                          <Flex align="center" gap={1}>
                                            <Icon as={FiStar} boxSize={3} />
                                            {Math.round(candidate.matchScore)}%
                                          </Flex>
                                        </Badge>
                                      </Td>
                                      <Td>
                                        <Flex gap={1} flexWrap="wrap" maxW="200px">
                                          {candidate.matchingSkills?.map((skill, sIdx) => (
                                            <Tag
                                              key={sIdx}
                                              size="sm"
                                              colorScheme="green"
                                              variant="subtle"
                                              rounded="full"
                                            >
                                              <TagLabel fontSize="xs">{skill}</TagLabel>
                                            </Tag>
                                          ))}
                                        </Flex>
                                      </Td>
                                      <Td>
                                        <Text fontSize="xs" color="gray.500">
                                          {new Date(candidate.appliedAt).toLocaleDateString()}
                                        </Text>
                                      </Td>
                                    </Tr>
                                  ))}
                              </Tbody>
                            </Table>
                          </Box>
                        </Stack>
                      </AccordionPanel>
                    </AccordionItem>
                  ))}
                </Accordion>
              </Stack>
            </CardBody>
          </Card>
        ) : (
          <Card bg={bg}>
            <CardBody>
              <Stack align="center" spacing={4} py={8}>
                <Icon as={FiUserCheck} boxSize={12} color="gray.400" />
                <Stack align="center" spacing={1}>
                  <Text fontSize="lg" fontWeight="bold">
                    No Shortlisted Candidates Yet
                  </Text>
                  <Text color="gray.500">
                    Shortlist candidates from your applications to see analytics here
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

export default ShortlistedAnalysis;
