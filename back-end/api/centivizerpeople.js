"use strict";

const express = require('express');
const router = express.Router();
const {Sequelize, Op} = require('sequelize');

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
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople')
const StreamingCodesSQL = require('../sql/src/models/streaming_enpau_code')
const NotificationSQL = require('../sql/src/models/notification');
// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
//NEW: Logout
const logout = require('../controllers/logout')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');
const friendHelper = require('../controllers/friend')
const global = require('../controllers/globals');
const videoSteamingController = require('../controllers/videostreaming')

// Routing
router.route('/:CPID')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth,

        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({
                CPID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            // if (req.userData.user_type === global.system || (req.userData.user_type === global.EPAU && req.userData.userID === req.params.CPID)) {
                try {
                    const cp = await CentivizerPeopleSQL.findByPk(
                        req.params.CPID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!cp) {
                        return res.status(404).json({
                            success: false,
                            error: "Unable to fetch account"
                        })
                    }
                    

                        return res.status(200).json({
                            success: true,
                            centivizerpeople: cp,
                        });
                    

                } catch (error) {
                    console.log(error)
                    return errors_list.general(res, error);
                }

            // } else {
            //     return errors_list.unauthorized(res);
            // }
        }
    )

    .put(checkAuth,

        celebrate({
            params: Joi.object().keys({
                CPID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.accounts_PUT_schema
        }),

        async function (req, res) {
            if (req.userData.user_type === global.system || (req.userData.user_type === global.centivizerpeople && req.userData.userID === req.params.CPID)) {
                try {
                    const cp = await CentivizerPeopleSQL.findByPk(
                        req.params.CPID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!cp) {
                        return res.status(404).json({
                            success: false,
                            error: "Unable to fetch account"
                        })
                    }
                    let newChanges = {
                        first_name: req.body.first_name,
                        middle_name: req.body.middle_name,
                        last_name: req.body.last_name,
                        email:req.body.email
                    }
                    await cp.update(newChanges)

                    return res.status(200).json({
                        success: true,
                        centivizerpeople: cp,
                    });

                } catch (error) {
                    return errors_list.general(res, error);
                }

            } else {
                return errors_list.unauthorized(res);
            }
        }
    )

    .delete(checkAuth,

        celebrate({
            params: Joi.object().keys({
                CPID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            if (req.userData.user_type === global.system || (req.userData.user_type === global.centivizerpeople && req.userData.userID === req.params.CPID)) {
                try {
                    const cp = await CentivizerPeopleSQL.findByPk(
                        req.params.CPID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!cp) {
                        return res.status(404).json({
                            success: false,
                            error: "Unable to fetch account"
                        })
                    }
                    await videoSteamingController.removeSession(cp.id,cp.user_type)
                    await cp.destroy()

                    return res.status(200).json({
                        success: true,
                        centivizerpeople: cp,
                        message:`${cp.id} will be delete in ${2} days`
                    });

                } catch (error) {
                    return errors_list.general(res, error);
                }

            } else {
                return errors_list.unauthorized(res);
            }
        }
    )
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

        const newUser = helper.encryptUserPassword(req.body.password);
        try {
            const cp = await CentivizerPeopleSQL.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                numberOfSubscriptions: 1,
                email:req.body.email||null, 
                user_type: global.centivizerpeople
            });

            await videoSteamingController.startSession(cp.id, cp.user_type)
            return res.status(201).json({
                success: true,
                message: 'Centivizer People created successfully',
                id: cp.id,
                username: cp.username
            });
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }


    });


router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, CentivizerPeopleSQL);
});

router.post('/logout',
     function (req, res) {
    logout.logout(req, res, CentivizerPeopleSQL);
});

router.put('/edit/change_password/:userId',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    if(req.userData.userID === req.params.userId && req.userData.user_type==global.centivizerpeople){
        edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password,res,CentivizerPeopleSQL);
    }else{
        return res.status(401).json({
            success:false,
            error:"Unauthorized"
        })
    }
})

module.exports = router;