import React, { useState } from "react";
import TextField from '@mui/material/TextField';
import { styled } from "@mui/system";
import { StyledBox, StyledButton, StyledCloseButtonIcon } from "./StyledComponents";

const StyledTextField = styled(TextField)({
  width: "35vw",
  borderRadius: "15px",
});

const Invite = ({ rfid, resetStep, nextStep, addFamilyMember }) => {
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [phoneError, setPhoneError] = useState(false);
    const [emailError, setEmailError] = useState(false);
    const [attempted, setAttempted] = useState(false);
    const validatePhone = (value) => {
      // Regular expression for a basic 10-digit US phone number format
      const phoneRegex = /^\d{10}$/;
      if (!value) {
        return true;
      }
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
  
      const newPhoneError = !isPhoneValid;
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
        <StyledTextField
          type="tel"
          onChange={(e) => handlePhoneChange(e)}
          placeholder="Phone Number (optional)"
          variant = "outlined"
          InputProps={{
            style: {
              borderRadius: "15px",
            }
          }}
          error={phoneError && attempted}
          helperText={phoneError && attempted ? 'Must be a 10 digit number' : ''}
        />
        
        
        <StyledButton onClick={handleSender}>Send</StyledButton>
      </StyledBox>
    );
};

export default Invite;