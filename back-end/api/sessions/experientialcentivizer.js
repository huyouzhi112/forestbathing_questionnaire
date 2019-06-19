var express = require('express');
var router = express.Router();

// Connect to database
var SessionDB = require('../../models/experientialcentivizer');
var ResidentDB = require('../../models/user_models/resident');
var AdminDB = require('../../models/user_models/admin')
var AffiliationDB  = require('../../models/affiliation');
var UserDB = require('../../models/user_models/user');
var GroupDB = require('../../models/group');
var StaffDB = require('../../models/user_models/staff');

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
                    if (!res.residentIDS.toString().includes(resID)) {
                        res.residentIDS.push(resID);
                    }
                    // if(res.residentsIDS.toString().includes(resID)){
                    //     // do nothing if already within
                    // }else{
                    //     res.residentsIDS.push(resID);

                    // }
                })
            }
            GetAllResidentsFromGroupsAsyncLoop(g++, affiliationGroupsIDs, res, callback)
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
            GetAllSessionsFromResidents(i++,resident_ids,res,callback)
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
    .get(function(req, res){
        if (req.userData.user_type === 'Researcher' || req.userData.user_type === 'System'){
            SessionDB.find()
            .then(sessions => {
                if (!sessions) {
                    return res.status(404).json({
                        message: 'Unable to fetch session(s)'
                    });
                }
                return res.status(200).json({
                    session: sessions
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
    // post a session
    .post(function(req, res){
        if (req.userData.user_type === 'User'){
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: req.userData.userID,
                activity: req.body.activity,
                data: req.body.data || {}
            })
            .then(session => {
                return (UserDB.findByIdAndUpdate(req.userData.userID, {$push: {session_ids: { experiential_centivizer: session._id }}}), session._id)
            })
            .then(user, session_id => {
                if (!user) {
                    return res.status(404).json({
                        message: 'Unable to update new session to user ID: ' + req.userData.userID
                    });
                }
                return res.status(201).json({
                    message: 'Session created successfully',
                    user: 'New session added successfully',
                    id: session_id
                });
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
        } else if (req.userData.user_type === 'Resident'){
            SessionDB.create({
                datetime: req.body.datetime,
                user_id:req.userData.userID,
                activity: req.body.activity,
                data: req.body.data || {}
            })
            .then(session => {
                return (ResidentDB.findByIdAndUpdate(req.userData.userID, { $push: {session_ids: { experiential_centivizer: session._id }}}), session._id)
            })
            .then(resident, session_id => {
                if (!resident) {
                    return res.status(404).json({
                        message: 'Unable to update new session to resident ID: ' + req.userData.userID
                    });
                }
                return res.status(201).json({
                    message: 'Session created successfully',
                    resident: 'New session added successfully',
                    id: session_id
                });
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
        } else if (req.userData.user_type === 'Unauthorized'){
            // Guest accounts do not need to verify
            SessionDB.create({
                user_id: null,
                settings: {
                    todo_style: req.body.settings.todo_style
                },
                speedEngine: {
                    gameMode: req.body.speedEngine.gameMode,
                    minSpeed: req.body.speedEngine.minSpeed,
                    acceleration: req.body.speedEngine.acceleration,
                    maxSpeed: req.body.speedEngine.maxSpeed,
                    speed: req.body.speedEngine.speed,
                    deceleration: req.body.speedEngine.deceleration,
                    acc_acceleration: req.body.speedEngine.acc_acceleration,
                    dcc_deceleration: req.body.speedEngine.dcc_deceleration,
                    friction: req.body.speedEngine.friction
                },
                off_road: req.body.off_road,
                dateTime: req.body.dateTime,
                time_stamps: req.body.time_stamps,
                //   [{
                //     start_time:req.body.time_stamps.start_time,
                //     end_time:req.body.time_stamps.end_time,
                //     start_coor:req.body.timestamps.start_coor,
                //     // {
                //     //   x:req.body.time_stamps.start_coor.x,
                //     //   y:req.body.time_stamps.start_coor.y,
                //     //   z:req.body.time_stamps.start_coor.z
                //     // },
                //     end_coor:req.body.timestamps.end_coor,
                //     // {
                //     //   x:req.body.time_stamps.end_coor.x,
                //     //   y:req.body.time_stamps.end_coor.y,
                //     //   z:req.body.time_stamps.end_coor.z
                //     // },
                //     operation:req.body.time_stamps.operation
                //   }],
                NPCs: req.body.NPCs,
                //   [
                //     {
                //       start_time:req.body.NPCs.start_time,
                //       NPC:req.body.NPCs.NPC,
                //       x:req.body.NPCs.x,
                //       y:req.body.NPCs.y,
                //       complete:req.body.NPCs.complete
                //     }
                //   ],
                speed_report: req.body.speed_report,
                //   [
                //     {
                //       start_time:req.body.speed_report.start_time,
                //       end_time:req.body.speed_report.end_time,
                //       speed:req.body.speed_report.speed,
                //       instant_end_acceleration:req.body.speed_report.instant_end_acceleration
                //     }
                //   ],
                collisions: [],
                input_aggregate: req.body.input_aggregate,
                //   {
                //     num_inputs:req.body.input_aggregate.num_inputs,
                //     max_time_without_input:req.body.input_aggregate.max_time_without_input,
                //     collisions:req.body.input_aggregate.collisions,
                //     collision_time:req.body.input_aggregate.collision_time
                //   },
                interactions: req.body.interactions,
                //   {
                //     num_interations:req.body.interactions.num_interations,
                //     completed_interations:req.body.interactions.completed_interations
                //   },
                off_road: req.body.off_road,
                todo_info: {
                    total_num_todo_items:req.body.todo_info.total_num_todo_items,
                    num_todo_completed:req.body.todo_info.num_todo_completed
                }
            })
            .then(session => {
                return res.status(201).json({
                    message: 'Session created successfully',
                    id: session._id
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
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher' || (req.userData.user_type === 'User' && req.params.userID === req.userData.userID)){
        SessionDB.find({user_id: req.params.userID})
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    error: 'Unable to fetch session(s) of user ID: ' + req.params.userID
                });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
    } else if (req.userData.user_type === 'LinkedAccount'){
        // Verify if person requesting is caregiver of user
        UserDB.findById(req.params.userID)
        .then(user => {
            if (!user) {
                return res.status(404).json({
                    message: 'Unable to fetch the user ID: ' + req.params.userID
                });
            }
            if (user.linked_account_ids.toString().includes(req.userData.userID)) {
                return SessionDB.find({user_id: user._id});
            } else {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    message: 'Unable to fetch the session(s) of user ID: ' + req.params.userID
                });
            }
            return res.status(200).json({
                session: sessions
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

// get all sessions from a resident
router.get('/resident/:residentID', function(req,res){
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher' || (req.userData.user_type ==='Resident' && req.params.residentID === req.userData.userID)){
        SessionDB.find({user_id: req.params.residentID})
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    message: 'Unable to fetch session(s) of resident ID: ' + req.params.residentID
                });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
    } else if (req.userData.user_type === 'Staff'){
        //Find staff's groups and check if staffWithinGroup and residentWithinGroup, if so, then staff can get all sessions
        //Staff has multiple groups so search within each group
        StaffDB.findById(req.userData.userID)
        .then(staff => {
            if (!staff) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
            return GroupDB.findOne({staff_ids: req.userData.userID, resident_ids: req.params.residentID});
        })
        .then(group => {
            if (!group) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
            return SessionDB.find({user_id: req.params.residentID});
        })
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    message: 'Unable to fetch session(s) of resident ID: ' + req.params.residentID
                });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
            // , function(err,staff){
            // if(err){
            //     return res.status(200).send(err);
            // }
            // StaffWithinSameGroupAsResidentAsyncLoop(0,req.userData.userID, req.params.residentID,staff.group_ids, function(inSameGroup){
            //     if(inSameGroup){
            //         // return res.status(404).send("Within same group");
            //         SessionDB.find({user_id:req.params.residentID}, function(err,sessions){
            //             if(err){
            //                 return res.status(500).send(err);
            //             }
            //             return res.status(200).send(sessions);
            //         })
            //     }else{
            //         return res.status(401).send("Not within same group");
            //     }
    
            // })
            // })
            // staff.group_ids.forEach((group_id)=>{
            //     GroupDB.findById(group_id, function(err,group){
            //         if(err){
            //             console.log(err); //only log error do not need to return it
            //             // return res.status(500).send(err);
            //         }
            //         const staffWithinGroup=group.staff_ids.toString().includes(req.userData.userID);//extra error check
            //         const residentWithinGroup=group.resident_ids.toString().includes(req.params.residentID);
            //         //If true, staff can get all sessions
            //         if(staffWithinGroup&&residentWithinGroup){
            //             SessionDB.find({user_id:req.params.residentID}, function(err,sessions){
            //                 if(err){
            //                     return res.status(500).send(err);
            //                 }
            //                 return res.status(200).send(sessions);
            //             })
            //         }else{
            //             return res.status(401).send('Unauthorized');
            //         }
            //     })
            // })

    } else if (req.userData.user_type === 'Admin'){
        // Verify if resident is in the affiliation that admin is in control of
        AffiliationDB.findOne({admin_id: req.userData.userID})
        .then(affiliation => {
            if (!affiliation) {
                return res.status(404).json({
                    message: 'Unable to find the affiliation you belong to'
                });
            }
            if (affiliation.resident_ids.toString().includes(req.params.residentID)) {
                return SessionDB.find({user_id: req.params.residentID});
            } else {
                return res.status(401).json({
                    error: 'Resident ID: ' + req.params.residentID + ' is not under the same affiliation'
                });
            }
        })
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    message: 'Unable to fetch sessions(s) of resident ID: ' + req.params.residentID
                });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,affiliation){
        //     if(err){
        //         return res.status(500).send(err);
        //     }else{
        //         console.log(affiliation);
        //         const residentUnderAffiliation= affiliation.resident_ids.toString().includes(req.params.residentID);
        //         if(residentUnderAffiliation){
        //             SessionDB.find({user_id:req.params.residentID}, function(err,sessions){
        //                 if(err){
        //                     return res.status(500).send(err);
        //                 }
        //                 return res.status(200).send(sessions);
        //             })
        //         }else{
        //             return res.status(401).send('Resident not under same Affiliation');
        //         }
        //     }
        // })
    } else if (req.userData.user_type === 'LinkedAccount'){
        // Verify if person requesting is caregiver of resident
        ResidentDB.findById(req.params.residentID)
        .then(resident => {
            if (!resident) {
                return res.status(404).json({
                    message: 'Unable to fetch resident ID: ' + req.params.residentID
                });
            }
            if (resident.linked_account_ids.toString().includes(req.userData.userID)) {
                return SessionDB.find({user_id: resident._id});
            } else {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    message: 'Unable to fetch session(s) of resident ID: ' + req.params.residentID
                });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,resident){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     console.log(resident);
        //     // if a linked account then good
        //     if(resident.linked_account_ids.toString().includes(req.userData.userID)){
        //         SessionDB.find({user_id:resident._id}, function(err,sessions){
        //             if(err){
        //                 return res.status(500).send(err);
        //             }
        //           return res.status(200).send(sessions)

        //         })
        //     }else{
        //         return res.status(401).send('Unauthorized');
        //     }
        // })
    // } else if (req.userData.user_type ==='Resident' && req.params.residentID === req.userData.userID){
    //     SessionDB.find({user_id:req.params.residentID}, function(err,sessions){
    //         if(err){
    //             return res.status(500).send(err);
    //         }
    //         return res.status(200).send(sessions);
    //     })
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})

// get all sessions from a group
router.get('/group/:groupID', function(req,res){
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        // Get group
        GroupDB.findById(req.params.groupID)
        .then(group => {
            if (!group) {
                return res.status(404).json({
                    message: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }
            let residentsSessionsAndErrors = {
                err: [],
                missing: [],
                residentsIDS: [],
                sessions: []
            };
            // For each group in affiliation, send group's sessions
            GetAllSessionsFromResidents(0, group.resident_ids, residentsSessionsAndErrors, function(){
                return res.status(200).json(residentsSessionsAndErrors);
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,group){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     let residentsSessionsAndErrors={
        //         err:[],
        //         missing:[],
        //         residentsIDS:[],
        //         sessions:[]
        //     };
        //     // For each group in affiliation, send group's sessions
        //     GetAllSessionsFromResidents(0,group.resident_ids,residentsSessionsAndErrors, function(){
        //         return res.status(200).json(residentsSessionsAndErrors);
        //     })
            // Get sessions from each group and push onto allSessions
            
            // group.resident_ids.forEach(function(eachResident,index){
            //     ResidentDB.findById(eachResident._id, function(err,resident){
            //         if(err){
            //             return res.status(500).send(err);
            //         }

            //         SessionDB.find({user_id:resident._id}, function(err,sessions){
            //             if(err){
            //                 return res.status(500).send(err);
            //             }else{
            //                 allSessions.push(sessions);
            //             }
            //         })
            //     })
            // })
            //send all sessions
            // return res.status(200).send(allSessions);
        // })
    } else if (req.userData.user_type === 'Admin'){
        AffiliationDB.findOne({admin_id: req.userData.userID})
        .then(affiliation => {
            if (!affiliation) {
                return res.status(404).json({
                    message: 'Unable to find the affiliation you belong to'
                });
            }
            if (affiliation.group_ids.toString().includes(req.params.groupID)) {
                return GroupDB.findById(req.params.groupID);
            } else {
                return res.status(401).json({
                    message: 'Group ID: ' + req.params.groupID + ' is not under the same affiliation'
                });
            }
        })
        .then(group => {
            if (!group) {
                return res.status(404).json({
                    message: 'Unable to fetch group ID: ' + req.params.groupID
                });
            }
            let residentsSessionsAndErrors = {
                err: [],
                missing: [],
                residentsIDS: [],
                sessions: []
            };
            // For each group in affiliation, send group's sessions
            GetAllSessionsFromResidents(0, group.resident_ids, residentsSessionsAndErrors, function(){
                return res.status(200).json(residentsSessionsAndErrors);
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,affiliation){
        //     if(err){
        //         return res.status(500).send(err);
        //     }else{
        //         console.log(affiliation);
        //         // Check if Admin's affiliation contains the group to search for
        //         const groupUnderAffiliation= affiliation.group_ids.toString().includes(req.params.groupID);
        //         if(groupUnderAffiliation){
        //             // Get Group
        //             GroupDB.findById(req.params.groupID, function(err,group){
        //                 if(err){
        //                     return res.status(500).send(err);
        //                 }
        //                 let residentsSessionsAndErrors={
        //                     err:[],
        //                     missing:[],
        //                     residentsIDS:[],
        //                     sessions:[]
        //                 };
        //                 // For each group in affiliation, send group's sessions
        //                 GetAllSessionsFromResidents(0,group.resident_ids,residentsSessionsAndErrors, function(){
        //                     return res.status(200).json(residentsSessionsAndErrors);
        //                 })
                            // Get sessions from each group and push onto allSessions
                            // group.resident_ids.forEach(function(eachResident,index){
                            //     SessionDB.find({user_id:eachResident._id}, function(err,sessions){
                            //         if(err){
                            //             return res.status(500).send(err);
                            //         }else{
                            //             allSessions.push(sessions)
                            //         }
                            //     })
                            // ResidentDB.findById(eachResident._id, function(err,resident){
                            //     if(err){
                            //         return res.status(500).send(err);
                            //     }
                            //     SessionDB.find({user_id:resident._id}, function(err,sessions){
                            //         if(err){
                            //             return res.status(500).send(err);
                            //         }else{
                            //             allSessions.push(sessions);
                            //         }
                            //     })
                            // })
                        // })
                        // return res.status(200).send(allSessions);
        //             })
        //         }else{
        //             return res.status(401).send('Resident not under same Affiliation');
        //         }
        //     }
        // })
    } else if (req.userData.user_type === 'Staff'){
        // Get staff
        StaffDB.findById(req.userData.userID)
        .then(staff => {
            if (!staff) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
            return AffiliationDB.findById(staff.affiliation_id);
        })
        .then(affiliation => {
            if (!affiliation) {
                return res.status(404).json({
                    message: 'Unable to find the affiliation you belong to'
                });
            }
            if (affiliation.group_ids.toString().includes(req.params.groupID)) {
                return GroupDB.findById(req.params.groupID);
            } else {
                return res.status(401).json({
                    message: 'Group ID: ' + req.params.groupID + ' is not under the same affiliation'
                });
            }
        })
        .then(group => {
            if (!group) {
                return res.status(404).json({
                    message: 'Unable to fetch the group ID: ' + req.params.groupID
                });
            }
            if (group.staff_ids.toString().includes(req.userData.userID)) {
                let residentsSessionsAndErrors = {
                    err: [],
                    missing: [],
                    residentsIDS: [],
                    sessions: []
                };
                // For each group in affiliation, send group's sessions
                GetAllSessionsFromResidents(0, group.resident_ids, residentsSessionsAndErrors, function(){
                    return res.status(200).json(residentsSessionsAndErrors);
                });
            } else {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,staff){
        //     if(err){
        //         return res.status(500).send(err);
        //     }else{
        //         // Get affiliation
        //         AffiliationDB.findById(staff.affiliation_id, function(err,affiliation){
        //             if(err){
        //                 return res.status(500).send(err);
        //             }else{
        //                 // check if group is under the affiliation of staff
        //                 const groupUnderAffiliation = affiliation.group_ids.toString().includes(req.params.groupID);
        //                 if(groupUnderAffiliation){
        //                     // Get group and check if staff is within the group
        //                     GroupDB.findById(req.params.groupID, function(err,group){
        //                         if(err){
        //                             return res.status(500).send(err);
        //                         }
        //                         const staffWithinGroup = group.staff_ids.toString().includes(req.userData.userID);
        //                         if(staffWithinGroup){
        //                             let residentsSessionsAndErrors={
        //                                 err:[],
        //                                 missing:[],
        //                                 residentsIDS:[],
        //                                 sessions:[]
        //                             };
        //                             // For each group in affiliation, send group's sessions
        //                             GetAllSessionsFromResidents(0,group.resident_ids,residentsSessionsAndErrors, function(){
        //                                 return res.status(200).json(residentsSessionsAndErrors);
        //                             })
                                    // Add each resident's sessions to allSessions and send
                                    // group.resident_ids.forEach(function(eachResident,index){
                                    //     SessionDB.find({user_id:eachResident._id}, function(err,sessions){
                                    //         if(err){
                                    //             return res.status(500).send(err);
                                    //         }else{
                                    //             allSessions.push(sessions)
                                    //         }
                                    //     })
                                        // ResidentDB.findById(theResident._id, function(err,resident){
                                        //     if(err){
                                        //         return res.status(500).send(err);
                                        //     }
                                        //     SessionDB.find({user_id:resident._id}, function(err,sessions){
                                        //         if(err){
                                        //             return res.status(500).send(err);
                                        //         }else{
                                        //             allSessions.push(sessions);
                                        //         }
                                        //     })
                                        // })
                                    // })
                                    // return res.status(200).send(allSessions);


        //                         }else{
        //                             return res.status(401).send('Not within same group');
        //                         }

        //                     })
        //                 }else{
        //                     return res.status(401).send('Group not within your affiliation');
        //                 }
        //             }
        //         })
        //     }
        // })

    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})

// get all sessions from a affliation
router.get('/affiliation/:affiliationID', function(req,res){
    let allSessions=[];
    if(req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        // Get affiliation
        AffiliationDB.findById(req.params.affiliationID)
        .then(affiliation => {
            if (!affiliation) {
                return res.status(404).json({
                    message: 'Unable to fetch the affiliation ID: ' + req.params.affiliationID
                });
            }
            let residentsSessionsAndErrors={
                err:[],
                missing:[],
                residentsIDS:[],
                sessions:[]
            };
            // For each group in affiliation, send group's sessions
            GetAllResidentsFromGroupsAsyncLoop(0, affiliation.group_ids, residentsSessionsAndErrors, function(){
                GetAllSessionsFromResidents(0, residentsSessionsAndErrors.residentsIDS, residentsSessionsAndErrors, function(){
                    return res.status(200).json(residentsSessionsAndErrors);
                });
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,affiliation){
        //     if(err){
        //         return res.status(500).send(err);
        //     }else{
        //         let residentsSessionsAndErrors={
        //             err:[],
        //             missing:[],
        //             residentsIDS:[],
        //             sessions:[]
        //         };
        //         // For each group in affiliation, send group's sessions
        //         GetAllResidentsFromGroupsAsyncLoop(0,affiliation.group_ids,residentsSessionsAndErrors, function(){
        //             GetAllSessionsFromResidents(0,residentsSessionsAndErrors.residentsIDS,residentsSessionsAndErrors, function(){
        //                 return res.status(200).json(residentsSessionsAndErrors);
        //             })
        //         })
                // affiliation.group_ids.forEach((theGroup,index)=>{
                //     GroupDB.findById(theGroup._id, function(err,group){
                //         if(err){
                //             return res.status(500).send(err);
                //         }
                //         // for each group, send resident's sessions
                //         group.resident_ids.forEach(function(eachResident,index){
                //             SessionDB.find({user_id:eachResident._id}, function(err,sessions){
                //                 if(err){
                //                     return res.status(500).send(err);
                //                 }else{
                //                     allSessions.push(sessions)
                //                 }
                //             })
                //             // ResidentDB.findById(eachResident._id, function(err,resident){
                //             //     if(err){
                //             //         return res.status(500).send(err);
                //             //     }
                //             //     SessionDB.find({user_id:resident._id}, function(err,sessions){
                //             //         if(err){
                //             //             return res.status(500).send(err);
                //             //         }else{
                //             //             //Push to main session
                //             //             allSessions.push(sessions);
                //             //         }
                //             //     })
                //             // })
                //         })
                //       return res.status(200).send(allSessions);
                //     })
                // })
        //     }
        // })
    } else if (req.userData.user_type === 'Admin'){
        //Verify if the admin is the admin of the affiliationID being requested for
        AffiliationDB.findOne({admin_id: req.userData.userID})
        .then(affiliation => {
            if (!affiliation) {
                return res.status(404).json({
                    message: 'Unable to find the affiliation you belong to'
                });
            }
            if (affiliation._id == req.params.affiliationID) {
                let residentsSessionsAndErrors = {
                    err: [],
                    missing: [],
                    residentsIDS: [],
                    sessions: []
                };
                GetAllResidentsFromGroupsAsyncLoop(0, affiliation.group_ids, residentsSessionsAndErrors, function(){
                    GetAllSessionsFromResidents(0, residentsSessionsAndErrors.residentsIDS, residentsSessionsAndErrors, function(){
                        return res.status(200).json(residentsSessionsAndErrors);
                    });
                });
            } else {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,affiliation){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     if(affiliation._id==req.params.affiliationID){
        //         let residentsSessionsAndErrors={
        //             err:[],
        //             missing:[],
        //             residentsIDS:[],
        //             sessions:[]
        //         };
        //         GetAllResidentsFromGroupsAsyncLoop(0,affiliation.group_ids,residentsSessionsAndErrors, function(){
        //             GetAllSessionsFromResidents(0,residentsSessionsAndErrors.residentsIDS,residentsSessionsAndErrors, function(){
        //                 return res.status(200).json(residentsSessionsAndErrors);
        //             })
        //         })

                // affiliation.group_ids.forEach((theGroup,index)=>{
                //     //Send sessions for each group
                //     GroupDB.findById(theGroup._id, function(err,group){
                //         if(err){
                //             return res.status(500).send(err);
                //         }
                //         //Send session for each resent in group
                //         group.resident_ids.forEach(function(eachResident,index){
                //             SessionDB.find({user_id:eachResident._id}, function(err,sessions){
                //                 if(err){
                //                     return res.status(500).send(err);
                //                 }else{
                //                     allSessions.push(sessions)
                //                 }
                //             })
                //             // ResidentDB.findById(eachResident._id, function(err,resident){
                //             //     if(err){
                //             //         return res.status(500).send(err);
                //             //     }
                //             //     SessionDB.find({user_id:resident._id}, function(err,sessions){
                //             //         if(err){
                //             //             return res.status(500).send(err);
                //             //         }else{
                //             //             allSessions.push(sessions);
                //             //         }
                //             //     })
                //             // })
                //         })
                //       return res.status(200).send(allSessions);
                //     })
                // })
        //     }else{
        //         return res.status(401).send('Unauthorized')
        //     }
        // })
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})

// get a specific session
router.get('/:sessionID', function(req,res){
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        SessionDB.findById(req.params.sessionID)
        .then(session => {
            if (!session) {
                return res.status(404).json({
                    message: 'Unable to fetch the session ID: ' + req.params.sessionID
                });
            }
            return res.status(200).json({
                session: session
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     return res.status(200).send(session);
        // })
    } else if (req.userData.user_type === 'User' || req.userData.user_type === 'Resident'){
        SessionDB.findById(req.params.sessionID)
        .then(session => {
            if (!session) {
                return res.status(404).json({
                    message: 'Unable to fetch the session ID: ' + req.params.sessionID
                });
            }
            if (session.user_id == req.userData.userID) {
                return res.status(200).json({
                    session: session
                });
            } else {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     // Verify if session's user is the same as the person making the request
        //     if(session.user_id==req.userData.userID){
        //         return res.status(200).send(session);
        //     }else{
        //         return res.status(401).send('Unauthorized');
        //     }
        // })
    } else if (req.userData.user_type === 'Admin'){
        // Get affiliation of admin
        AffiliationDB.findOne({admin_id: req.userData.userID})
        .then(affiliation => {
            if (!affiliation) {
                return res.status(404).json({
                    message: 'Unable to find the affiliation you belong to'
                });
            }
            if (affiliation.resident_ids.toString().includes(session.user_id)) {
                return SessionDB.findById(req.params.sessionID);
            } else {
                return res.status(401).json({error: 'Unauthorized' });
            }
        })
        .then(session => {
            if (!session) {
                return res.status(404).json({
                    message: 'Unable to fetch the session ID: ' + req.params.sessionID
                });
            }
            return res.status(200).json({
                session: session
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,affiliation){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     SessionDB.findById(req.params.sessionID, function(err,session){
        //         if(err){
        //             return res.status(500).send(err);
        //         }
        //         // If affliation that admin belongs to includes the session's user, then authorized
        //         if(affiliation.resident_ids.toString().includes(session.user_id)){
        //             return res.status(200).send(session);
        //         }
        //         else{
        //             return res.status(401).send('Unauthorized');
        //         }
        //     })
        // })
    } else if (req.userData.user_type === 'Staff'){
        // if staff in same group as resident, then can send session
        StaffDB.findById(req.userData.userID)
        .then(staff => {
            if (!staff) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
            return SessionDB.findById(req.params.sessionID);
        })
        .then(session => {
            if (!session) {
                return res.status(404).json({
                    message: 'Unable to fetch the session ID: ' + req.params.sessionID
                });
            }
            return (GroupDB.findOne({staff_ids: req.userData.userID, resident_ids: session.user_id}), session);
        })
        .then(group, session => {
            if (!group) {
                return res.status(401).json({ error: 'Unauthorized' });
            }
            return res.status(200).json({
                session: session
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // SessionDB.findById(req.params.sessionID)
        // .then(), function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }

        //     StaffDB.findById(req.userData.userID, function(err,staff){
        //         if(err){
        //             return res.status(200).send(err);
        //         }
        //         StaffWithinSameGroupAsResidentAsyncLoop(0, req.userData.userID, session.user_id, staff.group_ids, function(inSameGroup){
        //             if(inSameGroup){
        //                 // return res.status(404).send("Within same group");
        //                 return res.status(200).send(session);

        //             }else{
        //                 return res.status(401).send("Not within same group");
        //             }
        
        //         })
        //     })
            // staff.group_ids.forEach((group_id)=>{
            //     GroupDB.findById(group_id, function(err,group){
            //         if(err){
            //             console.log(err); //only log error do not need to return it
            //             // return res.status(500).send(err);
            //         }
            //         // If includesstaff and resident then send
            //         const includesStaff = group.staff_ids.toString().includes(req.userData.userID);
            //         const includesResident = group.resident_ids.toString().includes(session._id);
            //         if(includesStaff&&includesResident){
            //             return res.status(200).send(session);
            //         }
            //     })
            // })
        // })
    } else if (req.userData.user_type === 'LinkedAccount'){
        SessionDB.findById(req.params.sessionID)
        .then(session => {
            if (!session) {
                return res.status(404).json({
                    message: 'Unable to fetch the session ID: ' + req.params.sessionID
                });
            }
            return (ResidentDB.findById(session.user_id), session);
        })
        .then(resident, session => {
            if (!resident) {
                return (UserDB.findById(session.user_id), session);
            }
            if (resident.linked_account_ids.toString().includes(req.userData.userID)) {
                return res.status(200).json({
                    session: session
                });
            }
            return res.status(401).json({ error: 'Unauthorized' });
        })
        .then(user, session => {
            if (!user) {
                return res.status(404).json({
                    message: 'Session ID: ' + req.params.sessionID + ' not belong to any users in the system'
                });
            }
            if (user.linked_account_ids.toString().includes(req.userData.userID)) {
                return res.status(200).json({
                    session: session
                });
            }
            return res.status(401).json({ error: 'Unauthorized' });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
            // Do not know if the session is from a resident or a user
            // Check resident first
        //     ResidentDB.findById(session.user_id, function(err,resident){
        //         if(err){
        //             return res.status(500).send(err);
        //         }
        //         // If not a resident, check if it is a user
        //         if(resident===null){
        //             UserDB.findById(session.user_id, function(err,user){
        //                 if(err){
        //                     return res.status(500).send(err);
        //                 }
        //                 if(user===null){
        //                     return res.status(500).send('Error finding user');
        //                 }
        //                 // If user is linked to caregiver, then send
        //                 else if(user.linked_account_ids.toString().includes(req.userData.userID)){
        //                     return res.status(200).send(session);
        //                 }else if(!user.linked_account_ids.toString().includes(req.userData.userID)){
        //                     return res.status(401).send('Unauthorized');
        //                 }else{
        //                     return res.status(500).send('Error finding user');
        //                 }
        //             })
        //         }
        //         // If resident is linked to caregiver, then send
        //         else if(resident.linked_account_ids.toString().includes(req.userData.userID)){
        //             return res.status(200).send(session);
        //         }else if(!resident.linked_account_ids.toString().includes(req.userData.userID)){
        //             return res.status(401).send('Unauthorized');
        //         }else{
        //             return res.status(500).send('Error finding resident');
        //         }
        //     })
        // })
    } else if (req.userData.user_type === 'Unauthorized'){
        // Assume ONLY see their own session
        // We have to 
        SessionDB.findById(req.params.sessionID)
        .then(session => {
            if (!session) {
                return res.status(404).json({
                    message: 'Unable to fetch the session ID: ' + req.params.sessionID
                });
            }
            if (session.user_id === null) {
                return res.status(200).json({
                    session: session
                });
            } else {
                return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
        // , function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     return res.status(200).send(session);
    
        // })
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})

module.exports = router;
