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
const StreamingCodesSQL = require('../sql/src/models/streaming_enpau_code')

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

router.route('/:ENPAUID/minimized')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth,

        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({
                ENPAUID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            // if (req.userData.user_type === global.system || (req.userData.user_type === global.ENPAU && req.userData.userID === req.params.ENPAUID)) {
                try {
                    const enpau = await ENPAUSQL.findByPk(
                        req.params.ENPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!enpau) {
                        return res.status(404).json({
                            success:false,
                            error:"Unable to fetch account"
                        })                    
                    }

                   
                    return res.status(200).json({
                        success: true,
                        enpau: enpau,
                    });

                } catch (error) {
                    return errors_list.general(res, error);
                }

            // } else {
            //     return errors_list.unauthorized(res);
            // }
        }
    )
router.route('/:ENPAUID')

    //get admin by ID: only for systems or admin themself
    .get(checkAuth,

        //check formatting of adminID
        celebrate({
            params: Joi.object().keys({
                ENPAUID: Joi.string().length(36).required()
            }),
        }),

        async function (req, res) {
            // if (req.userData.user_type === global.system || (req.userData.user_type === global.ENPAU && req.userData.userID === req.params.ENPAUID)) {
                try {
                    const enpau = await ENPAUSQL.findByPk(
                        req.params.ENPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!enpau) {
                        return res.status(404).json({
                            success:false,
                            error:"Unable to fetch account"
                        })                    
                    }

                    const friends = await friendHelper.getAllFriends(enpau)
                    // const requests = await enpau.getAllRequests()
                    const friendRequestsSentByUser = await friendHelper.getAllRequestsSentByUser(enpau)
                    const friendRequestsSentToUser = await friendHelper.getAllRequestsSentToUser(enpau)
                    return res.status(200).json({
                        success: true,
                        enpau: enpau,
                        friends:friends,
                        friendRequestsSentByUser:friendRequestsSentByUser,
                        friendRequestsSentToUser:friendRequestsSentToUser
                    });

                } catch (error) {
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
                ENPAUID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.accounts_PUT_schema
        }),

        async function (req, res) {
            if (req.userData.user_type === global.system || (req.userData.user_type === global.ENPAU && req.userData.userID === req.params.ENPAUID)) {
                try {
                    const enpau = await ENPAUSQL.findByPk(
                        req.params.ENPAUID,
                        { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                    );
                    if (!enpau) {
                        return res.status(404).json({
                            success:false,
                            error:"Unable to fetch account"
                        })                    
                    }
                    
                    let newChanges = {
                        first_name: req.body.first_name,
                        middle_name: req.body.middle_name,
                        last_name: req.body.last_name,
                        email:req.body.email,
                    }
                    await enpau.update(newChanges)
                    
                    return res.status(200).json({
                        success: true,
                        enpau: enpau,
                    });

                } catch (error) {
                    return errors_list.general(res, error);
                }

            } else {
                return errors_list.unauthorized(res);
            }
        }
    )

    .delete(
        
        checkAuth, 
        
        async function (req, res) {
        if (req.userData.user_type === global.system || (req.userData.user_type === global.ENPAU && req.userData.userID === req.params.ENPAUID)) {
            try {
                const enpau = await ENPAUSQL.findByPk(
                    req.params.ENPAUID,
                    { attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } }
                );
                if (!enpau) {
                    return res.status(404).json({
                        success:false,
                        error:"Unable to fetch account"
                    })                    
                }
                
                await videoSteamingController.removeSession(enpau.id,enpau.user_type)
                await enpau.destroy()
                
                return res.status(200).json({
                    success: true,
                    enpau: enpau,
                    message:`${enpau.id} will be delete in ${2} days`
                });

            } catch (error) {
                return errors_list.general(res, error);
            }

        } else {
            return errors_list.unauthorized(res);
        }
    })

router.post('/signup', checkAuth,

    celebrate({ body: SignupEditValidation.enpau_POST_schema }),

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
            // Check if streaming code exists or if its already been used
            const streaming_code = await StreamingCodesSQL.findByPk(req.body.streaming_code)
            if(!streaming_code){
                return res.status(404).json({
                    success:false,
                    error:"Streaming Code not found"
                })
            }
            // Check if that person who sent the streaming code still is using our product
            const epau  = await EPAUSQL.findByPk(streaming_code.EPAUId)
            if(!epau){
                return res.status(400).json({
                    success:false,
                    error:"The person who owns the streaming code isn't using the Centivizer System anymore"
                })
            }
            if(streaming_code.status=='Used'){
                return res.status(400).json({
                    success:false,
                    error:"Streaming Code has already been used"
                })
            }
            
            const enpau = await ENPAUSQL.create({
                username: req.body.username,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
                first_name: req.body.first_name,
                middle_name: req.body.middle_name || '',
                last_name: req.body.last_name,
                email:req.body.email||null, 
                user_type: global.ENPAU
            });
            // Update streaming code
            await streaming_code.update({status:"Used"})
            await enpau.setStreamingCode(streaming_code)
            // Automatically add as friend
            await friendHelper.addFriend(enpau,epau)

            await videoSteamingController.startSession(enpau.id, enpau.user_type)
            return res.status(201).json({
                success: true,
                message: 'ENPAU created successfully',
                id: enpau.id,
                username: enpau.username
            });
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }


    });

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, ENPAUSQL);
});

router.post('/logout', checkAuth, function (req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    //return res.status(200).send('Success');
    return res.status(500).json({
        success: false,
        error: "log out is unsupported",
    });
});
router.put('/edit/change_password/:userId',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    if(req.userData.userID === req.params.userId && req.userData.user_type==global.ENPAU){
        edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password,res,ENPAUSQL);
    }else{
        return res.status(401).json({
            success:false,
            error:"Unauthorized"
        })
    }
})


module.exports = router;