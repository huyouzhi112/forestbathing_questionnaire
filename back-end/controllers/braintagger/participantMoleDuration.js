/**
 * This file contains methods for updating participant mole duration. Mainly used for LTC right now
 */
const participant_mole_duration = require("../../sql/src/models/cognitive_centivizer_research/participantMoleDuration");


/**
 * Retrieves the mole duration data from participantMoleDuration table
 * @param {String} participant Participant id
 * @param {String} studyId Study id 
 * @returns The data object that contains the mole duration for each game stored in the database
 */
const getMoleDuration = async (participant, studyId) => {
  let data = await participant_mole_duration.findOne({where: {
    participantNumber: participant, studyId: studyId
  }})
  if (data) {
    const returnData = data.dataValues;
    delete returnData.createdAt;
    delete returnData.updatedAt;
    delete returnData.participantNumber;
    delete returnData.sessionNumber;
    delete returnData.studyId
    // console.log(data);
  } else {
    let defaultQuick;
    // LTC
    if (studyId === "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") {
      console.log("LTC");
      defaultQuick = 1800;
    } else if (studyId === "098fd764-9c50-464e-adb8-e197314ed7c2") {
      console.log("HAM");
      defaultQuick = 1500;
    } else {
      // won't reach here
      defaultQuick = 1500;
    }
    data = await participant_mole_duration.create({
      participantNumber: participant,
      studyId: studyId,
      TagMeQuick: defaultQuick,
      TagMeWhere: defaultQuick,
      TagMeOnly: defaultQuick + 200,
      TagMeAgainEasy: defaultQuick + 500,
      TagMeAgainMedium: defaultQuick + 500,
    });
  }
  return data;
};


/**
 * Updates the mole duration for the given name in participantMoleDuration table.
 * @param {String} participant The participant number 
 * @param {String} studyId The study id
 * @param {String} gameName The game name
 * @param {number} duration The mole duration for the game
 */
const postMoleDuration = async(participant, studyId, gameName, duration) => {
  const moleDurationData = await participant_mole_duration.findOne({ where: {participantNumber: participant, studyId: studyId}});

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
