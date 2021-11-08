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
        let return_data = participantGameState.getGameState(req.body.participant, req.body.session, req.body.studyId,req.body.games, req.body.game)

        return res.status(200).json({
            success: true,
            data: JSON.stringify(return_data)
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
        })

    }
})

const gameData = require("../../controllers/braintagger/gameData.js")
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
        let aggregateData, trials = gameData.recordGameData();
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
const e = require('express');

/**
 * Route that retrieves score information on the user's previous session in the same study, game, and block type (practise or full).
 * @name get/lastSession
 * @param {string} path - Path added to this router's URL
 * @param {callback=getLastSession} dataInserter - Express middleware.
 */
router.get('/braintagger/lastsession/:studyID/:gameName/:pNum/:sessionNum/:isPractice', async function (req, res) {
    try {
        let lastScore = comparativeData.getLastSession(req.params.studyID,req.params.gameName,req.params.pNum,req.params.isPractice,req.params.sessionNum);
        return res.status(201).json({
            success: true,
            body: (lastScore.length==0 ? lastScore : lastScore[0]["JSON_OBJECT('participantNumber', participantNumber, 'finalScore', finalScore)"])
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
        let leaderboard = comparativeData.getLastSession(req.params.studyID,req.params.gameName,req.params.pNum,req.params.isPractice,req.params.sessionNum);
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
