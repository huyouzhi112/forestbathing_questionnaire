"use strict";

const express = require("express");
const router = express.Router();
const logger = require("../../logger");
const jwt = require("jsonwebtoken");
const { celebrate } = require("celebrate");

// Connect to database
// helper function
const helper = require("../../functions/helper");
const getIpAddress = require("../../controllers/getIPaddress");
const braintaggerResearcherProjects = require("../../sql/src/models/braintaggerResearcherProjects");
const braintaggerResearcherUsers = require("../../sql/src/models/braintaggerResearcherUsers");
const errors_list = require("../../controllers/errors");
const SignupEditValidation = require("../../request-schemas/accounts/signup_edit");

//NEW: Logout
const logout = require('../../controllers/logout')

router.post("/", async function (req, res) {
  logger.debug("POST /");
  logger.debug(req);
  try {
    let data = req.body;
    let db = braintaggerResearcherProjects;
    let preData = {
      projectName: data.projectName,
      projectResearchLocation: data.projectResearchLocation,
      projectResearchPurpose: data.projectResearchPurpose,
      projectStartDate: data.projectStartDate,
      projectEndDate: data.projectEndDate,
      projectVisibility: data.projectVisibility,
      projectEmailVisibility: data.projectEmailVisibility,
      inviteMembers: data.inviteMembers,
      inviteMemberEmail: data.inviteMemberEmail,
      inviteMembersAccountType: data.inviteMembersAccountType,
      projectLanguage: data.projectLanguage,
      projectOnlineOffline: data.projectOnlineOffline,
      randomGameOrder: data.randomGameOrder,
      games: data.games,
      tagMeGameParams: data.tagMeGameParams,
      participantAgeMin: data.participantAgeMin,
      participantAgeMax: data.participantAgeMax,
      participantCognitiveDecline: data.participantCognitiveDecline,
      gameDifficulty: data.gameDifficulty,
      sysRec: data.sysRec,
      gameQuickMoleInterval: data.gameQuickMoleInterval,
      gameQuickMoleAppearance: data.gameQuickMoleAppearance,
      gameQuickMode: data.gameQuickMode,
      gameQuickLengthTrial: data.gameQuickLengthTrial,
      gameQuickLengthTime: data.gameQuickLengthTime,
      gameQuickHoles: data.gameQuickHoles,
      gameQuickHolesTop: data.gameQuickHolesTop,
      gameQuickHolesBottom: data.gameQuickHolesBottom,
      gameOnlyMoleInterval: data.gameOnlyMoleInterval,
      gameOnlyMoleAppearance: data.gameOnlyMoleAppearance,
      gameOnlyMode: data.gameOnlyMode,
      gameOnlyLengthTrial: data.gameOnlyLengthTrial,
      gameOnlyLengthTime: data.gameOnlyLengthTime,
      gameOnlyDistractors: data.gameOnlyDistractors,
      gameOnlyHoles: data.gameOnlyHoles,
      gameOnlyHolesTop: data.gameOnlyHolesTop,
      gameOnlyHolesBottom: data.gameOnlyHolesBottom,
      gameAgainEasyMoleInterval: data.gameAgainEasyMoleInterval,
      gameAgainEasyMoleAppearance: data.gameAgainEasyMoleAppearance,
      gameAgainEasyMode: data.gameAgainEasyMode,
      gameAgainEasyLengthTrial: data.gameAgainEasyLengthTrial,
      gameAgainEasyLengthTime: data.gameAgainEasyLengthTime,
      gameAgainEasyTargets: data.gameAgainEasyTargets,
      gameAgainEasyHoles: data.gameAgainEasyHoles,
      gameAgainEasyHolesTop: data.gameAgainEasyHolesTop,
      gameAgainEasyHolesBottom: data.gameAgainEasyHolesBottom,
      gameAgainMediumMoleInterval: data.gameAgainMediumMoleInterval,
      gameAgainMediumMoleAppearance: data.gameAgainMediumMoleAppearance,
      gameAgainMediumMode: data.gameAgainMediumMode,
      gameAgainMediumLengthTrial: data.gameAgainMediumLengthTrial,
      gameAgainMediumLengthTime: data.gameAgainMediumLengthTime,
      gameAgainMediumTargets: data.gameAgainMediumTargets,
      gameAgainMediumHoles: data.gameAgainMediumHoles,
      gameAgainMediumHolesTop: data.gameAgainMediumHolesTop,
      gameAgainMediumHolesBottom: data.gameAgainMediumHolesBottom,
      gameSwitchMoleInterval: data.gameSwitchMoleInterval,
      gameSwitchMoleAppearance: data.gameSwitchMoleAppearance,
      gameSwitchMode: data.gameSwitchMode,
      gameSwitchLengthTrial: data.gameSwitchLengthTrial,
      gameSwitchLengthTime: data.gameSwitchLengthTime,
      gameSwitchHoles: data.gameSwitchHoles,
      gameSwitchHolesTop: data.gameSwitchHolesTop,
      gameSwitchHolesBottom: data.gameSwitchHolesBottom,
      gameSwitchRules: data.gameSwitchRules,
      gameWhereMoleInterval: data.gameWhereMoleInterval,
      gameWhereMoleAppearance: data.gameWhereMoleAppearance,
      gameWhereMode: data.gameWhereMode,
      gameWhereLengthTrial: data.gameWhereLengthTrial,
      gameWhereLengthTime: data.gameWhereLengthTime,
      gameWhereHoles: data.gameWhereHoles,
      gameWhereHolesTop: data.gameWhereHolesTop,
      gameWhereHolesBottom: data.gameWhereHolesBottom,
      gameWhereValidTrials: data.gameWhereValidTrials,
      gameSameMoleInterval: data.gameSameMoleInterval,
      gameSameMoleAppearance: data.gameSameMoleAppearance,
      gameSameMode: data.gameSameMode,
      gameSameLengthTrial: data.gameSameLengthTrial,
      gameSameLengthTime: data.gameSameLengthTime,
      gameSameHoles: data.gameSameHoles,
      gameSameHolesTop: data.gameSameHolesTop,
      gameSameHolesBottom: data.gameSameHolesBottom,
      gameBiggerMoleInterval: data.gameBiggerMoleInterval,
      gameBiggerMoleAppearance: data.gameBiggerMoleAppearance,
      gameBiggerMode: data.gameBiggerMode,
      gameBiggerLengthTrial: data.gameBiggerLengthTrial,
      gameBiggerLengthTime: data.gameBiggerLengthTime,
      gameBiggerHoles: data.gameBiggerHoles,
      gameBiggerHolesTop: data.gameBiggerHolesTop,
      gameBiggerHolesBottom: data.gameBiggerHolesBottom,
      gameBiggerCongruentTrials: data.gameBiggerCongruentTrials,
      participantID: data.participantID,
      projectDescriptionPage: data.projectDescriptionPage,
      projectDemographicInfo: data.projectDemographicInfo,
      projectInstituteLogo: data.projectInstituteLogo,
      projectAccessData: data.projectAccessData,
      dataAgree: data.dataAgree,
      projectSubmission: data.projectSubmission,
      submissionNotes: data.submissionNotes,
      date: data.date,
    };
    const aggregateData = await db.create(preData);
    // console.log(aggregateData);

    return res.status(200).json({
      success: true,
      message: "Successfully uploaded data",
      data: aggregateData,
    });
  } catch (e) {
    logger.debug("@@@@@@@@@@@@", e);
    console.log(e);
    return res.status(500).json({
      success: false,
      message: e.message,
    });
  }
});

