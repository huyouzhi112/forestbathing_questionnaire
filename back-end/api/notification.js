"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');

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
const NotificationSQL = require('../sql/src/models/notification')

// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const RequestValidation = require('../request-schemas/notifications/notifications');
const errors_list = require('../controllers/errors');
const {Sequelize, Op} = require('sequelize')
const global = require('../controllers/globals');

//checks if the user exists, userType is in data(singular) form
async function errorExistence(userType, userId, res){
    try{
        if(userType === global.EP){
            let ep = await EPSQL.findByPk(userId);
            if(!ep){ return errors_list.EP_not_found(res, userId);}

        } else if(userType === global.EPAU){
            let epau = await EPAUSQL.findByPk(userId);
            if(!epau){ return errors_list.EPAU_not_found(res, userId);}
    
        } else if(userType === global.ENPAU){
            let enpau = await ENPAUSQL.findByPk(userId);
            if(!enpau){ return errors_list.ENPAU_not_found(res, userId);}
    
        } else if(userType === global.resident){
            let resident = await ResidentSQL.findByPk(userId);
            if(!resident){ return errors_list.resident_not_found(res, userId);}
    
        } else if(userType === global.admin){
            let admin = await AdminSQL.findByPk(userId);
            if(!admin){ return errors_list.admin_not_found(res, userId);}
    
        } else if(userType === global.staff){
            let staff = await StaffSQL.findByPk(userId);
            if(!staff){ return errors_list.staff_not_found(res, userId);}
    
        } else if(userType === global.system){
            let system = await SystemSQL.findByPk(userId);
            if(!system){ return errors_list.system_not_found(res, userId);}
    
        } else {
            return errors_list.unknown_outsider_type(res);
        }

    } catch(error){
        return error;
    }
}

//checks if the entity instance exists in database and user has control over entity requests
async function errorInHandlingPermission(outsiderType, outsiderId, userID, res){
    if(outsiderType === global.EP){
        //fetch the EP
        const ep = await EPSQL.findByPk(outsiderId);
        if(!ep) { return errors_list.EP_not_found(res, outsiderId); }

        //check the accepter is their controller
        if(ep.EPControllerId !== userID){  console.log('You are not controller');
            return errors_list.unauthorized(res);
        }

        //return no error

    } else if(outsiderType === global.resident){
        //fetch the resident
        const resident = await ResidentSQL.findByPk(outsiderId);
        if(!resident) { return errors_list.resident_not_found(res, outsiderId); }

        //check the accepter is their controller
        if(resident.ResidentControllerId !== userID){  console.log('You are not controller');
            return errors_list.unauthorized(res);
        }

    } else if(outsiderType === global.EPAU || outsiderType === global.ENPAU || outsiderType === global.admin || outsiderType === global.staff || outsiderType === global.system){
        //check the accepter is the person themself
        if(outsiderId !== userID){  console.log('You are not the person');
            return errors_list.unauthorized(res);
        }

    } else {
        return errors_list.unknown_outsider_type(res);
    }
}

router.route('/')   // Get all notifications in the system
    
    .get(checkAuth, async function (req, res) {
        if (req.userData.user_type === global.system) {
            try {
                const notifs = await NotificationSQL.findAll();
                if (!notifs) {return errors_list.notifications_not_found(res);}

                return res.status(200).json({
                    success: true,
                    notifications: notifs,
                });

            } catch (error) {
               return errors_list.general(res, error);
            }

        } else {
            return errors_list.unauthorized(res);
        }
    }
); 
// Don't allow sending notifications from system for now....
/* router.post('/new', checkAuth,      //centivizer system creating a new notif

    celebrate({ body: RequestValidation.notifications_POST_schema, }),

    async function (req, res){
        try{ 
            if(req.userData.user_type === global.system){
                let new_notif = await NotificationSQL.create({
                    userType: req.body.userType,             
                    userId: req.body.userId,

                    hasLinkedRequest: req.body.hasLinkedRequest || false,    
                    requestType: req.body.requestType || '',          
                    requestId: req.body.requestId || '',

                    senderType: req.body.senderType || '',
                    senderId: req.body.senderId || '',

                    hasBeenRead: false, 

                    message: req.body.message || '',              

                    hasRedirect: req.body.hasRedirect || false,         
                    redirect: req.body.redirect || '',
                });

                return res.status(200).json({
                    success: true,
                    notification: new_notif,
                });

            } else {
                return errors_list.unauthorized(res);
            }

        } catch(error){
            return errors_list.general(res, error);
        }
    }
);
 */
