"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')

// Import helper function
const checkAuth = require('../../middleware/check-auth');
const global = require('../../controllers/globals');
const helper = require('../../functions/helper');
const login = require('../../controllers/login')
const { celebrate } = require('celebrate');
const AuthenticateValidation = require("../../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../../request-schemas/accounts/signup_edit')
const errors_list = require('../../controllers/errors');

/**
 * @swagger
 * /api/battle-ship/personal-device/{deviceId}:
 *   put:
 *     summary: Update user's personal device ID (i.e) ID of FitBit/iWatch
 *     description: Used to update the ID of the fitness monitoring device  
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - name: deviceId
 *       in: path
 *       description: ID of the device
 *       required: true
 *       type: string
 *       minLength: 1
 *       maxLength: 30
 *     responses:
 *       200:
 *         description: "deviceId updated successfully"
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.put('/:deviceId', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.user) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.params.deviceId)
                return errors_list.device_id_missing(res);
            const user = await UserSQL.findByPk(req.userData.userID);
            if(!user){
                return errors_list.your_account_not_found(res)
            }
            await user.update({deviceId:req.params.deviceId})
            return res.status(200).json({
                success: true,
                message: 'deviceId updated successfully'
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