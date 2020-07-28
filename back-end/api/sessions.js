"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const friendHelper = require('../controllers/friend')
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
const FamilyGroupSQL = require('../sql/src/models/family_group')
const GameVideoSQL = require('../sql/src/models/data_models/game_videos')
const GameSessionSQL = require('../sql/src/models/data_models/game_session')
const LobbySessionSQL = require('../sql/src/models/data_models/lobby_session')
const PedalSQL = require('../sql/src/models/data_models/pedals')
const ScrolledVideoSQL = require('../sql/src/models/data_models/videos_scrolled')

// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const SessionsValidation = require('../request-schemas/sessions/sessions')
const errors_list = require('../controllers/errors');
const global = require('../controllers/globals');
const permissionChecker = require('../controllers/permissionChecker');

router.route('/game-session/:userType/:userId')
    .post(checkAuth, 
        
        celebrate({
            params: Joi.object().keys({
                userType: Joi.string().required(),
                userId: Joi.string().length(36).required()
            }),
            body: SessionsValidation.game_session_POST_schema,
        }),
        
        async function (req, res) {
            try {
                //check if correct role
                if(req.userData.user_type !== global.system){
                    return errors_list.unauthorized(res);
                }

                //check if account actually exists
                let uploader = await SystemSQL.findByPk(req.userData.userID);
                if(!uploader){
                    return errors_list.system_not_found(res, req.userData.userID);
                }

                //create the game session
                let new_game_session;
                let isReplay = (req.body.isReplay)? req.body.isReplay: false;

                if(req.params.userType === global.EP){
                    new_game_session = await GameSessionSQL.create({
                        isExternal: true,
                        start_time: req.body.start_time,
                        finish_time: req.body.finish_time,
                        video_stop_time: req.body.video_stop_time,
                        EPId: req.params.userId,
                        sessionId: req.body.sessionId,
                        gameVideoId: req.body.gameVideoId,
                        isReplay: isReplay,
                    })

                } else if(req.params.userType === global.resident){
                    new_game_session = await GameSessionSQL.create({
                        isExternal: false,
                        start_time: req.body.start_time,
                        finish_time: req.body.finish_time,
                        video_stop_time: req.body.video_stop_time,
                        residentId: req.params.userId,
                        sessionId: req.body.sessionId,
                        gameVideoId: req.body.gameVideoId,
                        isReplay: isReplay,
                    })
                }

                //create the pedals
                let new_pedals = [];
                let at_id = 1;
                req.body.pedals.forEach( (pedal)=>{
                    new_pedals.push({
                        id: at_id++,
                        game_id: new_game_session.id,
                        time_stamp: pedal.time_stamp,
                        pedalling_rate: pedal.pedalling_rate,
                        playback_rate: pedal.playback_rate,
                    });
                });

                await PedalSQL.bulkCreate(new_pedals);

                return res.status(201).json({
                    success: true,
                    message: 'Game session entry created successfully',
                });

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
    )

router.route('/lobby-session/:userType/:userId')
    .post(checkAuth, 
        
        celebrate({
            params: Joi.object().keys({
                userType: Joi.string().required(),
                userId: Joi.string().length(36).required()
            }),
            body: SessionsValidation.lobby_session_POST_schema,
        }),
        
        async function (req, res) {
            try {
                //check if correct role
                if(req.userData.user_type !== global.system){
                    return errors_list.unauthorized(res);
                }

                //check if account actually exists
                let uploader = await SystemSQL.findByPk(req.userData.userID);
                if(!uploader){
                    return errors_list.system_not_found(res, req.userData.userID);
                }

                //create the game session
                let new_lobby_session;
                if(req.params.userType === global.EP){
                    new_lobby_session = await LobbySessionSQL.create({
                        isExternal: true,
                        time_entered: req.body.time_entered,
                        exit_time: req.body.exit_time,
                        EPId: req.params.userId,
                        loginId: req.body.loginId,
                    })

                } else if(req.params.userType === global.resident){
                    new_lobby_session = await LobbySessionSQL.create({
                        isExternal: false,
                        time_entered: req.body.time_entered,
                        exit_time: req.body.exit_time,
                        residentId: req.params.userId,
                        loginId: req.body.loginId,
                    })
                }

                //create records for videos scrolled past
                let scrolled_videos = [];
                let current_id = 1;
                req.body.scrolled_videos.forEach( (scrolled_video)=>{ console.log('id is: ' + current_id);
                    scrolled_videos.push({
                        id: current_id++,
                        session_id: new_lobby_session.id,
                        time_stamp: scrolled_video.time_stamp,
                        gameVideoId: scrolled_video.gameVideoId,
                    })
                })

                await ScrolledVideoSQL.bulkCreate(scrolled_videos);

                return res.status(201).json({
                    success: true,
                    message: 'Lobby session entry created successfully',
                });

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
    )

router.route('/:userType/:userId')
    .get(checkAuth, 

        celebrate({
            params: Joi.object().keys({
                userType: Joi.string().required(),
                userId: Joi.string().length(36).required()
            }),
        }),
        
        async function (req, res) {
            let all_game_sessions, all_lobby_sessions;
            try {
                //check if correct role
                if(req.params.userType === global.EP){
                    let ep = await EPSQL.findByPk(req.params.userId);
                    if(!ep){ return errors_list.EP_not_found(res, req.params.userId);}
                    if(req.userData.user_type !== global.EPAU || ep.EPControllerId !== req.userData.userID){
                        return errors_list.no_permission_over_EP(res);
                    }

                    all_game_sessions = await GameSessionSQL.findAll({
                        where: {
                            EPId: req.params.userId,
                        }
                    });
                    all_lobby_session = await LobbySessionSQL.findAll({
                        where: {
                            EPId: req.params.userId,
                        }
                    });
                    

                } else if(req.params.userType === global.resident){
                    let resident_obj = await ResidentSQL.findByPk(req.params.userId);
                    if(!resident_obj){ return errors_list.resident_not_found(res, req.params.userId);}

                    let permission_error = await permissionChecker.permissionErrorOverResident(req, res, resident_obj, req.userData.user_type, req.userData.userID);
                    if(permission_error){ return permission_error;}

                    all_game_sessions = await GameSessionSQL.findAll({
                        where: {
                            residentId: req.params.userId,
                        }
                    });
                    all_lobby_sessions = await LobbySessionSQL.findAll({
                        where: {
                            residentId: req.params.userId,
                        }
                    });
                
                } else {
                    return errors_list.invalid_type(res);
                }
                
                return res.status(200).json({
                    success: true,
                    game_sessions: all_game_sessions,
                    lobby_sessions: all_lobby_sessions,
                });

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
    )

router.route(`/group/get-all-from-group/:groupId`)
    .get(checkAuth,
        
        celebrate({
            params: Joi.object().keys({
                groupId: Joi.string().length(36).required()
            }),
        }),
        
        async function(req, res){
            try {
                //find the group
                let group = await GroupSQL.findByPk(req.params.groupId);
                if(!group){ return errors_list.group_not_found(res, req.params.groupId);}

                //check access permission
                if(req.userData.user_type == global.system){
                    let system = await SystemSQL.findByPk(req.userData.userID);
                    if(!system){ return errors_list.system_not_found(res, req.userData.userID);}

                } else if(req.userData.user_type == global.admin){
                    let admin = await AdminSQL.findByPk(req.userData.userID);
                    if(!admin){ return errors_list.admin_not_found(res, req.userData.userID);}
                    if(admin.affiliationId !== group.affiliationId){ return errors_list.group_ids_out_of_affiliation(res);}

                } else if(req.userData.user_type === global.staff){
                    let staff = await StaffSQL.findByPk(req.userData.userID);
                    if(!staff){ return errors_list.staff_not_found(res, req.userData.userID);}
                    if(staff.affiliationId !== group.affiliationId){ return errors_list.group_ids_out_of_affiliation(res);}

                    let affiliation = await AffiliationSQL.findByPk(staff.affiliationId);
                    if(!affiliation){ return errors_list.affiliation_not_found(res, staff.affiliationId);}

                    if(affiliation.permission_staff_only_view_groups_and_residents_apart_of){
                        let staff_groups = await staff.getGroups();
                        let found = false;
                        for(let i = 0; i < staff_groups.length; i++){
                            if(staff_groups[i].id === req.params.groupId){
                                found = true;
                                break;
                            }
                        }
                        if(!found){ return errors_list.group_data_access_denied(res);}
                    }
                } else {
                    return errors_list.unauthorized(res);
                }
                
                //get sessions of all residents
                let group_residents = await group.getResident();
                let game_session_promises = [];
                let lobby_session_promises = [];

                group_residents.forEach( (resident)=>{
                    game_session_promises.push(GameSessionSQL.findAll({
                        where: {
                            residentId: resident.id,
                        }
                    }));
                    lobby_session_promises.push(LobbySessionSQL.findAll({
                        where: {
                            residentId: resident.id,
                        }
                    }));
                });

                Promise.all(game_session_promises).then( (game_sessions)=>{
                    
                    Promise.all(lobby_session_promises).then( (lobby_sessions)=>{

                        let collected_sessions = [];
                        for(let i = 0; i < lobby_sessions.length; i++){

                            if(lobby_sessions[i].length === 0 && game_sessions[i].length === 0){ continue;}

                            if(game_sessions[i].length !== 0){
                                collected_sessions.push({
                                    resident_id: game_sessions[i][0].residentId,
                                    lobby_sessions: lobby_sessions[i],
                                    game_sessions: game_sessions[i],
                                });

                            } else {
                                collected_sessions.push({
                                    resident_id: lobby_sessions[i][0].residentId,
                                    lobby_sessions: lobby_sessions[i],
                                    game_sessions: game_sessions[i],
                                });
                            }
                        }

                        return res.status(200).json({
                            success: true,
                            group_sessions: collected_sessions,
                        });
                    });
                });
                
            } catch (error) {
                console.log(console.error());
                return errors_list.general(res, error);
            }
        }
    )

router.route(`/affiliation/get-all-from-affiliation/:affiliationId`)
    .get(checkAuth,
        
        celebrate({
            params: Joi.object().keys({
                affiliationId: Joi.string().length(36).required()
            }),
        }),
        
        async function(req, res){
            try {
                //find the group
                let affiliation = await AffiliationSQL.findByPk(req.params.affiliationId);
                if(!affiliation){ return errors_list.affiliation_not_found(res, req.params.affiliationId);}

                //check access permission
                if(req.userData.user_type == global.system){
                    let system = await SystemSQL.findByPk(req.userData.userID);
                    if(!system){ return errors_list.system_not_found(res, req.userData.userID);}

                } else if(req.userData.user_type == global.admin){
                    let admin = await AdminSQL.findByPk(req.userData.userID);
                    if(!admin){ return errors_list.admin_not_found(res, req.userData.userID);}
                    if(admin.affiliationId !== affiliation.id){ return errors_list.not_admin_of_affiliation(res, req.params.affiliationId);}

                } else if(req.userData.user_type === global.staff){
                    let staff = await StaffSQL.findByPk(req.userData.userID);
                    if(!staff){ return errors_list.staff_not_found(res, req.userData.userID);}
                    if(staff.affiliationId !== affiliation.id){ return errors_list.accounts_not_same_affiliation(res);}

                    if(affiliation.permission_staff_only_view_groups_and_residents_apart_of){
                        return errors_list.group_data_access_denied(res);
                    }
                    
                } else {
                    return errors_list.unauthorized(res);
                }
                
                //get sessions of all residents
                let affiliation_residents = await affiliation.getResidents();
                let game_session_promises = [];
                let lobby_session_promises = [];

                affiliation_residents.forEach( (resident)=>{
                    game_session_promises.push(GameSessionSQL.findAll({
                        where: {
                            residentId: resident.id,
                        }
                    }));
                    lobby_session_promises.push(LobbySessionSQL.findAll({
                        where: {
                            residentId: resident.id,
                        }
                    }));
                });

                Promise.all(game_session_promises).then( (game_sessions)=>{
                    
                    Promise.all(lobby_session_promises).then( (lobby_sessions)=>{

                        let collected_sessions = [];
                        for(let i = 0; i < lobby_sessions.length; i++){

                            if(lobby_sessions[i].length === 0 && game_sessions[i].length === 0){ continue;}

                            if(game_sessions[i].length !== 0){
                                collected_sessions.push({
                                    resident_id: game_sessions[i][0].residentId,
                                    lobby_sessions: lobby_sessions[i],
                                    game_sessions: game_sessions[i],
                                });

                            } else {
                                collected_sessions.push({
                                    resident_id: lobby_sessions[i][0].residentId,
                                    lobby_sessions: lobby_sessions[i],
                                    game_sessions: game_sessions[i],
                                });
                            }
                        }

                        return res.status(200).json({
                            success: true,
                            affiliation_sessions: collected_sessions,
                        });
                    });
                });
                
            } catch (error) {
                console.log(console.error());
                return errors_list.general(res, error);
            }
        }
    )
module.exports = router;