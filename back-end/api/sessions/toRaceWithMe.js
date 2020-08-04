"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../../middleware/check-auth');
const friendHelper = require('../../controllers/friend')
const AdminSQL = require('../../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../../sql/src/models/centivizer_people')
const StreamingCodesSQL = require('../../sql/src/models/streaming_enpau_code')
const FamilyGroupSQL = require('../../sql/src/models/family_group')
const GameVideoSQL = require('../../sql/src/models/session_models/Physical_Centivizerv3/game_videos')
const GameSessionSQL = require('../../sql/src/models/session_models/Physical_Centivizerv3/game_session')
const LobbySessionSQL = require('../../sql/src/models/session_models/Physical_Centivizerv3/lobby_session')
const EventSQL = require('../../sql/src/models/session_models/Physical_Centivizerv3/events')
const ScrolledVideoSQL = require('../../sql/src/models/session_models/Physical_Centivizerv3/videos_scrolled')

// Import helper function
const helper = require('../../functions/helper');
const login = require('../../controllers/login')
const edit_account = require('../../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../../request-schemas/accounts/signup_edit')
const SessionsValidation = require('../../request-schemas/sessions/sessions')
const errors_list = require('../../controllers/errors');
const global = require('../../controllers/globals');
const permissionChecker = require('../../controllers/permissionChecker');

