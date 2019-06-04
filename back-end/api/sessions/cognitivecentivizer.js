var express = require('express');
var router = express.Router();

// Connect to database
var SessionDB = require('../../models/cognitivecentivizer')
var ResidentDB = require('../../models/user_models/resident')
var AdminDB = require('../../models/user_models/admin')
var AffiliationDB  = require('../../models/affiliation')
var UserDB = require('../../models/user_models/user')
var GroupDB = require('../../models/group')

var checkAuth = require('../../middleware/check-auth')


// Routing
router.route('/')
    //get all sessions
    .get(function(req, res) {
        if(req.userData.user_type==='Researcher'||req.userData.user_type==='System'){
            SessionDB.find({}, function(err, sessions) {
                if (err) {
                    return res.status(500).send('Cannot retrieve Sessions data.');
                }
                return res.status(200).send(sessions);
            })
        }
        else{
            return res.status(401).send('Unauthorized');
        }
    })
    // post a session
    .post(function(req, res) {
        if(req.userData.user_type==='User'){
            if (!req.body.user_id) {
                return res.status(400).send('Bad Request');
            }
            // Verify posting on same user
            if(req.body.user_id!==req.userData.userID){
                return res.status(401).send('Unauthorized');
            }
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: req.body.user_id,
                activity: req.body.activity,
                data: req.body.data || {}
            },
            function(err, session) {
                if (err) {
                    return res.status(500).send(err);
                }
                //Update user session ids
                UserDB.findById(req.body.user_id,function(err,user){
                    if(err){
                        return res.status(400).send('Could not find resident');
                    }
                    let userSessions=user.session_ids;
                    userSessions.cognitive_centivizer.push(session._id);
                    user.session_ids = userSessions;
                    user.save(function(err,updatedResident){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(200).send(session._id);
                    });
                })
            });
        }
        else if(req.userData.user_type==='Resident'){
            if (!req.body.resident_id) {
                return res.status(400).send('Bad Request');
            }
            // Verify same resident id
            if(req.body.residentID!==req.userData.userID){
                return res.status(401).send('Unauthorized');
            }
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: req.body.resident_id,
                activity: req.body.activity,
                data: req.body.data || {}
            },
            function(err, session) {
                if (err) {
                    return res.status(500).send(err);
                }
                //Update resident session id
                ResidentDB.findById(req.body.resident_id,function(err,resident){
                    if(err){
                        return res.status(400).send('Could not find resident');
                    }
                    let residentSessions=resident.session_ids;
                    residentSessions.cognitive_centivizer.push(session._id);
                    resident.session_ids = residentSessions;
                    resident.save(function(err,updatedUser){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(200).send(session._id);
                    });
                })
            });
        }
        else if(req.userData.user_type==='Unauthorized'){
            // Guest accounts do not need to verify
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: 'Guest',
                activity: req.body.activity,
                data: req.body.data || {}
            },
            function(err, session) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(session._id);
            });
        }
        else{
            return res.status(500).send("Not able to add session");
        }
    })

router.get('/:from-:to', function(req, res) {
    // if(req.userData.user_type!=='Researcher'){
    //   return res.status(401).send('Unauthorized');
    // }
    // var startDate= Date(req.query.startDate);
    // var endDate= Date(req.query.endDate);
    // CognitiveCentivizerDB.find({datetime: {$gte: startDate, $lte: endDate}}, function(err, cognitive_centivizer){
    //   if(err){
    //     return res.status(500).send('Error retrieving data from these dates');
    //   }
    //   return res.status(200).send(cognitive_centivizer);
    // })
})

