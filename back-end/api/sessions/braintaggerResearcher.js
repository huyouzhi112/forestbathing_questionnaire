"use strict";

const express = require("express");
const router = express.Router();
const logger = require("../../logger");
// Connect to database
// helper function
const helper = require("../../functions/helper");
const getIpAddress = require("../../controllers/getIPaddress");
const braintaggerResearcherProjects = require("../../sql/src/models/braintagger_researcher_platform/braintaggerResearcherProjects");
const { celebrate } = require('celebrate');
const SignupEditValidation = require('../../request-schemas/accounts/signup_edit');
const { createUser } = require('../user');
const braintaggerResearcherUser = require('../../sql/src/models/braintagger_researcher_platform/braintaggerResearcherUser');
const errors_list = require('../../controllers/errors');
const braintaggerResearcherProjectAccess = require('../../sql/src/models/braintagger_researcher_platform/braintaggerResearcherProjectAccess');

router.post("/", async function (req, res) {
  logger.debug("POST /");
  logger.debug(req);
  try {
    let data = req.body;
    let DB = braintaggerResearcherProjects;
    let preData = {
      projectName: data.projectName,
      projectResearchLocation: data.projectResearchLocation,
      projectResearchPurpose: data.projectResearchPurpose,
      projectStartDate: data.projectStartDate,
      projectEndDate: data.projectEndDate,
      projectVisibility: data.projectVisibility,
      projectEmailVisibility: data.projectEmailVisibility,
      projectLanguage: data.projectLanguage,
      projectOnlineOffline: data.projectOnlineOffline,
      projectTagMeGames: data.projectTagMeGames,
      participantAgeMin: data.participantAgeMin,
      participantAgeMax: data.participantAgeMax,
      participantCognitiveDecline: data.participantCognitiveDecline,
      gameDifficulty: data.gameDifficulty,
      tagMeGameParams: data.tagMeGameParams,
      participantID: data.participantID,
      projectDescriptionPage: data.projectDescriptionPage,
      projectDemographicInfo: data.projectDemographicInfo,
      projectInstituteLogo: data.projectInstituteLogo,
      date: data.date,
    };
    const aggregateData = await DB.create(preData);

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
const sequelize = require("../../sql/database/connection");

// Post the data for creating the account
/**
 * Route to sign up an account for the Brain Tagger Researcher User
 */
router.post('/signup',
  celebrate({ body: SignupEditValidation.braintagger_researcher_platform_user_POST_schema}),
  async (req, res) => {
    const newUserRes = await createUser(req, res);
    if (typeof newUserRes === "string") {
      
      try {
        const newBRUser = await braintaggerResearcherUser.create({
          userId: newUserRes,
          jobTitle: req.body.jobTitle,
          organization: req.body.organization
        });
        return res.status(200).json({
          success: true,
          message: 'account created'
        });
      } catch(error) {
        return errors_list.general(res, error);
      }
    } else {
      return newUserRes
    }
  }
);

/**
 * Route for add access of a user to a project
 */
router.post('/project-access', async (req, res) => {
  if (!req.body.userId || !req.body.projectId) {
    return errors_list.user_id_or_project_id_missing(res);
  }

  const userAlreadyHasAccess = await braintaggerResearcherProjectAccess.findOne({
    where: {
      'userId': req.body.userId,
      'projectId': req.body.projectId
    }
  });
  if (userAlreadyHasAccess) {
    return res.status(400).json({
      success: false,
      message: `The user with id ${req.body.userId} already has the access to the project ${req.body.projectId}`
    })
  } 
  
  const userExist = await braintaggerResearcherUser.findOne({
    where: {
      'userId': req.body.userId
    }
  });

  if (!userExist) { 
    return res.status(400).json({
      success: false,
      message: `The user with id ${req.body.userId} has not registered as a BrainTagger Research Platform user yet`
    });
  }

  const projectExist = await braintaggerResearcherProjects.findOne({
    where: {
      'id': req.body.projectId
    }
  });

  if (!projectExist) {
    return errors_list.invalid_project_id(res);   
  }

  // Valid here, we should give access
  try {
    const newProjectAccess = await braintaggerResearcherProjectAccess.create({
      userId: req.body.userId,
      projectId: req.body.projectId,
      accessType: req.body.accessType,
      invitationStatus: req.body.invitationStatus,
      permissionEditProject: req.body.permissionEditProject,
      permissionEditGameConfig: req.body.permissionEditGameConfig,
      permissionMemberManagement: req.body.permissionMemberManagement
    });
    return res.status(200).json({
      success: true,
      message: `Add project access with project id ${req.body.projectId} to user with id ${req.body.userId}`
    });
  } catch (err) {
    return errors_list.general(res, err);
  }

})

module.exports = router;
