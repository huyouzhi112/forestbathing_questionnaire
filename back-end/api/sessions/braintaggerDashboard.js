// This is used for BrainTagger Dashboard fetching the nessary data (currently all used for LTC)

"use strict";

const express = require('express');
const router = express.Router();
const { getUserData, getScoreData, getAccuracyAndReactionTimeData, getLTCInfo } = require('../../controllers/braintagger/dashboardController');

// TODO: when authentication is done, add authentication middleware

/**
 * Get the game data
 */
/**
 * @swagger
 * /api/braintaggerDashboard/user-game-data/{ltcName}/{tabletId}/{participantNumber}:
 *    get:
 *      summary: Get the participant's game data
 *      description: Get the game data that depends on LTC name, tablet id, and participant number
 *      tags:
 *        - BrainTagger Dashboard LTC
 *      parameters:
 *        - name: ltcName
 *          in: path
 *          description: Filter the data with same LTC name
 *          required: true
 *          type: string
 *        - name: tabletId
 *          in: path
 *          description: Filter the data with same tablet ID
 *          required: true
 *          type: string
 *        - name: participantNumber
 *          in: path
 *          description: Filter the data with same participant numbeR
 *          required: true
 *          type: string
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
 *                      properties:
 *                        name: 
 *                          type: string
 *                        startTime:
 *                          type: string
 *                        endTime: 
 *                          type: string
 *                        createdAt:
 *                          type: string
 *                        finalScore:
 *                          type: number
 *        500:
 *          description: Interior Server Error
 *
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
/**
 * @swagger
 * /api/braintaggerDashboard/game-score-data/{ltcName}/{tabletId}/{participantNumber}/{gameName}:
 *    get:
 *      summary: Get score data
 *      description:  and top 8 player's data (or less if there are not enough players)
 *      tags:
 *        - BrainTagger Dashboard LTC
 *      parameters:
 *        - name: ltcName
 *          in: path
 *          description: Filter the data with same LTC name
 *          required: true
 *          type: string
 *        - name: tabletId
 *          in: path
 *          description: Filter the data with same tablet id
 *          required: true
 *          type: string
 *        - name: participantNumber
 *          in: path
 *          description: Filter the data with same participant number
 *          required: true
 *          type: string
 *        - name: gameName
 *          in: path
 *          description: The game name, i.e. TagMeQuick
 *          required: true
 *          type: string 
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
 *                    type: object
 *                    properties:
 *                      userData:
 *                        type: object
 *                        properties:
 *                          participantNumber:
 *                            type: string
 *                          finalScore: 
 *                            type: number
 *                      scoreData:
 *                        type: array
 *                        items:
 *                          type: object
 *                          properties:
 *                            participantNumber:
 *                              type: string
 *                            finalScore:
 *                              type: number     
 *        500:
 *          description: Interior Server Error
 *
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
/**
 * @swagger
 * /api/braintaggerDashboard/user-game-data/{ltcName}/{tabletId}/{gameName}:
 *    get:
 *      summary: Get the accuracy and reaction time
 *      description: Get the accuracy and reaction time data for all participants
 *      tags:
 *        - BrainTagger Dashboard LTC
 *      parameters:
 *        - name: ltcName
 *          in: path
 *          description: Filter the data with same LTC name
 *          required: true
 *          type: string
 *        - name: tabletId
 *          in: path
 *          description: Filter the data with same tablet id
 *          required: true
 *          type: string
 *        - name: gameName
 *          in: path
 *          description: Filter the data with same game name (i.e. TagMeQuick)
 *          required: true
 *          type: string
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
 *                      properties:
 *                        participantNumber: 
 *                          type: string
 *                        finalScore:
 *                          type: number
 *                        createdAt: 
 *                          type: string
 *                        accuracy:
 *                          type: number
 *                        reactionTime:
 *                          type: number
 *        500:
 *          description: Interior Server Error
 *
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
/**
 * @swagger
 * /api/braintaggerDashboard/ltc-info:
 *    get:
 *      summary: Get LTC info
 *      description: Get all the LTC names, associated all tablet IDs and participant numbers belong to the tablet IDs
 *      tags:
 *        - BrainTagger Dashboard LTC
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
 *                    type: object
 *                    properties:
 *                      oneOfLtcName:
 *                        type: object
 *                        properties:
 *                          oneOfTabletId:
 *                            type: array 
 *                            items:
 *                              type: string
 *                            example: ["participantNumber1", "participantNumber2"]
 *        500:
 *          description: Interior Server Error
 *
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