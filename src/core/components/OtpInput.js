import React, { useRef, useState } from "react";
import { COLORS, HStack } from "../";
import { styled } from "@mui/system";

const StyledInput = styled("input")({
  width: "50px",
  height: "50px",
  border: "1px solid #ccc",
  borderRadius: "15px",

  textAlign: "center",
  fontSize: "20px",
  fontFamily: "Open Sans",

  "&:hover": {
    cursor: "pointer",
    borderColor: "#000000",
  },

  "&:focus": {
    outline: "none",
    border: `3px solid ${COLORS.GREEN_DARK}`,
  },
});

export const OtpInput = ({
  numOfCharacters = 6,
  baseName = "otp",
  onUpdate,
}) => {
  const [characters, setCharacters] = useState(
    Array.from({ length: numOfCharacters }, () => "")
  );

  const inputRefs = useRef([]);
  const timeoutRef = useRef();

  const handleChange = (index, event) => {
    const inputCharacter = event.target.value;

    // Allow only alphanumeric input
    if (/^[a-zA-Z0-9]*$/.test(inputCharacter)) {
      const newCharacters = [...characters];
      newCharacters[index] = inputCharacter;
      setCharacters(newCharacters);
      onUpdate(newCharacters.join(""));

      // Move to the next input if a single character is entered
      if (inputCharacter.length === 1) {
        const next = index + 1;
        if (next < numOfCharacters) {
          inputRefs.current[next].focus();
        }
      }
    }
  };

  const handlePaste = (event) => {
    const clipboardCharacters = event.clipboardData
      .getData("Text")
      .split("")
      .slice(0, 6);
    const newCharacters = Array.from({ length: numOfCharacters }, () => "");
    clipboardCharacters.forEach((char, idx) => {
      newCharacters[idx] = char;
    });
    setCharacters(newCharacters);
  };

  const handleKeyDown = (index, event) => {
    event.target.select(); // select current text for replacement
    if (
      (event.key === "Delete" || event.key === "Backspace") &&
      event.target.value === ""
    ) {
      const prev = index - 1;
      if (prev >= 0) {
        inputRefs.current[prev].focus();
      }
    } else if (
      (event.key === "Tab" && event.shiftKey) ||
      event.key === "ArrowLeft"
    ) {
      const prev = index - 1;
      if (prev >= 0) {
        event.preventDefault();
        inputRefs.current[prev].focus();
      }
    } else if (event.key === "Tab" || event.key === "ArrowRight") {
      const next = index + 1;
      if (next < numOfCharacters) {
        event.preventDefault(); // Prevents the default tab behavior
        inputRefs.current[next].focus();
      }
    }
  };

  return (
    <HStack
      justification="space-between"
      alignment="center"
      gap={30}
      styled={{ marginBottom: "15px" }}
    >
      {characters.map((character, index) => (
        <StyledInput
          ref={(elmt) => (inputRefs.current[index] = elmt)}
          key={index}
          name={`${baseName}${index}`}
          type="text"
          autoComplete="off"
          //className="flex-1 text-center w-0 h-12 text-xl border border-gray-300 rounded hover:border-blue-600 transition group focus:outline-none focus:ring focus:ring-blue-200 uppercase hover:bg-gray-50 cursor-pointer font-semibold"
          value={character}
          onInput={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          // Add time out to prevent deselect on mouse up
          onFocus={(e) => {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
              e.target.select();
            }, 0);
          }}
          onPaste={handlePaste}
          tabIndex={index}
          maxLength={1}
        />
      ))}
    </HStack>
  );
};
