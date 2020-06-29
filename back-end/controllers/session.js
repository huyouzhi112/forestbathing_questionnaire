"use strict";

const AffiliationDB = require('../models/affiliation')
const StaffDB = require('../models/user_models/staff')
const ResidentDB = require('../models/user_models/resident')
const UserDB = require('../models/user_models/user')
const GroupDB = require('../models/group')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const UserSQL = require('../sql/src/models/long_term_care_models/user')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const Interactions = require('../sql/src/models/session_models/Cognitive_Centivizer/interaction')
const Triggers = require('../sql/src/models/session_models/Cognitive_Centivizer/cognitive_centivizer_trigger')
const PhysicalCentivizerEvent = require('../sql/src/models/session_models/Physical_Centivizer/physical_centivizer_event')
const PhysicalCentivizerVideos = require('../sql/src/models/session_models/Physical_Centivizer/physical_centivizer_video_info')
const permissionChecker = require('../controllers/permissionChecker')
const global = require('../controllers/globals');

function GetAllSessionsFromResidents(i, resident_ids, res, SessionDB, callback) {
    if (i < resident_ids.length) {

        SessionDB.find({ user_id: resident_ids[i] }, function (err, sessions) {
            if (err) {
                res.err.push(err);
            } else if (!sessions) {
                res.missing.push(sessions[i] + ' not found!');
            } else {
                res.sessions.push(sessions);
            }
            console.log(i, resident_ids.length)

            GetAllSessionsFromResidents(i + 1, resident_ids, res, SessionDB, callback)
        })
    } else {
        callback();
    }
}

