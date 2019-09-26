const express = require('express');
const router = express.Router();

// Connect to database
const SessionDB = require('../../models/pedalexerciser');
const ResidentDB = require('../../models/user_models/resident');
const UserDB = require('../../models/user_models/user');
const GroupDB = require('../../models/group');
const session =require('../../controllers/session')

// helper function
function GetAllResidentsFromGroupsAsyncLoop(g, affiliationGroupsIDs, res, callback){
    if (g < affiliationGroupsIDs.length) {
        GroupDB.findById(affiliationGroupsIDs[g], function(err,group){
            if (err) {
                res.err.push(err);
            } else if (!group){
                res.missing.push(affiliationGroupsIDs[i] + ' not found!');
            } else {
                group.resident_ids.forEach(function(resID){
                    // console.log(res);
                    // if (!res.residentIDS.toString().includes(resID)) {
                    // }else{
                    //     res.residentIDS.push(resID);

                    // }
                    if(res.residentsIDS.toString().includes(resID)){
                        // do nothing if already within
                    }else{
                        res.residentsIDS.push(resID);

                    }
                })
            }
            GetAllResidentsFromGroupsAsyncLoop(g+1, affiliationGroupsIDs, res, callback)
        })
    } else {
        callback();
    }
}

function GetAllSessionsFromResidents(i, resident_ids, res, callback){
    if (i < resident_ids.length){
        
        SessionDB.find({user_id: resident_ids[i]}, function(err,sessions){
            if (err) {
                res.err.push(err);
            } else if (!sessions){
                res.missing.push(sessions[i] + ' not found!');
            } else {
                res.sessions.push(sessions);
            }
    console.log(i,resident_ids.length)

            GetAllSessionsFromResidents(i+1,resident_ids,res,callback)
        })
    }else{
        callback();
    }
}

function StaffWithinSameGroupAsResidentAsyncLoop(i, userID, resident_id, group_ids, callback) {
    if (i < group_ids.length) {
        GroupDB.findById(group_ids[i], function(err,group){
            if (err) {
                console.log(err); //only log error do not need to return it
                // return res.status(500).send(err);
            } else if (!group){
                console.log('Group not found'); //only log error do not need to return it
            } else {
                // If includesstaff and resident then send
                const includesStaff = group.staff_ids.toString().includes(userID);
                const includesResident = group.resident_ids.toString().includes(resident_id);
                // Base case 1, if the staff and resident are in the same group
                if(includesStaff && includesResident){
                    return callback(true);
                }
            }
            StaffWithinSameGroupAsResidentAsyncLoop(i+1, userID, resident_id, group_ids, callback);
        })
    } else {
        // Base case 2, if the staff and resident are not in the same group
        return callback(false);
    }
}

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
                    end_time:Date.toString(req.body.eventList[req.body.eventList.length-1].timestamp),
                    eventList:req.body.eventList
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
                    eventList:req.body.eventList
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
            // console.log(req.body)
            // Guest accounts do not need to verify
            SessionDB.create({
                user_id: null,
                affiliation_id:null,
                group_ids:[],
                activity:'Physical Centivizer',
                datetime:req.body.datetime,
                start_time:Date.toString(req.body.datetime),
                end_time:Date.toString(req.body.eventList[req.body.eventList.length-1].timestamp)||Date.now(),
                eventList:req.body.eventList
            })
            .then(session => {
                return res.status(201).json({
                    message: 'Session created successfully',
                    session_id: session._id
                });
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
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
