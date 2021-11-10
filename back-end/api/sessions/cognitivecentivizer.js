"use strict";

const express = require('express');
const router = express.Router();
const logger = require('../../logger')
// Connect to database
// helper function
const helper = require('../../functions/helper')
const getIpAddress = require("../../controllers/getIPaddress")
const { UniqueConstraintError } = require("sequelize");

const participantGameState = require("../../controllers/braintagger/participantGameState.js")

const participant_mole_duration = require("../../sql/src/models/cognitive_centivizer_research/participantMoleDuration"); 

router.get('/braintagger/mole_duration/:pNum/:studyID', async (req, res) => {

  let data = await participant_mole_duration.findOne({where: {
    participantNumber: req.params.pNum, studyId: req.params.studyID
  }})
  if (data) {
    const returnData = data.dataValues;
    delete returnData.createdAt;
    delete returnData.updatedAt;
    delete returnData.participantNumber;
    delete returnData.sessionNumber;
    delete returnData.studyId


    return res.status(200).json({
      data: JSON.stringify(data.dataValues)
    });
  } else {
    return res.status(400).json({
      success: false,
      message: "No duration data found"
    });
  }; 
});

router.post('/braintagger/mole_duration', async (req, res) => {
  try {
    const participant = req.body.participant;
    const studyId = req.body.studyId;
    const gameName = req.body.gameName;
    const duration = req.body.duration;

    const moleDurationData = await participant_mole_duration.findOne({ where: {participantNumber: participant, studyId: studyId}});

    // Update other mole duration
    if (gameName === 'TagMeQuick') {
      // Unlock all the games
      if (moleDurationData[gameName] === null) {
        const pgs = await participant_game_state.findOne({ where: {participantNumber: participant, studyId: studyId}});
        if (pgs) {
          pgs['TagMeWhere'] = 1;
          pgs['TagMeOnly'] = 1;
          pgs['TagMeAgainEasy'] = 1;
          pgs['TagMeAgainMedium'] = 1;
          pgs.save();  
        }

      };

      moleDurationData['TagMeWhere'] = duration;
      moleDurationData['TagMeOnly'] = duration + 200;
      moleDurationData['TagMeAgainEasy'] = duration + 500;
      moleDurationData['TagMeAgainMedium'] = duration + 500;
    }

    moleDurationData[gameName] = duration;

    moleDurationData.save();
    console.log(`Posting duration ${duration}`)
    return res.status(200).json({
      success: true,
      message: "Update duration successfully"
    })

  } catch(err) {
    console.error(err);
    return res.status(500).json({
      success: false
    });
  }
})


/**
 * Route for posting the participant status for LTC Version
 * @param {string} req.body.participant The participant id
 * @param {string} req.body.studyId The study id
 * @param {list} req.body.games List of game names, it will be stored as the game order
 */
router.post('/braintagger/participant/ltc', async function (req, res) {
  let returnData;
  try {
    const participant = req.body.participant;
    const studyId = req.body.studyId;
    const games = req.body.games;
    const pgs = await participant_game_state.findOne({ where: {participantNumber: participant, studyId: studyId}});

    if (pgs === undefined || pgs === null) {
      // Check to see that the games are found in the table
      if (!games.every(game => game in participant_game_state.rawAttributes)) {
        return res.status(400).json({
            success: false,
            message: "Some of the games are not found in the participant_game_state table"
        });
      };
      const user = await participant_game_state.create( { participantNumber: participant, studyId: studyId, TagMeQuick: 1, TagMeAgainMedium: -1, order: JSON.stringify(games) });
      returnData = user.dataValues;
      participant_mole_duration.create({ participantNumber: participant, studyId: studyId});
    } else {
      returnData = pgs.dataValues; 
    }

    delete returnData.createdAt;
    delete returnData.updatedAt;

    return res.status(200).json({
      success: true,
      data: JSON.stringify(returnData)
    })

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false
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
        return res.status(200).json({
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
        return res.status(201).json({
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
        return res.status(201).json({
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


module.exports = router;
