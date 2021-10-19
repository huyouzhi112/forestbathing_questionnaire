"use strict";

const express = require("express");
const router = express.Router();
const logger = require("../../logger");
// Connect to database
// helper function
const helper = require("../../functions/helper");
const getIpAddress = require("../../controllers/getIPaddress");
const braintaggerResearcherProjects = require("../../sql/src/models/braintaggerResearcherProjects");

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

module.exports = router;
