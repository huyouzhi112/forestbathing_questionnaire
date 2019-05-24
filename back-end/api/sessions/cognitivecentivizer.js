var express = require('express');
var router = express.Router();

var calScore = require('../../functions/scores');

// Connect to database
var SessionDB = require('../../models/cognitivecentivizer')
var ResidentDB = require('../models/resident');
var ScoreDB = require('../models/score');
var AdminDB = require('../models/user_models.js/admin')
var AffiliationDB  = require('../../models/affiliation')
var UserDB = require('../../models/user_models.js/user')
var GroupDB = require('../../models/group')
// Routing
router.route('/')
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
    .post(function(req, res) {
        console.log(req.body);
        console.log(req.body.age);
        if(req.userData.user_type==='User'){
            if (!req.body.user_id) {
                return res.status(400).send('Bad Request');
            }
            if(req.body.user_id!==req.userData.userID){
                return res.status(401).send('Unauthorized');
            }
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: req.body.user_id,
                activity: req.body.activity,
                // applicationID: req.body.applicationID || '',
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
            if(req.body.residentID!==req.userData.userID){
                return res.status(401).send('Unauthorized');
            }
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: req.body.resident_id,
                activity: req.body.activity,
                // applicationID: req.body.applicationID || '',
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
            SessionDB.create({
                datetime: req.body.datetime,
                user_id: 'Guest',
                activity: req.body.activity,
                // applicationID: req.body.applicationID || '',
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

// delete all sessions for a user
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
        //delete sessions
        SessionDB.deleteMany({user_id: req.params.residentID}, function(err, sessions) {
            if (err) {
                return res.status(500).send('There was a problem deleting the sessions of resident, ' + req.params.residentID + '.');
            }
            return res.status(200).send('Sessions of residentID: '+ req.params.residentID + ' were deleted.');
        })
    }else if(req.userData.user_type==='Admin'){
        //verify if admin is admin of affiliation, and if resident is under that affilliation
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
router.delete('/delete_all/:residentID',deleteAllSessionForResident(req,res))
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
        //delete sessions
        SessionDB.deleteMany({user_id: req.params.userID}, function(err, sessions) {
            if (err) {
                return res.status(500).send('There was a problem deleting the sessions of user, ' + req.params.userID + '.');
            }
            return res.status(200).send('Sessions of userID: '+ req.params.userID + ' were deleted.');
        })
    }
}
router.delete('delete_all/userID',deleteAllSessionForUser(req,res))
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
router.delete('/delete_all/:groupID',deleteAllSessionForGroup(req,res));
router.delete('/delete_all/:affiliationID',function(req,res){
    AffiliationDB.findById(req.params.affiliationID,function(err,affiliation){
        if(err){
            return res.status(500).send(err);
        }else{
            affiliation.group_ids.forEach(deleteAllSessionForGroup(req,res));
        }
    })
})


router.get('/:userID',function(req,res){
    if(req.userData.user_type==='System'||req.userData.user_type==='Researcher'){
        UserDB.findById(req.params.userID,function(err,user){
            if(err){
                return res.status(500).send(err);
            }
            return res.status(200).send(user.session_ids.cognitive_centivizer);
        })
    }else if(req.userData.user_type==='User'){
        if(req.params.userID===req.userData.user_id){
            UserDB.findById(req.params.userID,function(err,user){
                if(err){
                    return res.status(500).send(err);
                }
                return res.status(200).send(user.session_ids.cognitive_centivizer);
            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    }
})
router.get('/:residentID',function(req,res){
    if(req.userData.user_type==='System'||req.userData.user_type==='Researcher'){
        ResidentDB.findById(req.params.userID,function(err,resident){
            if(err){
                return res.status(500).send(err);
            }
            return res.status(200).send(resident.session_ids.cognitive_centivizer);
        })
    }else if(req.userData.user_type==='Staff'){
        //Find staff's groups and check if staffWithinGroup and residentWithinGroup, if so, then staff can get all sessions
        StaffDB.findById(req.userData.userID,function(err,staff){
            if(err){
                return res.status(500).send(err);
            }
            staff.group_ids.forEach((group_id)=>{
                GroupDB.findById(group_id,function(err,group){
                    if(err){
                        return res.status(500).send(err);
                    }
                    const staffWithinGroup=group.staff_ids.includes(req.userData.userID);
                    const residentWithinGroup=group.resident_ids.includes(req.params.residentID);
                    //If true, staff can get all sessions
                    if(staffWithinGroup&&residentWithinGroup){
                        ResidentDB.findById(req.params.userID,function(err,resident){
                            if(err){
                                return res.status(500).send(err);
                            }
                            return res.status(200).send(resident.session_ids.cognitive_centivizer);
                        })
                    }else{
                        return res.status(401).send('Unauthorized');
                    }
                })
            })
            
        })
        
    }else if(req.userData.user_type==='Admin'){
        AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }else{
                const residentUnderAffiliation= affiliation.resident_ids.includes(req.params.residentID);
                if(residentUnderAffiliation){
                    ResidentDB.findById(req.params.userID,function(err,resident){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(200).send(resident.session_ids.cognitive_centivizer);
                    })
                }else{
                    return res.status(401).send('Resident not under same Affiliation');
                }
            }
        })
    }
})
router.get('/:groupID',function(req,res){
    let allSessions=[];
    if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
        GroupDB.findById(req.params.groupID,function(err,group){
            if(err){
                return res.status(500).send(err);
            }
            group.forEach(function(eachGroup,index){
                ResidentDB.findById(eachGroup._id,function(err,resident){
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
            return res.status(200).send(allSessions);
        })
    }else if(req.userData.user_type==='Admin'){
        AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }else{
                const groupUnderAffiliation= affiliation.group_ids.includes(req.params.groupID);
                if(groupUnderAffiliation){
                    GroupDB.findById(req.params.groupID,function(err,group){
                        if(err){
                            return res.status(500).send(err);
                        }
                        group.forEach(function(eachGroup,index){
                            ResidentDB.findById(eachGroup._id,function(err,resident){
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
                        return res.status(200).send(allSessions);
                    })
                }else{
                    return res.status(401).send('Resident not under same Affiliation');
                }
            }
        })
    }else if (req.userData.user_type==='Staff'){
        StaffDB.findById(req.userData.userID,function(err,staff){
            if(err){
                return res.status(500).send(err);
            }else{
                AffiliationDB.findById(staff.affiliation_id,function(err,affiliation){
                    if(err){
                        return res.status(500).send(err);
                    }else{
                        const groupUnderAffiliation = affiliation.group_ids.includes(req.params.groupID);
                        if(groupUnderAffiliation){
                            GroupDB.findById(req.params.groupID,function(err,group){
                                if(err){
                                    return res.status(500).send(err);
                                }
                                const staffWithinGroup = group.staff_ids.includes(req.userData.userID);
                                if(staffWithinGroup){

                                    group.forEach(function(eachGroup,index){
                                        ResidentDB.findById(eachGroup._id,function(err,resident){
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

router.get('/:affiliationID',function(req,res){
    let allSessions=[];

    if(req.userData.user_type==='System' || req.userData.user_type==='Researcher'){
        AffiliationDB.findById(req.params.affiliationID,function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }else{
                affiliation.group_ids.forEach((theGroup,index)=>{
                    GroupDB.findById(theGroup._id,function(err,group){
                        if(err){
                            return res.status(500).send(err);
                        }                       
                        group.forEach(function(eachGroup,index){
                            ResidentDB.findById(eachGroup._id,function(err,resident){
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
                      return res.status(200).send(allSessions);
                    })
                })
            }
        })
    }else if(req.userData.user_type==='Admin'){
        AffiliationDB.findById({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);
            }
            if(affiliation._id===req.params.affiliationID){
                affiliation.group_ids.forEach((theGroup,index)=>{
                    GroupDB.findById(theGroup._id,function(err,group){
                        if(err){
                            return res.status(500).send(err);
                        }                       
                        group.forEach(function(eachGroup,index){
                            ResidentDB.findById(eachGroup._id,function(err,resident){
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
                      return res.status(200).send(allSessions);
                    })
                })
            }else{
                return res.status(401).send('Unauthorized')
            }
        })
    }
})


router.get('/:sessionID',function(req,res){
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
            if(session.user_id===req.userData.userID){
                return res.status(200).send(session);
            }else{
                return res.status(401).send('Unauthorized');
            }
        })
    }else if(req.userData.user_type==='Admin'){

        AffiliationDB.find({admin_id:req.userData.userID},function(err,affiliation){
            if(err){
                return res.status(500).send(err);                
            }
            SessionDB.findById(req.params.sessionID,function(err,session){
                if(err){
                    return res.status(500).send(err);
                }
                // If affliation that admin belongs to includes the session's user, then authorized
                if(affiliation.resident_ids.includes(session.user_id)){
                    return res.status(200).send(session);
                }
                else{
                    return res.status(401).send('Unauthorized');
                }
            })
        })
       
    }else if (req.userData.user_type==='Staff'){
        // is staff in same group as resident, then can send session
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
                    const includesStaff = group.staff_ids.includes(req.userData.userID);
                    const includesResident = group.resident_ids.includes(session._id);
                    if(includesStaff&&includesResident){
                        return res.status(200).send(session);
                    }
                })
            })
            

            //if not found
            return res.status(401).send('Unauthorized')
        })

        })
        


    }
})


module.exports = router;