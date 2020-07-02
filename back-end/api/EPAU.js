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
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people')
const StreamingCodesSQL = require('../sql/src/models/streaming_enpau_code')
const NotificationSQL = require('../sql/src/models/notification');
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

// Routing


router.route('/:EPAUID')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth,

        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({
                EPAUID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            // if (req.userData.user_type === global.system || (req.userData.user_type === global.EPAU && req.userData.userID === req.params.EPAUID)) {
                try {
                    const epau = await EPAUSQL.findByPk(
                        req.params.EPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!epau) {
                        return res.status(404).json({
                            success: false,
                            error: "Unable to fetch account"
                        })
                    }
                    const friends = await friendHelper.getAllFriends(epau)
                    // const requests = await enpau.getAllRequests()
                    const friendRequestsSentByUser = await friendHelper.getAllRequestsSentByUser(epau)
                    const friendRequestsSentToUser = await friendHelper.getAllRequestsSentToUser(epau)
                    const residentProfiles = await epau.getResidents();
                    const epProfiles = await epau.getEPs();

                    const own_notifs = await NotificationSQL.findAll({
                        where: {
                            [Op.and]: [
                                {userType: global.EPAU},
                                {userId: req.params.EPAUID},
                                // {hasBeenRead: false},
                            ]
                        }
                    });
                    
                    const profile_notifs = [];
                    for(let i = 0; i < residentProfiles.length; i++){
                        profile_notifs.push(
                            NotificationSQL.findAll({
                                where: {
                                    [Op.and]: [
                                        {userType: global.resident},
                                        {userId: residentProfiles[i].id},
                                        // {hasBeenRead: false},
                                    ]
                                }
                            })
                        );
                    }

                    for(let i = 0; i < epProfiles.length; i++){
                        profile_notifs.push(
                            NotificationSQL.findAll({
                                where: {
                                    [Op.and]: [
                                        {userType: global.EP},
                                        {userId: epProfiles[i].id},
                                        // {hasBeenRead: false},
                                    ]
                                }
                            })
                        );
                    }
                    
                    Promise.all(profile_notifs).then( (values) => {
                        console.log(values);

                        return res.status(200).json({
                            success: true,
                            epau: epau,
                            friends: friends,
                            friendRequestsSentByUser:friendRequestsSentByUser,
                            friendRequestsSentToUser:friendRequestsSentToUser,
                            residentProfiles: residentProfiles,
                            epProfiles: epProfiles,
                            ownNotifications: own_notifs,
                            profileNotifications: values,
                        });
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
                EPAUID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.accounts_PUT_schema
        }),

        async function (req, res) {
            if (req.userData.user_type === global.system || (req.userData.user_type === global.EPAU && req.userData.userID === req.params.EPAUID)) {
                try {
                    const epau = await EPAUSQL.findByPk(
                        req.params.EPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!epau) {
                        return res.status(404).json({
                            success: false,
                            error: "Unable to fetch account"
                        })
                    }
                    let newChanges = {
                        first_name: req.body.first_name,
                        middle_name: req.body.middle_name,
                        last_name: req.body.last_name,
                    }
                    await epau.update(newChanges)

                    return res.status(200).json({
                        success: true,
                        epau: epau,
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
                EPAUID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            if (req.userData.user_type === global.system || (req.userData.user_type === global.EPAU && req.userData.userID === req.params.EPAUID)) {
                try {
                    const epau = await EPAUSQL.findByPk(
                        req.params.EPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!epau) {
                        return res.status(404).json({
                            success: false,
                            error: "Unable to fetch account"
                        })
                    }
                    await epau.destroy()

                    return res.status(200).json({
                        success: true,
                        epau: epau,
                        message:`${epau.id} will be delete in ${2} days`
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
            const epau = await EPAUSQL.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                numberOfSubscriptions: 1,
                user_type: global.EPAU
            });
            let codes = []
            for (let i = 0; i < 5; i++) {
                codes[i] = {
                    status: "Unused"
                }
            }
            const streaming_codes = await StreamingCodesSQL.bulkCreate(codes)
            epau.setStreamingCodes(streaming_codes)
            return res.status(201).json({
                success: true,
                message: 'EPAU created successfully',
                id: epau.id,
                username: epau.username
            });
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }


    });

router.post('/buy-subscription', checkAuth, async function (req, res) {
    try {
        if (req.userData.user_type != global.EPAU) {
            return errors_list.unauthorized(res)
        }
        const you = await EPAUSQL.findByPk(req.userData.userID)
        you.numberOfSubscriptions++
        await you.save()
        return res.status(200).json({
            success: true,
            EPAU: you
        })

    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);

    }
})

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, EPAUSQL);
});

router.post('/logout', checkAuth, function (req, res) {
    return res.status(500).json({
        success: false,
        error: "log out is unsupported",
    });
});

router.get('/find-by-query/:queryString', async function(req, res){
    let tokens = req.params.queryString.split('_');
    for(let i = 0; i < tokens.length; i++) tokens[i] = tokens[i].toLowerCase();

    let results = [];

    //object format: {id, user_type, first_name, middle_name, last_name, #hits}
    for(let ti = 0; ti < tokens.length; ti++){ //for each token, check if it matches anyone's first name, middle name, or lastname
        try {
            let temp_results = await EPAUSQL.findAll({
                where: {
                    [Op.or]: {
                        first_name: tokens[ti],
                        last_name: tokens[ti],
                        last_name: tokens[ti],
                    }
                }
            }); 

            let found;
            for(let i = 0; i < temp_results.length; i++){
                found = false; console.log(temp_results[i].id);
                for(let j = 0; j < results.length; j++){ 
                    if(temp_results[i].id === results[j].id){ 
                        results[j].hits += 1; 
                        found = true;
                    }
                };
                if(!found){
                    results.push({
                        id: temp_results[i].id,
                        user_type: temp_results[i].user_type,
                        first_name: temp_results[i].first_name,
                        middle_name: temp_results[i].middle_name,
                        last_name: temp_results[i].last_name,
                        hits: 1,
                    })
                }
            };

            //now find the ones that do not exactly match
            temp_results = await EPAUSQL.findAll({
                where: {
                    [Op.or]: {
                        first_name: {
                            [Op.like]: '%' + tokens[ti] + '%',
                        },
                        middle_name: {
                            [Op.like]: '%' + tokens[ti] + '%',
                        },
                        last_name: {
                            [Op.like]: '%' + tokens[ti] + '%',
                        },
                    }
                }
            }); 

            found = false;
            for(let i = 0; i < temp_results.length; i++){
                found = false; console.log(temp_results[i].id);
                for(let j = 0; j < results.length; j++){
                    if(temp_results[i].id === results[j].id){
                        results[j].hits += 1;
                        found = true;
                    }
                };
                if(!found){
                    results.push({
                        id: temp_results[i].id,
                        user_type: temp_results[i].user_type,
                        first_name: temp_results[i].first_name,
                        middle_name: temp_results[i].middle_name,
                        last_name: temp_results[i].last_name,
                        hits: 1,
                    })
                }
            };
            
            return res.status(200).json({
                success: true,
                results: results,
            })
            
        } catch (error) {
            return errors_list.general(res, error);
        }
    }
});

module.exports = router;