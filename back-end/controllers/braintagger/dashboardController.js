// This is used for BrainTagger Dashboard fetching the nessary data

const dbLtc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const dbLtcTrials = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
const dbHam = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham');
const dbHamTrials = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham_trials');
const dbHamUser = require("../../sql/src/models/cognitive_centivizer_research/hamUsers");
const { Sequelize, Op } = require('sequelize');
const sequelize = require('sequelize');
const tabletDb = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/braintagger_ltc_tablets');
const { getLTCs } = require('./ltcController');
const global = require('../globals');
const { getPremiumEndDate } = require("./hamController");



/**
 * Get the user related data
 * @param {string} user_type The user type
 * @param {string} participantNumber The participant number
 * @param {string | undefined} ltcName The LTC name
 * @param {string | undefined} tabletId The tablet Id
 * @returns Return a list of objects containing the game name, start time, end time, total trials and created at for the given participant
 */
const getUserData = async (user_type, ltcName, tabletId, participantNumber) => {
  
  const filterOptions = {
    participantNumber: participantNumber
  };
  let db;
  if (user_type === global.hamUser) {
    // HAM
    db = dbHam;
    // Get the date
    const endDate = (await getPremiumEndDate(participantNumber))[0]; // Since for ham, the participant number will be the user id
    if (endDate) {
       filterOptions.createdAt = {
          [Op.lte]: endDate
       }
    }
  } else {
    // LTC
    db = dbLtc;
    if (ltcName !== undefined) {
      filterOptions.ltcName = ltcName 
    }
    if (tabletId !== undefined) {
      filterOptions.tabletId = tabletId
    }
  }
  const userData = await db.findAll({
    where: filterOptions,
    attributes: ['name', 'startTime', 'endTime', 'createdAt', 'finalScore']
  });
  return userData
}

/**
 * Get the top 8 player data for the given gameName and also data with given participant number
 * @param {string} user_type The user type
 * @param {string} gameName The game name
 * @param {string} participantNumber The participant number
 * @param {string | undefined} ltcName The LTC name
 * @param {string | undefined} tabletId The tablet Id
 * @returns An object containing scoreData of top 8 players and userData for the data played by given participant number
 */
const getScoreData = async (user_type, ltcName, tabletId, gameName, participantNumber) => {

  let scoreData;
  // HAM
  if (user_type === global.hamUser) {
    // Get the date
    const endDate = (await getPremiumEndDate(participantNumber))[0];
    let filterOptions = { name: gameName};
    if (endDate) {
      filterOptions.createdAt = {
        [Op.lte]: endDate
      }
    }
    scoreData = await dbHam.findAll({
      where: filterOptions,
      attributes: [
        'userId',
        'hamUser.nick_name',
        'hamUser.first_name',
        [Sequelize.fn('max', Sequelize.col('finalScore')), 'finalScore'],
        // If we want their name
        // [Sequelize.fn('concat', Sequelize.col('hamUser.first_name'), ' ', Sequelize.col('hamUser.last_name')), 'name']
      ],
      group: ['userId'],
      order: [
        [sequelize.col('finalScore'), 'DESC']
      ],
      include: [{
        model: dbHamUser,
        attributes: []
      }],
      raw: true,
      nest: false
    });
    const returnUserData = scoreData.find(d => d.userId === participantNumber); // will be undefined if no such user
    const returnScoreData = scoreData.slice(0, Math.min(scoreData.length, 8));

    returnScoreData.forEach(d => {
      d.displayName = d.nick_name === null ? d.first_name : d.nick_name; // display on the screen
      if (d.userId !== participantNumber) {
        d.participantNumber = '';
      } else {
        d.participantNumber = d.userId;
      }
      delete d.first_name;
      delete d.nick_name;
      delete d.userId;
    })
    return {
      userData: returnUserData,
      scoreData: returnScoreData 
    }
  } else {
    // LTC
    const filterOptions = { name: gameName };
    if (ltcName !== undefined) {
      filterOptions.ltcName = ltcName 
    }
    if (tabletId !== undefined) {
      filterOptions.tabletId = tabletId
    }
    scoreData = await dbLtc.findAll({
      where: filterOptions,
      attributes: [
        'participantNumber',
        [Sequelize.fn('max', Sequelize.col('finalScore')), 'finalScore']
      ],
      group: ['participantNumber'],
      order: [
        [sequelize.col('finalScore'), 'DESC']
      ],
      raw: true
    });
    const returnUserData = scoreData.find(d => d.participantNumber === participantNumber); // will be undefined if no such user
    const returnScoreData = scoreData.slice(0, Math.min(scoreData.length, 8));
    returnScoreData.forEach(d => {
      d.displayName = d.participantNumber;
    })
    return {
      userData: returnUserData,
      scoreData: returnScoreData
    };
  }
}


/**
 * A helper function getting the data for accuracy and reactionTime with given trials data
 *  - accuracy = (correct hit + correct rejection) / (correct hit + correct rejection + false alarm + miss)
 *  - reaction time = median of reaction times for all trials
 * @param {List} data A list of objects with fields reactionTime, interactionType
 * @return An object with fields accuracy and reactionTime.
 */
const getAccuracyAndReactionTimeDataFromGame = (data) => {
  let numCorrect = 0;
  const reactionTimes = [];
  data.forEach(d => {
    if (d.interactionType === 'correct hit' || d.interactionType === 'correct rejection') {
      numCorrect ++;
    }
    if (d.interactionType === 'correct hit') {
      reactionTimes.push(d.reactionTime)
    }
  });
  reactionTimes.sort();
  // Do not include this person iff it has 
  if (reactionTimes.length > 0) {
    return {
      accuracy: numCorrect / data.length,
      reactionTime: reactionTimes.length === 0 ? 0 : reactionTimes[Math.floor(reactionTimes.length / 2)]
    }
  } else {
    return {
      accuracy: 0,
      reactionTime: -1
    }
  }

}