function returnError(res, messageBody) {
  return res.status(400).json({
    success: false,
    message: messageBody,
  });
}

function checkUserHasAccess(access, username) {
  return access.split(",").includes(username);
}

router.post("/project-access", async (req, res) => {
  if (!req.body.username || !req.body.projectId) {
    return returnError(res, "Username or project ID missing");
  }

  // Check if valid project id
  const existingProject = await braintaggerResearcherProjects.findOne({
    where: {
      id: req.body.projectId,
    },
  });
  if (!existingProject) {
    return returnError(res, "Project does not exist");
  }

  // Check if user is valid
  const existingUser = await braintaggerResearcherUsers.findOne({
    where: {
      username: req.body.username,
    },
  });
  if (!existingUser) {
    return returnError(res, "User does not exist");
  }

  // Check if user already have access
  if (
    checkUserHasAccess(existingProject.owner, existingUser.username) ||
    checkUserHasAccess(existingProject.coOwner, existingUser.username) ||
    checkUserHasAccess(existingProject.admin, existingUser.username) ||
    checkUserHasAccess(existingProject.viewer, existingUser.username)
  ) {
    return returnError(res, "User already has the access");
  }

  // Set the access
  switch (req.body.accessType) {
    case "owner":
      existingProject.owner += existingProject.owner
        ? `,${existingUser.username}`
        : existingUser.username;
      break;
    case "coOwner":
      existingProject.coOwner += existingProject.coOwner
        ? `,${existingUser.username}`
        : existingUser.username;
      break;
    case "admin":
      existingProject.admin += existingProject.admin
        ? `,${existingUser.username}`
        : existingUser.username;
      break;
    case "viewer":
      existingProject.viewer += existingProject.viewer
        ? `,${existingUser.username}`
        : existingUser.username;
      break;
    default:
      return returnError(
        res,
        "Access type can only be 'owner' or 'coOwner' or 'admin' or 'viewer'"
      );
  }

  existingProject.save();
  return res.status(200).json({
    success: true,
    message: "Add access successfully",
  });
});

