// This is used for BrainTagger Dashboard fetching the nessary data (currently all used for LTC)

"use strict";

const express = require('express');
const router = express.Router();
const { getUserData, getScoreData, getAccuracyAndReactionTimeData, getLTCHomeNames, getLTCHomeParticipantNumbers, getLTCInfo } = require('../../controllers/braintagger/dashboardController');

// TODO: when authentication is done, add authentication middleware

/**
 * Get the game data
 */
router.get('/user-game-data/:ltcName/:tabletId/:participantNumber', async (req, res) => {
  const {
    participantNumber,
    ltcName,
    tabletId
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getUserData(ltcName, tabletId, participantNumber),
    })
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    });
  }
});


/**
 * Get score data
 */
router.get('/game-score-data/:ltcName/:tabletId/:participantNumber/:gameName', async (req, res) => {
  const {
    ltcName,
    tabletId,
    gameName,
    participantNumber
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getScoreData(ltcName, tabletId, gameName, participantNumber)
    })
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    })
  }
})

/**
 * Get accuracy and reaction time
 */
router.get('/game-accuracy-reaction-data/:ltcName/:tabletId/:gameName', async (req, res) => {
  const {
    ltcName,
    tabletId,
    gameName
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getAccuracyAndReactionTimeData(ltcName, tabletId, gameName)
    })
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    })
  }
})

/**
 * Get all the LTC name, tablet ids, and participant number info
 */
router.get('/ltc-info', async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: await getLTCInfo()
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    });
  }
});


// /**
//  * Get all the participant number with given LTC home name
//  */
// router.get('/participant-numbers/:ltcName', async (req, res) => {
//   const { 
//     ltcName
//   } = req.params;
//   try {
//     return res.status(200).json({
//       success: true,
//       data: await getLTCHomeParticipantNumbers(ltcName)
//     });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({
//       success: false,
//       message: "Interior Server Error"
//     });
//   }
// });


module.exports = router;