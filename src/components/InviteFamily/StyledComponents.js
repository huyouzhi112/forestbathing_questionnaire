import { styled } from "@mui/system";
import Box from "@mui/material/Box";
import TextField from '@mui/material/TextField';
import {
    BackButtonIcon,
    AddFriendIcon,
    PlusSignIcon,
    CloseButtonIcon,
    InviteSentIcon,
    TripleDotsIcon,
    PhoneNumberIcon,
    EmailIcon,
    EditIcon,
    TrashIcon,
  } from "../../../public/asset/icons/Icons.jsx";

export const StyledTextField = styled(TextField)({
  width: "35vw",
  borderRadius: "15px",
});

export const StyledBox = styled(Box)({
  width: "70vw",
  height: "70vh",
  position: "relative",
  boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
  borderRadius: "11px",
  borderTop: "1px solid #0000001A",
  padding: "30px 40px 60px 40px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  color: "#297F7E",
  fontSize: "32px",
  fontWeight: 700,
  gap: "30px",
});

export const StyledButton = styled('button')({
  backgroundColor: '#919191',
  border: 'none',
  color: 'white',
  padding: '10px 20px',
  textAlign: 'center',
  textDecoration: 'none',
  display: 'inline-block',
  fontSize: '20px',
  fontWeight: 700,
  margin: '2px 2px',
  cursor: 'pointer',
  boxShadow: "0 0 10px rgba(0, 0, 0, 0.5)",
  transition: 'box-shadow 0.3s ease-in-out',
  borderRadius: '30px',
  '&:hover': {
    backgroundColor: '#297F7E',
    boxShadow: '0 0 20px rgba(41, 127, 126, 0.7)',
  },
});

export const StyledCloseButtonIcon = styled(CloseButtonIcon)({
  width: "50px",
  height: "50px",
  position: "absolute",
  right: 20,
  top: 20,
  transition: "all 0.1s ease-in-out",
  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

export const StyledRowFamily = styled(Box)({
  width: "70vw",
  height: "100px",

  boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
  borderRadius: "14px",
  borderTop: "1px solid #0000001A",

  padding: "40px",
  margin: "0 0 30px 0",

  color: "black",
  fontSize: "24px",
  fontWeight: 700,

  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
});

export const NumberedCircle = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 40,
  height: 40,
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main,
  color: '#fff',
  fontSize: '24px',
  fontWeight: 700,
  marginRight: theme.spacing(2),
}));


export const StyledTripleDotsIcon = styled(TripleDotsIcon)({
  width: "40px",
  height: "40px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

export const StyledPhoneNumberIcon = styled(PhoneNumberIcon)({
  width: "36px",
  height: "36px",
  marginRight: "20px",
});

export const StyledEditIcon = styled(EditIcon)({
  width: "32px",
  height: "32px",
  margin: "0 20px 0 0",
});

export const StyledTrashIcon = styled(TrashIcon)({
  width: "27px",
  height: "30px",
  margin: "0 20px 0 0",
});

export const StyledEmailIcon = styled(EmailIcon)({
  width: "38px",
  height: "38px",
  marginRight: "20px",
});

export const StyledAddFriendIconHover = styled(AddFriendIcon)({
  width: "38px",
  height: "40px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

export const StyledInviteSentIcon = styled(InviteSentIcon)({
  width: "75px",
  height: "75px",
});

