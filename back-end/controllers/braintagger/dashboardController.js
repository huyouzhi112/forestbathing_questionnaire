// This is used for BrainTagger Dashboard fetching the nessary data (currently all used for LTC)

const dbLtc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const dbLtcTrials = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
const { Sequelize } = require('sequelize');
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
    attributes: ['name', 'startTime', 'endTime', 'createdAt', 'finalScore']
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


/**
 * A helper function getting the data for accuracy and reactionTime with given trials data
 *  - accuracy = (correct hit + correct rejection) / (correct hit + correct rejection + false alarm + miss)
 *  - reaction time = median of reaction times for all trials
 * @param {List} data A list of objects with fields reactionTime, interactionType
 * @return An object with fields accuracy and reactionTime
 */
const getAccuracyAndReactionTimeDataFromGame = (data) => {
  let numCorrect = 0;
  const reactionTimes = [];
  data.forEach(d => {
    if (d.interactionType === 'correct hit' || d.interactionType === 'correct rejection') {
      numCorrect ++;
    }
    reactionTimes.push(d.reactionTime)
  });
  reactionTimes.sort();
  console.log(reactionTimes)
  return {
    accuracy: numCorrect / data.length,
    reactionTime: reactionTimes.length === 0 ? 0 : reactionTimes[Math.floor(reactionTimes.length / 2)]
  }
}


/**
 * Get all accuracy and reaction time data with given game name
 * @param {string} gameName The name of a game
 * @returns A list of objects with fields id, participantNumber, finalScore, reactionTime, and accuracy
 */
const getAccuracyAndReactionTimeData = async (gameName) => {
  const gameData = await dbLtc.findAll({
    where: {
      name: gameName
    },
    attributes: ['id', 'participantNumber', 'finalScore', 'createdAt']
  });

  const data = [];
  for (let i = 0; i < gameData.length; i ++) {
    const trialData = await dbLtcTrials.findAll({
      where: {
        cognitiveCentivizerId: gameData[i].id,
      },
      attributes: ['reactionTime', 'interactionType']
    });
    data.push({
      participantNumber: gameData[i].participantNumber,
      finalScore: gameData[i].finalScore,
      createdAt: gameData[i].createdAt,
      ...getAccuracyAndReactionTimeDataFromGame(trialData)
    })
  }

  return data;
};


/**
 * Get all LTC home names
 * @returns A list of strings represeting the LTC home names
 */
const getLTCHomeNames= async () => {
  const nameData = await dbLtc.findAll({
    attributes: [
      [Sequelize.fn('DISTINCT', Sequelize.col('LTCName')), 'LTCName']
    ]
  });
  // console.log('names', nameData);
  const returnData = [];
  nameData.forEach(d => {
    returnData.push(d.LTCName);
  })
  return returnData;
}

/**
 * Get all the participant numbers with given LTC home name
 * @param {string} ltcName The LTC home name
 * @returns A list of strings representing the participant numbers of this LTC home 
 */
const getLTCHomeParticipantNumbers = async (ltcName) => {
  const participantData = await dbLtc.findAll({
    where: {
      LTCName: ltcName
    },
    attributes: [
      [Sequelize.fn('DISTINCT', Sequelize.col('participantNumber')), 'participantNumber']
    ]
  });
  const returnData = [];
  participantData.forEach(d => {
    returnData.push(d.participantNumber);
  });
  return returnData;
};


module.exports = { 
  getUserData,
  getScoreData,
  getAccuracyAndReactionTimeData,
  getLTCHomeNames,
  getLTCHomeParticipantNumbers
}