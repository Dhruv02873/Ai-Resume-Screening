import { useState, useEffect } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Text,
  Heading,
  useColorModeValue,
  Container,
  SimpleGrid,
  useToast,
  Progress,
  Card,
  CardBody,
  List,
  ListItem,
  ListIcon,
  Tag,
  TagLabel,
  TagCloseButton,
  VStack,
  Icon,
  IconButton,
  Flex,
  InputGroup,
  InputRightElement,
  Divider,
} from "@chakra-ui/react";
import { useDropzone } from "react-dropzone";
import { FiUpload, FiCheck, FiBookmark, FiAward, FiEdit2, FiSave, FiX, FiPlus } from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

const Profile = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [newSkill, setNewSkill] = useState("");
  const toast = useToast();
  const queryClient = useQueryClient();
  const bg = useColorModeValue("gray.700", "gray.800");

  // Fetch student profile
  const { data: profile, refetch } = useQuery(["profile"], async () => {
    const response = await axios.get("/students/profile");
    return response.data;
  });

  // Initialize edit data when profile loads
  useEffect(() => {
    if (profile) {
      setEditData({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        email: profile.email || "",
        phone: profile.phone || "",
        skills: profile.skills || [],
      });
    }
  }, [profile]);

  // Update profile mutation
  const updateProfile = useMutation(
    async (data) => {
      const response = await axios.put("/students/profile", data);
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["profile"]);
        toast({
          title: "Profile updated successfully",
          status: "success",
          duration: 3000,
        });
        setIsEditing(false);
      },
      onError: (error) => {
        toast({
          title: "Error updating profile",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Resume upload mutation
  const uploadResume = useMutation(
    async (file) => {
      const formData = new FormData();
      formData.append("resume", file);
      const response = await axios.post("/resumes/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    },
    {
      onSuccess: () => {
        toast({
          title: "Resume uploaded successfully",
          description:
            "Your profile has been updated with the parsed information",
          status: "success",
          duration: 5000,
        });
        refetch();
      },
      onError: (error) => {
        toast({
          title: "Error uploading resume",
          description: error.response?.data?.message || "Something went wrong",
          status: "error",
          duration: 5000,
        });
      },
    }
  );

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setIsUploading(true);
        try {
          await uploadResume.mutateAsync(acceptedFiles[0]);
        } finally {
          setIsUploading(false);
        }
      }
    },
  });

  // Format date to display only month and year
  const formatDate = (dateString) => {
    if (!dateString) return "Present";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });
  };

  // Format description to handle bullet points
  const formatDescription = (description) => {
    if (!description) return "";
    return description.split("\n").map((line, i) => (
      <Text key={i} color="gray.300" ml={line.startsWith("•") ? 4 : 0}>
        {line}
      </Text>
    ));
  };

  const handleEditChange = (field, value) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !editData.skills.includes(newSkill.trim())) {
      setEditData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setEditData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleSave = () => {
    updateProfile.mutate(editData);
  };

  const handleCancel = () => {
    if (profile) {
      setEditData({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        email: profile.email || "",
        phone: profile.phone || "",
        skills: profile.skills || [],
      });
    }
    setIsEditing(false);
  };

  return (
    <Container maxW="6xl" py={8}>
      <Stack spacing={8}>
        <Flex justify="space-between" align="center">
          <Heading color="white" size="lg">
            Student Profile
          </Heading>
          {!isEditing ? (
            <Button
              leftIcon={<FiEdit2 />}
              colorScheme="blue"
              variant="outline"
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
          ) : (
            <Flex gap={3}>
              <Button
                leftIcon={<FiSave />}
                colorScheme="green"
                onClick={handleSave}
                isLoading={updateProfile.isLoading}
              >
                Save Changes
              </Button>
              <Button
                leftIcon={<FiX />}
                variant="outline"
                colorScheme="red"
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </Flex>
          )}
        </Flex>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
          {/* Personal Information */}
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Heading size="md" color="white">
                  Personal Information
                </Heading>
                <SimpleGrid columns={2} spacing={4}>
                  <FormControl>
                    <FormLabel color="gray.300">First Name</FormLabel>
                    <Input
                      value={isEditing ? editData.firstName : profile?.firstName || ""}
                      isReadOnly={!isEditing}
                      color="white"
                      onChange={(e) => handleEditChange("firstName", e.target.value)}
                      bg={isEditing ? "gray.600" : undefined}
                      borderColor={isEditing ? "blue.400" : undefined}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel color="gray.300">Last Name</FormLabel>
                    <Input
                      value={isEditing ? editData.lastName : profile?.lastName || ""}
                      isReadOnly={!isEditing}
                      color="white"
                      onChange={(e) => handleEditChange("lastName", e.target.value)}
                      bg={isEditing ? "gray.600" : undefined}
                      borderColor={isEditing ? "blue.400" : undefined}
                    />
                  </FormControl>
                </SimpleGrid>
                <FormControl>
                  <FormLabel color="gray.300">Email</FormLabel>
                  <Input
                    value={isEditing ? editData.email : profile?.email || ""}
                    isReadOnly={!isEditing}
                    color="white"
                    onChange={(e) => handleEditChange("email", e.target.value)}
                    bg={isEditing ? "gray.600" : undefined}
                    borderColor={isEditing ? "blue.400" : undefined}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel color="gray.300">Phone</FormLabel>
                  <Input
                    value={isEditing ? editData.phone : profile?.phone || ""}
                    isReadOnly={!isEditing}
                    color="white"
                    onChange={(e) => handleEditChange("phone", e.target.value)}
                    bg={isEditing ? "gray.600" : undefined}
                    borderColor={isEditing ? "blue.400" : undefined}
                  />
                </FormControl>
              </Stack>
            </CardBody>
          </Card>

          {/* Resume Upload */}
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Heading size="md" color="white">
                  Resume
                </Heading>
                <Box
                  {...getRootProps()}
                  p={6}
                  border="2px"
                  borderColor={isDragActive ? "blue.500" : "gray.600"}
                  borderStyle="dashed"
                  borderRadius="md"
                  textAlign="center"
                  cursor="pointer"
                  _hover={{
                    borderColor: "blue.500",
                  }}
                >
                  <input {...getInputProps()} />
                  <Stack spacing={2} align="center">
                    <Icon as={FiUpload} boxSize={8} color="gray.400" />
                    <Text color="white">
                      {isDragActive
                        ? "Drop your resume here"
                        : "Drag & drop your resume here, or click to select"}
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      Supports PDF format only
                    </Text>
                  </Stack>
                </Box>
                {isUploading && <Progress size="xs" isIndeterminate />}
              </Stack>
            </CardBody>
          </Card>

          {/* Skills Section */}
          <Card bg={bg}>
            <CardBody>
              <Stack spacing={6}>
                <Heading size="md" color="white">
                  Skills
                </Heading>
                {isEditing && (
                  <InputGroup>
                    <Input
                      placeholder="Add a new skill..."
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      color="white"
                      bg="gray.600"
                      borderColor="blue.400"
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                    />
                    <InputRightElement>
                      <IconButton
                        icon={<FiPlus />}
                        size="sm"
                        colorScheme="blue"
                        onClick={handleAddSkill}
                        aria-label="Add skill"
                      />
                    </InputRightElement>
                  </InputGroup>
                )}
                <Stack direction="row" wrap="wrap" spacing={2}>
                  {(isEditing ? editData.skills : profile?.skills || []).map(
                    (skill, index) => (
                      <Tag
                        key={index}
                        size="md"
                        borderRadius="full"
                        variant="subtle"
                        colorScheme="blue"
                      >
                        <TagLabel>{skill}</TagLabel>
                        {isEditing && (
                          <TagCloseButton
                            onClick={() => handleRemoveSkill(skill)}
                          />
                        )}
                      </Tag>
                    )
                  )}
                  {(isEditing
                    ? editData.skills.length === 0
                    : (!profile?.skills || profile.skills.length === 0)) && (
                    <Text color="gray.500" fontSize="sm">
                      No skills added yet.{" "}
                      {!isEditing && "Click 'Edit Profile' to add skills."}
                    </Text>
                  )}
                </Stack>
              </Stack>
            </CardBody>
          </Card>

          {/* Education Section */}
          {profile?.education && profile.education.length > 0 && (
            <Card bg={bg}>
              <CardBody>
                <Stack spacing={6}>
                  <Heading size="md" color="white">
                    Education
                  </Heading>
                  <List spacing={4}>
                    {profile.education.map((edu, index) => (
                      <ListItem
                        key={index}
                        p={4}
                        bg="gray.700"
                        borderRadius="md"
                      >
                        <Stack spacing={2}>
                          <Text fontWeight="bold" color="white">
                            {edu.degree}{" "}
                            {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ""}
                          </Text>
                          <Text color="gray.300">{edu.institution}</Text>
                          <Text fontSize="sm" color="gray.400">
                            {formatDate(edu.startDate)} -{" "}
                            {formatDate(edu.endDate)}
                          </Text>
                        </Stack>
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </CardBody>
            </Card>
          )}

          {/* Experience Section */}
          {profile?.experience && profile.experience.length > 0 && (
            <Card bg={bg}>
              <CardBody>
                <Stack spacing={6}>
                  <Heading size="md" color="white">
                    Experience
                  </Heading>
                  <List spacing={4}>
                    {profile.experience.map((exp, index) => (
                      <ListItem
                        key={index}
                        p={4}
                        bg="gray.700"
                        borderRadius="md"
                      >
                        <Stack spacing={2}>
                          <Text fontWeight="bold" color="white">
                            {exp.position}
                          </Text>
                          <Text color="gray.300">{exp.company}</Text>
                          <Text fontSize="sm" color="gray.400">
                            {formatDate(exp.startDate)} -{" "}
                            {formatDate(exp.endDate)}
                          </Text>
                          {exp.description && (
                            <Stack spacing={1} mt={2}>
                              {formatDescription(exp.description)}
                            </Stack>
                          )}
                        </Stack>
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </CardBody>
            </Card>
          )}

          {/* Projects Section */}
          {profile?.projects && profile.projects.length > 0 && (
            <Card bg={bg}>
              <CardBody>
                <Stack spacing={6}>
                  <Heading size="md" color="white">
                    Projects & Hackathons
                  </Heading>
                  <List spacing={4}>
                    {profile.projects.map((project, index) => (
                      <ListItem
                        key={index}
                        p={4}
                        bg="gray.700"
                        borderRadius="md"
                      >
                        <ListIcon as={FiBookmark} color="blue.500" />
                        <Text fontWeight="bold" color="white">
                          {project.title}
                        </Text>
                        {project.description && (
                          <Text color="gray.400" mt={2}>
                            {project.description}
                          </Text>
                        )}
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              </CardBody>
            </Card>
          )}
        </SimpleGrid>
      </Stack>
    </Container>
  );
};

export default Profile;
