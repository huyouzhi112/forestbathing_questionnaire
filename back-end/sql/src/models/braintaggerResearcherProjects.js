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
  // Project Information
  projectName: Sequelize.STRING,
  projectResearchLocation: Sequelize.STRING,
  projectResearchPurpose: Sequelize.STRING,
  // Project Timeline
  projectStartDate: Sequelize.STRING,
  projectEndDate: Sequelize.STRING,
  // Privacy Settings
  projectVisibility: Sequelize.STRING,
  projectEmailVisibility: Sequelize.STRING,
  // ----- Members Page ------
  creatorId: Sequelize.STRING,
  inviteMembers: Sequelize.STRING,
  inviteMemberEmail: Sequelize.STRING,
  inviteMembersAccountType: Sequelize.STRING,
  // ----- Game Design Page ------
  // Initial Setup
  projectLanguage: Sequelize.STRING,
  projectOnlineOffline: Sequelize.STRING,
  randomGameOrder: Sequelize.STRING,
  games: Sequelize.STRING,
  // Game Customization
  // Game Setup Questions
  tagMeGameParams: Sequelize.STRING,
  participantAgeMin: Sequelize.STRING,
  participantAgeMax: Sequelize.STRING,
  participantCognitiveDecline: Sequelize.STRING,
  gameDifficulty: Sequelize.STRING,
  sysRec: Sequelize.STRING, // figure out if we need this
  // Game Parameters
  gameQuick: Sequelize.STRING,
  gameOnly: Sequelize.STRING,
  gameAgainEasy: Sequelize.STRING,
  gameAgainMedium: Sequelize.STRING,
  gameAgainHard: Sequelize.STRING,
  gameSwitch: Sequelize.STRING,
  gameWhere: Sequelize.STRING,
  gameSame: Sequelize.STRING,
  gameBigger: Sequelize.STRING,
// Experiment Process
  participantID: Sequelize.STRING,
  projectDescriptionPage: Sequelize.STRING,
  projectDemographicInfo: Sequelize.STRING,
  projectInstituteLogo: Sequelize.STRING,
  // Data
  projectAccessData: Sequelize.STRING,
  dataAgree: Sequelize.STRING,
  // Review and submit
  projectSubmission: Sequelize.STRING,
  submissionNotes: Sequelize.STRING,
  date: Sequelize.DATE,
  // owner: {
  //   type: Sequelize.STRING,
  //   defaultValue: "",
  // },
  // coOwner: {
  //   type: Sequelize.STRING,
  //   defaultValue: "",
  // },
  // admin: {
  //   type: Sequelize.STRING,
  //   defaultValue: "",
  // },
  // viewer: {
  //   type: Sequelize.STRING,
  //   defaultValue: "",
  // },
});
