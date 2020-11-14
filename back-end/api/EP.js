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
const videoSteamingController = require('../controllers/videostreaming')

// Routing

router.get('/:EPID/minimized',checkAuth,

    //check formatting of adminID
    celebrate({
        params: Joi.object().keys({
            EPID: Joi.string().length(36).required()
        }),
    }),

    async function (req, res) {
        try {
            const ep = await EPSQL.findByPk(
                req.params.EPID,
                { include: [
                    { model: EPAUSQL, foreignKey: 'EPControllerId', as: 'EPController', attributes: ['id', 'first_name', 'last_name','email'] },
                ],
                attributes: { exclude: ['updatedAt', 'salt', 'saltedHash'] } }
            );
            if (!ep) {
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch account"
                })
            }
            return res.status(200).json({
                success: true,
                ep: ep,
            });
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    }
)

router.route('/:EPID')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth,

        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({
                EPID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            try {
                const ep = await EPSQL.findByPk(
                    req.params.EPID,
                    { attributes: { exclude: ['updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!ep) {
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch account"
                    })
                }
                // if (req.userData.user_type === global.system) {

                // } else if (req.userData.user_type == global.EPAU && req.userData.userID == ep.EPControllerId) {

                // } else {
                //     return errors_list.unauthorized(res);
                // }
                const friends = await friendHelper.getAllFriends(ep)
                // const requests = await enpau.getAllRequests()
                const friendRequestsSentByUser = await friendHelper.getAllRequestsSentByUser(ep)
                const friendRequestsSentToUser = await friendHelper.getAllRequestsSentToUser(ep)
                return res.status(200).json({
                    success: true,
                    ep: ep,
                    friends: friends,
                    friendRequestsSentByUser:friendRequestsSentByUser,
                    friendRequestsSentToUser:friendRequestsSentToUser
                });
            } catch (error) {
                console.log(error)
                return errors_list.general(res, error);
            }
        }
    )

    .put(checkAuth,

        celebrate({
            params: Joi.object().keys({
                EPID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.residents_PUT_schema
        }),

        async function (req, res) { console.log('Im in');
            try {
                const ep = await EPSQL.findByPk(
                    req.params.EPID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!ep) {
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch account"
                    })
                }
                if (req.userData.user_type === global.system) {

                } else if (req.userData.user_type == global.EPAU && req.userData.userID == ep.EPControllerId) {

                } else {
                    return errors_list.unauthorized(res);
                }
                let newChanges = {
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name,
                    last_name: req.body.last_name,
                    birth_date:req.body.birth_date,
                    age:req.body.age,
                    street_address: req.body.street_address,
                    city: req.body.city,
                    province: req.body.province,
                    country: req.body.country,
                    postal_code: req.body.postal_code,
                }
                await ep.update(newChanges)

                return res.status(200).json({
                    success: true,
                    ep: ep,
                });
            } catch (error) {
                console.log(error)
                return errors_list.general(res, error);
            }
        }
    )

    .delete(checkAuth,

        celebrate({
            params: Joi.object().keys({
                EPID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            try {
                const ep = await EPSQL.findByPk(
                    req.params.EPID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!ep) {
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch account"
                    })
                }
                if (req.userData.user_type === global.system) {

                } else if (req.userData.user_type == global.EPAU && req.userData.userID == ep.EPControllerId) {

                } else {
                    return errors_list.unauthorized(res);
                }
                await videoSteamingController.removeSession(ep.id,ep.user_type)
                await ep.destroy()

                return res.status(200).json({
                    success: true,
                    ep: ep,
                    message:`${ep.id} will be delete in ${2} days`
                });
            } catch (error) {
                console.log(error)
                return errors_list.general(res, error);
            }
        }
    );
router.post('/new-subscription',

    celebrate({ body: SignupEditValidation.accounts_POST_schema }),
    checkAuth,
    async function (req, res) {
        if (req.userData.user_type != global.EPAU) {
            return errors_list.unauthorized(res)
        }
        // Add this user to User Database
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            return errors_list.password_too_weak(res);
        }

        // const newUser = helper.encryptUserPassword(req.body.password);
        try {
            // Check if the epau has enough subscriptions bought
            const epau = await EPAUSQL.findByPk(req.userData.userID)
            if (!epau) {
                return res.status(400).json({
                    success: false,
                    error: "Your account doesn't exist"
                })
            }
            const epauresidents = await epau.getResidents()
            const epauEPs = await epau.getEPs()
            if ((epauresidents.length + epauEPs.length) >= epau.numberOfSubscriptions) {
                return res.status(401).json({
                    success: false,
                    error: "You dont have enough subscriptions to create another EP account"
                })
            }
            // TODO: fix username
            const ep = await EPSQL.create({
                username: req.body.username, //|| req.body.first_name+ "_" + req.body.last_name + "_" + ,
                // salt: newUser.salt,
                // saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                age: req.body.age || -1,
                user_type: global.EP,
                profile_status: "Subscribed",
                EPControllerId: epau.id
            });
            await videoSteamingController.startSession(ep.id, ep.user_type)
            return res.status(201).json({
                success: true,
                message: 'EP created successfully',
                id: ep.id,
                username: ep.username
            });
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }


    });

// router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
//     login.login(req, res, EPAUSQL);
// });

router.post('/logout', checkAuth, function (req, res) {
    return res.status(500).json({
        success: false,
        error: "log out is unsupported",
    });
});


module.exports = router;