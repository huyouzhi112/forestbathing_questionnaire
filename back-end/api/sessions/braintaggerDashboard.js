"use strict";

const express = require('express');
const router = express.Router();
const { getUserData, getScoreData } = require('../../controllers/braintagger/dashboardController');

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
router.get('/game-score-data/:gameName', async (req, res) => {
  const {
    gameName
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: await getScoreData(gameName)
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