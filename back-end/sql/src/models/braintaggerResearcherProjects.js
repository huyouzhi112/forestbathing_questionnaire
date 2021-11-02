"use strict";

const Sequelize = require("sequelize");
const sequelize = require("../../database/connection");

module.exports = sequelize.define("braintaggerResearcherProjects", {
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
  projectName: Sequelize.STRING,
  projectResearchLocation: Sequelize.STRING,
  projectResearchPurpose: Sequelize.STRING,
  projectStartDate: Sequelize.STRING,
  projectEndDate: Sequelize.STRING,
  projectVisibility: Sequelize.STRING,
  projectEmailVisibility: Sequelize.STRING,
  projectLanguage: Sequelize.STRING,
  projectOnlineOffline: Sequelize.STRING,
  projectTagMeGames: Sequelize.STRING,
  participantAgeMin: Sequelize.STRING,
  participantAgeMax: Sequelize.STRING,
  participantCognitiveDecline: Sequelize.STRING,
  gameDifficulty: Sequelize.STRING,
  tagMeGameParams: Sequelize.STRING,
  participantID: Sequelize.STRING,
  projectDescriptionPage: Sequelize.STRING,
  projectDemographicInfo: Sequelize.STRING,
  projectInstituteLogo: Sequelize.STRING,
  date: Sequelize.DATE,
  owner: {
    type: Sequelize.STRING,
    defaultValue: ""
  },
  coOwner: {
    type: Sequelize.STRING,
    defaultValue: ""
  },
  admin: {
    type: Sequelize.STRING,
    defaultValue: ""
  },
  viewer: {
    type: Sequelize.STRING,
    defaultValue: ""
  }
});
