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
const GameVideoSQL = require('../sql/src/models/session_models/Physical_Centivizerv3/game_videos')

// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');
const global = require('../controllers/globals')

router.route('/')
    .post(checkAuth, 
        
        celebrate({
            body: SignupEditValidation.game_videos_POST_schema,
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

                const new_video = await GameVideoSQL.create({
                    name: req.body.name,
                    date_created: req.body.dateCreated,
                    length: req.body.videoLength,
                });

                return res.status(201).json({
                    success: true,
                    message: 'Game video entry created successfully',
                    video: new_video,
                });

            } catch (error) {
                return errors_list.general(res, error);
                console.log(error);
            }
        }
    )
    .get(checkAuth, 
        
        async function (req, res) {
            try {
/*                 //check if correct role
                if(req.userData.user_type !== global.system){
                    return errors_list.unauthorized(res);
                }

                //check if account actually exists
                let getter = await SystemSQL.findByPk(req.userData.userID);
                if(!getter){
                    return errors_list.system_not_found(res, req.userData.userID);
                }
 */
                let all_videos = await GameVideoSQL.findAll();

                return res.status(201).json({
                    success: true,
                    videos: all_videos,
                });

            } catch (error) {
                return errors_list.general(res, error);
                console.log(error);
            }
        }
    )

router.route('/:videoId')
    .delete(checkAuth, 
        
        celebrate({
            params: Joi.object().keys({
                videoId: Joi.string().length(36).required()
            }),
        }),
        
        async function (req, res) {
            try {
                //check if correct role
                if(req.userData.user_type !== global.system){
                    return errors_list.unauthorized(res);
                }

                //check if account actually exists
                let deleter = await SystemSQL.findByPk(req.userData.userID);
                if(!deleter){
                    return errors_list.system_not_found(res, req.userData.userID);
                }

                const video_to_delete = await GameVideoSQL.findByPk(req.params.videoId);
                if(!video_to_delete){
                    return errors_list.video_not_found(res, req.params.videoId);
                }

                await video_to_delete.destroy();

                let all_videos = await GameVideoSQL.findAll();

                return res.status(201).json({
                    success: true,
                    message: 'Game video entry deleted successfully',
                    videos: all_videos,
                });

            } catch (error) {
                console.log(error);
                return errors_list.general(res, error);
            }
        }
    )

module.exports = router;