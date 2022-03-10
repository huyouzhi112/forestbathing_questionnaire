/**
 * The getGameState and setGameState is currently not used since the original design of LTC was changed (i.e. unlock the game one by one and hide all locked games.)
 * The logic is implemented here but not sure if we will need it in the future.
 * 
 */
// const participant_game_state = require("../../sql/src/models/cognitive_centivizer_research/participantGameState");
// const participant_mole_duration = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/participantMoleDurationLtc');
// const moleDurationController = require('./participantMoleDuration');

const ltc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/braintagger_ltcs.js');
const ltcTablets = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/braintagger_ltc_tablets.js');
// /**
//  * Get the game state for LTC version only
//  * The order of the game will be the same as for the games list
//  * Unlock TAG-ME Quick, lock all other games, hidden TAG-ME Again Medium
//  */
//  async function getGameState(participant, studyId, games) {
//   let returnData;
//   const pgs = await participant_game_state.findOne({ where: {participantNumber: participant, studyId: studyId}});

//   if (pgs === undefined || pgs === null) {
//     // Check to see that the games are found in the table
//     if (!games.every(game => game in participant_game_state.rawAttributes)) {
//       return res.status(400).json({
//           success: false,
//           message: "Some of the games are not found in the participant_game_state table"
//       });
//     };
//     const user = await participant_game_state.create( { participantNumber: participant, studyId: studyId, TagMeQuick: 1, TagMeAgainMedium: -1, order: JSON.stringify(games) });
//     returnData = user.dataValues;
//     await participant_mole_duration.create({ participantNumber: participant, studyId: studyId});
//   } else {
//     returnData = pgs.dataValues; 
//   }

//   delete returnData.createdAt;
//   delete returnData.updatedAt;
//   return returnData;
// }


// /**
//  * Updates the mole duration and update the game state.
//  * @param {String} participant The participant number 
//  * @param {String} studyId The study id 
//  * @param {String} gameName The name of the game
//  * @param {List[object]} trials The data of each trail
//  * @param {number} moleDuration The last mole duration of the game
//  * @returns 
//  */
// async function setGameState(participant, studyId, gameName, trials, moleDuration) {
//   const pgs = await participant_game_state.findOne({ where: {
//     participantNumber: participant,
//     studyId: studyId
//   }});
//   if (pgs === null || pgs.length === 0) {
//     return true;
//   }

//   moleDurationController.postMoleDuration(participant, studyId, gameName, moleDuration);

//   if (gameName === 'TagMeAgainEasy') {
    
//     // Check if we need to unlock the game or not
//     if (pgs['TagMeAgainMedium'] < 0) {
//       let match = 0;
//       let mismatch = 0;
  
//       trials.forEach(trial => {
//         if (trial.interactionType === 'false alarm') {
//           mismatch += 1
//         } else if (trial.interactionType === 'correct hit') {
//           match += 1
//         }
//       });

//       // Unlock TagMeAgainMedium
//       if (match >= 5 && mismatch <= 5) {
//         pgs['TagMeAgainMedium'] = 1;
//         pgs.save();
//       }
//     }
//   } else if (gameName === 'TagMeQuick') {
//     // if other game is unlock
//     if (pgs['TagMeWhere'] !== 1) {
//       // Unlock all the games except for TagMeAgainMedium
//       pgs['TagMeWhere'] = 1;
//       pgs['TagMeOnly'] = 1;
//       pgs['TagMeAgainEasy'] = 1;
//       pgs.save();
//     }
//   }
//   return true;
// }


// exports.getGameState = getGameState;
// exports.setGameState = setGameState;


/**
 * Get the list of long-term care homes currently serviced
 */
 async function getLTCs() {
  const ltcs = await ltc.findAll();
  let names = ltcs.map(row => row.dataValues.name);
  return names
}
exports.getLTCs = getLTCs;

/**
 * Create an ltc with the given name
 */
async function createLTC(ltcName) {
  const newLTC = await ltc.create({name: ltcName});
  return newLTC
}
exports.createLTC = createLTC;


/**
 * Get the list of tablet IDs of a long-term care home.
 * @param {string} ltcName The name of the ltc home.
 */
 async function getTabletIds(ltcName) {
  const tablets = await ltcTablets.findAll({
      where: {
        name: ltcName
      }
    });
  let tabletIds = tablets.map(row => row.dataValues.tabletId);
  return tabletIds
}
exports.getTabletIds = getTabletIds;

/**
 * Get the list of all tablet IDs for all long-term care homes.
 */
 async function getAllTabletIds() {
  const tablets = await ltcTablets.findAll();
  let tabletIds = tablets.map(row => {return {"ltcName": row.dataValues.name,'tabletId': row.dataValues.tabletId }});
  return tabletIds
}
exports.getAllTabletIds = getAllTabletIds;

/**
 * Create a tablet for the given ltc and id.
 * @param {string} ltcName 
 * @param {string} tabletId If null, generates
 * @returns 
 */
 async function createTablet(ltcName, tabletId = null) {
  if(tabletId === null) {
    tabletId = getNextTabletID();
  }
  const tablet = await ltcTablets.create({'tabletId': tabletId, name: ltcName});
  return tablet;
}
exports.createTablet = createTablet;

/**
 * Get the next tablet id based on current ids.
 */
 async function getNextTabletID() {
  const tabletID = await ltcTablets.max('tabletID');
  let num = parseInt(tabletID) + 1;
  return num;
}
exports.getNextTabletID = getNextTabletID;


