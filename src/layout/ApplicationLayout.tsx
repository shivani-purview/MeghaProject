import { Box } from "@mui/material";
import SideBar from "common/components/SideBar";
import { ReactNode } from "react";
type PropsI = {
  children: ReactNode;
};
const ApplicationLayout = ({ children }: PropsI) => {
  return (
    <Box>
      <Box sx={{ width: "25%" }}>
        <SideBar />
      </Box>
      <Box>{children}</Box>
    </Box>
  );
};
export default ApplicationLayout;
