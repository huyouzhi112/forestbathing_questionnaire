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
const {Sequelize} = require('sequelize');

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
 *               mostImproved:
 *                 type: boolean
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
 *                       type: string
 *                       enum: [NONE,YES,NO]
 *                     score:
 *                       type: number
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.post('/', async function (req, res) {
        try{
            let leaderBoard = {}
            const users = await UserSQL.findAll()
            if(req.body.mostImproved){
                const sessions = await BattleShipSessionSQL.findAll({
                    order: [
                        ['timestamp', 'DESC']
                    ],
                })
                for(let session of sessions){
                    if(!leaderBoard[session.userId]){
                        let userSessions = sessions.filter(sess=>sess.userId == session.userId)
                        let improvement = 0
                        for(let i=1;i<userSessions.length;i++){
                            improvement += userSessions[i-1].score - userSessions[i].score
                        }
                        leaderBoard[session.userId]={
                            score: session.score,
                            improvement,
                            username: users.find(user=>user.id == session.userId).username
                        }
                    }
                }
                Object.entries(leaderBoard).sort((a,b)=>b[1].improvement-a[1].improvement).forEach(item=>{
                    leaderBoard[item[0]] = item[1]
                })
            }
            else{
                const sessions = await BattleShipSessionSQL.findAll({
                    where:{
                        ...req.body
                    },
                    order: [
                        ['timestamp', 'DESC'],
                        ['score', 'DESC']
                    ],
                })
                for(let session of sessions){
                    if(!leaderBoard[session.userId]){
                        leaderBoard[session.userId]={
                            score: session.score,
                            username: users.find(user=>user.id == session.userId).username,
                            hasImproved: 'NONE'
                        }
                    }
                    else if(leaderBoard[session.userId].hasImproved == 'NONE'){
                        if(leaderBoard[session.userId].score > session.score)
                            leaderBoard[session.userId].hasImproved = 'YES'
                        else (leaderBoard[session.userId].score < session.score)
                            leaderBoard[session.userId].hasImproved = 'NO'
                    }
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

async function getDistinctValue(value){
    return await BattleShipSessionSQL.findAll({
        attributes: [
            [Sequelize.fn('DISTINCT', Sequelize.col(value)), value]
        ]
    }).filter(item=>item[value]!=null).map(item=>item[value])
}
router.get('/get-filters', async function (req, res) {
    try {
        let level = await getDistinctValue('level')
        let division = await getDistinctValue('division')
        let gender = await getDistinctValue('gender')
        let unitType = await getDistinctValue('unitType')
        return res.status(200).json({
            success: true,
            message: 'Data fetched successfully',
            filters :{
                level,
                division,
                gender,
                unitType
            }
        });
    } catch (error) {
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }
})
module.exports = router;