// delete all sessions for a resident
const deleteAllSessionForResident=function(req,res){
    if(req.userData.user_type==='System'){
        //Update resident sessions to empty
        ResidentDB.findById(req.params.residentID,function(err,resident){
            if(err||resident===null){
                return res.status(500).send('Error finding resident');
            }
            resident.session_ids.cognitive_centivizer=[];
            resident.save(function(err,updatedResident){
                if(err){
                    return res.status(500).send(err);
                }else{
                    return res.status(200).send("Successfully deleted cognitive centivizer sessions for resident id: " + resident._id);
                }
            })
        })
        //Delete all session from sessions table
        SessionDB.deleteMany({user_id: req.params.residentID}, function(err, sessions) {
            if (err) {
                return res.status(500).send('There was a problem deleting the sessions of resident, ' + req.params.residentID + '.');
            }
            return res.status(200).send('Sessions of residentID: '+ req.params.residentID + ' were deleted.');
        })
    }else if(req.userData.user_type==='Admin'){
        // Verify if admin is admin of affiliation, and if resident is under that affilliation
        AdminDB.findById(req.userData.residentID,function(err,admin){
            if(err){
                return res.status(401).send("Unauthorized");
            }
            AffiliationDB.findById(admin.affiliation_id,function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                if(affiliation.admin_id!==req.userData.user_type){
                    return res.status(401).send('Unauthorized');
                }else{

                    // Update resident session array to empty
                    affiliation.resident_ids.forEach(resident,index => {
                        if(resident._id===req.params.residentID){
                            resident.session_ids.cognitive_centivizer=[];
                            resident.save(function(err,updatedResident){
                                if(err){
                                    return res.status(500).send(err);
                                }else{
                                    return res.status(200).send("Successfully deleted cognitive centivizer sessions for resident id: " + resident._id);
                                }
                            });
                        }
                    });

                    // Delete all sessions containing user_id
                    SessionDB.deleteMany({user_id: req.params.residentID}, function(err, sessions) {
                        if (err) {
                            return res.status(500).send('There was a problem deleting the sessions of resident, ' + req.params.residentID + '.');
                        }
                        return res.status(200).send('Sessions of residentID: '+ req.params.residentID + ' were deleted.');
                    })
                }

            })
        })
    }

}
router.delete('/delete_all/:residentID',checkAuth,function(req,res){deleteAllSessionForResident(req,res)})
// delete all sessions for user
const deleteAllSessionForUser=function(req,res){
    if(req.userData.user_type==='System'){
        //Update resident sessions to empty
        UserDB.findById(req.params.userID,function(err,user){
            if(err||user===null){
                return res.status(500).send('Error finding resident');
            }
            user.session_ids.cognitive_centivizer=[];
            user.save(function(err,updatedResident){
                if(err){
                    return res.status(500).send(err);
                }else{
                    return res.status(200).send("Successfully deleted cognitive centivizer sessions for user id: " + user._id);
                }
            })
        })
        //delete all session from sessions table
        SessionDB.deleteMany({user_id: req.params.userID}, function(err, sessions) {
            if (err) {
                return res.status(500).send('There was a problem deleting the sessions of user, ' + req.params.userID + '.');
            }
            return res.status(200).send('Sessions of userID: '+ req.params.userID + ' were deleted.');
        })
    }
}
router.delete('delete_all/userID',checkAuth,function(req,res){deleteAllSessionForUser(req,res)})
// delete all sesions within a group
const deleteAllSessionForGroup=function(req,res){
    GroupDB.findById(req.params.groupID,function(err,group){
        if(err){
            return res.status(500).send(err);
        }else{
            group.resident_ids.forEach(deleteAllSessionForResident(req,res));
            //MAY NEED .THEN FOR CALLBACK TO RETURN RESPONSE
        }
    })
}
router.delete('/delete_all/:groupID',checkAuth,function(req,res){deleteAllSessionForGroup(req,res)});
// delete all sesions within a affiliation
router.delete('/delete_all/:affiliationID',checkAuth,function(req,res){
    AffiliationDB.findById(req.params.affiliationID,function(err,affiliation){
        if(err){
            return res.status(500).send(err);
        }else{
            affiliation.group_ids.forEach(deleteAllSessionForGroup(req,res));
            //MAY NEED .THEN FOR CALLBACK TO RETURN RESPONSE
        }
    })
})

