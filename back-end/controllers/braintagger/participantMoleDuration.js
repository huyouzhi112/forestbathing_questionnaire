/**
 * This file contains methods for updating participant mole duration. Mainly used for LTC right now
 */
const participant_game_state = require("../../sql/src/models/cognitive_centivizer_research/participantGameState");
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
    // Unlock all the games
    if (moleDurationData[gameName] === null) {
      const pgs = await participant_game_state.findOne({ where: {participantNumber: participant, studyId: studyId}});
      if (pgs) {
        pgs['TagMeWhere'] = 1;
        pgs['TagMeOnly'] = 1;
        pgs['TagMeAgainEasy'] = 1;
        pgs['TagMeAgainMedium'] = 1;
        pgs.save();  
      } else {
        console.log('No user found');
      }

    };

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
