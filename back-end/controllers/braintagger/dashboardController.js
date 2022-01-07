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
 * Get the data for the leaderboard
 * @param {string} gameName The game name
 * @returns Return a list of top 8 players with given game name
 */
const getScoreData = async (gameName) => {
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
    limit: 8
  });


  // console.log(scoreData);
  return scoreData
}

module.exports = { 
  getUserData,
  getScoreData
}