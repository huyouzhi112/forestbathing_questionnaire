const express = require('express');
const router = express.Router();

//Connect to Database
const UserDB = require('../models/user_models/user');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const canViewGroupsStaffsResidentsInAffiliation = require('../middleware/canViewGroupsStaffsResidentsInAffiliation')
const GroupDB = require('../models/group');
const AdminDB = require('../models/user_models/admin');
const StaffDB = require('../models/user_models/staff');
const LinkedAccountDB = require('../models/user_models/linked_accounts')
const {Joi,celebrate} =require('celebrate');
const RequestValidation = require('../request-schemas/affiliations/affiliation')
const sequelize = require('../sql/database/connection')
const helper  = require('../functions/helper')
function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}


// Only System admin
router.route('/')
    // Get ALL Affiliations
   /*  .get(async function(req, res) {
        if (req.userData.user_type !== 'System') {
            return res.status(401).send({
                success: false,
                error: 'Unauthorized'
            });
        } else {
            try {
                const affiliation = await AffiliationDB.find();
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch affiliation(s)'
                    });
                } else {
                    return res.status(200).json({
                        success: true,
                        affiliations: affiliation
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }
    }) */
    // Add new affiliation
    .post(celebrate({body:RequestValidation.affiliations_POST_schema}),async function(req, res) {
        if (!req.body.affiliation_name) {
            return res.status(400).json({
                success: false,
                error: 'No affiliation name'
            });
        }

/*         if (req.userData.user_type === 'System') {
            try {
                const affiliation = await AffiliationDB.create({
                    affiliation_name: req.body.affiliation_name,
                    address: req.body.address || '',
                    num_of_units: req.body.num_of_units || 0,
                    num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,
                    admin_id: req.body.admin_id || null,
                    staff_ids: [], // req.body.staff_ids ||
                    resident_ids: [], 
                    group_ids: [], // req.body.group_ids ||
                    linked_account_ids: [] // req.body.linked_account_ids||
                });

                return res.status(201).json({
                    success: true,
                    message: 'Affiliation successfully created',
                    id: affiliation._id,
                    affiliation_name: affiliation.affiliation_name
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } */
   
        if (req.userData.user_type === 'Admins') {
            try {
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (admin.affiliationId) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account already assigned affiliation'
                    });
                } else {
                    const affiliation = await AffiliationSQL.create({

                        affiliation_name: req.body.affiliation_name,
                        address: req.body.address || '',
                        num_of_units: req.body.num_of_units || 0,
                        num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,

                        // original_admin_id:req.userData.userID,

                        permission_staff_create_group:req.body.permission_staff_create_group,
                        permission_staff_edit_group:req.body.permission_staff_edit_group,
                        permission_staff_delete_group:req.body.permission_staff_delete_group,

                        permission_staff_only_view_groups_and_residents_apart_of:req.body.permission_staff_only_view_groups_and_residents_apart_of,
                        
                        permission_staff_create_linked:req.body.permission_staff_create_linked,
                        permission_staff_edit_linked:req.body.permission_staff_edit_linked,
                        permission_staff_delete_linked:req.body.permission_staff_delete_linked,

                        permission_staff_create_resident:req.body.permission_staff_create_resident,
                        permission_staff_edit_resident:req.body.permission_staff_edit_resident,
                        permission_staff_delete_resident:req.body.permission_staff_delete_resident,
                        
                        permission_staff_create_staff:req.body.permission_staff_create_staff,
                        permission_staff_edit_staff:req.body.permission_staff_edit_staff,
                        permission_staff_delete_staff:req.body.permission_staff_delete_staff,

                        isResearchProject:false,

                        // admin_id: [req.userData.userID],
                        // staff_ids: [], // req.body.staff_ids ||,
                        // resident_ids: [], 
                        // group_ids: [], // req.body.group_ids ||
                        // linked_account_ids: [] // req.body.linked_account_ids||
                    });
                    affiliation.setAdmin(admin)
                    return res.status(200).json({
                        success: true,
                        message: 'Affiliation successfully created',
                        id: affiliation.id,
                        affiliation_name: affiliation.affiliation_name
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
    })

// Only System Admin and Admin
 router.route('/:affiliation_id')
    // Get the affiliation
    .get(celebrate({
            params: Joi.object().keys({ 
                affiliation_id :Joi.string().length(36).required()
            }),
        }), 
        
        async function(req, res) {
        if (req.userData.user_type === 'Systems') {
            try {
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
        } else if (req.userData.user_type) {
            try {
                const affiliation = await AffiliationSQL.findByPk(req.params.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                    });
                }
                let you 
                let DB
                if(req.userData.user_type === 'Admins'){
                    DB = AdminSQL
                }
                // else if(req.userData.user_type === 'Residents'){
                //     DB = ResidentSQL
                // }
                // else if(req.userData.user_type === 'Staffs'){
                //     DB = StaffSQL
                // }
                // else if(req.userData.user_type === 'LinkedAccounts'){
                //     DB = LinkedAccountSQL
                // }
                else{
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                    });
                }
                you = await DB.findByPk(req.userData.userID)
                if(!you){
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch your ID: ' + req.userData.userID
                    });
                }
                if (you.affiliationId!=req.params.affiliation_id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized, wrong / missing affiliation',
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
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
    })
    // Edit the affiliation info
    .put(celebrate({
            params: Joi.object().keys({ 
                affiliation_id :Joi.string().length(36).required()
            }),
            body:RequestValidation.affiliations_POST_schema
        }),
    
        async function(req,res){
        // delete original_admin_id
        if(req.userData.user_type==='Admins'){
            try {
                //Find affiliation that this admin is super admin of
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch admin ID: ' + req.userData.userID
                    });
                }
                if(admin.affiliationId!=req.params.affiliation_id){
                    return res.status(401).json({
                        success:false,
                        error: 'You are not the admin of the affiliation in the parameters'
                    })
                }
                
                //update and return affiliation
                const affiliation = AffiliationSQL.update(req.body,{where:{id:req.params.affiliation_id}})
                
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                    });
                }          
                return res.status(201).json({
                    success: true,
                    message: 'Affiliation updated successfully',
                    affiliation: affiliation,
                });
                
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }else{
            return res.status(401).send({
                success: false,
                error: 'Unauthorized'
            });
        }
    
    })
    // Delete the affiliation
    .delete(celebrate({
            params: Joi.object().keys({ 
                affiliation_id :Joi.string().length(36).required()
            }),
        }), 
    
        async function(req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const affiliation = await AffiliationDB.findByIdAndDelete(req.params.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                    });
                }
                if(affiliation.resident_ids || affiliation.staff_ids){
                    return res.status(400).json({
                        success: false,
                        error: 'This affiliation still contains staff or resident ids'
                    });
                }
                const admin = await AdminDB.update({_id:{$in:affiliation.admin_id}},{affiliation_id:null},{multi:true});
                if(!admin){
                    return res.status(404).json({
                        success: false,
                        error: 'Deleted affiliation however, unable fetch admin ID: ' + affiliation.admin_id
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'Affiliation ID: '+ req.params.affiliation_id + ' was successfully deleted'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }
    })
