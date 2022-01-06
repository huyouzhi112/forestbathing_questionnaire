"use strict";

const express = require('express');
const router = express.Router();
const { getUserData } = require('../../controllers/braintagger/dashboardController');

/**
 * Get the game data
 */
router.get('/game-data/:participantNumber', async function (req, res) {

  const {
    participantNumber
  } = req.params;

  try {
    return res.status(200).json({
      success: true,
      data: {
        userData: await getUserData(participantNumber)
      }
    })
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    });
  }
});

module.exports = router;