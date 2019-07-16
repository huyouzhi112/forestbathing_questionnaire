const express = require('express');
const router = express.Router();

//Connect to Database
const UserDB = require('../models/user_models/user');
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation');
const GroupDB = require('../models/group');
const AdminDB = require('../models/user_models/admin');
const StaffDB = require('../models/user_models/staff');
const LinkedAccountDB = require('../models/user_models/linked_accounts')
const {Joi,celebrate} =require('celebrate');
const RequestValidation = require('../request-schemas/affiliations/affiliation')

function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}


// Only System admin
router.route('/')
    // Get ALL Affiliations
    .get(async function(req, res) {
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
                        affiliation: affiliation
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }
    })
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
        if (req.userData.user_type === 'Admin') {
            try {
                const admin = await AdminDB.findById(req.userData.userID);
                if (admin.affiliation_id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account already assigned affiliation'
                    });
                } else {
                    const affiliation = await AffiliationDB.create({
                        affiliation_name: req.body.affiliation_name,
                        address: req.body.address || '',
                        num_of_units: req.body.num_of_units || 0,
                        num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,
                        admin_id: req.userData.userID || 0,
                        staff_ids: [], // req.body.staff_ids ||,
                        resident_ids: [], 
                        group_ids: [], // req.body.group_ids ||
                        linked_account_ids: [] // req.body.linked_account_ids||
                    });
                    admin.affiliation_id = affiliation._id;
                    await admin.save();
                    return res.status(200).json({
                        success: true,
                        message: 'Affiliation successfully created',
                        id: affiliation._id,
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
    .get(async function(req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const affiliation = await AffiliationDB.findById(req.params.affiliation_id);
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
        } else if (req.userData.user_type === 'Admin') {
            try {
                const affiliation = await AffiliationDB.findById(req.params.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                    });
                }
                if (affiliation.admin_id != req.userData.userID) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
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
            affiliation_id :Joi.string().alphanum().length(24).required()
        }),
        body:RequestValidation.affiliations_POST_schema
    }),async function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.linked_account_ids;
        delete req.body.staff_ids;
        delete req.body.resident_ids;
        delete req.body.admin_id;

        if (req.userData.user_type === 'System') {
            try {
                const affiliation = await AffiliationDB.findByIdAndUpdate(req.params.affiliation_id, req.body, {new: true});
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
        } else if (req.userData.user_type === 'Admin') {
            try {
                const affiliation = await AffiliationDB.findOneAndUpdate({_id: req.params.affiliation_id, admin_id: req.userData.userID}, req.body, {new: true});
                if (!affiliation) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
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
    // Delete the affiliation
    .delete(async function(req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const affiliation = await AffiliationDB.findByIdAndDelete(req.params.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                    });
                }
                const admin = await AdminDB.findByIdAndUpdate(affiliation.admin_id,{affiliation_id:null});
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
        } else if (req.userData.user_type === 'Admin') {
            try {
                const affiliation = await AffiliationDB.findOneAndDelete({_id: req.params.affiliation_id, admin_id: req.userData.userID});
                if (!affiliation) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const admin = await AdminDB.findByIdAndUpdate(affiliation.admin_id,{affiliation_id:null});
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
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
    })

// Only System Admin, Admin, and Staff
router.get('/:affiliation_id/residents', async function(req,res) {
    if (req.userData.user_type === 'System') {
        try {
            const residents = await ResidentDB.find({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!residents) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch resident(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                resident: residents
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Admin') {
        try {
            const affiliation = await AffiliationDB.findOne({_id: req.params.affiliation_id});
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                });
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            const residents = await ResidentDB.find({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!residents) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch resident(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                resident: residents
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Staff') {
        try {
            const staff = await StaffDB.findOne({_id: req.userData.userID, affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!staff) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the staff of affiliation ID: ' + req.params.affiliation_id
                });
            }
            const residents = await ResidentDB.find({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!residents) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch resident(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                resident: residents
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

// Only System Admin and Admin
router.get('/:affiliation_id/admin', async function(req,res) {
    if (req.userData.user_type === 'System') {
        try {
            const admin = await AdminDB.findOne({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                admin: admin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Admin') {
        try {
            const admin = await AdminDB.findOne({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            if (admin._id != req.userData.userID) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                admin: admin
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

// Only System Admin, Admin, and Staff (?)
router.get('/:affiliation_id/staffs', async function(req,res) {
    if (req.userData.user_type === 'System') {
        try {
            const staffs = await StaffDB.find({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!staffs) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                staff: staffs
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Admin') {
        try {
            const affiliation = await AffiliationDB.findOne({_id: req.params.affiliation_id});
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                });
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            const staffs = await StaffDB.find({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!staffs) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                staff: staffs
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Staff') {
        try {
            const affiliation = await AffiliationDB.findById(req.params.affiliation_id);
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                });
            }
            if (!affiliation.staff_ids.toString().includes(req.userData.userID)) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the staff of affiliation ID: ' + req.params.affiliation_id
                });
            }
            const staffs = await StaffDB.find({affiliation_id: req.params.affiliation_id}).select('-__v -_id -salt -saltedHash');
            if (!staffs) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch staff(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                staff: staffs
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


router.get('/:affiliation_id/groups', async function(req,res) {
    if (req.userData.user_type === 'System') {
        try {
            const groups = await GroupDB.find({affiliation_id: req.params.affiliation_id});
            if (!groups) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                group: groups
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Admin') {
        try {
            const affiliation = await AffiliationDB.findOne({_id: req.params.affiliation_id});
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                });
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            const groups = await GroupDB.find({affiliation_id: req.params.affiliation_id});
            if (!groups) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch group(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                group: groups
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

router.get('/:affiliation_id/linked_accounts', async function(req,res) {
    if (req.userData.user_type === 'System') {
        try {
            const linked_accounts = await LinkedAccountDB.find({affiliation_id: req.params.affiliation_id});
            if (!linked_accounts) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked_account(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                linked_account: linked_accounts
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    } else if (req.userData.user_type === 'Admin') {
        try {
            const affiliation = await AffiliationDB.findOne({_id: req.params.affiliation_id});
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable fetch affiliation ID: ' + req.params.affiliation_id
                });
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).json({
                    success: false,
                    error: 'Unauthorized',
                    message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                });
            }
            const linked_accounts = await LinkedAccountDB.find({affiliation_id: req.params.affiliation_id});
            if (!linked_accounts) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch linked_account(s) of affiliation ID: ' + req.params.affiliation_id
                });
            }
            return res.status(200).json({
                success: true,
                linked_account: linked_accounts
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
module.exports = router;