// Get all sessions from a user
router.get('/:userID',checkAuth,function(req,res){
    if(req.userData.user_type==='System'||req.userData.user_type==='Researcher'){
        SessionDB.find({user_id:req.params.userID},function(err,sessions){
            if(err){
                return res.status(500).send(err);
            }
            return res.status(200).send(sessions);
        })
    }else if(req.userData.user_type==='User'){
        //Verify if same user
        if(req.params.userID===req.userData.user_id){
            SessionDB.find({user_id:req.params.userID},function(err,user){
                if(err){
                    return res.status(500).send(err);
                }
                return res.status(200).send(sessions);
            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    }else if(req.userData.user_type==='LinkedAccount'){
        // Verify if person requesting is caregiver of user
        UserDB.findById(req.params.userID,function(err,user){
            if(err){
                return res.status(500).send(err);
            }
            // If a linked account, then good
            if(user.linked_accounts.toString().includes(req.userData.userID)){
                SessionDB.find({user_id:user._id},function(err,sessions){
                    if(err){
                        return res.status(500).send(err);
                    }
                  return res.status(200).send(sessions)

                })
            }else{
                return res.status(401).send('Unauthorized');
            }
        })
    }else{
        return res.status(401).send('Unauthorized');
    }
})
// get all sessions from a resident
router.get('/:residentID',checkAuth,function(req,res){
    if(req.userData.user_type==='System'||req.userData.user_type==='Researcher'){
        SessionDB.find({user_id:req.params.residentID},function(err,sessions){
            if(err){
                return res.status(500).send(err);
            }
            return res.status(200).send(sessions);
        })
    }else if(req.userData.user_type==='Staff'){
        //Find staff's groups and check if staffWithinGroup and residentWithinGroup, if so, then staff can get all sessions
        StaffDB.findById(req.userData.userID,function(err,staff){
            if(err){
                return res.status(500).send(err);
            }
            //Staff has multiple groups so search within each group
            staff.group_ids.forEach((group_id)=>{
                GroupDB.findById(group_id,function(err,group){
                    if(err){
                        return res.status(500).send(err);
                    }
                    const staffWithinGroup=group.staff_ids.toString().includes(req.userData.userID);//extra error check
                    const residentWithinGroup=group.resident_ids.toString().includes(req.params.residentID);
                    //If true, staff can get all sessions
                    if(staffWithinGroup&&residentWithinGroup){
                        SessionDB.find({user_id:req.params.residentID},function(err,sessions){
                            if(err){
                                return res.status(500).send(err);
                            }
                            return res.status(200).send(sessions);
                        })
                    }else{
                        return res.status(401).send('Unauthorized');
                    }
                })
            })

        })

    }else if(req.userData.user_type==='Admin'){
        // Verify if resident is in the affiliation that admin is in control of
        AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }else{
                const residentUnderAffiliation= affiliation.resident_ids.toString().includes(req.params.residentID);
                if(residentUnderAffiliation){
                    SessionDB.find({user_id:req.params.residentID},function(err,sessions){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(200).send(sessions);
                    })
                }else{
                    return res.status(401).send('Resident not under same Affiliation');
                }
            }
        })
    }else if(req.userData.user_type==='LinkedAccount'){
        // Verify if person requesting is caregiver of resident
        ResidentDB.findById(req.params.residentID,function(err,resident){
            if(err){
                return res.status(500).send(err);
            }
            // if a linked account then good
            if(resident.linked_accounts.toString().includes(req.userData.userID)){
                SessionDB.find({user_id:resident._id},function(err,sessions){
                    if(err){
                        return res.status(500).send(err);
                    }
                  return res.status(200).send(sessions)

                })
            }else{
                return res.status(401).send('Unauthorized');
            }
        })
    }else{
        return res.status(401).send('Unauthorized');
    }
})
// get all sessions from a group
router.get('/:groupID',checkAuth,function(req,res){
    let allSessions=[];
    if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
        // Get group
        GroupDB.findById(req.params.groupID,function(err,group){
            if(err){
                return res.status(500).send(err);
            }
            // Get sessions from each group and push onto allSessions
            group.resident_ids.forEach(function(eachResident,index){
                ResidentDB.findById(eachResident._id,function(err,resident){
                    if(err){
                        return res.status(500).send(err);
                    }

                    SessionDB.find({user_id:resident._id},function(err,sessions){
                        if(err){
                            return res.status(500).send(err);
                        }else{
                            allSessions.push(sessions);
                        }
                    })
                })
            })
            //send all sessions
            return res.status(200).send(allSessions);
        })
    }else if(req.userData.user_type==='Admin'){
        AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }else{
                // Check if Admin's affiliation contains the group to search for
                const groupUnderAffiliation= affiliation.group_ids.toString().includes(req.params.groupID);
                if(groupUnderAffiliation){
                    // Get Group
                    GroupDB.findById(req.params.groupID,function(err,group){
                        if(err){
                            return res.status(500).send(err);
                        }
                            // Get sessions from each group and push onto allSessions
                            group.resident_ids.forEach(function(eachResident,index){
                                SessionDB.find({user_id:eachResident._id},function(err,sessions){
                                    if(err){
                                        return res.status(500).send(err);
                                    }else{
                                        allSessions.push(sessions)
                                    }
                                })
                            // ResidentDB.findById(eachResident._id,function(err,resident){
                            //     if(err){
                            //         return res.status(500).send(err);
                            //     }
                            //     SessionDB.find({user_id:resident._id},function(err,sessions){
                            //         if(err){
                            //             return res.status(500).send(err);
                            //         }else{
                            //             allSessions.push(sessions);
                            //         }
                            //     })
                            // })
                        })
                        return res.status(200).send(allSessions);
                    })
                }else{
                    return res.status(401).send('Resident not under same Affiliation');
                }
            }
        })
    }else if (req.userData.user_type==='Staff'){
        // Get staff
        StaffDB.findById(req.userData.userID,function(err,staff){
            if(err){
                return res.status(500).send(err);
            }else{
                // Get affiliation
                AffiliationDB.findById(staff.affiliation_id,function(err,affiliation){
                    if(err){
                        return res.status(500).send(err);
                    }else{
                        // check if group is under the affiliation of staff
                        const groupUnderAffiliation = affiliation.group_ids.toString().includes(req.params.groupID);
                        if(groupUnderAffiliation){
                            // Get group and check if staff is within the group
                            GroupDB.findById(req.params.groupID,function(err,group){
                                if(err){
                                    return res.status(500).send(err);
                                }
                                const staffWithinGroup = group.staff_ids.toString().includes(req.userData.userID);
                                if(staffWithinGroup){
                                    // Add each resident's sessions to allSessions and send
                                    group.resident_ids.forEach(function(eachResident,index){
                                        SessionDB.find({user_id:eachResident._id},function(err,sessions){
                                            if(err){
                                                return res.status(500).send(err);
                                            }else{
                                                allSessions.push(sessions)
                                            }
                                        })
                                        // ResidentDB.findById(theResident._id,function(err,resident){
                                        //     if(err){
                                        //         return res.status(500).send(err);
                                        //     }
                                        //     SessionDB.find({user_id:resident._id},function(err,sessions){
                                        //         if(err){
                                        //             return res.status(500).send(err);
                                        //         }else{
                                        //             allSessions.push(sessions);
                                        //         }
                                        //     })
                                        // })
                                    })
                                    return res.status(200).send(allSessions);


                                }else{
                                    return res.status(401).send('Unauthorized');
                                }

                            })
                        }else{
                            return res.status(401).send('Resident not under same Affiliation');
                        }
                    }
                })
            }
        })

    }else{
        return res.status(401).send('Unauthorized');
    }
})
// get all sessions from a affliation
router.get('/:affiliationID',checkAuth,function(req,res){
    let allSessions=[];

    if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
        // Get affiliation
        AffiliationDB.findById(req.params.affiliationID,function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }else{
                // For each group in affiliation, send group's sessions
                affiliation.group_ids.forEach((theGroup,index)=>{
                    GroupDB.findById(theGroup._id,function(err,group){
                        if(err){
                            return res.status(500).send(err);
                        }
                        // for each group, send resident's sessions
                        group.resident_ids.forEach(function(eachResident,index){
                            SessionDB.find({user_id:eachResident._id},function(err,sessions){
                                if(err){
                                    return res.status(500).send(err);
                                }else{
                                    allSessions.push(sessions)
                                }
                            })
                            // ResidentDB.findById(eachResident._id,function(err,resident){
                            //     if(err){
                            //         return res.status(500).send(err);
                            //     }
                            //     SessionDB.find({user_id:resident._id},function(err,sessions){
                            //         if(err){
                            //             return res.status(500).send(err);
                            //         }else{
                            //             //Push to main session
                            //             allSessions.push(sessions);
                            //         }
                            //     })
                            // })
                        })
                      return res.status(200).send(allSessions);
                    })
                })
            }
        })
    }else if(req.userData.user_type==='Admin'){
        //Verify if the admin is the admin of the affiliationID being requested for
        AffiliationDB.findById({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(affiliation._id===req.params.affiliationID){
                affiliation.group_ids.forEach((theGroup,index)=>{
                    //Send sessions for each group
                    GroupDB.findById(theGroup._id,function(err,group){
                        if(err){
                            return res.status(500).send(err);
                        }
                        //Send session for each resent in group
                        group.resident_ids.forEach(function(eachResident,index){
                            SessionDB.find({user_id:eachResident._id},function(err,sessions){
                                if(err){
                                    return res.status(500).send(err);
                                }else{
                                    allSessions.push(sessions)
                                }
                            })
                            // ResidentDB.findById(eachResident._id,function(err,resident){
                            //     if(err){
                            //         return res.status(500).send(err);
                            //     }
                            //     SessionDB.find({user_id:resident._id},function(err,sessions){
                            //         if(err){
                            //             return res.status(500).send(err);
                            //         }else{
                            //             allSessions.push(sessions);
                            //         }
                            //     })
                            // })
                        })
                      return res.status(200).send(allSessions);
                    })
                })
            }else{
                return res.status(401).send('Unauthorized')
            }
        })
    }
})

