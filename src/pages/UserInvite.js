import React, { useState, useEffect, createContext, useContext } from "react";
import { useParams, Link} from "react-router-dom-v5-compat";
import { TopbarNew, VStack, LineChart, BarChart } from "../core";
import {
  BackButtonIcon,
  AddFriendIcon,
  PlusSignIcon,
} from "../../public/asset/icons/Icons.jsx";
import Invite from "../components/InviteFamily/Invite"
import InviteSent from "../components/InviteFamily/InviteSent"
import Edit from "../components/InviteFamily/Edit"
import FamilyList from "../components/InviteFamily/FamilyList"
import Box from "@mui/material/Box";
import { styled } from "@mui/system";
import { InviteProvider, useInvite } from '../contexts/2rwm/InviteContext';

const overallLeftRightMargin = 120;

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

const StyledAddFriendIcon = styled(AddFriendIcon)({
  width: "38px",
  height: "40px",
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

const UserInvite = ({ notificationsCount, setNotificationsCount }) => (
  <InviteProvider> {/*Provides context for elements of the page*/}
    <UserInviteContent notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />
  </InviteProvider>
);

export default UserInvite