const express = require("express");
const router = express.Router();
const checkAuth = require("../middleware/check-auth");
const { Op } = require('sequelize');

// Connect to database
// const UserDB = require("../models/user_models/user");
// const ScoresDB = require('../models/score');
// const cogDB = require("../models/cognitivecentivizer");
// const LinkedAccountDB = require("../models/user_models/linked_accounts");

const helper = require("../functions/helper");
const login = require("../controllers/login");

//SQL
const AdminSQL = require("../sql/src/models/long_term_care_models/admin");
const AffiliationSQL = require("../sql/src/models/long_term_care_models/affiliation");
const ResidentSQL = require("../sql/src/models/long_term_care_models/resident");
const GroupSQL = require("../sql/src/models/long_term_care_models/group");
const StaffSQL = require("../sql/src/models/long_term_care_models/staff");
const UserSQL = require("../sql/src/models/long_term_care_models/user");

const AuthenticateValidation = require("../request-schemas/accounts/authenticate");
const { Joi, celebrate } = require("celebrate");
const SignupEditValidation = require("../request-schemas/accounts/signup_edit");
const permissionChecker = require('../controllers/permissionChecker');

router.route("/");

router.route("/:residentID")
    .get(checkAuth, async function (req, res){
        
        //find the resident
        try{
            const resident = await ResidentSQL.findByPk(req.params.residentID,
                {
                    attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] },
                });
            
        //not found, they don't exist
        if (!resident) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch resident ID: ' + req.params.residentID,
            });
        }
        console.log('resident exists');
        if (req.userData.user_type === 'Systems' || (req.userData.user_type === 'Residents' && req.userData.userID == req.params.residentID)) {
            //authorized

        } else if(req.userData.user_type === 'Admins'){
            //check if right affiliation
            try {
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch admin ID: ' + adminID
                    });
                }
                if (admin.affiliationId != resident.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }

        } else if(req.userData.user_type === 'Staffs'){
            //check authorization
            try {
                const you = await StaffSQL.findByPk(req.userData.userID)
                if (you.affiliationId != resident.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of resident ID: ' + req.params.residentID
                    });
                }
                const affiliation = await you.getAffiliation()
                if(affiliation.permission_staff_only_view_groups_and_residents_apart_of){
                    const staffGroups = await you.getGroups()
                    let withinSame = false
                    staffGroups.forEach((s)=>{
                        resident.groups.forEach(r=>{
                            if(r.id == s.id){
                                withinSame = true
                            }
                        })
                    })
                    if(!withinSame){
                        delete resident.sessions
                        delete resident.groups// temporary
                        delete resident.last_name// temporary
                        return res.status(401).json({
                            success: false,
                            error: 'Unauthorized',
                            message: 'This staff is not in same group as resident: ' + req.params.residentID
                        });
                    
                    }
                }

            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }

        } else {
            //not authorized
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });

        }
        console.log('requester is authorized');
        console.log(resident.id);
        //yes authorized, now get list of everyone from same affiliation
        try{
            let listPotentialFriends = await ResidentSQL.findAll({
                where: {
                    [Op.and]:[
                        {affiliationId: resident.affiliationId},
                        {id: {
                            [Op.ne]: resident.id
                        }},
                    ]
                },
                attributes:{
                    exclude:['createdAt', 'updatedAt','salt','saltedHash']
                }
            });

            return res.status(200).json({
                success: true,
                listPotentialFriends: listPotentialFriends,
            });

        } catch(error){
            return res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    
    } catch(error){
        return res.status(500).json({
            success: false,
            error: error.message + ' AND find not working',
        });
    }

    
    });

    module.exports = router;