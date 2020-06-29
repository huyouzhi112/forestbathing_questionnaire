"use strict";

const express = require('express');
const router = express.Router();

//Connect to Database
const UserDB = require('../models/user_models/user');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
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
const errors_list = require('../controllers/errors');
const global = require('../controllers/globals');

//Affiliation Units and Unit history
const AffiliationUnitSQL = require('../sql/src/models/long_term_care_models/affiliation_unit');
const AffiliationUnitHistorySQL = require('../sql/src/models/long_term_care_models/affiliation_unit_history');

const Sequelize = require("sequelize")
const Op = Sequelize.Op;

function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}


// Only System admin
router.route('/')
    // Get ALL Affiliations
   /*  .get(async function(req, res) {
        if (req.userData.user_type !== global.system) {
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
    .post(celebrate({body:RequestValidation.affiliations_POST_schema}), async function(req, res) {
        
        if (!req.body.affiliation_name) {
            return errors_list.affiliation_name_missing(res);
        }

/*         if (req.userData.user_type === global.system) {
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
   
        if (req.userData.user_type === global.admin) {
            try {
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (admin.affiliationId) {
                    return errors_list.affiliation_already_assigned(res);
                } 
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
            
            } catch (error) {
                return errors_list.general(res, error);
            }

        } else {
            return errors_list.unauthorized(res);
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
        if (req.userData.user_type === global.system) {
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
                if(req.userData.user_type === global.admin){
                    DB = AdminSQL
                }
                // else if(req.userData.user_type === global.resident){
                //     DB = ResidentSQL
                // }
                // else if(req.userData.user_type === global.staff){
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
        if(req.userData.user_type===global.admin){
            try {
                //Find affiliation that this admin is super admin of
                const admin = await AdminSQL.findByPk(req.userData.userID)
                if (!admin) {
                    return errors_list.admin_not_found(res, req.userData.userID);
                }

                if(admin.affiliationId != req.params.affiliation_id){
                    return errors_list.not_admin_of_affiliation(res, req.userData.userID);
                }
                
                //update and return affiliation
                const affiliation = AffiliationSQL.update(req.body,{where:{id:req.params.affiliation_id}})
                
                if (!affiliation) {
                    return errors_list.affiliation_not_found(res, req.params.affiliation_id);
                }          

                return res.status(201).json({
                    success: true,
                    message: 'Affiliation updated successfully',
                    affiliation: affiliation,
                });
                
            } catch (error) {
                return errors_list.general(res, error);
            }

        } else {
            return errors_list.unauthorized(res);
        }
    
    })
    // Delete the affiliation --- NOT DONE
    .delete(celebrate({
            params: Joi.object().keys({ 
                affiliation_id :Joi.string().length(36).required()
            }),
        }), 
    
        async function(req, res) {
        if (req.userData.user_type === global.system) {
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
        if (req.userData.user_type === global.system) {

        } else if (req.userData.user_type === global.admin) {
            try {
                const you = await AdminSQL.findByPk(req.userData.userID)
                if(you.affiliationId != req.params.affiliation_id){
                    return errors_list.not_admin_of_affiliation(res, req.params.affiliation_id);
                }

            } catch (error) {
                return errors_list.general(res, error);
            }
        } else {
            return errors_list.unauthorized(res);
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
                return errors_list.unable_to_fetch_staffs_of_affiliation(res, req.params.affiliation_id);
            }
            
            return res.status(200).json({
                success: true,
                staffs: staffs
            });

        } catch (error) {
            return errors_list.general(res, error);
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
                return errors_list.unable_to_fetch_residents_of_affiliation(res, req.params.affiliation_id);
            }

            return res.status(200).json({
                success: true,
                residents: residents
            });

        } catch (error) {
            return errors_list.general(res, error);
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
                return errors_list.unable_to_fetch_groups_of_affiliation(res, req.params.affiliation_id);
            }

            return res.status(200).json({
                success: true,
                groups: groups
            });

        } catch (error) {
            return errors_list.general(res, error);
        }
    }
);

//get all the units and their history for a specific affiliation
router.get('/:affiliation_id/units', 

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    async function(req,res) {
    
        //find all the units belonging to an affiliation
        const affilUnits = await AffiliationUnitSQL.findAll({where:{affiliationId: req.params.affiliation_id}
            ,attributes:{exclude:['createdAt', 'updatedAt']}
        });

        var idList = [];

        affilUnits.forEach(element => {
            idList.push(element.id)
        });

        //if there are units in the affiliation, get the history for each one
        var affilUnitHistory = []
        if (affilUnits){
            affilUnitHistory = await AffiliationUnitHistorySQL.findAll({
                where:{
                    affiliationunitId: {
                        [Op.or]: idList
                      }
                }
                ,attributes:{exclude:['createdAt', 'updatedAt']}
            });
        } 
        if (req.userData.user_type === global.system) {

        } else if (req.userData.user_type === global.admin) {
            try {
                const you = await AdminSQL.findByPk(req.userData.userID)
                if(you.affiliationId != req.params.affiliation_id){
                    return errors_list.not_admin_of_affiliation(res, req.params.affiliation_id);
                }

            } catch (error) {
                return errors_list.general(res, error);
            }
        } 
        else if (req.userData.user_type === global.staff) {
            try {
                const staff = await StaffSQL.findByPk(req.userData.userID)
              
                if (staff.affiliationId != req.params.affiliation_id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized to see the units belonging to affiliation: ' + req.params.affiliation_id
                    });
                }

            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return errors_list.unauthorized(res);
        }
            return res.status(200).json({
                success: true,
                affiliation_unit_ids: idList,
                unit_history: affilUnitHistory
            });
        
    }
);

//get all the epaus that are connected to affiliation's residents

router.get('/:affiliation_id/epaus', 

    celebrate({
        params: Joi.object().keys({ 
            affiliation_id :Joi.string().length(36).required()
        }),
    }),

    async function(req,res) {
        //temporary: create epaus
      /*  const epau1 = await EPAUSQL.create({
            username:"epau"+ 123,
            salt:"Ajdaljf",
            saltedHash:"Pass1@",
            first_name:"Diane",
            last_name:"Lane"
        })

        const epau2 = await EPAUSQL.create({
            username:"epau"+ 78,
            salt:"Ajdaljf",
            saltedHash:"Pass1@",
            first_name:"Shota",
            last_name:"Kazehaya"
        }) */
        //find all the residents belonging to an affiliation
      
        const residentsEPAUConnection = await ResidentSQL.findAll({where:{affiliationId: req.params.affiliation_id}
            ,attributes:{include:['id', 'ResidentControllerId']}
        });

    
        //if there are residents at the affiliation
        var epauList = []
        if (residentsEPAUConnection){
            //get the ids of the epaus for each resident
            var epauIdList = [];
            residentsEPAUConnection.forEach(element => {
                if (element.ResidentControllerId != null) {
                    epauIdList.push(element.ResidentControllerId)
                }
                
            });
            if (epauIdList != []) {
                epauList = await EPAUSQL.findAll({
                    where:{
                        id: {
                            [Op.or]: epauIdList
                          }
                    }
                    ,attributes:{
                        include:['id', 'first_name', 'last_name','email']
                    }
                });
            } 
            }
            
        if (req.userData.user_type === global.system) {

        } else if (req.userData.user_type === global.admin) {
            try {
                const you = await AdminSQL.findByPk(req.userData.userID)
                if(you.affiliationId != req.params.affiliation_id){
                    return errors_list.not_admin_of_affiliation(res, req.params.affiliation_id);
                }

            } catch (error) {
                return errors_list.general(res, error);
            }
        } 
        else if (req.userData.user_type === global.staff) {
            try {
                const staff = await StaffSQL.findByPk(req.userData.userID)
              
                if (staff.affiliationId != req.params.affiliation_id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized to see the epaus associated with affiliation: ' + req.params.affiliation_id
                    });
                }

            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return errors_list.unauthorized(res);
        }
            return res.status(200).json({
                success: true,
                epau_information: epauList,
                resident_epau_connection: residentsEPAUConnection
            });
        
    }
);

//Obselete Route b/c linked accounts doesn't exist anymore
/*router.get('/:affiliation_id/linked_accounts',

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

        } catch (error) {
           return errors_list.general(res, error);
        }
    }
);*/


module.exports = router;