router.post(
  "/signup",
  celebrate({
    body: SignupEditValidation.braintagger_researcher_platform_user_POST_schema,
  }),
  async function (req, res) {
    const reqFields = [req.body.email, req.body.username, req.body.password, req.body.first_name, req.body.last_name];
    
    if (reqFields.every((field)=>{field})) {
      return errors_list.signup_requirements_are_missing(res);
    }

    // const strongRegex = new RegExp(process.env.STRONG_REGEX);
    // if (!strongRegex.test(req.body.password)) {
    //   return errors_list.password_too_weak(res);
    // }

    const existingUser = await braintaggerResearcherUsers.findOne({
      where: {
        username: req.body.username,
      },
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username already exsits",
      });
    }

    if (req.body.email) {
      const existingEmail = await braintaggerResearcherUsers.findAll({
        where: {
          email: req.body.email,
        },
      });
      console.log(existingEmail);
      if (existingEmail.length != 0) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const newUser = helper.encryptUserPassword(req.body.password);
    try {
      const user = await braintaggerResearcherUsers.create({
        username: req.body.username,
        salt: newUser.salt,
        saltedHash: newUser.saltedHash,
        email: req.body.email || null,
        first_name: req.body.first_name,
        middle_name: req.body.middle_name,
        last_name: req.body.last_name,
        job_title: req.body.job_title,
        organization: req.body.organization,
      });
      let codes = [];
      for (let i = 0; i < 5; i++) {
        codes[i] = {
          status: "Unused",
        };
      }
      return res.status(201).json({
        success: true,
        message: "User created successfully",
        id: user.id,
        username: user.username,
      });
    } catch (error) {
      console.log(error);
      return errors_list.general(res, error);
    }
  }
);

router.post("/login", async function (req, res) {
  console.log(req.body);
  if (!req.body.email) {
    return res.status(400).json({
      success: false,
      message: "Email is missing from request",
    });
  }
  if (!req.body.password) {
    return res.status(400).json({
      success: false,
      message: "Password is missing from request",
    });
  }

  try {
    let user;
    // if (!req.body.username.toString().includes("@")) {
    //   user = await braintaggerResearcherUsers.findOne({
    //     where: { username: req.body.username },
    //     attributes: { exclude: ["createdAt", "updatedAt"] },
    //   });
    // } else {
      user = await braintaggerResearcherUsers.findOne({
        where: { email: req.body.email },
        attributes: { exclude: ["createdAt", "updatedAt"] },
      });
    // }
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User does not exist in database",
      });
    }
    if (!helper.checkPassword(user, req.body.password)) {
      return res.status(401).json({
        success: false,
        message: "Username/Email and password do not match",
      });
    } else {
      const EXPIRATION_TIME_TOKEN = 60 * 60 * 100;
      const token = jwt.sign(
        {
          email: user.email,
          username: user.username,
          userId: user.id,
        },
        process.env.JWT_KEY,
        { expiresIn: EXPIRATION_TIME_TOKEN }
      );
      console.log(token);
      user["salt"] = "";
      user["saltedHash"] = "";

      return res.status(200).json({
        success: true,
        token: token,
        expiresInSeconds: EXPIRATION_TIME_TOKEN,
        user: user,
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.post('/logout',
     function (req, res) {
    logout.logout(req, res, braintaggerResearcherUsers);
});

module.exports = router;