router.route('/game-session')
    .post(checkAuth, 
        
        celebrate({
            body: SessionsValidation.game_session_POST_schema,
        }),
        
        async function (req, res) {
            try {
                //check if correct role
                if(req.userData.user_type !== global.EP && req.userData.user_type !== global.resident){
                    return errors_list.unauthorized(res);
                }

                //check if account actually exists
                let uploader;
                if(req.userData.user_type === global.EP){
                    uploader = await EPSQL.findByPk(req.userData.userID);
                    if(!uploader){ return errors_list.EP_not_found(res, req.userData.userID);}
                } else {
                    uploader = await ResidentSQL.findByPk(req.userData.userID);
                    if(!uploader){ return errors_list.resident_not_found(res, req.userData.userID);}
                }
                
                //create the game session
                let new_game_session;
                let isReplay = (req.body.isReplay)? req.body.isReplay: false;

                let filled_video_id, filled_video_name;

                if(!(req.body.gameVideoId) && !(req.body.gameVideoName)){
                    //can videos go unidentified?
                }
                
                //fill out missing fields
                if(!(req.body.gameVideoId) && req.body.gameVideoName){
                    let video_result = await GameVideoSQL.findAll({
                        where: {
                            name: req.body.gameVideoName,
                        }
                    });
                    if(video_result.length === 0){ return errors_list.video_name_not_found(res, req.body.gameVideoName);}
                    filled_video_id = video_result[0].id;
                    filled_video_name = req.body.gameVideoName;
                }

                if(req.body.gameVideoId && !(req.body.gameVideoName)){
                    let video_result = await GameVideoSQL.findByPk(req.body.gameVideoId);
                    if(!video_result){ return errors_list.video_not_found(res, req.body.gameVideoId);}
                    filled_video_name = video_result.name;
                    filled_video_id = req.body.gameVideoId;
                }

                //create the events
                let total_num_pedals = 0
                req.body.events.forEach( (event)=>{
                    if(!event.playback_rate){
                        total_num_pedals++
                    }
                });
                let pedals_per_second =total_num_pedals/((new Date(req.body.finish_time) - new Date(req.body.start_time))/1000)
                if(req.userData.user_type === global.EP){
                    new_game_session = await GameSessionSQL.create({
                        isExternal: true,
                        start_time: req.body.start_time,
                        finish_time: req.body.finish_time,
                        video_stop_time_in_seconds: req.body.video_stop_time_in_seconds,
                        pedals_per_second: pedals_per_second ,
                        EPId: req.userData.userID,
                        session_id: req.body.session_id,
                        gameVideoId: filled_video_id,
                        gameVideoName: filled_video_name,
                        isReplay: isReplay,
                        total_num_pedals:total_num_pedals
                    })

                } else if(req.userData.user_type === global.resident){
                    new_game_session = await GameSessionSQL.create({
                        isExternal: false,
                        start_time: req.body.start_time,
                        finish_time: req.body.finish_time,
                        video_stop_time_in_seconds: req.body.video_stop_time_in_seconds,
                        pedals_per_second: pedals_per_second,
                        total_num_pedals:total_num_pedals,
                        residentId: req.userData.userID,
                        session_id: req.body.session_id,
                        gameVideoId: filled_video_id,
                        gameVideoName: filled_video_name,
                        isReplay: isReplay,
                    })
                }

                //create the events
                let new_events = [];
                let at_id = 1;
                req.body.events.forEach( (event)=>{
                    new_events.push({
                        id: at_id++,
                        game_id: new_game_session.id,
                        time_stamp: event.time_stamp,
                        playback_rate: event.playback_rate,
                    });
                });

                await EventSQL.bulkCreate(new_events);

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

router.route('/lobby-session')
    .post(checkAuth, 
        
        celebrate({
            body: SessionsValidation.lobby_session_POST_schema,
        }),
        
        async function (req, res) {
            try {
                console.log(req.body)
                //check if correct role
                if(req.userData.user_type !== global.EP && req.userData.user_type !== global.resident){
                    return errors_list.unauthorized(res);
                }

                //check if account actually exists
                let uploader;
                if(req.userData.user_type === global.EP){
                    uploader = await EPSQL.findByPk(req.userData.userID);
                    if(!uploader){ return errors_list.EP_not_found(res, req.userData.userID);}
                } else {
                    uploader = await ResidentSQL.findByPk(req.userData.userID);
                    if(!uploader){ return errors_list.resident_not_found(res, req.userData.userID);}
                }
                

                //create the lobby session
                let new_lobby_session;
                if(req.userData.user_type === global.EP){
                    new_lobby_session = await LobbySessionSQL.create({
                        isExternal: true,
                        time_entered: req.body.time_entered,
                        exit_time: req.body.exit_time,
                        EPId: req.userData.userID,
                        loginId: req.body.loginId,
                    })

                } else if(req.userData.user_type === global.resident){
                    new_lobby_session = await LobbySessionSQL.create({
                        isExternal: false,
                        time_entered: req.body.time_entered,
                        exit_time: req.body.exit_time,
                        residentId: req.userData.userID,
                        loginId: req.body.loginId,
                    })
                }

                //create records for videos scrolled past
                let scrolled_videos = [];
                let current_id = 1;
                let videos_to_resolve = [];

                req.body.scrolled_videos.forEach( (scrolled_video)=>{
                    if(!(scrolled_video.gameVideoId) && scrolled_video.gameVideoName){
                        videos_to_resolve.push(GameVideoSQL.findAll({
                            where: {
                                name: scrolled_video.gameVideoName,
                            }
                        }));

                    } else if(scrolled_video.gameVideoId && !(scrolled_video.gameVideoName)){
                        videos_to_resolve.push(GameVideoSQL.findByPk(scrolled_video.gameVideoId));

                    } else {
                        videos_to_resolve.push({});
                    }
                });

                Promise.all(videos_to_resolve).then( async (resolved_videos)=>{
                    for(let i = 0; i < req.body.scrolled_videos.length; i++){
                        let temp_id = req.body.scrolled_videos[i].gameVideoId, 
                            temp_name = req.body.scrolled_videos[i].gameVideoName;
                            
                        if(!temp_id && temp_name){
                            if(resolved_videos[i].length === 0){ return errors_list.video_name_not_found(res, temp_name);}
                            temp_id = resolved_videos[i][0].id;
                        }

                        if(temp_id && !temp_name){
                            if(!resolved_videos[i]){ return errors_list.video_not_found(res, temp_id);}
                            temp_name = resolved_videos[i].name;
                        }
                        console.log('Game video id: ' + temp_id + ", name: " + temp_name);
                        scrolled_videos.push({
                            id: current_id++,
                            session_id: new_lobby_session.id,
                            time_stamp: req.body.scrolled_videos[i].time_stamp,//resolved_videos[i].time_stamp
                            gameVideoId: temp_id,
                            gameVideoName: temp_name,
                        })
                    }
    
                    await ScrolledVideoSQL.bulkCreate(scrolled_videos);
    
                    return res.status(201).json({
                        success: true,
                        message: 'Lobby session entry created successfully',
                        session_id: new_lobby_session.id
                    });
                })
            
            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
    )

router.route('/user/:userType/:userId')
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
                    all_lobby_sessions = await LobbySessionSQL.findAll({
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

router.route(`/group/:groupId`)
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

router.route(`/affiliation/:affiliationId`)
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