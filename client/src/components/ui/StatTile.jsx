import { Card, CardBody, Stat, StatLabel, StatNumber, StatHelpText } from "@chakra-ui/react";

const StatTile = ({ label, value, helpText, icon, color = "blue.500" }) => {
  return (
    <Card
      transition="all 0.2s"
      _hover={{ transform: "translateY(-2px)", shadow: "md" }}
    >
      <CardBody>
        <Stat>
          <StatLabel display="flex" alignItems="center" gap={2}>
            {icon}
            {label}
          </StatLabel>
          <StatNumber color={color}>{value}</StatNumber>
          {helpText ? <StatHelpText>{helpText}</StatHelpText> : null}
        </Stat>
      </CardBody>
    </Card>
  );
};

export default StatTile;
