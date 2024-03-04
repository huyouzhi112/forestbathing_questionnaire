import React from "react";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { ChecklistEditDialog } from "./ChecklistEditDialog.js";

export const ChecklistNotification = () => {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const handleOpen = () => setDialogOpen(true);
  const handleClose = () => setDialogOpen(false);

  const styles = {
    boxSizing: "border-box",
    /* Auto layout */
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px 30px",
    gap: "15px",
    textAlign: "center",
    height: "hug",
    left: "68px",
    top: "184px",
    background: "#FFECCF",
    /* Orange Outline */
    border: "1px solid #F7D8AA",
    borderRadius: "15px",
  };

  const today = new Date();
  return (
    <div style={styles}>
      <Typography variant="body1" align="center">
        You haven’t completed your checklist for today!<br></br>Complete the
        checklist to receive your latest results.
      </Typography>
      <Button
        color="primaryNewDataPage"
        sx={{
          padding: "8px 15px",
          borderRadius: "20px",
        }}
        onClick={handleOpen}
      >
        <Typography
          variant={"body1"}
          sx={{ fontWeight: 700, color: "#FFFFFF", textAlign: "center" }}
        >
          Complete Checklist
        </Typography>
      </Button>
      <ChecklistEditDialog
        open={dialogOpen}
        handleClose={handleClose}
        selectedDate={today.getDate()}
        selectedMonthAndYear={today}
      />
    </div>
  );
};
