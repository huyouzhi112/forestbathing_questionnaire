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
            { email: user.username, userId: user.id, user_type: user.user_type },
            process.env.JWT_KEY,
            { expiresIn: "100h" }
        );
        user['salt'] = ''
        user['saltedHash'] = ''
        // Start session
        videoStreamingController.startSession(user.id, user_type)
        return res.status(200).json({
            success: true,
            token: token,
            expiresIn: 60 * 60 * 100,
            user: user
        });
    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);
    }
    login.login(req, res, EPAUSQL);
});

router.post('/logout', checkAuth, function (req, res) {
    return res.status(500).json({
        success: false,
        error: "log out is unsupported",
    });
});


module.exports = router;