import React, { useState, useEffect } from "react";
import { TopbarFam } from "../core/components/TopbarFam";
import { styled } from "@mui/system";
import Box from "@mui/material/Box";

const overallLeftRightMargin = 120;
const newslettersCount = 10; // TODO: replace with real data

const NewsletterBox = styled(Box)({
  margin: `20px ${overallLeftRightMargin}px`,
  padding: "25px 40px",

  boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
  borderRadius: "20px",

  background: "linear-gradient(135deg, #fff 0%, #63BEB255, #fff 95%)",

  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", "sans-serif"',
  fontSize: "40px",
  fontWeight: "700",
  color: "#686868",
});

const MoreButtonStrip = styled(Box)({
  display: "flex",
  justifyContent: "flex-end",
  alignItems: "center",

  marginRight: `${overallLeftRightMargin}px`,
});

const MoreButtonBox = styled(Box)({
  textDecoration: "underline",
  textDecorationThickness: "0px",
  textUnderlineOffset: "1px",

  "&:hover": {
    textDecoration: "none",
    cursor: "pointer",
  },
});

const FamilyNewsletter = ({ notificationsCount, setNotificationsCount }) => {
  return (
    <>
      <TopbarFam notificationsCount={notificationsCount} setNotificationsCount={setNotificationsCount} />

      {[...Array(newslettersCount)].map((_, index) => {
        const isDefaultHovered = index === 0;
        return (
          <NewsletterCard
            key={index}
            title={`Newsletter #${index + 1}`}
            isDefaultHovered={isDefaultHovered}
          />
        );
      })}
    </>
  );
};

const NewsletterCard = ({ title, isDefaultHovered }) => {
  const [isBeingHovered, setIsBeingHovered] = useState(isDefaultHovered);

  useEffect(() => {
    setIsBeingHovered(isDefaultHovered);
  }, [isDefaultHovered]);

  return (
    <>
      {isBeingHovered ? (
        <NewsletterBox
          onMouseLeave={() => setIsBeingHovered(false)}
          style={{
            display: "flex",
            flexDirection: "column",
            color: "#237171",
          }}
        >
          <div
            style={{
              fontSize: "96px",
              fontWeight: 800,
            }}
          >
            {title}
          </div>
          <MoreButtonStrip>
            <MoreButtonBox
              style={{
                fontSize: "36px",
                fontWeight: 700,
              }}
            >
              <span>More</span>
              <span style={{ textDecoration: "none" }}>{">"}</span>
            </MoreButtonBox>
          </MoreButtonStrip>
        </NewsletterBox>
      ) : (
        <NewsletterBox onMouseEnter={() => setIsBeingHovered(true)}>
          {title}
        </NewsletterBox>
      )}
    </>
  );
};

export default FamilyNewsletter;
