import { extendTheme } from "@chakra-ui/react";

const config = {
  initialColorMode: "system",
  useSystemColorMode: true,
};

const colors = {
  brand: {
    50: "#f0f9ff",
    100: "#e0f2fe",
    200: "#bae6fd",
    300: "#7dd3fc",
    400: "#38bdf8",
    500: "#0ea5e9",
    600: "#0284c7",
    700: "#0369a1",
    800: "#075985",
    900: "#0c4a6e",
  },
};

const components = {
  Button: {
    defaultProps: {
      colorScheme: "brand",
    },
  },
  Card: {
    baseStyle: (props) => ({
      container: {
        bg: props.colorMode === "dark" ? "gray.800" : "white",
        borderRadius: "lg",
        boxShadow: "lg",
      },
    }),
  },
};

const styles = {
  global: (props) => ({
    body: {
      bg: props.colorMode === "dark" ? "gray.900" : "gray.50",
    },
  }),
};

const theme = extendTheme({
  config,
  colors,
  components,
  styles,
});

export default theme;