exports.getAllSessions =async function (req, res, SessionDB) {
    if ( req.userData.user_type === global.system) {
        try {
            const sessions = await SessionDB.findAll({include: [
                { model: Interactions },
                { model: Triggers }
            ]})

            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data '
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }    

    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
}
exports.getOneUserAllSessions = async function (req, res, SessionDB) {
    let user;
    try {
        user = await UserSQL.findByPk(req.params.userID)
       if (!user) {
           return res.status(404).json({
               success: false,
               error: 'Unable fetch userID: ' + req.params.userID,
           });
       }
   } catch (error) {
       console.log(error)
       return res.status(500).json({
           success: false,
           error: error.message
       });
   }
   
   if (req.userData.user_type === global.system || req.userData.user_type === 'Researchers' || (req.userData.user_type === 'Users' && req.params.userID === req.userData.userID)) {
        SessionDB.findAll(
            {where: 
               { userId: req.params.userID }
            },
            {include: [
                { model: Interactions },
                { model: Triggers }
            ]}
        )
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
    } else if (req.userData.user_type === 'LinkedAccounts') {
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
                    return SessionDB.find({ user_id: user._id });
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
exports.getOneResidentAllSessions = async function (req, res, SessionDB) {
    console.log(SessionDB.getTableName())
    let resident
    try {
         resident = await ResidentSQL.findByPk(req.params.residentID)
        if (!resident) {
            return res.status(404).json({
                success: false,
                error: 'Unable fetch residentID: ' + req.params.residentID
            });
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
    if (req.userData.user_type === global.system || (req.userData.user_type === global.resident && req.params.residentID === req.userData.userID)) {

    } else if (req.userData.user_type === global.staff) {

        try {

            const staff = await StaffSQL.findByPk(req.userData.userID, 
                {include:[
                    {
                        model: GroupSQL,
                        include: ResidentSQL,
                        through: {
                            attributes: ['id'],
                        },
                    }
                ]},
            )
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch staffID: ' + req.userData.userID
                });
            }
            const affiliation = await staff.getAffiliation(); 
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch affiliation staff is apart of'
                });
            } 
            if (staff.affiliationId != resident.affiliationId) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }
            // const staffgroups = await staff.getGroups();
            // const groupresidents = staffgroups.getresidents();
            if (!staff.groups) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch groups staff is apart of'
                });
            }
            let connected = false;
            staff.groups.forEach(g => {
                g.residents.forEach(r => {
                    if (r.id == req.params.residentID) {
                        connected = true;
                    }
                })
            })
            if (!connected) {
                if (affiliation.permission_staff_only_view_groups_and_residents_apart_of) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
            }

        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }

    } else if (req.userData.user_type === global.admin) {
        try {
            const error =  await permissionChecker.checkPersonIsUnderAdmin(req, res, resident.affiliationId, req.userData.userID)
            if(error){
                return error
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'LinkedAccounts') {
        try {
            const error =  await permissionChecker.checkResidentIsLinkedToCaregiver(req, res, req.params.residentID, req.userData.userID)
            if(error){
                return error
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
        if(SessionDB.getTableName()=='cognitiveCentivizers'){ console.log('should be cognitive session');
            const sessions = await SessionDB.findAll({
                where: { residentId: req.params.residentID },
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: Interactions },
                    { model: Triggers }
                ]
    
            })
            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data from residentID: ' + req.params.residentID
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        }else if(SessionDB.getTableName() == 'physicalCentivizers'){ console.log('should be physical session');
            const sessions = await SessionDB.findAll({
                where: { residentId: req.params.residentID },
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: PhysicalCentivizerEvent },
                    { model: PhysicalCentivizerVideos }
                ]
    
            })
            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data from residentID: ' + req.params.residentID
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        }else{
            console.log('critical error')
        }
 
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}
exports.getOneGroupAllSessions =async function (req, res, SessionDB) {
    let group
    try {
        group = await GroupSQL.findByPk(req.params.groupID, { include: [{ model: ResidentSQL, attributes: ['id']  }] })
        if (!group) {
            return res.status(404).json({
                success: false,
                error: 'Unable fetch groupID: ' + req.params.groupID
            });
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
    if (req.userData.user_type === global.system) {

    } else if (req.userData.user_type === global.admin) {
        try {
            const error = await permissionChecker.checkPersonIsUnderAdmin(req, res, group.affiliationId, req.userData.userID)
            if(error){
                return error
            }
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === global.staff) {
        try {
            const staff = await StaffSQL.findByPk(req.userData.userID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch staffID: ' + req.userData.userID
                });
            }
            const staffgroups = await staff.getGroups(); console.log(staffgroups);
            if (!staffgroups) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch staffs groups'
                });
            }
            let verified = false
            staffgroups.forEach((g) => {
                if (g.id == req.params.groupID) {
                    verified = true;
                }
            })
            if (!verified) {
                const affiliation = await staff.getAffiliation(); console.log('affi: ' + affiliation);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch staff affiliation'
                    });
                }
               if (affiliation.id != group.affiliationId || affiliation.permission_staff_only_view_groups_and_residents_apart_of) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
            }

        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    }

    try {
        let resident_ids = []
        group.residents.forEach((r)=>{
            resident_ids.push(r.id)
        })
        console.log(resident_ids)
        if(SessionDB.getTableName()=='cognitiveCentivizers'){ console.log('should be cognitive sessions');
            const sessions = await SessionDB.findAll({
                where: { residentId:resident_ids},
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: Interactions },
                    { model: Triggers }
                ]
            })
            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data from ID: ' + req.params.groupID
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        }else if(SessionDB.getTableName() == 'physicalCentivizers'){ console.log('should be physical sessions');
            const sessions = await SessionDB.findAll({
                where: { residentId:resident_ids},
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: PhysicalCentivizerEvent },
                    { model: PhysicalCentivizerVideos }
                ]
            })
            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data from ID: ' + req.params.groupID
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        }else{
            console.log('critical error')
        }
 
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }

}
exports.getOneAffiliationAllSessions =  async function (req, res, SessionDB) {
    let affiliation
    try {
         affiliation = await AffiliationSQL.findByPk(req.params.affiliationID, { include: [{ model: ResidentSQL, attributes: ['id'] } ] })
        if (!affiliation) {
            return res.status(404).json({
                success: false,
                error: 'Unable fetch affiliationID: ' + req.params.affiliationID
            });
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
    if (req.userData.user_type === global.system) {
    } else if (req.userData.user_type === global.admin) {
        //Verify if the admin is the admin of the affiliationID being requested for
        try {
            const error =  await permissionChecker.checkPersonIsUnderAdmin(req, res, req.params.affiliationID, req.userData.userID)
            if(error){
                return error
            }
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === global.staff) {
        try {
            const staff = await StaffSQL.findByPk(req.userData.userID)
            if (!staff) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch staffID: ' + req.userData.userID
                });
            }

            const affiliation = await staff.getAffiliation()
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch staff affiliation'
                });
            }
            if (affiliation.permission_staff_only_view_groups_and_residents_apart_of) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized'
                });
            }

        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {



        let resident_ids = []
        affiliation.residents.forEach((r)=>{
            resident_ids.push(r.id)
        })
        console.log(resident_ids)
        if(SessionDB.getTableName()=='cognitiveCentivizers'){ console.log('should be cognitive session');
            console.log(resident_ids)
            const sessions = await SessionDB.findAll({
                where: { residentId: resident_ids },
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: Interactions },
                    { model: Triggers }
                ]
            })
            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data from ID: ' + req.params.groupID
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        }else if(SessionDB.getTableName() == 'physicalCentivizers'){ console.log('should be physical session');
            console.log(resident_ids)
            const sessions = await SessionDB.findAll({
                where: { residentId: resident_ids },
                attributes: { exclude: ['createdAt', 'updatedAt'] },
                include: [
                    { model: PhysicalCentivizerEvent },
                    { model: PhysicalCentivizerVideos }
                ]
            })
            if (!sessions) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch data from ID: ' + req.params.groupID
                });
            }
            return res.status(200).json({
                success: true,
                sessions: sessions
            });
        }else{
            console.log('critical error')
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}
exports.getOneSession = async function (req, res, SessionDB) {
    if (req.userData.user_type === global.system || req.userData.user_type === 'Researcher') {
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
                return res.status(err.status || 500).json({
                    error: err.message
                });
            });
        // , function(err,session){
        //     if(err){
        //         return res.status(500).send(err);
        //     }
        //     return res.status(200).send(session);
        // })
    } else if (req.userData.user_type === 'User' || req.userData.user_type === global.resident) {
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
                return res.status(err.status || 500).json({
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
    } else if (req.userData.user_type === global.admin) {
        // Get affiliation of admin
        let session = {};
        SessionDB.findById(req.params.sessionID)
            .then((thesession) => {
                if (!session) {
                    const err = new Error('Unable to fetch the session ID: ' + req.params.sessionID);
                    err.status = 404;
                    throw err;
                    // return res.status(404).json({
                    //     error: 'Unable to fetch the session ID: ' + req.params.sessionID
                    // });
                }
                session = thesession;
                return AffiliationDB.findOne({ admin_id: req.userData.userID })

            })
            .then((affiliation) => {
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
                return res.status(err.status || 500).json({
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
    } else if (req.userData.user_type === global.admin) {
        let session = {};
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
                return GroupDB.findOne({ resident_ids: thesession.user_id, staff_ids: req.userData.userID });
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
                return res.status(err.status || 500).json({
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
    } else if (req.userData.user_type === 'LinkedAccount') {
        let session = {};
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
                return res.status(err.status || 500).json({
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
    } else if (req.userData.user_type === 'Unauthorized') {
        // Assume ONLY see their own session
        // We have to 
        // for(let i in SessionDB){
        //     console.log(SessionDB[i])
        // }
        // console.log(typeof SessionDB)
        console.log(SessionDB.associations)
        console.log(Interactions)
        let filter = { where: { id: req.params.sessionID } }
        let includes = [{ model: Interactions, as: "interactions" }]
        const session = await SessionDB.findByPk(req.params.sessionID, { include: includes })
        return res.status(200).json({ success: true, session: session })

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
                return res.status(err.status || 500).json({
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
        return res.status(200).json({ success: true, session: session })
        return res.status(401).json({ error: 'Unauthorized' });
    }
}