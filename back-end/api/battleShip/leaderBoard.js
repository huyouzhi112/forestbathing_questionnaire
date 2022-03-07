"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')
const BattleShipSessionSQL = require('../../sql/src/models/battleShip/sessions')

// Import helper function
const checkAuth = require('../../middleware/check-auth');
const global = require('../../controllers/globals');
const errors_list = require('../../controllers/errors');

/**
 * @swagger
 * /api/battle-ship/leader-board:
 *   post:
 *     summary: Get game leader board
 *     description: Used by players to get leader board information
 *     tags:
 *       - Game Leader Board
 *     security:
 *     - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               age:
 *                 type: number
 *               division:
 *                 type: string
 *               level:
 *                 type: string
 *               gender:
 *                 type: string
 *                 required: true
 *               unitType:
 *                 type: string
 *     responses:
 *       200:
 *         description: "Data fetched successfully"
 *         content:
 *             application/json:
 *               schema:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     username:
 *                       type: string
 *                     hasImproved:
 *                       type: boolean
 *                     score:
 *                       type: number
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.post('/', checkAuth, async function (req, res) {
        try{
            console.log(req.userData)
            if (req.userData.user_type != global.battle_ship.user) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized"
                })
            }
            const sessions = await BattleShipSessionSQL.findAll({
                where:{
                    ...req.body
                },
                order: [
                    ['timestamp', 'DESC'],
                    ['score', 'DESC']
                ],
            })
            const users = await UserSQL.findAll()
            let leaderBoard = {}
            for(let session of sessions){
                if(!leaderBoard[session.userId]){
                    leaderBoard[session.userId]={
                        score: session.score,
                        username: users.find(user=>user.id == session.userId).username
                    }
                }
                else if(leaderBoard[session.userId].hasImproved == null){
                    if(leaderBoard[session.userId].score > session.score)
                        leaderBoard[session.userId].hasImproved = true
                    else
                        leaderBoard[session.userId].hasImproved = true
                }
            }
            return res.status(200).json({
                success: true,
                message: 'Data fetched successfully',
                leaderBoard: Object.values(leaderBoard)
            });
        } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }

    }
);

module.exports = router;