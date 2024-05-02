import React, { useState } from "react";
import { HStack, VStack, COLORS, Input, validators } from "../core";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import FavoriteIcon from "@mui/icons-material/Favorite";
import Box from "@mui/material/Box";
import { Formik, Form } from "formik";
import { Link } from "react-router-dom";
import { updateUserData } from "../backend/user-api-calls";

export const PersonalCard = ({ name, birthday, gender }) => (
  <Card sx={{ minWidth: 200, width: "100%" }}>
    <CardContent>
      <Typography variant="h4" sx={{ my: 1 }}>
        PERSONAL
      </Typography>

      <VStack gap={20}>
        <div>
          <Typography sx={{ fontWeight: 600 }}>Name</Typography>
          <Typography>{name ?? "--"}</Typography>
        </div>

        <div>
          <Typography sx={{ fontWeight: 600 }}>Birthday</Typography>
          <Typography>{birthday ?? "--"}</Typography>
        </div>
        <div>
          <Typography sx={{ fontWeight: 600 }}>Gender</Typography>
          <Typography>{gender ?? "--"}</Typography>
        </div>
      </VStack>
    </CardContent>
  </Card>
);

export const ContactCard = ({ email, phone }) => {
  const [edit, setEdit] = useState(false);

  return (
    <Card sx={{ minWidth: 200, width: "100%" }}>
      <CardContent>
        <HStack alignment="center" justification="space-between">
          <Typography variant="h4">CONTACT</Typography>
          <IconButton
            aria-label="edit"
            color="primary"
            onClick={() => setEdit((prev) => !prev)}
            disabled={edit}
          >
            <EditIcon />
          </IconButton>
        </HStack>

        {edit ? (
          <Formik
            initialValues={{
              email,
              phone,
            }}
            onSubmit={async (values) => {
              alert("Submit to backend");
              console.log(values);
              setEdit(false);
            }}
          >
            {({ isSubmitting }) => (
              <Form>
                <VStack gap={16} padding={{ top: 4 }}>
                  <Input
                    label="Phone Number"
                    name="phone"
                    variant="standard"
                    validate={(value) =>
                      validators.phone(value) || validators.required(value)
                    }
                  />
                  <Input
                    label="Email"
                    name="email"
                    variant="standard"
                    validate={validators.email}
                  />
                  <HStack gap={8} justification="space-between">
                    <Button
                      variant="text"
                      color="secondary"
                      onClick={() => setEdit(false)}
                      disabled={isSubmitting}
                      sx={{ fontSize: 16 }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="text"
                      type="submit"
                      disabled={isSubmitting}
                      sx={{ fontSize: 16 }}
                    >
                      Save
                    </Button>
                  </HStack>
                </VStack>
              </Form>
            )}
          </Formik>
        ) : (
          <VStack gap={20}>
            <div>
              <Typography sx={{ fontWeight: 600 }}>Phone Number</Typography>
              <Typography>{phone ?? "--"}</Typography>
            </div>
            <div>
              <Typography sx={{ fontWeight: 600 }}>Email</Typography>
              <Typography>{email ?? "--"}</Typography>
            </div>
          </VStack>
        )}
      </CardContent>
    </Card>
  );
};

export const GameProfileCard = ({
  friends,
  gamesDiscovered,
  likes,
  nick_name,
}) => {
  const user_type = localStorage.getItem("user_type");
  const userId = localStorage.getItem("_id");
  const [edit, setEdit] = useState(false);
  const [nickname, setNickname] = useState(nick_name);

  const handleSubmit = async (values) => {
    const user = await updateUserData(user_type, userId, values);
    if (user && user.nick_name) {
      setNickname(user.nick_name);
      setEdit(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h4" sx={{ letterSpacing: "0.04em", mb: 2 }}>
          GAME PROFILE
        </Typography>

        {/* Update the nickname for Healthy Age Mart */}
        {user_type === "hamUser" && (
          <CardContent sx={{ p: 0, mb: 1 }}>
            <HStack alignment="center" justification="space-between">
              <Typography sx={{ fontWeight: 600 }}>
                Your nickname goes on the leaderboard:
              </Typography>
              <IconButton
                aria-label="edit"
                color="primary"
                onClick={() => setEdit((prev) => !prev)}
                disabled={edit}
              >
                <EditIcon />
              </IconButton>
            </HStack>

            {edit ? (
              <Formik
                initialValues={{
                  nickname,
                }}
                onSubmit={handleSubmit}
              >
                {({ isSubmitting }) => (
                  <Form>
                    <VStack gap={16} padding={{ top: 4 }}>
                      <Input
                        label="Nickname"
                        name="nick_name"
                        variant="standard"
                        validate={(value) => validators.required(value)}
                      />
                      <HStack gap={8} justification="space-between">
                        <Button
                          variant="text"
                          color="secondary"
                          onClick={() => setEdit(false)}
                          disabled={isSubmitting}
                          sx={{ fontSize: 16 }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="text"
                          type="submit"
                          disabled={isSubmitting}
                          sx={{ fontSize: 16 }}
                        >
                          Save
                        </Button>
                      </HStack>
                    </VStack>
                  </Form>
                )}
              </Formik>
            ) : (
              <VStack gap={20}>
                <Typography>{nickname ?? "--"}</Typography>
              </VStack>
            )}
          </CardContent>
        )}

        <HStack gap={16}>
          <Card
            sx={{
              minWidth: 150,
              width: "100%",
              color: COLORS.BLUE,
              backgroundColor: COLORS.BLUE_LIGHT,
              py: 2,
              borderRadius: 8,
              boxShadow: "none",
            }}
          >
            <CardContent>
              <VStack gap={4} alignment="center">
                <PeopleAltIcon sx={{ fontSize: 48 }} />
                <Typography variant="h3">{friends ?? "--"}</Typography>
                <Typography>Friends</Typography>
              </VStack>
            </CardContent>
          </Card>

          <Card
            sx={{
              minWidth: 150,
              width: "100%",
              color: COLORS.BLUE,
              backgroundColor: COLORS.BLUE_LIGHT,
              py: 2,
              borderRadius: 8,
              boxShadow: "none",
            }}
          >
            <CardContent>
              <VStack gap={4} alignment="center">
                <SportsEsportsIcon sx={{ fontSize: 48 }} />
                <Typography variant="h3">{gamesDiscovered ?? "--"}</Typography>
                <Typography align="center">Games Discovered</Typography>
              </VStack>
            </CardContent>
          </Card>

          <Card
            sx={{
              minWidth: 150,
              width: "100%",
              color: COLORS.BLUE,
              backgroundColor: COLORS.BLUE_LIGHT,
              py: 2,
              borderRadius: 8,
              boxShadow: "none",
            }}
          >
            <CardContent>
              <VStack gap={4} alignment="center">
                <FavoriteIcon sx={{ fontSize: 48 }} />
                <Typography variant="h3">{likes ?? "--"}</Typography>
                <Typography>Likes</Typography>
              </VStack>
            </CardContent>
          </Card>
        </HStack>
      </CardContent>
    </Card>
  );
};

const PercentBox = ({ children }) => (
  <Box
    sx={{
      width: 40,
      height: 40,
      backgroundColor: "#fff",
      borderRadius: 100,
      color: "primary.main",
      fontWeight: 700,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
      position: "absolute",
    }}
  >
    {children}
  </Box>
);

const PersonalityBar = ({ leftName, rightName, score }) => {
  const isLeftGreater = score >= 50;
  return (
    <Box
      sx={{ display: "flex", width: "100%", fontSize: 13, height: 50, mt: 1 }}
    >
      <Box
        sx={{
          width: `${score}%`,
          backgroundColor: isLeftGreater ? "primary.main" : COLORS.GREY_LIGHTER,
          display: "flex",
          alignItems: "center",
          px: 1,
          borderRadius: "100px 0 0 100px",
        }}
      >
        <PercentBox>{score}%</PercentBox>
        <Typography
          sx={{
            color: isLeftGreater ? "#FFF" : COLORS.GREY_DARK,
            textShadow: `0.5px 0.5px 1px ${isLeftGreater ? "#000" : "#FFF"}`,
            fontWeight: 700,
            zIndex: 100,
            ml: 6,
          }}
        >
          {leftName}
        </Typography>
      </Box>
      <Box
        sx={{
          width: `${100 - score}%`,
          backgroundColor: isLeftGreater ? COLORS.GREY_LIGHTER : "primary.main",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          px: 1,
          borderRadius: "0 100px 100px 0",
        }}
      >
        <Typography
          sx={{
            color: isLeftGreater ? COLORS.GREY_DARK : "#FFF",
            textShadow: `0.5px 0.5px 1px ${isLeftGreater ? "#FFF" : "#000"}`,
            fontWeight: 700,
            zIndex: 100,
            mr: 6,
          }}
        >
          {rightName}
        </Typography>
        <PercentBox>{100 - score}%</PercentBox>
      </Box>
    </Box>
  );
};

const PersonalityTitle = ({ children }) => (
  <Typography
    color="primary"
    sx={{
      fontSize: 14,
      fontWeight: 700,
      letterSpacing: "0.03em",
      mt: 3,
      textTransform: "uppercase",
    }}
  >
    {children}
  </Typography>
);
export const PersonalityCard = ({ personality }) => {
  return (
    <Card sx={{ width: "100%", maxWidth: 680 }}>
      <CardContent>
        <HStack justification="space-between" alignment="center">
          <Typography variant="h4" sx={{ letterSpacing: "0.04em" }}>
            MY PERSONALITY
          </Typography>
          <Link to="/tenpersonality" style={{ textDecoration: "none" }}>
            <Button variant="outlined" sx={{ fontSize: 14, py: 0 }}>
              Retake Quiz
            </Button>
          </Link>
        </HStack>

        <VStack alignment="center">
          <PersonalityTitle>Extraversion</PersonalityTitle>
          <PersonalityBar
            leftName="Outgoing"
            rightName="Reserved"
            score={personality.extraversion}
          />

          <PersonalityTitle>Agreeableness</PersonalityTitle>
          <PersonalityBar
            leftName="Pleasing"
            rightName="Assertive"
            score={personality.agreeableness}
          />

          <PersonalityTitle>Emotional stability</PersonalityTitle>
          <PersonalityBar
            leftName="Sensitive"
            rightName="Calm"
            score={personality.emotionalStability}
          />

          <PersonalityTitle>Openness</PersonalityTitle>
          <PersonalityBar
            leftName="Curious"
            rightName="Consistent"
            score={personality.openness}
          />

          <PersonalityTitle>Conscientiousness</PersonalityTitle>
          <PersonalityBar
            leftName="Organized"
            rightName="Easy going"
            score={personality.conscientiousness}
          />
        </VStack>
      </CardContent>
    </Card>
  );
};
