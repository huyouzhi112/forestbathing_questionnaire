"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const AdminSQL = require('../../sql/src/models/battleShip/admin')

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
 * /api/battle-ship/admin/signup:
 *   post:
 *     summary: Register an admin in Battle ship game
 *     description: Used to add new admin to the Battleship game so that they can access dashboards. Only system users can add new admins.
 *     tags:
 *       - Game Admin
 *     security:
 *     - bearerAuth: []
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
 *             example:
 *               username: BrianNej
 *               password: Pass1@
 *               email: test@test.com
 *     responses:
 *       201:
 *         description: "Admin created successfully"
 *       400:
 *         description: "Bad Request/Missing values"
 *       500:
 *         description: "Internal Server Error"
 */
router.post('/signup',checkAuth, celebrate({ body: SignupEditValidation.battleShipAdmin_POST_schema }),
    async function (req, res) {
        try {
            if(req.userData.user_type != global.system){
                return res.status(403).json({
                    success: false,
                    message:"Only Sytem users can add admins to this game"
                })
            }
            if (!req.body.username || !req.body.password) {
                return errors_list.username_or_password_missing(res);
            }
            const strongRegex = new RegExp(process.env.STRONG_REGEX);
            if (!strongRegex.test(req.body.password)) {
                return errors_list.password_too_weak(res);
            }

            const newUser = helper.encryptUserPassword(req.body.password);
        
            const user = await AdminSQL.create({
                username: req.body.username,
                email: req.body.email,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash
            });
            return res.status(201).json({
                success: true,
                message: 'Admin created successfully',
                user: {
                    id: user.id,
                    username: user.username,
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
 * /api/battle-ship/admin/login:
 *   post:
 *     summary: Admin Login
 *     description: Validate Admin and generate token
 *     tags:
 *       - Game Admin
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
        login.login(req, res, AdminSQL);
    }
);

module.exports = router;