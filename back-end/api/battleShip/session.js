"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')
const BattleShipEventsSQL = require('../../sql/src/models/battleShip/events')
const BattleShipSessionSQL = require('../../sql/src/models/battleShip/sessions')
const EquipmentSQL = require('../../sql/src/models/battleShip/equipment')

// Import helper function
const checkAuth = require('../../middleware/check-auth');
const global = require('../../controllers/globals');
const { celebrate } = require('celebrate');
const errors_list = require('../../controllers/errors');

function getAverage(events, param) {
    let data = events.filter(event => event[param] != null)
    return data.reduce((p, c) => p + c[param], 0) / data.length
}

function getDuraionInMinutes(events) {
    let startEvent = events.find(event => event['sessionType'] == "SESSION_START")
    let endEvent = events.find(event => event['sessionType'] == "SESSION_STOP")
    return Math.round((endEvent['timestamp'] - startEvent['timestamp']) / 60000);
}

/**
 * @swagger
 * /api/battle-ship/session:
 *   post:
 *     summary: Used to send session data to the backend
 *     description: Used by the mobile application to send user data to the backend
 *     tags:
 *       - Game Session
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sessionType:
 *                  type: string
 *                  enum: [SESSION_START,SESSION_STOP,SESSION_DATA]
 *                  required: true
 *               sessionId:
 *                 type: string
 *                 required: true
 *               unitId:
 *                 type: string
 *               activeEnergyBurned:
 *                  type: number
 *               heartRate:
 *                  type: number
 *               restingHeartRate:
 *                  type: number
 *               bodyTemperature:
 *                  type: number
 *               respiratoryRate:
 *                  type: number
 *               score: 
 *                  type: number
 *               level:
 *                  type: string
 *     responses:
 *       201:
 *         description: "Session recorded successfully"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.post('/', checkAuth,
    async function (req, res) {
        try {
            if (req.userData.user_type != global.battle_ship.user) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized"
                })
            }
            if (!req.body.sessionId || !req.body.sessionType) {
                return res.status(401).json({
                    success: false,
                    message: "sessionId and sessionType are required parameters"
                })
            }
            if (req.body.sessionType == "SESSION_START" && (!req.body.unitId || !req.body.level)) {
                return res.status(400).json({
                    success: false,
                    message: "unitId and level are mandatory parameters in SESSION_START event"
                })
            }
            if (req.body.sessionType == "SESSION_STOP" && !req.body.score) {
                return res.status(400).json({
                    success: false,
                    message: "score is a  mandatory parameter in SESSION_STOP event"
                })
            }
            let currentTimestamp = Date.now()
            await BattleShipEventsSQL.create({
                userId: req.userData.userID,
                sessionId: req.body.sessionId,
                sessionType: req.body.sessionType,
                activeEnergyBurned: req.body.activeEnergyBurned || null,
                heartRate: req.body.heartRate || null,
                restingHeartRate: req.body.restingHeartRate || null,
                bodyTemperature: req.body.bodyTemperature || null,
                respiratoryRate: req.body.respiratoryRate || null,
                timestamp: currentTimestamp
            })
            if (req.body.sessionType == "SESSION_START") {
                const currentUser = await UserSQL.findByPk(req.userData.userID);
                const equipment = await EquipmentSQL.findByPk(req.body.unitId);
                await BattleShipSessionSQL.sync({alter:true})
                await BattleShipSessionSQL.create({
                    userId: req.userData.userID,
                    age: currentUser.age,
                    gender: currentUser.gender,
                    groupId: currentUser.groupId,
                    sessionId: req.body.sessionId,
                    level: req.body.level,
                    unitId: req.body.unitId,
                    unitType: equipment.type,
                    timestamp: currentTimestamp,
                    division: currentUser.division
                })
            } else if (req.body.sessionType == "SESSION_STOP") {
                const currentUser = await UserSQL.findByPk(req.userData.userID);
                const currentSession = await BattleShipSessionSQL.findOne({
                    where:{
                        userId: req.userData.userID,
                        sessionId: req.body.sessionId,
                    }
                })
                const events = await BattleShipEventsSQL.findAll({
                    where: {
                        userId: req.userData.userID,
                        sessionId: req.body.sessionId,
                    }
                })
                await currentSession.update({
                    averageEnergyBurned: getAverage(events, 'activeEnergyBurned'),
                    averageHeartRate: getAverage(events, 'heartRate'),
                    averageRestingHeartRate: getAverage(events, 'restingHeartRate'),
                    averageBodyTemperature: getAverage(events, 'bodyTemperature'),
                    averageRespiratoryRate: getAverage(events, 'respiratoryRate'),
                    score: req.body.score,
                    duration: getDuraionInMinutes(events)
                })
                let userLevel = currentUser.level.split('-').map(item=>Number(item))
                let currentLevel = currentSession.level.split('-')
                if(req.body.score>0 && (currentLevel[0]>userLevel[0] || currentLevel[1]>userLevel[1])){
                    await currentUser.update({
                        level: currentSession.level
                    })
                }
            }
            return res.status(201).json({
                success: true,
                message: 'Event recored successfully'
            });
        } catch (error) {
            console.log(error)
            if ('errors' in error) {
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

module.exports = router;