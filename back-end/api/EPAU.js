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
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople')
const StreamingCodesSQL = require('../sql/src/models/streaming_enpau_code')
const NotificationSQL = require('../sql/src/models/notification');
const PhysicalUnitManagerSQL = require('../sql/src/models/physical_unit_manager')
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

router.route('/:EPAUID/minimized')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth,

        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({
                EPAUID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
                try {
                    const epau = await EPAUSQL.findByPk(
                        req.params.EPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!epau) {
                        return res.status(404).json({
                            success: false,
                            message: "Unable to fetch account"
                        })
                    }

                    return res.status(200).json({
                        success: true,
                        epau: epau,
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
                            message: "Unable to fetch account"
                        })
                    }
                    const friends = await friendHelper.getAllFriends(epau)
                    // const requests = await enpau.getAllRequests()
                    const friendRequestsSentByUser = await friendHelper.getAllRequestsSentByUser(epau)
                    const friendRequestsSentToUser = await friendHelper.getAllRequestsSentToUser(epau)
                    const residentProfiles = await epau.getResidents();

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

                    Promise.all(profile_notifs).then( (values) => {
                        // console.log(values);

                        return res.status(200).json({
                            success: true,
                            epau: epau,
                            friends: friends,
                            friendRequestsSentByUser:friendRequestsSentByUser,
                            friendRequestsSentToUser:friendRequestsSentToUser,
                            residentProfiles: residentProfiles,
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
                            message: "Unable to fetch account"
                        })
                    }
                    let newChanges = {
                        first_name: req.body.first_name,
                        middle_name: req.body.middle_name,
                        last_name: req.body.last_name,
                        email:req.body.email,
                        phone: req.body.phone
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
                            message: "Unable to fetch account"
                        })
                    }
                    await videoSteamingController.removeSession(epau.id,epau.user_type)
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
        if(req.body.email){
            const existingEmail = await EPAUSQL.findAll({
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
        if(req.body.phone){
            const existingPhone = await EPAUSQL.findAll({
                where:{
                    phone:req.body.phone
                }
            })
            console.log(existingPhone)
            if(existingPhone.length!=0){
                return res.status(400).json({
                    success:false,
                    message:"Phone number already exists"
                })
            }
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
                email:req.body.email||null, 
                user_type: global.EPAU,
                phone: req.body.phone || null
            });
            let codes = []
            for (let i = 0; i < 5; i++) {
                codes[i] = {
                    status: "Unused"
                }
            }
            const streaming_codes = await StreamingCodesSQL.bulkCreate(codes)
            epau.setStreamingCodes(streaming_codes)
            await videoSteamingController.startSession(epau.id, epau.user_type)
            return res.status(201).json({
                success: true,
                message: 'EPAU created successfully',
                id: epau.id,
                username: epau.username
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

router.post('/logout',
     function (req, res) {
    logout.logout(req, res, EPAUSQL);
});
// router.post('/logout', checkAuth, function (req, res) {
//     return res.status(500).json({
//         success: false,
//         message: "log out is unsupported",
//     });
// });
router.put('/edit/change_password/:userId',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    if(req.userData.userID === req.params.userId && req.userData.user_type==global.EPAU){
        edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password,res,EPAUSQL);
    }else{
        return res.status(401).json({
            success:false,
            message:"Unauthorized"
        })
    }
})

router.route('/:EPAUID/units')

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
                            message: "Unable to fetch account"
                        })
                    }
                    let unitDetails=[]
                    await PhysicalUnitManagerSQL.sync({alter :true});
                    unitDetails = await PhysicalUnitManagerSQL.findAll({
                        where:{managerId : epau.id},
                        attributes:{exclude:['createdAt', 'updatedAt']}
                    })
                    return res.status(200).json({
                        success: true,
                        unitDetails
                    })
                    
                } catch (error) {
                    console.log(error)
                    return errors_list.general(res, error);
                }
        }
    )

module.exports = router;