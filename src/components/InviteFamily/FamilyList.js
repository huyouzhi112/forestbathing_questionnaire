import React, { useState } from "react";
import { StyledRowFamily, 
         StyledTrashIcon, 
         StyledEditIcon, 
         StyledTripleDotsIcon, 
         StyledEmailIcon, 
         StyledPhoneNumberIcon, 
         StyledAddFriendIconHover,  
         NumberedCircle } from "./StyledComponents";
import Modal from "@mui/material/Modal";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Divider from '@mui/material/Divider';
import {COLORS} from "../../core/"
import Box from "@mui/material/Box";

const AboveRowPosition = {
    position: 'absolute',
    right: '-495px',
    top: '-20px', 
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
                {member.phone && (<div><StyledPhoneNumberIcon />{member.phone}</div>)}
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
export default FamilyList;