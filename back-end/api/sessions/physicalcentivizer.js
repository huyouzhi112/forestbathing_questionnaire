"use strict";

const express = require('express');
const router = express.Router();

// Connect to database
const SessionDB = require('../../sql/src/models/session_models/Physical_Centivizer/physical_centivizer');
const ResidentDB = require('../../models/user_models/resident');
const UserDB = require('../../models/user_models/user');
const GroupDB = require('../../models/group');
const session =require('../../controllers/session')
const logging = require('../../controllers/logging')
const getIpAddress = require("../../controllers/getIPaddress")

// Routing
router.route('/')
    //get all sessions
    .get(function(req,res){
        session.getAllSessions(req,res,SessionDB);
    })
    // post a session
    .post(async function(req, res){
        if (req.userData.user_type === 'User'){
            try{
                const user = await UserDB.findById(req.userData.userID)
                if(!user){
                    const err = new Error('Unable to fetch userID: ' + req.userData.userID);
                    err.status = 404;
                    throw err;
                }
                
                const session = await SessionDB.create({
                    user_id: req.userData.userID,
                    affiliation_id:null,
                    group_ids:[],
                    activity:'Physical Centivizer',
                    datetime:req.body.datetime,
                    start_time:Date.toString(req.body.datetime),
                    // end_time:Date.toString(req.body.eventList[req.body.eventList.length-1].timestamp),
                    eventList:req.body.eventList,
                    ip_address:getIpAddress.getIp(req)||"No where"
                })
                user.session_ids.pedal_exerciser.push(session._id);
                const updUser = await (user.save())
                return res.status(200).json({msg:"Successfully posted session to your account"})
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }
 
        } else if (req.userData.user_type === 'Resident'){
            try{
                const user = await ResidentDB.findById(req.userData.userID)
                if(!user){
                    const err = new Error('Unable to fetch userID: ' + req.userData.userID);
                    err.status = 404;
                    throw err;
                }
                const session = await SessionDB.create({
                    user_id: req.userData.userID,
                    affiliation_id:user.affiliation_id,
                    group_ids:user.group_ids,
                    activity:'Physical Centivizer',
                    datetime:req.body.datetime,
                    start_time:Date.toString(req.body.datetime),
                    end_time:Date.toString(req.body.eventList[req.body.eventList.length-1].timestamp),
                    eventList:req.body.eventList,
                    ip_address:getIpAddress.getIp(req)||"No where"
                })
                user.session_ids.pedal_exerciser.push(session._id);
                const updUser = await (user.save())
                return res.status(200).json({msg:"Successfully posted session to your account"})
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
            }
            // let res_body = {};
            // SessionDB.create({
            //     user_id: req.userData.userID,
            //     activity:'physical-centivizer',
            //     datetime:req.body.datetime,
            //     speeds:req.body.speeds,
            //     eventList:req.body.eventList
            // })
            // .then(session => {
            //     res_body['message'] = 'Session created successfully';
            //     res_body['session_id'] = session._id;
            //     return (ResidentDB.findById(req.userData.userID) );
            // })
            // .then(resident => {
            //     if(!resident){
            //         const err = new Error('Unable to fetch residentID: ' + req.userData.userID);
            //         err.status = 404;
            //         throw err;
            //     }
            //     resident.session_ids.pedal_exerciser.push(res_body['session_id']);
            //     return resident.save();
            // })
            // .then(resident => {
            //     if (!resident) {
            //         res_body['resident'] = 'Unable to update new session to resident ID: ' + req.userData.userID;
            //     } else {
            //         res_body['resident'] = 'New session added successfully';
            //     }
            //     return res.status(201).json(res_body);
            // })
            // .catch(err => {
            //     console.log(err);
            //     return res.status(500).json({
            //         error: err
            //     });
            // });
        } else if (req.userData.user_type === 'Unauthorized'){
            // logging.logData(req,"Physical Centivizer")

            // console.log(req.body)
            // Guest accounts do not need to verify
            SessionDB.create({
                user_id: null,
                affiliation_id:null,
                group_ids:[],
                activity:'Physical Centivizer',
                datetime:req.body.datetime,
                start_time:req.body.start_time,
                end_time:req.body.end_time,
                rejectedVideos:req.body.rejectedVideos,
                videoPlayed:req.body.videoPlayed,//Date.toString(req.body.eventList[req.body.eventList.length-1].timestamp)||Date.now(),
                eventList:req.body.eventList,
                numberOfPeddlesPerPlayer:req.body.numberOfPeddlesPerPlayer,
                gameMode:req.body.gameMode,
                // numberOfPlayers:req.body.numberOfPlayers,
                ip_address:getIpAddress.getIp(req)||"No where"
            })
            .then(session => {
                return res.status(201).json({
                    message: 'Session created successfully',
                    session_id: session._id
                });
            })
            .catch(err => {
                console.log(err)
                return res.status(500).json({
                    error: err
                });
            });
        } else {
            logging.logError(err, "Physical")

            return res.status(401).json({ error: 'Unauthorized' });
        }
    })
router.get('/researcher/',async function (req,res){
    const sessions = await SessionDB.find({ip_address:"::ffff:142.166.42.222::ffff:142.166.42.222"})
    return res.status(200).json({success:true,sessions:sessions})
})
// Get all sessions from a user
router.get('/user/:userID', function(req,res){
    session.getOneUserAllSessions(req,res,SessionDB);
})

// get all sessions from a resident
router.get('/resident/:residentID', function(req,res){
    session.getOneResidentAllSessions(req,res,SessionDB);
})

// get all sessions from a group
router.get('/group/:groupID', function(req,res){
    session.getOneGroupAllSessions(req,res,SessionDB);
})

// get all sessions from a affliation
router.get('/affiliation/:affiliationID', function(req,res){
    session.getOneAffiliationAllSessions(req,res,SessionDB);
})

// get a specific session
router.get('/:sessionID', function(req,res){
    session.getOneSession(req,res,SessionDB);
})

module.exports = router;
