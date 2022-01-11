"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const UserSQL = require('../../sql/src/models/battleShip/user')

// Import helper function
const helper = require('../../functions/helper');
const login = require('../../controllers/login')
const { celebrate } = require('celebrate');
const AuthenticateValidation = require("../../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../../request-schemas/accounts/signup_edit')
const errors_list = require('../../controllers/errors');

/**
 * @swagger
 * /api/battleShip/user/signup:
 *   post:
 *     summary: Register a user in Battle ship game
 *     description: Used to add new users to the Battleship game.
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
 *               email:
 *                 type: string
 *                 required: true
 *               birth_date:
 *                 type: date
 *               deviceId:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 30
 *                 required: true
 *             example:
 *               username: BrianNej
 *               password: Pass1@
 *               email: test@test.com
 *               birth_date: 1970-10-02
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
        if(!req.body.deviceId){
            return errors_list.device_id_missing(res);
        }
        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            return errors_list.password_too_weak(res);
        }

        const newUser = helper.encryptUserPassword(req.body.password);
        try {
            await UserSQL.sync({alter:true})
            const user = await UserSQL.create({
                username: req.body.username,
                email: req.body.email,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                deviceId: req.body.deviceId,
                birth_date: req.body.birth_date || null
            });
            return res.status(201).json({
                success: true,
                message: 'User created successfully',
                id: user.id,
                username: user.username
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
 * /api/battleShip/user/login:
 *   post:
 *     summary: User Login
 *     description: Validate User and generate token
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

module.exports = router;