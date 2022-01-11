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
  // TAG-ME Quick
  gameQuickMoleInterval: Sequelize.STRING,
  gameQuickMoleAppearance: Sequelize.STRING,
  gameQuickMode: Sequelize.STRING,
  gameQuickLengthTrial: Sequelize.STRING,
  gameQuickLengthTime: Sequelize.STRING,
  gameQuickHoles: Sequelize.STRING,
  gameQuickHolesTop: Sequelize.STRING,
  gameQuickHolesBottom: Sequelize.STRING,
  // TAG-ME Only
  gameOnlyMoleInterval: Sequelize.STRING,
  gameOnlyMoleAppearance: Sequelize.STRING,
  gameOnlyMode: Sequelize.STRING,
  gameOnlyLengthTrial: Sequelize.STRING,
  gameOnlyLengthTime: Sequelize.STRING,
  gameOnlyDistractors: Sequelize.STRING,
  gameOnlyHoles: Sequelize.STRING,
  gameOnlyHolesTop: Sequelize.STRING,
  gameOnlyHolesBottom: Sequelize.STRING,
  // TAG-ME Again easy
  gameAgainEasyMoleInterval: Sequelize.STRING,
  gameAgainEasyMoleAppearance: Sequelize.STRING,
  gameAgainEasyMode: Sequelize.STRING,
  gameAgainEasyLengthTrial: Sequelize.STRING,
  gameAgainEasyLengthTime: Sequelize.STRING,
  gameAgainEasyTargets: Sequelize.STRING,
  gameAgainEasyHoles: Sequelize.STRING,
  gameAgainEasyHolesTop: Sequelize.STRING,
  gameAgainEasyHolesBottom: Sequelize.STRING,
  // TAG-ME Again medium
  gameAgainMediumMoleInterval: Sequelize.STRING,
  gameAgainMediumMoleAppearance: Sequelize.STRING,
  gameAgainMediumMode: Sequelize.STRING,
  gameAgainMediumLengthTrial: Sequelize.STRING,
  gameAgainMediumLengthTime: Sequelize.STRING,
  gameAgainMediumTargets: Sequelize.STRING,
  gameAgainMediumHoles: Sequelize.STRING,
  gameAgainMediumHolesTop: Sequelize.STRING,
  gameAgainMediumHolesBottom: Sequelize.STRING,
  // TAG-ME Switch
  gameSwitchMoleInterval: Sequelize.STRING,
  gameSwitchMoleAppearance: Sequelize.STRING,
  gameSwitchMode: Sequelize.STRING,
  gameSwitchLengthTrial: Sequelize.STRING,
  gameSwitchLengthTime: Sequelize.STRING,
  gameSwitchHoles: Sequelize.STRING,
  gameSwitchHolesTop: Sequelize.STRING,
  gameSwitchHolesBottom: Sequelize.STRING,
  gameSwitchRules: Sequelize.STRING,
  // TAG-ME Where
  gameWhereMoleInterval: Sequelize.STRING,
  gameWhereMoleAppearance: Sequelize.STRING,
  gameWhereMode: Sequelize.STRING,
  gameWhereLengthTrial: Sequelize.STRING,
  gameWhereLengthTime: Sequelize.STRING,
  gameWhereHoles: Sequelize.STRING,
  gameWhereHolesTop: Sequelize.STRING,
  gameWhereHolesBottom: Sequelize.STRING,
  gameWhereValidTrials: Sequelize.STRING,
  // TAG-ME Same
  gameSameMoleInterval: Sequelize.STRING,
  gameSameMoleAppearance: Sequelize.STRING,
  gameSameMode: Sequelize.STRING,
  gameSameLengthTrial: Sequelize.STRING,
  gameSameLengthTime: Sequelize.STRING,
  gameSameHoles: Sequelize.STRING,
  gameSameHolesTop: Sequelize.STRING,
  gameSameHolesBottom: Sequelize.STRING,
  // TAG-ME Bigger
  gameBiggerMoleInterval: Sequelize.STRING,
  gameBiggerMoleAppearance: Sequelize.STRING,
  gameBiggerMode: Sequelize.STRING,
  gameBiggerLengthTrial: Sequelize.STRING,
  gameBiggerLengthTime: Sequelize.STRING,
  gameBiggerHoles: Sequelize.STRING,
  gameBiggerHolesTop: Sequelize.STRING,
  gameBiggerHolesBottom: Sequelize.STRING,
  gameBiggerCongruentTrials: Sequelize.STRING,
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