async function get_notifs_with_options(req, res, options){
    try{
        //check if applicable type
        // if(req.params.userType === global.EP || req.params.userType === global.resident){ return errors_list.user_does_not_receive_notifications(res);}

        //check the requested account/profile exists
        let existence_error = await errorExistence(req.params.userType, req.params.userId, res);
        if(existence_error){ return existence_error;}

        //check the person has permission to access these requests
        if(req.userData.user_type !== global.system){   //currently allow system admins to access everyone's data, even other system admins
            let permission_error = await errorInHandlingPermission(req.params.userType, req.params.userId, req.userData.userID, res);
            if(permission_error){ return permission_error;}
        }
        
        let notifs = await NotificationSQL.findAll({
            where: {
                [Op.and]: options,
                // [Op.and]: [
                //     {userType: req.params.userType},
                //     {userId: req.params.userId},
                //     // {hasBeenRead: false},
                // ]
            }
        });

        return res.status(200).json({
            success: true,
            notifications: notifs,
        });

    } catch(error){
        return errors_list.general(res, error);
    }
}

router.get('/get-all-unread-for/:userType/:userId', checkAuth,    //get all UNREAD notifications for a user

    celebrate({
        params: Joi.object().keys({
            userType: Joi.string().required(),
            userId: Joi.string().guid().required(),
        }),
    }),

    async function(req, res){
        let options = [
            {userType: req.params.userType},
            {userId: req.params.userId},
            {hasBeenRead: false},
        ]
            
        await get_notifs_with_options(req, res, options);
    }
)

router.get('/get-all-for/:userType/:userId', checkAuth,    //get all notifications for a user

    celebrate({
        params: Joi.object().keys({
            userType: Joi.string().required(),
            userId: Joi.string().guid().required(),
        }),
    }),

    async function(req, res){
        let options = [
            {userType: req.params.userType},
            {userId: req.params.userId},
        ]
        await get_notifs_with_options(req, res, options);
    }
)

router.get('/get-unread-friend-for/:userType/:userId', checkAuth,    //get all notifications for a user

    celebrate({
        params: Joi.object().keys({
            userType: Joi.string().required(),
            userId: Joi.string().guid().required(),
        }),
    }),

    async function(req, res){
        try{
            //check if applicable type
            // if(req.params.userType === global.EP || req.params.userType === global.resident){ return errors_list.user_does_not_receive_notifications(res);}
    
            //check the requested account/profile exists
            let existence_error = await errorExistence(req.params.userType, req.params.userId, res);
            if(existence_error){ return existence_error;}
    
            //check the person has permission to access these requests
            if(req.userData.user_type !== global.system){   //currently allow system admins to access everyone's data, even other system admins
                let permission_error = await errorInHandlingPermission(req.params.userType, req.params.userId, req.userData.userID, res);
                if(permission_error){ return permission_error;}
            }
            
            let notifs = await NotificationSQL.findAll({
                where: {
                    [Op.and]: [
                        {userType: req.params.userType},
                        {userId: req.params.userId},
                        {hasBeenRead: false},
                        {hasLinkedRequest: true},
                        {requestType: 'friend'},
                    ],
                },
            });
    
            return res.status(200).json({
                success: true,
                notifications: notifs,
            });
    
        } catch(error){
            return errors_list.general(res, error);
        }
    }
)

router.put('/mark-as-read/:notifId', checkAuth,

    celebrate({
        params: Joi.object().keys({
            notifId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        //try fetching the notif
        let notif = await NotificationSQL.findByPk(req.params.notifId);
        if(!notif){ return errors_list.notification_with_id_not_found(res, req.params.notifId);}

        //check the user the notification is for still exists
        let existence_error = await errorExistence(notif.userType, notif.userId, res);
        if(existence_error){ return existence_error;}

        //check if the sender has permission
        if(req.userData.user_type !== global.system){   //currently systems users are allowed to access everything, even each other's data
            let permission_error = await errorInHandlingPermission(notif.userType, notif.userId, req.userData.userID, res);
            if(permission_error){ return permission_error;}
        }

        await notif.update({
            hasBeenRead: true,
        });

        return res.status(200).json({
            success: true,
            updated_notification: notif,
        });
    }
); 

module.exports = router;