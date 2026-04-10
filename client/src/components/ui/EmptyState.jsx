import { Alert, AlertIcon, Box, Button, Stack, Text } from "@chakra-ui/react";

const EmptyState = ({ title, description, actionLabel, onAction, status = "info" }) => {
  if (actionLabel && onAction) {
    return (
      <Box py={4}>
        <Stack align="center" spacing={3}>
          <Text fontWeight="medium">{title}</Text>
          {description ? <Text color="gray.500">{description}</Text> : null}
          <Button size="sm" colorScheme="blue" onClick={onAction}>
            {actionLabel}
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Alert status={status}>
      <AlertIcon />
      {title}
    </Alert>
  );
};

export default EmptyState;