// Only System Admin and Admin
router.get('/:affiliation_id/admins', 

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    async function(req,res) {
        const admins = await AdminSQL.findAll({where:{affiliationId: req.params.affiliation_id}
            ,attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']}
        });
        if (req.userData.user_type === 'Systems') {

        } else if (req.userData.user_type === 'Admins') {
            try {
                const you = await AdminSQL.findByPk(req.userData.userID)
                if(you.affiliationId != req.params.affiliation_id){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                    });
                }

            } catch (error) {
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
        return res.status(200).json({
            success: true,
            admins: admins
        });
    }
);

// Only System Admin, Admin, and Staff (?)
router.get('/:affiliation_id/staffs',

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    canViewGroupsStaffsResidentsInAffiliation, 

    async function(req,res) {
        try{
            const staffs = await StaffSQL.findAll(
                {where:{affiliationId: req.params.affiliation_id},
                attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']},
                include:[
                    {model:GroupSQL,through:{attributes:[]},attributes:['id']}
                ],
            });
            if (!staffs) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                staffs: staffs
            });
        }catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

// TODO: Check if eagerloading of linked accounts and groups needs to be fixed
router.get('/:affiliation_id/residents', 

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    canViewGroupsStaffsResidentsInAffiliation, 
    
    async function(req,res) {
        try{
            const residents = await ResidentSQL.findAll(
                {where:{affiliationId: req.params.affiliation_id},
                attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']},
                include:[
                    {model:GroupSQL,through:{attributes:[]},attributes:['id']},
                    {model:LinkedAccountSQL,attributes:['id']}
                ],
            });
            if (!residents) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch resident(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                residents: residents
            });
        }catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

router.get('/:affiliation_id/groups',

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    canViewGroupsStaffsResidentsInAffiliation, 

    async function(req,res) {
        try {
            const groups = await GroupSQL.findAll({
                where:{affiliationId: req.params.affiliation_id},
                attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']},
                include:[
                    {model:ResidentSQL,through:{attributes:[]},attributes:['id','first_name','last_name','birth_date']},
                    {model:StaffSQL,through:{attributes:[]},attributes:['id','first_name','last_name','birth_date']}
                ],
            });
            if (!groups) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                groups: groups
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

router.get('/:affiliation_id/linked_accounts',

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    canViewGroupsStaffsResidentsInAffiliation, 
    
    async function(req,res) {
        try{
            // const residents = await ResidentSQL.findAll({where:{affiliationId:req.params.affiliation_id}})
            // if(!residents){
            //     return res.status(404).json({success:false,error:"Unable to fetch residents of affiliation ID: " + req.params.affiliation_id})
            // }
            const affiliation = await AffiliationSQL.findByPk(req.params.affiliation_id)
            if(!affiliation){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch affiliationID: " + req.params.affiliation_id
                })
            }
            console.log(req.params.affiliation_id)
            // const linkedAccounts = await sequelize.query(`SELECT  * FROM linkedaccounts AS C, linkedaccountresidents, residents AS R WHERE R.affiliationId = ${req.params.affiliation_id} AND C.id = linkedaccountresidents.linkedAccountId AND R.id = linkedaccountresidents.residentId;`)
            const linkedAccounts = await sequelize.query(`SELECT  * FROM linkedaccounts AS C, linkedaccountresidents, residents AS R
            WHERE R.affiliationId = '${req.params.affiliation_id}'
            AND C.id = linkedaccountresidents.linkedAccountId
            AND R.id = linkedaccountresidents.residentId;`)

            
            // const linkedAccounts = await LinkedAccountSQL.findAll(where:{})
            // LinkedAccountSQL.findAll({
            //     where:{},
            //     include: [{
            //         model: ResidentSQL,
            //         where: { affiliationId: req.params.affiliation_id }
            //     }]
            // })
            // const relations = await LinkedAccountSQL.findAll()
            // const linkedAccounts = await LinkedAccountSQL.findAll({
            //     where:{affiliationId: req.params.affiliation_id},
            //     attributes:{exclude:['createdAt', 'updatedAt','salt','saltedHash']},
            //     include:[
            //         {model:ResidentSQL,through:{attributes:[]},attributes:['id']}
            //     ],
            // });
            // if (!linkedAccounts) {
            //     return res.status(404).json({
            //         success: false,
            //         error: 'Unable to fetch linked accounts(s) of affiliation ID: ' + req.params.affiliation_id
            //     });
            // }
            return res.status(200).json({
                success: true,
                linked_accounts: linkedAccounts
            });
        }catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
);

// router.post('/:affiliation_id/admins',async function(req,res){
//     if(req.userData.user_type==='Admin'){
//         try {
//             //Find affiliation that this admin is super admin of
//             const affiliation=await AffiliationDB.findOne({original_admin_id:req.userData.userID});
//             if (!affiliation) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
//                 });
//             }
//             console.log(affiliation, req.params.affiliation_id)
//             // If that affiliation is the same as in queries
//             if(affiliation._id!=req.params.affiliation_id){
//                 return res.status(401).json({
//                     success:false,
//                     error: 'You are not the admin of the affiliation in the parameters'
//                 })
//             }
//             newUser = helper.encryptUserPassword(req.body.password);

//             const admin = await AdminDB.create({
//                 username: req.body.username,
//                 salt: newUser.salt,
//                 saltedHash: newUser.saltedHash,
//                 first_name: req.body.first_name,
//                 middle_name: req.body.middle_name || '',
//                 last_name: req.body.last_name,
//                 birth_date: req.body.birth_date || '',
//                 age: req.body.age || -1,
//                 gender: req.body.gender || '',
//                 email: req.body.email || '',
//                 country: req.body.country || '',
//                 original_admin:false,
//                 affiliation_id: affiliation._id,
//                 subscription_status: true
//             });
//             await AffiliationDB.findByIdAndUpdate(affiliation._id,{$push:{admin_id:admin._id}})
//             // affiliation.admin_id.push(admin._id);
//             // await affiliation.save();
//             return res.status(201).json({
//                 success: true,
//                 message: 'Admin created successfully',
//                 id: admin._id,
//                 username: admin.username
//             });
            
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     }else{
//         return res.status(401).send({
//             success: false,
//             error: 'Unauthorized'
//         });
//     }

// })
// router.delete('/:affiliation_id/admins/:adminID',async function(req,res){
//     if(req.userData.user_type==='Admin'){
//         try {
//             //Find affiliation that this admin is super admin of
//             const affiliation=await AffiliationDB.findOne({original_admin_id:req.userData.userID});
//             if (!affiliation) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
//                 });
//             }
//             // If that affiliation is the same as in queries
//             if(affiliation._id!=req.params.affiliation_id){
//                 return res.status(401).json({
//                     success:false,
//                     error: 'You are not the admin of the affiliation in the parameters'
//                 })
//             }
//             // Check if admin is within that affiliation
//             if(!affiliation.admin_id.toString().includes(req.params.adminID)){
//                 return res.status(400).json({
//                     success:false,
//                     error:'Not apart of your affiliation'
//                 })
//             }
//             const admin = await AdminDB.findById(req.params.adminID);
//             if(admin.original_admin){
//                 return res.status(400).json({
//                     success:false,
//                     error:'This admin is the original admin of an affiliation, cannot delete'
//                 })
//             }
//             if(!admin){
//                 return res.status(404).json({
//                     sucess:false,
//                     error:"This admin account does not exist"
//                 })
//             }
//             // Remove
//             await AffiliationDB.findByIdAndUpdate(affiliation._id, {$pull:{admin_id:req.params.adminID}});
//             // affiliation.admin_id.forEach((id,ind)=>{
//             //     if(id.toString()==req.params.adminID){
//             //         affiliation.admin_id.splice(ind,1);
//             //     }
//             // })
//             // await affiliation.save();
//             await AdminDB.findByIdAndDelete(admin_id);
//             return res.status(201).json({
//                 success: true,
//                 message: 'Admin removed successfully',
//                 affiliation: affiliation
//             });
            
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     }else{
//         return res.status(401).send({
//             success: false,
//             error: 'Unauthorized'
//         });
//     }
// })

module.exports = router;
