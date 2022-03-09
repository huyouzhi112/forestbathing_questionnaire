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

const braintaggerResearcherProjects = require("../../sql/src/models/braintaggerResearcherProjects");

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

router.get("/braintagger/games", async (req, res) => {
    let data = await braintaggerResearcherProjects.findAll({});
    return res.status(200).json({success: true, data: data});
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
/**
 * @swagger
 * /api/cognitive-centivizer/braintagger/participant}:
 *    post:
 *      summary: Get the participant's current game state
 *      description: Get the participant's current game state so that forced games order may be enforced.
 *      tags:
 *        - BrainTagger
 *      parameters:
 *        - name: participant
 *          in: body
 *          description: The participant number
 *          required: true
 *          type: string
 *        - name: session
 *          in: body
 *          description: The session number
 *          required: true
 *          type: string
 *        - name: studyId
 *          in: body
 *          description: The internal id of the study
 *          required: true
 *          type: string
 *        - name: game
 *          in: body
 *          description: The game the user is playing
 *          required: true
 *          type: string
 *        - name: games
 *          in: body
 *          description: The games that you want access information about
 *          required: true
 *          type: array
 *      responses:
 *        200:
 *          description: Data fetched successfully
 *          content:
 *            application/json:
 *              schema:
 *                type: object
 *                properties:
 *                  success:
 *                    type: boolean
 *                  data:
 *                    type: array
 *                    items:
 *                      type: object
 *                      description: Contains a string:int pair for each game where the key is the game name (PascalCase), and the value 0 is unplayed, 1 is available to play, and 2 is barred.
 *                      properties:
 *                        order: 
 *                          type: string
 *                          description: string representation of JSON array of game names in the order they can be played. Format same as keys for rest of object.
 *        500:
 *          description: Interior Server Error
 *
 */
router.post('/braintagger/participant', async function (req, res) {
  try {
      let return_data = await participantGameState.getGameState(req.body.participant, req.body.session, req.body.studyId, req.body.games, req.body.game)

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

// LTC Routes

const ltcController = require('../../controllers/braintagger/ltcController.js');
/**
 * Route that retrieves the list of ltc names.
 * @name get/ltcNames
 * @param {string} path - Path added to this router's URL
 * @param {callback=getltcNames} dataInserter - Express middleware.
 */
 router.get('/braintagger/ltc/names', async function (req, res) {
    try {
        let names = await ltcController.getLTCs();
        return res.status(200).json({
            success: true,
            body: names
        })
    } catch (err) {
        return errorStatus(err, res);
    }
})

router.put('/braintagger/ltc/names', async function (req, res) {
    try {
        let ltc = await ltcController.createLTC(req.body.ltcName);
        return res.status(200).json({
            success: true,
            body: ltc
        })
    } catch (err) {
        return errorStatus(err, res);
    }
})

router.get('/braintagger/ltc/tabletIds/:ltcName', async function (req, res) {
    try {
        let tabletIds = await ltcController.getTabletIds(req.params.ltcName);
        return res.status(200).json({
            success: true,
            body: tabletIds
        })
    } catch (err) {
        return errorStatus(err, res);
    }
})

router.get('/braintagger/ltc/alltabletIds', async function (req, res) {
    try {
        let tablets = await ltcController.getAllTabletIds();
        return res.status(200).json({
            success: true,
            body: tablets
        })
    } catch (err) {
        return errorStatus(err, res);
    }
})

router.put('/braintagger/ltc/tabletIds', async function (req, res) {
    try {
        let tabletId = req.body.tabletId ? req.body.tabletId : ltcController.getNextTabletID();
        let ltc = await ltcController.createTablet(req.body.ltcName, tabletId);
        return res.status(200).json({
            success: true,
            body: ltc
        })
    } catch (err) {
        return errorStatus(err, res);
    }
})

router.get('/braintagger/ltc/nextTabletId', async function (req, res) {
    try {
        let tabletId = await ltcController.getNextTabletID(req.params.ltcName);
        return res.status(200).json({
            success: true,
            body: tabletId
        })
    } catch (err) {
        return errorStatus(err, res);
    }
})

function errorStatus(err, res) {
    if(!err.code){
        err.code = 500;
    }
    logger.debug("Error: "+err.message);
    return res.status(err.code).json({
        success: false,
        message: err.message
    })
}

module.exports = router;
