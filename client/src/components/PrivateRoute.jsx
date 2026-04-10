import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Center, Spinner } from "@chakra-ui/react";

const PrivateRoute = ({ children, role }) => {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Center h="100vh">
        <Spinner size="xl" color="blue.500" thickness="4px" />
      </Center>
    );
  }

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (role && user?.role !== role) {
    return <Navigate to={`/${user?.role}`} />;
  }

  return children;
};

export default PrivateRoute;
