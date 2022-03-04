/**
 * This file contains methods for updating participant mole duration. Mainly used for LTC and HAM right now.
 */
const participant_mole_duration_ltc = require("../../sql/src/models/cognitive_centivizer_research/studies/ltc/participantMoleDurationLtc");
const participant_mole_duration_ham = require("../../sql/src/models/cognitive_centivizer_research/studies/ham/participantMoleDurationHam");


/**
 * Retrieves the mole duration data from participantMoleDuration table
 * @param {String} participant Participant id
 * @param {String} studyId Study id 
 * @param {String | undefined} LTCName The LTC name (only for ltc)
 * @param {String | undefined} tabletID The tablet ID (only for ltc)
 * @returns The data object that contains the mole duration for each game stored in the database
 */
const getMoleDuration = async (participant, studyId , LTCName, tabletID) => {

  // LTC
  if (studyId === "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") {
    let data = await participant_mole_duration_ltc.findOne({ where: {
      participantNumber: participant,
      studyId,
      LTCName,
      tabletID
    }});

    if (!data) {
      const defaultQuick = 1800;

      data = await participant_mole_duration_ltc.create({
        participantNumber: participant,
        studyId: studyId,
        LTCName: LTCName,
        tabletID: tabletID,
        TagMeQuick: defaultQuick,
        TagMeWhere: defaultQuick,
        TagMeOnly: defaultQuick + 200,
        TagMeAgainEasy: defaultQuick + 500,
        TagMeAgainMedium: defaultQuick + 500,
      });
    }
    return data;
  } else if (studyId === "098fd764-9c50-464e-adb8-e197314ed7c2") {
    // HAM
    let data = await participant_mole_duration_ham.findOne({ where: {
      participantNumber: participant,
      studyId
    }});

    if (!data) {
      const defaultQuick = 1500;

      data = await participant_mole_duration_ham.create({
        participantNumber: participant,
        studyId: studyId,
        TagMeQuick: defaultQuick,
        TagMeWhere: defaultQuick,
        TagMeOnly: defaultQuick + 200,
        TagMeAgainEasy: defaultQuick + 500,
        TagMeAgainMedium: defaultQuick + 500,
      })
    }

    return data;

  } else {
    throw Error("Invalid name of cognitive centivizer");
  }
};


/**
 * Updates the mole duration for the given name in participantMoleDuration table.
 * @param {String} participant The participant number 
 * @param {String} studyId The study id
 * @param {String} gameName The game name
 * @param {number} duration The mole duration for the game
 * @param {string} LTCName The LTC name (only for ltc)
 * @param {string} tabletID The tablet ID (only for ltc)
 */
const postMoleDuration = async(participant, studyId, gameName, duration, LTCName, tabletID) => {

  let moleDurationData;

  // LTC
  if (studyId === "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") {
    moleDurationData = await participant_mole_duration_ltc.findOne({ where: { 
      participantNumber: participant,
      studyId,
      LTCName,
      tabletID
    }});
  } else if (studyId === "098fd764-9c50-464e-adb8-e197314ed7c2") {
    moleDurationData = await participant_mole_duration_ham.findOne({ where: {
      participantNumber: participant,
      studyId
    }});
  } else {
    throw Error("Invalid name of cognitive centivizer");
  }

  // Update other mole duration, for LTC all games mole duration depend on TagMeQuick
  // So we will only post the mole duration for TagMeQuick
  if (gameName === 'TagMeQuick') {
    moleDurationData['TagMeWhere'] = duration;
    moleDurationData['TagMeOnly'] = duration + 200;
    moleDurationData['TagMeAgainEasy'] = duration + 500;
    moleDurationData['TagMeAgainMedium'] = duration + 500;
  }

  moleDurationData[gameName] = duration;
  moleDurationData.save();
}

exports.getMoleDuration = getMoleDuration;
exports.postMoleDuration = postMoleDuration;
