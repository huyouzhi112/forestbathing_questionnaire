"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');

// Connect to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people')
const LoginSQL = require('../sql/src/models/session_models/Physical_Centivizerv3/logins')

// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');
const friendHelper = require('../controllers/friend')
const global = require('../controllers/globals');
const videoStreamingController = require('../controllers/videostreaming')
// Routing


// Temporary login method for ep and resident until we figure out how to use units

router.post('/login/:user_type/:userId', async function (req, res) {
    try {
        let user
        if (req.params.user_type == global.EP) {
            user = await EPSQL.findByPk(req.params.userId)
        } else if (req.params.user_type == global.resident) {
            user = await ResidentSQL.findByPk(req.params.userId)
        } else {
            return res.status(400).json({
                success: false,
                error: "Invalid user type"
            })
        }
        if (!user) {
            return res.status(404).json({
                success: false,
                error: "Unable to fetch userID" + req.params.userId
            })
        }
        const token = jwt.sign(
            { email: user.username, userId: user.id, user_type: user.user_type, first_name:user.first_name, last_name:user.last_name },
            process.env.JWT_KEY,
            { expiresIn: "100h" }
        );
        user['salt'] = ''
        user['saltedHash'] = ''

        //add to login table
        let loginValue 
        if(req.params.user_type === global.EP){
            loginValue = await LoginSQL.create({
                isExternal: true,
                EPId: req.params.userId,
                time_stamp: Date.now(),
            });

        } else if(req.params.user_type === global.resident){
            loginValue = await LoginSQL.create({
                isExternal: false,
                residentId: req.params.userId,
                time_stamp: Date.now(),
            });
        }

        return res.status(200).json({
            success: true,
            token: token,
            expiresIn: 60 * 60 * 100,
            user: user,
            loginId:loginValue.id
        });
    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);
    }
});

router.post('/logout/:user_type/:userId', checkAuth, async function (req, res) {
    try {
        let user
        if (req.params.user_type == global.EP) {
            user = await EPSQL.findByPk(req.params.userId)
        } else if (req.params.user_type == global.resident) {
            user = await ResidentSQL.findByPk(req.params.userId)
        } else {
            return res.status(400).json({
                success: false,
                error: "Invalid user type"
            })
        }
        if (!user) {
            return res.status(404).json({
                success: false,
                error: "Unable to fetch userID" + req.params.userId
            })
        }

        //remove from login table
        let login;
        if(req.params.user_type === global.EP){
            login = await LoginSQL.findOne({
                where: {
                    isExternal: true,
                    EPId: req.params.userId,
                }
            });

        } else if(req.params.user_type === global.resident){
            login = await LoginSQL.findOne({
                isExternal: false,
                residentId: req.params.userId,
            });
        }

        if(!login){
            return errors_list.login_not_found(res);
        }

        await login.update({
            exit_time: Date.now(),
        })

        return res.status(500).json({
            success: false,
            error: "log out is unsupported but the intent has been recorded",
        });

    } catch (error) {
        console.log(error);
        return errors_list.general(res, error);
    }
    
});


module.exports = router;