"use strict";
/**
 * This file contains routes for interacting with the HealthyAgeMart user type
 * This is largely copied from EPAU.js
 * There are now 5+ routing files that copy most of the same stuff, should be refactored into login controller
 */
// 
const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../../../middleware/check-auth');

// Connect to database
const HAMUserSQL = require('../../../sql/src/models/cognitive_centivizer_research/hamUsers.js');
// Import helper function
const helper = require('../../../functions/helper');
const login = require('../../../controllers/login')
//NEW: Logout
const logout = require('../../../controllers/logout')
const edit_account = require('../../../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../../../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../../../request-schemas/accounts/signup_edit')
const errors_list = require('../../../controllers/errors');
const friendHelper = require('../../../controllers/friend')
const global = require('../../../controllers/globals');
const videoSteamingController = require('../../../controllers/videostreaming')

// Routing

router.post('/signup',
    celebrate({ body: SignupEditValidation.accounts_POST_schema }),
    async function (req, res) {
        // Add this user to User Database
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            return errors_list.password_too_weak(res);
        }
        if(req.body.email){
            const existingEmail = await HAMUserSQL.findAll({
                where:{
                    email:req.body.email
                }
            })
            console.log(existingEmail)
            if(existingEmail.length!=0){
                return res.status(400).json({
                    success:false,
                    message:"Email already exists"
                })
            }
        }

        const newUser = helper.encryptUserPassword(req.body.password);
        try {
            const hamUser = await HAMUserSQL.create({
                username: req.body.username,
                email:req.body.email||null, 
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
            });
            return res.status(201).json({
                success: true,
                message: 'HAMUser created successfully',
                id: hamUser.id,
                username: hamUser.username
            });
        } catch (error) {
            console.log(error)
            if ('errors' in error){
                return errors_list.validation(res, error);
            } else {
                return errors_list.general(res, error);
            }
        }


    });

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, HAMUserSQL);
});

router.post('/logout',
     function (req, res) {
    logout.logout(req, res, HAMUserSQL);
});
// router.post('/logout', checkAuth, function (req, res) {
//     return res.status(500).json({
//         success: false,
//         message: "log out is unsupported",
//     });
// });
router.put('/edit/change_password/:userId',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    if(req.userData.userID === req.params.userId && req.userData.user_type==global.EPAU){
        edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password,res,HAMUserSQL);
    }else{
        return res.status(401).json({
            success:false,
            message:"Unauthorized"
        })
    }
})


module.exports = router;