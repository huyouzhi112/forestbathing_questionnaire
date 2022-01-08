const dbLtc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const dbLtcTrials = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
const { Op, Sequelize } = require('sequelize');
const sequelize = require('sequelize');


/**
 * Get the user related data
 * @param {string} participantNumber The participant number
 * @returns Return a list of objects containing the game name, start time, end time, total trials and created at for the given participant
 */
const getUserData = async (participantNumber) => {
  const userData = await dbLtc.findAll({
    where: { 
      participantNumber: participantNumber,
    },
    attributes: ['name', 'startTime', 'endTime', 'createdAt']
  });
  // console.log(userData)
  return userData
}

/**
 * Get the top 8 player data for the given gameName and also data with given participant number
 * @param {string} gameName The game name
 * @param {string} participantNumber The participant number
 * @returns An object containing scoreData of top 8 players and userData for the data played by given participant number
 */
const getScoreData = async (gameName, participantNumber) => {
  const scoreData = await dbLtc.findAll({
    where: {
      name: gameName
    },
    attributes: [
      'participantNumber', 
      [Sequelize.fn('max', Sequelize.col('finalScore')), 'finalScore']
    ],
    group: ['participantNumber'],
    order: [
      [sequelize.col('finalScore'), 'DESC']
    ],

  });

  const returnData = {
    userData: scoreData.find(d => d.participantNumber === participantNumber), // will be undefined if no such user
    scoreData: scoreData.slice(0, Math.min(scoreData.length, 8))
  }
  // console.log(returnData);
  return returnData;
}

module.exports = { 
  getUserData,
  getScoreData
}