const AffiliationDB = require('../models/affiliation')
const StaffDB= require('../models/user_models/staff')
const ResidentDB=require('../models/user_models/resident')
const UserDB =require('../models/user_models/user')
const GroupDB =require('../models/group')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const Interactions = require('../sql/src/models/session_models/Cognitive_Centivizer/interaction')
function GetAllSessionsFromResidents(i, resident_ids, res,SessionDB, callback){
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

            GetAllSessionsFromResidents(i+1,resident_ids,res,SessionDB,callback)
        })
    }else{
        callback();
    }
}

exports.getAllSessions= function(req, res,SessionDB){
    if (req.userData.user_type === 'Researcher' || req.userData.user_type === 'System'){
        SessionDB.find()
        .then(sessions => {
            if (!sessions) {
                return res.status(404).json({
                    error: 'Unable to fetch session(s)'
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
}
exports.getOneUserAllSessions=function(req,res,SessionDB){
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher' || (req.userData.user_type === 'User' && req.params.userID === req.userData.userID)){
        SessionDB.find({user_id: req.params.userID})
        .then(sessions => {
            if (!sessions) {
                const err = new Error('Unable to fetch sessions(s) of user ID: ' + req.params.userID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch session(s) of user ID: ' + req.params.userID
                // });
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
                const err = new Error('Unable to fetch the user ID: ' + req.params.userID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the user ID: ' + req.params.userID
                // });
            }
            if (user.linked_account_ids.toString().includes(req.userData.userID)) {
                return SessionDB.find({user_id: user._id});
            } else {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .then(sessions => {
            console.log('sessions');
            if (!sessions) {
                const err = new Error('Unable to fetch the session(s) of user ID: ' + req.params.userID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session(s) of user ID: ' + req.params.userID
                // });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            console.log(err);
            return res.status(err.status || 500).json({
                error: err.message
            });
        });
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
}
exports.getOneResidentAllSessions=async function(req,res,SessionDB){
    if (req.userData.user_type === 'Systems'  || (req.userData.user_type ==='Residents' && req.params.residentID === req.userData.userID)){
        SessionDB.find({user_id: req.params.residentID})
        .then(sessions => {
            if (!sessions) {
                const err = new Error('Unable to fetch resident ID: ' + req.params.residentID);
                err.status = 404;
                throw err;
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
            });
        });
    } else if (req.userData.user_type === 'Staffs'){
        //Find staff's groups and check if staffWithinGroup and residentWithinGroup, if so, then staff can get all sessions
        //Staff has multiple groups so search within each group
        StaffDB.findById(req.userData.userID)
        .then(staff => {
            if (!staff) {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
            return GroupDB.findOne({staff_ids: req.userData.userID, resident_ids: req.params.residentID});
        })
        .then(group => {
            if (!group) {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
            return SessionDB.find({user_id: req.params.residentID});
        })
        .then(sessions => {
            if (!sessions) {
                const err = new Error('Unable to fetch session(s) of resident ID: ' + req.params.residentID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch session(s) of resident ID: ' + req.params.residentID
                // });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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

    } else if (req.userData.user_type === 'Admins'){
        // Verify if resident is in the affiliation that admin is in control of
        AffiliationDB.findOne({admin_id: req.userData.userID})
        .then(affiliation => {
            if (!affiliation) {
                const err = new Error('Unable to find the affiliation you belong to');
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to find the affiliation you belong to'
                // });
            }
            if (affiliation.resident_ids.toString().includes(req.params.residentID)) {
                return SessionDB.find({user_id: req.params.residentID});
            } else {
                const err = new Error('Resident ID: ' + req.params.residentID + ' is not under the same affiliation');
                err.status = 401;
                throw err;
                // return res.status(401).json({
                //     error: 'Resident ID: ' + req.params.residentID + ' is not under the same affiliation'
                // });
            }
        })
        .then(sessions => {
            if (!sessions) {
                const err = new Error('Unable to fetch sessions(s) of resident ID: ' + req.params.residentID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch sessions(s) of resident ID: ' + req.params.residentID
                // });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
    } else if (req.userData.user_type === 'LinkedAccounts'){
        // Verify if person requesting is caregiver of resident
        ResidentDB.findById(req.params.residentID)
        .then(resident => {
            if (!resident) {
                const err = new Error('Unable to fetch resident ID: ' + req.params.residentID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch resident ID: ' + req.params.residentID
                // });
            }
            if (resident.linked_account_ids.toString().includes(req.userData.userID)) {
                return SessionDB.find({user_id: resident._id});
            } else {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .then(sessions => {
            if (!sessions) {
                const err = new Error('Unable to fetch session(s) of resident ID: ' + req.params.residentID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch session(s) of resident ID: ' + req.params.residentID
                // });
            }
            return res.status(200).json({
                session: sessions
            });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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

    try {
        const sessions = await SessionDB.findAll({
            where:{guest_id:req.params.residentID},
            attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']},
            include:[{}]
        
        })
        const affiliation = await AffiliationSQL.findByPk(req.params.affiliation_id);
        if (!affiliation) {
            return res.status(404).json({
                success: false,
                error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
            });
        }
        return res.status(200).json({
            success: true,
            affiliation: affiliation
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}
exports.getOneGroupAllSessions=function(req,res,SessionDB){
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        // Get group
        SessionDB.find({group_ids:req.params.groupID})
        .then(sessions => {
            return res.status(200).json({sessions:sessions})
            // if (!group) {
            //     const err = new Error('Unable to fetch group ID: ' + req.params.groupID);
            //     err.status = 404;
            //     throw err;
            //     // return res.status(404).json({
            //     //     error: 'Unable to fetch group ID: ' + req.params.groupID
            //     // });
            // }
            // let residentsSessionsAndErrors = {
            //     err: [],
            //     missing: [],
            //     residentsIDS: [],
            //     sessions: []
            // };
            // // For each group in affiliation, send group's sessions
            // GetAllSessionsFromResidents(0, group.resident_ids, residentsSessionsAndErrors,SessionDB, function(){
            //     return res.status(200).json(residentsSessionsAndErrors);
            // });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
                const err = new Error('Unable to find the affiliation you belong to');
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to find the affiliation you belong to'
                // });
            }
            if (affiliation.group_ids.toString().includes(req.params.groupID)) {
                return SessionDB.find({group_ids:req.params.groupID})

            } else {
                const err = new Error('Group ID: ' + req.params.groupID + ' is not under the same affiliation');
                err.status = 401;
                throw err;
                // return res.status(401).json({
                //     error: 'Group ID: ' + req.params.groupID + ' is not under the same affiliation'
                // });
            }
        })
        .then(sessions => {
            return res.status(200).json({sessions:sessions});

            // if (!group) {
            //     const err = new Error('Unable to fetch group ID: ' + req.params.groupID);
            //     err.status = 401;
            //     throw err;
            //     // return res.status(404).json({
            //     //     error: 'Unable to fetch group ID: ' + req.params.groupID
            //     // });
            // }
            // console.log(group);
            // let residentsSessionsAndErrors = {
            //     err: [],
            //     missing: [],
            //     residentsIDS: [],
            //     sessions: []
            // };
            // // For each group in affiliation, send group's sessions
            // GetAllSessionsFromResidents(0, group.resident_ids, residentsSessionsAndErrors, SessionDB,function(){
            //     return res.status(200).json(residentsSessionsAndErrors);
            // });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
            return AffiliationDB.findById(staff.affiliation_id);
        })
        .then(affiliation => {
            if (!affiliation) {
                const err = new Error('Unable to find the affiliation you belong to');
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to find the affiliation you belong to'
                // });
            }
            if (affiliation.group_ids.toString().includes(req.params.groupID)) {
                return GroupDB.findById(req.params.groupID);
            } else {
                const err = new Error('Group ID: ' + req.params.groupID + ' is not under the same affiliation');
                err.status = 401;
                throw err;
                // return res.status(401).json({
                //     error: 'Group ID: ' + req.params.groupID + ' is not under the same affiliation'
                // });
            }
        })
        .then(group => {
            console.log(group);
            if (!group) {
                const err = new Error('Unable to fetch the group ID: ' + req.params.groupID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the group ID: ' + req.params.groupID
                // });
            }
            if (group.staff_ids.toString().includes(req.userData.userID)) {
                return SessionDB.find({group_ids:req.params.groupID})
                // let residentsSessionsAndErrors = {
                //     err: [],
                //     missing: [],
                //     residentsIDS: [],
                //     sessions: []
                // };
                // // For each group in affiliation, send group's sessions
                // GetAllSessionsFromResidents(0, group.resident_ids, residentsSessionsAndErrors,SessionDB, function(){
                //     return res.status(200).json(residentsSessionsAndErrors);
                // });
            } else {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .then((sessions)=>{
            return res.status(200).json({sessions:sessions})
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
}
exports.getOneAffiliationAllSessions=function(req,res,SessionDB){
    if(req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        SessionDB.find({affiliation_id:req.params.affiliationID})
        .then(sessions=>{
            return res.status(200).json({sessions:sessions})
        })
        // // Get affiliation
        // AffiliationDB.findById(req.params.affiliationID)
        // .then(affiliation => {
        //     if (!affiliation) {
        //         const err = new Error('Unable to fetch the affiliation ID: ' + req.params.affiliationID);
        //         err.status = 404;
        //         throw err;
        //         // return res.status(404).json({
        //         //     error: 'Unable to fetch the affiliation ID: ' + req.params.affiliationID
        //         // });
        //     }
        //     let residentsSessionsAndErrors={
        //         err:[],
        //         missing:[],
        //         residentsIDS:[],
        //         sessions:[]
        //     };
        //     // For each group in affiliation, send group's sessions
        //         GetAllSessionsFromResidents(0, affiliation.resident_ids, residentsSessionsAndErrors, SessionDB, function(){
        //             return res.status(200).json(residentsSessionsAndErrors);
        //         });
        // })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
                const err = new Error('Unable to find the affiliation you belong to');
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to find the affiliation you belong to'
                // });
            }
            if (affiliation._id != req.params.affiliationID) {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // let residentsSessionsAndErrors = {
                //     err: [],
                //     missing: [],
                //     residentsIDS: [],
                //     sessions: []
                // };
                // // GetAllResidentsFromGroupsAsyncLoop(0, affiliation.group_ids, residentsSessionsAndErrors, function(){
                //     GetAllSessionsFromResidents(0, affiliation.resident_ids, residentsSessionsAndErrors, SessionDB,function(){
                //         return res.status(200).json(residentsSessionsAndErrors);
                //     });
                // // });
            } else {
                return SessionDB.find({affiliation_id:req.params.affiliationID})
                // return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .then(sessions=>{
            return res.status(200).json({sessions:sessions})
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
}
exports.getOneSession=async function(req,res,SessionDB){
    if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher'){
        SessionDB.findById(req.params.sessionID)
        .then(session => {
            if (!session) {
                const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                // });
            }
            return res.status(200).json({
                session: session
            });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
                const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                // });
            }
            if (session.user_id == req.userData.userID) {
                return res.status(200).json({
                    session: session
                });
            } else {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
        let session={};
        SessionDB.findById(req.params.sessionID)
        .then((thesession)=>{
            if (!session) {
                const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                // });
            }
            session=thesession;
            return AffiliationDB.findOne({admin_id: req.userData.userID})

        })
        .then((affiliation)=>{
            if (!affiliation) {
                const err = new Error('Unable to find the affiliation you belong to');
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to find the affiliation you belong to'
                // });
            }
            if (affiliation.resident_ids.toString().includes(session.user_id)) {
                return res.status(200).json({
                    session: session
                });
            } else {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }        
        
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
        let session ={};
        // if staff in same group as resident, then can send session
        StaffDB.findById(req.userData.userID)
        .then(staff => {
            if (!staff) {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
            return SessionDB.findById(req.params.sessionID);
        })
        .then(thesession => {
            if (!thesession) {
                const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                // });
            }
            session = thesession
            return GroupDB.findOne({resident_ids: thesession.user_id,staff_ids: req.userData.userID});
        })
        .then(group => {
            console.log(group)
            if (!group) {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
            return res.status(200).json({
                session: session
            });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
        let session={};
        SessionDB.findById(req.params.sessionID)
        .then(thesession => {
            if (!thesession) {
                const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                // });
            }
            session = thesession
            return ResidentDB.findById(thesession.user_id);
        })
        .then(resident => {
            if (!resident) {
                return (UserDB.findById(session.user_id));
            }
            if (resident.linked_account_ids.toString().includes(req.userData.userID)) {
                return res.status(200).json({
                    session: session
                });
            }
            const err = new Error('Unauthorized');
            err.status = 401;
            throw err;
            // return res.status(401).json({ error: 'Unauthorized' });
        })
        .then(user => {
            if (!user) {
                const err = new Error('Session ID: ' + req.params.sessionID + ' not belong to any users in the system');
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Session ID: ' + req.params.sessionID + ' not belong to any users in the system'
                // });
            }
            if (user.linked_account_ids.toString().includes(req.userData.userID)) {
                return res.status(200).json({
                    session: session
                });
            }
            const err = new Error('Unauthorized');
            err.status = 401;
            throw err;
            // return res.status(401).json({ error: 'Unauthorized' });
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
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
        // for(let i in SessionDB){
        //     console.log(SessionDB[i])
        // }
        // console.log(typeof SessionDB)
        console.log(SessionDB.associations)
        console.log(Interactions)
        let filter = {where:{id:req.params.sessionID}}
        let includes = [{model:Interactions,as:"interactions"}]
        const session = await SessionDB.findByPk(req.params.sessionID,{include:includes})
        return res.status(200).json({success:true,session:session})

        SessionDB.findById(req.params.sessionID)
        .then(session => {
            if (!session) {
                const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                err.status = 404;
                throw err;
                // return res.status(404).json({
                //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                // });
            }
            if (session.user_id === null) {
                return res.status(200).json({
                    session: session
                });
            } else {
                const err = new Error('Unauthorized');
                err.status = 401;
                throw err;
                // return res.status(401).json({ error: 'Unauthorized' });
            }
        })
        .catch(err => {
            return res.status(err.status||500).json({
                error: err.message
            });
        });
        // , function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     return res.status(200).send(session);
    
        // })
    } else {
        const session = SessionDB.findById(req.params.sessionID)
        return res.status(200).json({success:true,session:session})
        return res.status(401).json({ error: 'Unauthorized' });
    }
}