"use strict";

const express = require('express');
const router = express.Router();
const { getUserData, getScoreData, getAccuracyAndReactionTimeData } = require('../../controllers/braintagger/dashboardController');

// TODO: when authentication is done, add authentication middleware

/**
 * Get the game data
 */
router.get('/user-game-data/:participantNumber', async (req, res) => {
  const {
    participantNumber
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getUserData(participantNumber),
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
router.get('/game-score-data/:participantNumber/:gameName', async (req, res) => {
  const {
    gameName,
    participantNumber
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getScoreData(gameName, participantNumber)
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
router.get('/game-accuracy-reaction-data/:gameName', async (req, res) => {
  const {
    gameName
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getAccuracyAndReactionTimeData(gameName)
    })
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    })
  }
})

module.exports = router;