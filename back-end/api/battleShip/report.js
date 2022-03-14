"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')
const BattleShipEventsSQL = require('../../sql/src/models/battleShip/events')
const BattleShipSessionSQL = require('../../sql/src/models/battleShip/sessions')
// Import helper function
const checkAuth = require('../../middleware/check-auth')
const global = require('../../controllers/globals');
const errors_list = require('../../controllers/errors');

router.get('/getUsers',checkAuth,
    async function (req, res) {
        if(req.userData.user_type != global.battle_ship.admin) {
            return res.status(403).json({
                success: false,
                message:"Unauthorized"
            })
        }
        try {
            const users = await UserSQL.findAll({
                attributes: { include:['id', 'username']}
            })
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                users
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

router.get('/:dataType/:id',checkAuth,
    async function (req, res) {
        try {
            if(req.userData.user_type != global.battle_ship.admin) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            const dataType = req.params.dataType
            const id = req.params.id
            let data = null
            if(dataType == "user-data"){
                data = await BattleShipSessionSQL.findAll({
                    where:{
                        userId: id
                    }
                })
            }
            let timesPlayed = 0, totalTime = 0 , totalEquipmentsUsed = new Set(), equips = {}
            if(data && data.length >0)
            {
                timesPlayed = data.length
                for(let i=0;i<data.length;i++){
                    totalTime += data[i].duration
                    totalEquipmentsUsed.add(data[i].unitId)
                    if(!equips[data[i].unitType])
                        equips[data[i].unitType] = 1
                    else
                        equips[data[i].unitType] += 1
                }
                
            }
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                userData:{
                    timesPlayed,
                    totalTime,
                    totalEquipmentsUsed : totalEquipmentsUsed.size,
                    equips
                }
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