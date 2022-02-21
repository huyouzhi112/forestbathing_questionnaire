"use strict";

const express = require('express');
const router = express.Router();
const logger = require('../../logger')
// Connect to database
// helper function
// const helper = require('../../functions/helper')
// const getIpAddress = require("../../controllers/getIPaddress")
const { UniqueConstraintError } = require("sequelize");

const participantGameState = require("../../controllers/braintagger/participantGameState.js")
const participantMoleDuration = require("../../controllers/braintagger/participantMoleDuration.js");

/**
 * Route that retrieves the mole duration data for all the game
 */
router.get('/braintagger/mole_duration/:pNum/:studyID', async (req, res) => {
  try {
    const {
      LTCName,
      tabletID
    } = req.query;
    let data = await participantMoleDuration.getMoleDuration(req.params.pNum, req.params.studyID, LTCName, tabletID);
    if (data) {
      return res.status(200).json({
        data: JSON.stringify(data.dataValues)
      });
    } else {
      const newErr = new Error("No mole duration found");
      newErr.code = 400;
      throw newErr;
    }
  } catch (err) {
    if(!err.code){
      err.code = 500;
    }
    logger.debug("Error: " + err.message)
    return res.status(err.code).json({
        success: false,
        message: err.message
    });
  }
});


/**
 * This route returns the participant's current game state so that forced games order may be enforced.
 * @name post/participantGameState
 * @param {string} path - Path added to this router's URL
 * @param {callback=getGameState} dataInserter - Express middleware.
 */
/*
const participant = req.body.participant, req.body.session, req.body.studyId,req.body.games,req.body.game;
*/
router.post('/braintagger/participant', async function (req, res) {
  try {
      let return_data = await participantGameState.getGameState(req.body.participant, req.body.session, req.body.studyId,req.body.games, req.body.game)

      return res.status(200).json({
          success: true,
          data: JSON.stringify(return_data)
      })
  } catch (err) {
      if(!err.code){
          err.code = 500;
      }
      logger.debug("Error: "+err.message)
      return res.status(err.code).json({
          success: false,
          message: err.message
      })
  }
})

const gameData = require("../../controllers/braintagger/studyData.js")
/**
 * Route records study data. It takes in a game's worth of data.
 * @name post/gameData
 * @param {string} path - Path added to this router's URL
 * @param {callback=recordGame} dataInserter - Express middleware.
 */
router.post('/braintagger', async function (req, res) {
    logger.debug("POST /braintagger")
    logger.debug(req)
    try {
        let aggregateData, trials = await gameData.recordGameData(req.body);
        return res.status(201).json({
            success: true,
            message: "Successfully uploaded data",
            aggregateData: aggregateData,
            trials: trials

        })
    } catch (err) {
        if (err instanceof UniqueConstraintError) {
            logger.debug("Duplicate data")
            return res.status(409).json({
                success: false,
                message: "Duplicate game data"
            })
        }else if(err.code){
            logger.debug("Error: "+err.message)
            return res.status(err.code).json({
                success: false,
                message: err.message
            })
        } else {
            logger.debug('@@@@@@@@@@@@', err)
            console.log(err)
            return res.status(500).json({
                success: false,
                message: err.message
            })

        }
    }
})

const comparativeData = require('../../controllers/braintagger/comparativeData.js');

/**
 * Route that retrieves score information on the user's previous session in the same study, game, and block type (practise or full).
 * @name get/lastSession
 * @param {string} path - Path added to this router's URL
 * @param {callback=getLastSession} dataInserter - Express middleware.
 */
router.get('/braintagger/lastsession/:studyID/:gameName/:pNum/:sessionNum/:isPractice', async function (req, res) {
    try {
        let lastScore = await comparativeData.getLastSession(req.params.studyID,req.params.gameName,req.params.pNum,req.params.isPractice,req.params.sessionNum);
        return res.status(200).json({
            success: true,
            body: lastScore
        })
    } catch (err) {
        if(!err.code){
            err.code = 500;
        }
        logger.debug("Error: "+err.message)
        return res.status(err.code).json({
            success: false,
            message: err.message
        })
    }   
})

/**
 * Route that retrieves leaderboard data.
 * @name get/leaderboard
 * @param {string} path - Path added to this router's URL
 * @param {callback=getLeaderboard} dataInserter - Express middleware.
 */
router.get('/braintagger/leaderboard/:studyID/:gameName/:pNum/:total/:isPractice', async function (req, res) {
    try {
        let leaderboard = await comparativeData.getLeaderboard(req.params.studyID,req.params.gameName,req.params.pNum,req.params.total, req.params.isPractice);
        return res.status(200).json({
            success: true,
            body: leaderboard
        })
    } catch (err) {
        if(!err.code){
            err.code = 500;
        }
        logger.debug("Error: "+err.message)
        return res.status(err.code).json({
            success: false,
            message: err.message
        })
    }
})

const ltcController = require('../../controllers/braintagger/ltcController.js');
/**
 * Route that retrieves the list of ltc names.
 * @name get/ltcNames
 * @param {string} path - Path added to this router's URL
 * @param {callback=getltcNames} dataInserter - Express middleware.
 */
 router.get('/braintagger/ltcNames', async function (req, res) {
    try {
        let names = await ltcController.getLTCs();
        return res.status(200).json({
            success: true,
            body: names
        })
    } catch (err) {
        if(!err.code){
            err.code = 500;
        }
        logger.debug("Error: "+err.message)
        return res.status(err.code).json({
            success: false,
            message: err.message
        })
    }
})


module.exports = router;