/**
 * Get all accuracy and reaction time data with given game name
 * @param {string} user_type The type of user
 * @param {string} gameName The name of a game
 * @param {string | undefined} ltcName The LTC name
 * @param {string | undefined} tabletId The tablet Id
 * @param {string} participantNumber The particpant number
 * @returns A list of objects with fields id, participantNumber, finalScore, reactionTime, and accuracy
 */
const getAccuracyAndReactionTimeData = async (user_type, ltcName, tabletId, gameName, participantNumber) => {

  const filterOptions = {
    name: gameName
  };
  let db;
  let dbTrials;
  if (user_type === global.hamUser) {
    // HAM
    db = dbHam;
    dbTrials = dbHamTrials;
    const endDate = (await getPremiumEndDate(participantNumber))[0];
    if (endDate) {
      filterOptions.createdAt = {
        [Op.lte]: endDate
      }
    }
  } else {
    // LTC
    db = dbLtc;
    dbTrials = dbLtcTrials;
    if (ltcName !== undefined) {
      filterOptions.ltcName = ltcName 
    }
    if (tabletId !== undefined) {
      filterOptions.tabletId = tabletId
    }
  }

  const gameData = await db.findAll({
    where: filterOptions,
    attributes: ['id', 'participantNumber', 'finalScore', 'createdAt']
  });

  const data = [];
  for (let i = 0; i < gameData.length; i ++) {
    const trialData = await dbTrials.findAll({
      where: {
        cognitiveCentivizerId: gameData[i].id,
      },
      attributes: ['reactionTime', 'interactionType']
    });
    data.push({
      participantNumber: user_type === global.hamUser && gameData[i].participantNumber !== participantNumber ? '' : gameData[i].participantNumber,
      finalScore: gameData[i].finalScore,
      createdAt: gameData[i].createdAt,
      ...getAccuracyAndReactionTimeDataFromGame(trialData)
    })
  }

  return data;
};


// /**
//  * Get all LTC home names
//  * @returns A list of strings represeting the LTC home names
//  */
// const getLTCHomeNames= async () => {
//   const nameData = await dbLtc.findAll({
//     attributes: [
//       [Sequelize.fn('DISTINCT', Sequelize.col('LTCName')), 'LTCName']
//     ]
//   });
//   // console.log('names', nameData);
//   const returnData = [];
//   nameData.forEach(d => {
//     returnData.push(d.LTCName);
//   })
//   return returnData;
// }

// /**
//  * Get all the participant numbers with given LTC home name
//  * @param {string} ltcName The LTC home name
//  * @returns A list of strings representing the participant numbers of this LTC home 
//  */
// const getLTCHomeParticipantNumbers = async (ltcName) => {
//   const participantData = await dbLtc.findAll({
//     where: {
//       LTCName: ltcName
//     },
//     attributes: [
//       [Sequelize.fn('DISTINCT', Sequelize.col('participantNumber')), 'participantNumber']
//     ]
//   });
//   const returnData = [];
//   participantData.forEach(d => {
//     returnData.push(d.participantNumber);
//   });
//   return returnData;
// };

/**
 * Get the LTC info
 * @returns An object mapping the LTCName to another object which contains 
 *   1. tabletIds: List[string] A list of tablet ids
 *   2. tabletData: List[object] A list of object which mapping the tablet id to a list of participant numbers
 */
const getLTCInfo = async () => {
  // Get LTC names
  const ltcNames = await getLTCs();
  // Get tablets
  const tablets = await tabletDb.findAll();
  const returnData = {};
  
  // Ensure return data contains all the avilable LTC name and tablet IDs
  ltcNames.forEach(n => {
    returnData[n] = {
      tabletIds: [],
      tabletData: {}
    };
  });
  tablets.forEach(t => {
    if (returnData[t.name] !== undefined) {
      returnData[t.name].tabletIds.push(t.tabletId);
      returnData[t.name].tabletData[t.tabletId] = [];     
    }
  });

  const ltcInfoData = await dbLtc.findAll({
    attributes: ['LTCName', 'tabletID', 'participantNumber'],
    where: {
      tabletID: {
        [Op.ne]: null
      }
    },
    group: ['LTCName', 'tabletID', 'participantNumber']
  });
  ltcInfoData.forEach(d => {

    // Only push data if we have the correct LTC name and tablet IDs
    if (returnData[d.LTCName] !== undefined && returnData[d.LTCName].tabletData[d.tabletID] !== undefined) {
      returnData[d.LTCName].tabletData[d.tabletID].push(d.participantNumber);
    }

    // // New data
    // if (returnData[d.LTCName] === undefined) {
    //   returnData[d.LTCName] = {
    //     tabletIds: [d.tabletID],
    //     tabletData: {
    //       [d.tabletID]: [d.participantNumber]
    //     }
    //   }
    // } else {
    //   // If not same id
    //   if (returnData[d.LTCName].tabletData[d.tabletID] === undefined) {
    //     returnData[d.LTCName].tabletData[d.tabletID] = [d.participantNumber]
    //     returnData[d.LTCName].tabletIds.push(d.tabletID)
    //   } else {
    //     returnData[d.LTCName].tabletData[d.tabletID].push(d.participantNumber);
    //   }
    // }
  });

  return returnData;
};


module.exports = { 
  getUserData,
  getScoreData,
  getAccuracyAndReactionTimeData,
  // getLTCHomeNames,
  // getLTCHomeParticipantNumbers,
  getLTCInfo
}