// get a specific session
router.get('/:sessionID',checkAuth,function(req,res){
    if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
        SessionDB.findById(req.params.sessionID,function(err,session){
            if(err){
                return res.status(500).send(err);
            }
            return res.status(200).send(session);
        })
    }else if(req.userData.user_type==='User'||req.userData.user_type==='Resident'){
        SessionDB.findById(req.params.sessionID,function(err,session){
            if(err){
                return res.status(500).send(err);
            }
            // Verify if session's user is the same as the person making the request
            if(session.user_id===req.userData.userID){
                return res.status(200).send(session);
            }else{
                return res.status(401).send('Unauthorized');
            }
        })
    }else if(req.userData.user_type==='Admin'){
        // Get affiliation of admin
        AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            SessionDB.findById(req.params.sessionID,function(err,session){
                if(err){
                    return res.status(500).send(err);
                }
                // If affliation that admin belongs to includes the session's user, then authorized
                if(affiliation.resident_ids.toString().includes(session.user_id)){
                    return res.status(200).send(session);
                }
                else{
                    return res.status(401).send('Unauthorized');
                }
            })
        })

    }else if (req.userData.user_type==='Staff'){
        // if staff in same group as resident, then can send session
        SessionDB.findById(req.params.sessionID,function(err,session){
            if(err){
                return res.status(500).send(err);
            }
            StaffDB.findById(req.userData.userID,function(err,staff){
            if(err){
                return res.status(500).send(err);
            }
            staff.group_ids.forEach((group_id)=>{
                GroupDB.findById(group_id,function(err,group){
                    if(err){
                        return res.status(500).send(err);
                    }
                    // If includesstaff and resident then send
                    const includesStaff = group.staff_ids.toString().includes(req.userData.userID);
                    const includesResident = group.resident_ids.toString().includes(session._id);
                    if(includesStaff&&includesResident){
                        return res.status(200).send(session);
                    }
                })
            })


            //if not found
            return res.status(401).send('Unauthorized')
        })

        })



    }else if(req.userData.user_type==='Caregiver'){
        SessionDB.findById(req.params.sessionID,function(err,session){
            if(err){
                return res.status(500).send(err);
            }
            // Do not know if the session is from a resident or a user
            // Check resident first
            ResidentDB.findById(session.user_id,function(err,resident){
                if(err){
                    return res.status(500).send(err);
                }
                if(resident===null){

                }
                // If resident is linked to caregiver, then send
                else if(resident.linked_accounts.toString().includes(req.userData.userID)){
                    return res.status(200).send(session);
                }else if(!resident.linked_accounts.toString().includes(req.userData.userID)){
                    return res.status(401).send('Unauthorized');
                }else{
                    return res.status(500).send('Error finding resident');
                }
            })

            UserDB.findById(session.user_id,function(err,user){
                if(err){
                    return res.status(500).send(err);
                }
                if(user===null){
                }
                // If user is linked to caregiver, then send
                else if(user.linked_accounts.toString().includes(req.userData.userID)){
                    return res.status(200).send(session);
                }else if(!user.linked_accounts.toString().includes(req.userData.userID)){
                    return res.status(401).send('Unauthorized');
                }else{
                    return res.status(500).send('Error finding user');
                }
            })
        })
    }else{
        return res.stuats(401).send('Unauthorized');
    }
})


module.exports = router;
