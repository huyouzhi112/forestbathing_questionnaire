import React from "react";
import { StyledBox, StyledCloseButtonIcon, StyledInviteSentIcon } from "./StyledComponents";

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
export default InviteSent;