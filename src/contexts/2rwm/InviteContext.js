import React, { createContext, useContext, useState } from 'react';

// Create a context for the invite process
const InviteContext = createContext();
export const useInvite = () => useContext(InviteContext);

export const InviteProvider = ({ children }) => {
  const [step, setStep] = useState(0);
  const [familyList, setFamilyList] = useState([]); // Mock backend: mimic with a simple state
  const [selectedMember, setSelectedMember] = useState(null);

  const nextStep = () => setStep((prevStep) => prevStep + 1);
  const prevStep = () => setStep((prevStep) => prevStep - 1);
  const resetStep = () => setStep(0);

  const addFamilyMember = (member) => { // Mock backend
    setFamilyList([...familyList, member]);
  };

  const deleteFamilyMember = () => {
    const indexToDelete = familyList.findIndex(
      (member) => member.email === selectedMember.email && member.phone === selectedMember.phone
    );

    if (indexToDelete !== -1) {
      const updatedFamilyList = [...familyList]; //shallow copy of familyList to avoid mutating the original state
      updatedFamilyList.splice(indexToDelete, 1);
      setFamilyList(updatedFamilyList);
    }
  };

  const editFamilyMember = (updatedInfo) => {
    const indexToEdit = familyList.findIndex(
      (member) => member.email === selectedMember.email && member.phone === selectedMember.phone
    );

    if (indexToEdit !== -1) {
      const updatedFamilyList = [...familyList];
      updatedFamilyList[indexToEdit] = { ...updatedFamilyList[indexToEdit], ...updatedInfo }; // merge ensures no property loss in case of partial updates, e.g. just email update.
      setFamilyList(updatedFamilyList);
    }
  };

  return (
    <InviteContext.Provider value={{ step, setStep, nextStep, prevStep, resetStep, familyList, addFamilyMember, deleteFamilyMember, editFamilyMember, selectedMember, setSelectedMember}}>
      {children}
    </InviteContext.Provider>
  );
};
