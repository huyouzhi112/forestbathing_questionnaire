// This is used for BrainTagger Dashboard fetching the nessary data

"use strict";

const express = require('express');
const router = express.Router();
const { getUserData, getScoreData, getAccuracyAndReactionTimeData, getLTCInfo } = require('../../controllers/braintagger/dashboardController');
const { getPremiumEndDate } = require('../../controllers/braintagger/hamController');
const global = require("../../controllers/globals");
const checkAuth = require("../../middleware/check-auth");


// Middleware to ensure must be authorized
const must_authorized = (req, res, next) => {
  const { user_type } = req.userData;
  if (user_type === undefined || user_type === "Unauthorized") {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  } else {
    next();
  }
}

/**
 * Get the game data
 */
/**
 * @swagger
 * /api/braintaggerDashboard/user-data/{participantNumber}:
 *    get:
 *      summary: Get the specific participant's game data
 *      description: Get the game data that depends on LTC name, tablet id, and participant number
 *      tags:
 *        - BrainTagger Dashboard
 *      parameters:
 *        - name: ltcName
 *          in: query
 *          description: Filter the data with same LTC name
 *          required: false
 *          type: string
 *        - name: tabletId
 *          in: query
 *          description: Filter the data with same tablet ID
 *          required: false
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
 *        401:
 *          description: Unauthorized, either not providing jwt token or token was expired
 *
 */
router.get('/user-data/:participantNumber', checkAuth, must_authorized, async (req, res) => {
  const {
    participantNumber,
  } = req.params;

  const {
    ltcName,
    tabletId
  } = req.query;

  try {
    if (req.userData.user_type === global.hamUser) {
      const endDateRes = await getPremiumEndDate(participantNumber);
      console.log(endDateRes);
      return res.status(200).json({
        success: true,
        data: await getUserData(req.userData.user_type, ltcName, tabletId, participantNumber),
        premiumEndDate: endDateRes[0],
        isPremium: endDateRes[1]
      });
    }
    return res.status(200).json({
      success: true,
      data: await getUserData(req.userData.user_type, ltcName, tabletId, participantNumber),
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
 * /api/braintaggerDashboard/users-data/{participantNumber}/{gameName}:
 *    get:
 *      summary: Get user and other users data
 *      description: get top 8 player's score data (or less if there are not enough players) and summary of accuracy & reaction data
 *      tags:
 *        - BrainTagger Dashboard
 *      parameters:
 *        - name: ltcName
 *          in: query
 *          description: Filter the data with same LTC name
 *          required: false
 *          type: string
 *        - name: tabletId
 *          in: query
 *          description: Filter the data with same tablet id
 *          required: false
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
 *                          displayName:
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
 *                            displayName:
 *                              type: string
 *                            finalScore:
 *                              type: number
 *                      accuracy_reaction_data:
 *                        type: array
 *                        items:
 *                          type: object
 *                        properties:
 *                          participantNumber: 
 *                            type: string
 *                          finalScore:
 *                            type: number
 *                          createdAt: 
 *                            type: string
 *                          accuracy:
 *                            type: number
 *                          reactionTime:
 *                            type: number
 *        500:
 *          description: Interior Server Error
 *        401:
 *          description: Unauthorized, either not providing jwt token or token was expired
 *
 */
router.get('/users-data/:participantNumber/:gameName', checkAuth, must_authorized, async (req, res) => {
  const {
    gameName,
    participantNumber
  } = req.params;

  const {
    ltcName,
    tabletId,
  } = req.query;

  try {
    return res.status(200).json({
      success: true,
      data: {
        ...await getScoreData(req.userData.user_type, ltcName, tabletId, gameName, participantNumber),
        accuracy_reaction_data: await getAccuracyAndReactionTimeData(req.userData.user_type, ltcName, tabletId, gameName, participantNumber)
      }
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
 *        - BrainTagger Dashboard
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
 *        401:
 *          description: Unauthorized, either not providing jwt token or token was expired
 *
 */
router.get('/ltc-info', checkAuth, must_authorized, async (req, res) => {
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