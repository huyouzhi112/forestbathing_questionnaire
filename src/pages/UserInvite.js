import React, { useState, useEffect, createContext, useContext } from "react";
import { useParams, Link} from "react-router-dom-v5-compat";
import { TopbarNew, VStack, LineChart, BarChart } from "../core";
import GraphDataPicker from "../components/GraphDataPicker";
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
} from "../../public/asset/icons/Icons.jsx";
import Box from "@mui/material/Box";
import TextField from '@mui/material/TextField';
import { styled } from "@mui/system";
import { InviteProvider, useInvite } from '../contexts/2rwm/InviteContext';
import {COLORS} from "../core/"
import Modal from "@mui/material/Modal";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from '@mui/material/Divider';
import { set } from "date-fns";

const overallLeftRightMargin = 120;
const barColors = ["#63BEB2", "#95f0e4", "#FFDE88"];
const barThickness = 16;

const StyledTextField = styled(TextField)({
  width: "35vw",
  borderRadius: "15px",
});

const StyledButton = styled('button')({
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

const TopStrip = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",

  margin: `0 ${overallLeftRightMargin}px`,
});

const StyledBackButtonIcon = styled(BackButtonIcon)({
  width: "20px",
  height: "22px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

const StyledTripleDotsIcon = styled(TripleDotsIcon)({
  width: "40px",
  height: "40px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

const StyledPhoneNumberIcon = styled(PhoneNumberIcon)({
  width: "36px",
  height: "36px",
  marginRight: "20px",
});

const StyledEditIcon = styled(EditIcon)({
  width: "32px",
  height: "32px",
  margin: "0 20px 0 0",
});

const StyledTrashIcon = styled(TrashIcon)({
  width: "27px",
  height: "30px",
  margin: "0 20px 0 0",
});

const StyledEmailIcon = styled(EmailIcon)({
  width: "38px",
  height: "38px",
  marginRight: "20px",
});

const StyledCloseButtonIcon = styled(CloseButtonIcon)({
  width: "50px",
  height: "50px",
  position: "absolute",
  right:20,
  top:20,

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

const StyledAddFriendIcon = styled(AddFriendIcon)({
  width: "38px",
  height: "40px",
});

const StyledAddFriendIconHover = styled(AddFriendIcon)({
  width: "38px",
  height: "40px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

const StyledInviteSentIcon = styled(InviteSentIcon)({
  width: "75px",
  height: "75px",
});

const StyledPlusSignIcon = styled(PlusSignIcon)({
  width: "40px",
  height: "40px",

  transition: "all 0.1s ease-in-out",

  "&:hover": {
    cursor: "pointer",
    transform: "scale(0.9)",
  },
});

const BackButtonRFIDBox = styled(Box)({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px",

  color: "#3B6F70",
  fontSize: "20px",
  fontWeight: 700,
});

const StyledBox = styled(Box)({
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

const StyledRow = styled(Box)({
  width: "70vw",
  height: "100px",

  boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
  borderRadius: "14px",
  borderTop: "1px solid #0000001A",

  padding: "40px",

  color: "#297F7E",
  fontSize: "32px",
  fontWeight: 700,

  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
});

const StyledRowFamily = styled(Box)({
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

const AboveRowPosition = {
  position: 'absolute',
  right: '-495px',
  top: '-20px', 
};

const NumberedCircle = styled(Box)(({ theme }) => ({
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

const UserInviteContent = ({ notificationsCount, setNotificationsCount }) => {
  const { rfid } = useParams();
  const { step, nextStep, prevStep, setStep, resetStep, addFamilyMember, deleteFamilyMember, editFamilyMember, familyList, selectedMember, setSelectedMember} = useInvite();

  const [familyNum, setFamilyNum] = useState(0);

  const handleEdit = () => {
    
  };

  if (step === 0) {
    return (
      <>
        <TopbarNew notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
        <TopStrip>
          <BackButtonRFIDBox>
            <Link to="/users">
              <StyledBackButtonIcon />
            </Link>
            <div>
              <span style={{ marginRight: '5px' }}>RFID:</span>
              <span style={{ fontWeight: 400 }}>{rfid.slice(0, -3)}</span>
              <span>{rfid.slice(-3)}</span>
            </div>
          </BackButtonRFIDBox>
        </TopStrip>
        <VStack
          alignment="center"
          justification="center"
          style={{ margin: `30px ${overallLeftRightMargin}px`, gap: '30px' }}
        >
          {familyList.length === 0 ? (
            <StyledRow>
            <div>
              <StyledAddFriendIcon />
              <span style={{
                    marginLeft: "20px",
                  }}>
                    Invite Family Member
              </span>
            </div>
            <StyledPlusSignIcon onClick={nextStep}/>
          </StyledRow>
          ) : (
            <FamilyList familyList={familyList} setStep = {setStep} deleteFamilyMember={deleteFamilyMember} selectedMember={selectedMember} setSelectedMember={setSelectedMember} setFamilyNum={setFamilyNum}/>
          )}
        </VStack>
      </>
    );
  }

  return (
    <>
      <TopbarNew notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
      <TopStrip>
        <BackButtonRFIDBox>
          <Link to="/users">
            <StyledBackButtonIcon />
          </Link>
          <div>
            <span style={{ marginRight: '5px' }}>RFID:</span>
            <span style={{ fontWeight: 400 }}>{rfid.slice(0, -3)}</span>
            <span>{rfid.slice(-3)}</span>
          </div>
        </BackButtonRFIDBox>
      </TopStrip>
      <VStack
        alignment="center"
        justification="center"
        style={{ margin: `30px ${overallLeftRightMargin}px`, gap: '30px' }}
      >
        {step === 1 && (
          <Invite rfid = {rfid} resetStep={resetStep} nextStep={nextStep} addFamilyMember={addFamilyMember}/>
        )}
        {step === 2 && (
          <InviteSent resetStep={resetStep} />
        )}
        {step === 3 && (
          <Edit rfid = {rfid} resetStep={resetStep} familyNum = {familyNum} editFamilyMember={editFamilyMember}/>
        )}
      </VStack>
    </>
  );
};

const Invite = ({ rfid, resetStep, nextStep, addFamilyMember }) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const validatePhone = (value) => {
    // Regular expression for a basic 10-digit US phone number format
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(value);
  };

  const validateEmail = (value) => {
    // Regular expression for a basic email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhone(value);
    setPhoneError(!validatePhone(value));
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(!validateEmail(value));
  };

  const handleSender = () => {
    setAttempted(true);

    const isPhoneValid = validatePhone(phone);
    const isEmailValid = validateEmail(email);

    const newPhoneError = phone.trim() === '' || !isPhoneValid;
    const newEmailError = email.trim() === '' || !isEmailValid;

    setPhoneError(newPhoneError);
    setEmailError(newEmailError);

    if (!newPhoneError && !newEmailError) {
      addFamilyMember({ email, phone });
      nextStep();
    }
  };
  return (
    <StyledBox>
      <StyledCloseButtonIcon 
        onClick={resetStep} 
      />
      <div style={{ textAlign:'center' }}>
        <span>Invite Family Member to 2RaceWithMe Dashboard to stay connected with </span>
        <span style={{ fontWeight: 400 }}>{rfid.slice(0, -3)}</span>
        <span>{rfid.slice(-3)}</span>
      </div>
      <StyledTextField
        type="tel"
        onChange={(e) => handlePhoneChange(e)}
        placeholder="Phone Number"
        variant = "outlined"
        InputProps={{
          style: {
            borderRadius: "15px",
          }
        }}
        error={phoneError && attempted}
        helperText={phoneError && attempted ? 'Must be a 10 digit number' : ''}
      />
      <StyledTextField
        type="email"
        onChange={(e) => handleEmailChange(e)}
        placeholder="Email"
        variant = "outlined"
        InputProps={{
          style: {
            borderRadius: "15px",
          }
        }}
        error={emailError && attempted}
        helperText={emailError && attempted ? 'Invalid email format' : ''}
      />
      
      <StyledButton onClick={handleSender}>Send</StyledButton>
    </StyledBox>
  );
};

const InviteSent = ({ resetStep }) => (
  <StyledBox>
    <StyledCloseButtonIcon 
      onClick={resetStep} 
    />
    <StyledInviteSentIcon />
    <span style={{fontSize: '40px'}}>Invitation is sent!</span>
    <span style={{fontWeight:600, color:'black'}}>Please ask family member to register</span>
  </StyledBox>
);

const Edit = ({ rfid, resetStep, familyNum, editFamilyMember }) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const validatePhone = (value) => {
    // Regular expression for a basic 10-digit US phone number format
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(value);
  };

  const validateEmail = (value) => {
    // Regular expression for a basic email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    setPhone(value);
    setPhoneError(!validatePhone(value));
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(!validateEmail(value));
  };
  const handlerEdit = () => {
    setAttempted(true);
    const isPhoneValid = validatePhone(phone);
    const isEmailValid = validateEmail(email);

    const newPhoneError = phone.trim() === '' || !isPhoneValid;
    const newEmailError = email.trim() === '' || !isEmailValid;

    setPhoneError(newPhoneError);
    setEmailError(newEmailError);
    if (!newPhoneError && !newEmailError) {
      editFamilyMember({ email, phone });
      resetStep();
    }
  };
  return (
    <StyledBox>
      <StyledCloseButtonIcon 
        onClick={resetStep} 
      />
      <div style={{ textAlign:'center' }}>
        <span>Edit Family Member {familyNum} of </span>
        <span style={{ fontWeight: 400 }}>{rfid.slice(0, -3)}</span>
        <span>{rfid.slice(-3)}</span>
      </div>
      <StyledTextField
        type="tel"
        onChange={(e) => handlePhoneChange(e)}
        placeholder="Phone Number"
        variant = "outlined"
        InputProps={{
          style: {
            borderRadius: "15px",
          }
        }}
        error={phoneError && attempted}
        helperText={phoneError && attempted ? 'Must be a 10 digit number' : ''}
      />
      <StyledTextField
        type="email"
        onChange={(e) => handleEmailChange(e)}
        placeholder="Email"
        variant = "outlined"
        InputProps={{
          style: {
            borderRadius: "15px",
          }
        }}
        error={emailError && attempted}
        helperText={emailError && attempted ? 'Invalid email format' : ''}
      />
      
      <StyledButton onClick={handlerEdit}>Confirm</StyledButton>
    </StyledBox>
  );
};

const FamilyList = ({ familyList, setStep, deleteFamilyMember, selectedMember, setSelectedMember, setFamilyNum}) => {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const isMenuOpen = Boolean(menuAnchor);
  const [deleteContactModalOpen, setDeleteContactModalOpen] = useState(false);
  

  const handleMenuClick = (event, member, index) => {
    setFamilyNum(index);
    setSelectedMember(member);
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const onDeleteContact = async () => {
    // Future-proof: This is async to allow for potential API calls
    if(selectedMember){
      deleteFamilyMember();
      setDeleteContactModalOpen(false);
      handleMenuClose();
    }
  };
  const onEditContact = async () => {
    handleMenuClose();
    setStep(3);
  };
  return (
    <>
      <Modal open={deleteContactModalOpen} onClose={() => setDeleteContactModalOpen(false)}>
        <Box
            sx={{
                width: "798px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "20px",
                padding: "50px 0 30px 0",
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                backgroundColor: COLORS.BACKGROUND,
                boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                borderRadius: "20px",
            }}
        >
            <Typography
                sx={{
                    textAlign: "center",
                    fontFamily:
                        '"Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
                    fontSize: "25px",
                    fontWeight: 700,
                }}
            >
                Are you sure you want to delete?
            </Typography>

            <div
                style={{
                    display: "flex",
                    gap: "40px",
                }}
            >
                <Button
                    color="adminPrimaryReverse"
                    sx={{
                        marginTop: 2,
                        boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                        padding: "5px 25px",
                        borderRadius: "10px",
                        border: "2px solid rgba(0, 0, 0, 0.20)",
                        fontSize: "25px",
                    }}
                    onClick={() => {
                        setDeleteContactModalOpen(false);
                    }}
                >
                    Cancel
                </Button>
                <Button
                    color="adminPrimary"
                    sx={{
                        marginTop: 2,
                        boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                        padding: "5px 25px",
                        borderRadius: "10px",
                        fontSize: "25px",
                    }}
                    onClick={() => {
                        onDeleteContact();
                    }}
                >
                    Delete
                </Button>
            </div>
        </Box>
      </Modal>
      <div style={{ position: 'relative' }}>
        <StyledAddFriendIconHover style={AboveRowPosition} onClick = { () => setStep(1)}/>
      </div>
      <ul style={{ listStyleType: 'none' }}>
        {familyList.map((member, index) => (
          <li key={index}>
            <StyledRowFamily>
              <NumberedCircle>{index + 1}</NumberedCircle>
              <div><StyledPhoneNumberIcon />{member.phone}</div>
              <div><StyledEmailIcon />{member.email}</div>
              <StyledTripleDotsIcon onClick={(event) => handleMenuClick(event, member, index+1)}/>
              <Menu
                  anchorEl={menuAnchor}
                  open={isMenuOpen}
                  onClose={handleMenuClose}
                  sx={{
                      flexShrink: 0,
                      borderRadius: "2em",
                      boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
                  }}
              >
                  <MenuItem onClick={() => setDeleteContactModalOpen(true)} style={{fontWeight:700, fontSize:"24px"}}>
                    <StyledTrashIcon />
                    Delete contact
                  </MenuItem>
                  <Divider />
                  <MenuItem onClick={() => onEditContact()} style={{fontWeight:700, fontSize:"24px"}}>
                    <StyledEditIcon />
                    Edit contact
                  </MenuItem>
              </Menu>
            </StyledRowFamily>
          </li>
        ))}
      </ul>
    </>
  );
};

const UserInvite = ({ notificationsCount, setNotificationsCount }) => (
  <InviteProvider> {/*Provides context for elements of the page*/}
    <UserInviteContent notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
  </InviteProvider>
);

export default UserInvite