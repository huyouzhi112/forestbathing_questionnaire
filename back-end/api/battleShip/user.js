"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')
const GroupSQL = require('../../sql/src/models/battleShip/group')

// Import helper function
const helper = require('../../functions/helper');
const checkAuth = require('../../middleware/check-auth')
const global = require('../../controllers/globals');
const login = require('../../controllers/login')
const { celebrate } = require('celebrate');
const AuthenticateValidation = require("../../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../../request-schemas/accounts/signup_edit')
const errors_list = require('../../controllers/errors');

/**
 * @swagger
 * /api/battle-ship/user/signup:
 *   post:
 *     summary: Register a user in Battle ship game
 *     description: Used to add new users to the Battleship game.
 *     tags:
 *       - Game User
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: blob
 *               username:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 30
 *                 required: true
 *               password:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 30
 *                 required: true
 *               email:
 *                 type: string
 *                 required: true
 *               age:
 *                 type: number
 *               gender:
 *                 type: string
 *                 enum: [Undisclosed,Male,Female,Others]
 *               deviceId:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 30
 *               division:
 *                 type: string
 *             example:
 *               username: BrianNej
 *               password: Pass1@
 *               email: test@test.com
 *               age: 25
 *               gender: Male
 *               deviceId: 1234hfjjk
 *     responses:
 *       201:
 *         description: "User created successfully"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.post('/signup', celebrate({ body: SignupEditValidation.battleShipUser_POST_schema }),
    async function (req, res) {
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }
        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            return errors_list.password_too_weak(res);
        }
        const newUser = helper.encryptUserPassword(req.body.password);
        try {
            await UserSQL.sync({alter:true})
            const user = await UserSQL.create({
                avatar: req.body.avatar,
                username: req.body.username,
                email: req.body.email,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                deviceId: req.body.deviceId,
                gender: req.body.gender,
                age: req.body.age || -1,
                groupId: '',
                division: req.body.division || ''
            });
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                user: {
                    id: user.id,
                    username: user.username,
                    avatar: user.avatar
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

/**
 * @swagger
 * /api/battle-ship/user/login:
 *   post:
 *     summary: User Login
 *     description: Validate User and generate token
 *     tags:
 *       - Game User
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 30
 *                 required: true
 *               password:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 30
 *                 required: true
 *             example:
 *               username: BrianNej
 *               password: Pass1@
 *     responses:
 *       200:
 *         description: "User logged successfully"
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 expiresInSeconds:
 *                   type: number
 *                 user:
 *                    type: object
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.post('/login', celebrate({ body: AuthenticateValidation.login }), 
    function (req, res) {
        login.login(req, res, UserSQL);
    }
);

/**
 * @swagger
 * /api/battle-ship/user/group/{groupId}:
 *   put:
 *     summary: Update user's group Id
 *     description: Used to update the ID of the user group
 *     tags:
 *       - Game User  
 *     security:
 *     - bearerAuth: []
 *     parameters:
 *     - name: groupId
 *       in: path
 *       description: ID of the group
 *       required: true
 *       type: string
 *     responses:
 *       200:
 *         description: "Group Id updated successfully"
 *       403:
 *         description: "Unauthorized"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
 router.put('/group/:groupId', checkAuth, async function (req, res) {
    try {
            if(req.userData.user_type != global.battle_ship.user) {
                return res.status(403).json({
                    success: false,
                    message:"Unauthorized"
                })
            }
            if(!req.params.groupId)
                return res.status(400).json({
                    success: false,
                    message: "Group Id is required"
                })
            const groupDetails = await GroupSQL.findByPk(req.params.groupId);
            if(!groupDetails){
                return res.status(500).json({
                    success: false,
                    messages: "Group does not exist."
                })
            }
            const user = await UserSQL.findByPk(req.userData.userID);
            await user.update({groupId:req.params.groupId})
            return res.status(200).json({
                success: true,
                message: 'groupId updated successfully'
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