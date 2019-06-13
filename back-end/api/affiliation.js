var express = require('express');
var router = express.Router();

//Connect to Database
var UserDB = require('../models/user_models/user');
var ResidentDB = require('../models/user_models/resident');
var AffiliationDB = require('../models/affiliation');
var GroupDB = require('../models/group');
var AdminDB = require('../models/user_models/admin');
var StaffDB = require('../models/user_models/staff');
var LinkedAccountDB = require('../models/user_models/linked_accounts')


function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}


// Only System admin
router.route('/')
    // Get ALL Affiliations
    .get(function(req, res) {
        if (req.userData.user_type !== 'System') {
            return res.status(401).send('Unauthorized');
        } else {
            if (req.userData.user_type === 'System') {
                AffiliationDB.find({}, function(err, sessions) {
                    if (err) {
                        return res.status(500).send('Cannot retrieve Sessions data.');
                    }
                    return res.status(200).send(sessions);
                })
            }
        }
    })
    // Add new affiliation
    .post(function(req, res) {
        if (req.userData.user_type === 'System') {
            if (!req.body.affiliation_name) {
                return res.status(400).send('Bad Request');
            }
            AffiliationDB.create({
                affiliation_name: req.body.affiliation_name,
                address: req.body.address || '',
                num_of_units: req.body.num_of_units || 0,
                num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,
                admin_id: req.body.admin_id || 0,
                staff_ids: [], // req.body.staff_ids || 
                group_ids: [], // req.body.group_ids ||
                linked_account_ids: [] // req.body.linked_account_ids||
            }, function(err, affiliation) {
                if (err) {
                    return res.status(500).send('Internal error');
                }
                return res.status(201).send('Affiliation successfully created');
            })
        } else if (req.userData.user_type==='Admin'){
            if (!req.body.affiliation_name) {
                return res.status(400).send('Bad Request');
            }
            AdminDB.findById(req.userData.userID,function(err,admin){
                if(admin.affiliation_id){
                   return res.status(500).send('Your account already is linked to an affiliation_id: ' + admin.affiliation_id) 
                }
                // Check if admin acccount already has an affiliation associated with it
                AffiliationDB.create({
                    affiliation_name: req.body.affiliation_name,
                    address: req.body.address || '',
                    num_of_units: req.body.num_of_units || 0,
                    num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,
                    admin_id: req.userData.userID || 0,
                    staff_ids: [], // req.body.staff_ids || 
                    group_ids: [], // req.body.group_ids ||
                    linked_account_ids: [] // req.body.linked_account_ids||
                }, function(err, affiliation) {
                    if (err) {
                        return res.status(500).send(err);
                    }
                    admin.affiliation_id=affiliation._id;
                    admin.save(function(err,updAdmin){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(201).send('Affiliation successfully created');
                    })
                })
            })
            
        } else {
            return res.status(401).send('Unauthorized');

        }
    })

// Only System Admin and Admin
router.route('/:affiliation_id')
    // Get the affiliation
    .get(function(req, res) {
        if (req.userData.user_type === 'System') {
            AffiliationDB.findById(req.params.affiliation_id, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(404).send('Affiliation is not found.');
                }
                return res.status(200).send(affiliation);
            })
        }
        else if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOne({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send(affiliation);
            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    })
    // Edit the affiliation info
    .put(function(req, res) {
        // Prevent req.body to change senstive information
        delete req.body.linked_account_ids;
        delete req.body.staff_ids;
        delete req.body.resident_ids;
        delete req.body.admin_id;
        if (req.userData.user_type === 'System') {
            AffiliationDB.findByIdAndUpdate(req.params.affiliation_id, req.body, {new: true}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(affiliation);
            })
        } else if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOneAndUpdate({_id: req.params.affiliation_id, admin_id: req.userData.userID}, req.body, {new: true}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send(affiliation);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    // Delete the affiliation
    .delete(function(req, res) {
        if (req.userData.user_type === 'System') {
            AffiliationDB.findByIdAndDelete(req.params.affiliation_id, function(err, affiliation) {
                if (err) {
                    return res.status(500).send('There was a problem deleting affiliation,' + req.params.affiliation_id + '.');
                }
                if (!affiliation) {
                    return res.status(404).send('Affiliation ID: ' + req.params.affiliation_id + ' is not found.');
                }
                return res.status(200).send('Affiliation ID: '+ req.params.affiliation_id + ' was successfully deleted.');
            })
        } else if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOneAndDelete({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send('There was a problem deleting affiliation,' + req.params.affiliation_id + '.');
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send('Affiliation: '+ req.params.affiliation_id + ' was deleted.');
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })

// Only System Admin, Admin, and Staff
router.route('/:affiliation_id/residents')
    // Get ALL Residents of the affiliation
    .get(function(req,res) {
        if (req.userData.user_type === 'System') {
            ResidentDB.find({affiliation_id: req.params.affiliation_id}, function(err, resident) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!resident) {
                  return res.status(404).send('No residents');
                }
                return res.status(200).send(resident);
            })
        } else if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOne({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                } else {
                    if (!affiliation) {
                        return res.status(401).send('Unauthorized');
                    }
                    ResidentDB.find({affiliation_id: req.params.affiliation_id}, function(err, resident) {
                        if (err) {
                            return res.status(500).send(err);
                        }
                        if (!resident) {
                            return res.status(404).send('No residents');
                        }
                        return res.status(200).send(resident);
                    })
                }
            })
        } else if (req.userData.user_type === 'Staff') {
            StaffDB.findOne({_id: req.userData.userID, affiliation_id: req.params.affiliation_id}, function(err, staff) {
                if (err) {
                    return res.status(500).send(err);
                } else {
                    if (!staff) {
                        return res.status(401).send('Unanthorized');
                    }
                    ResidentDB.find({affiliation_id: req.params.affiliation_id}).select('-_id -salt -saltedHash -username').exec(function(err, residents) {
                        if (err) {
                            return res.status(500).send(err);
                        }
                        if (!residents) {
                            return res.status(404).send('No residents');
                        }
                        return res.status(200).send(residents);
                    })
                }
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })

// Only System Admin and Admin
router.route('/:affiliation_id/admin')
    // Get Admin of the affiliation info
    .get(function(req,res) {
        if (req.userData.user_type === 'System') {
            AdminDB.findOne({affiliation_id: req.params.affiliation_id}, function(err, admin) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!admin) {
                    return res.status(404).send('No admin');
                }
                res.status(200).send(admin);
            })
        } else if (req.userData.user_type === 'Admin') {
            AdminDB.findOne({affiliation_id: req.params.affiliation_id}, function(err, admin) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!admin) {
                    return res.status(404).send('Unauthorized');
                }
                if (admin._id != req.userData.userID) {
                    return res.status(401).send('Unauthorized');
                } //else{
                    // console.log(admin._id, typeof admin._id);
                    // console.log(req.userData.userID, typeof req.userData.userID);
                    return res.status(200).send(admin);
                //  }
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })

// Only System Admin, Admin, and Staff (?)
router.route('/:affiliation_id/staffs')
    // Get ALL Staffs in the affiliation
    .get(function(req,res) {
        if (req.userData.user_type === 'System') {
            StaffDB.find({affiliation_id: req.params.affiliation_id}, function(err, staffs) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!staffs) {
                    return res.status(404).send('No staffs');
                }
                return res.status(200).send(staffs);
            })
        } else if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOne({_id: req.params.affiliation_id}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(404).send('No affiliation');
                }
                if (affiliation.admin_id != req.userData.userID) {
                    return res.status(401).send('Unauthorized');
                }
                StaffDB.find({affiliation_id: req.params.affiliation_id}, function(err, staffs) {
                    if (err) {
                        return res.status(500).send(err);
                    }
                    if (!staffs) {
                        return res.status(404).send('No staffs');
                    }
                    return res.status(200).send(staffs);
                })
            })
        } else if(req.userData.user_type==='Staff'){
            AffiliationDB.findById(req.params.affiliation_id,function(err,affiliation){
                if(err){
                    return res.status(500).send(err);
                }
                if(affiliation.staff_ids.toString().includes(req.userData.userID)){
                    StaffDB.find({affiliation_id: req.params.affiliation_id}).select('-_id -username -salt -saltedHash')
                    .then(staffs => {
                        if (!staffs) {
                            return res.status(404).send('No staffs');
                        }
                        return res.status(200).send(staffs);
                    })
                    .catch(err => {
                        res.status(500).json({ error: err });
                    })
                }else{
                    return res.status(401).send('Unauthorized')
                }
            })
        }else{
            return res.status(401).send('Unauthorized');
        }
    })


router.route('/:affiliation_id/groups')
// Get ALL Staffs in the affiliation
.get(function(req,res) {
    if (req.userData.user_type === 'System') {
        GroupDB.find({affiliationID: req.params.affiliation_id}, function(err, groups) {
            if (err) {
                return res.status(500).send(err);
            }
            if (!groups) {
                return res.status(404).send('No groups');
            }
            return res.status(200).send(groups);
        })
    } else if (req.userData.user_type === 'Admin') {
        AffiliationDB.findOne({_id: req.params.affiliation_id}, function(err, affiliation) {
            if (err) {
                return res.status(500).send(err);
            }
            if (!affiliation) {
                return res.status(404).send('No affiliation');
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).send('Unauthorized');
            }
            GroupDB.find({affiliation_id: req.params.affiliation_id}, function(err, groups) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!groups) {
                    return res.status(404).send('No groups');
                }
                return res.status(200).send(groups);
            })
        })
    }else{
        return res.status(401).send('Unauthorized');
    }
})

router.route('/:affiliation_id/groups')
// Get ALL Staffs in the affiliation
.get(function(req,res) {
    if (req.userData.user_type === 'System') {
        LinkedAccountDB.find({affiliation_id: req.params.affiliation_id}, function(err, linked_accounts) {
            if (err) {
                return res.status(500).send(err);
            }
            if (!linked_accounts) {
                return res.status(404).send('No linked_accounts');
            }
            return res.status(200).send(linked_accounts);
        })
    } else if (req.userData.user_type === 'Admin') {
        AffiliationDB.findOne({_id: req.params.affiliation_id}, function(err, affiliation) {
            if (err) {
                return res.status(500).send(err);
            }
            if (!affiliation) {
                return res.status(404).send('No affiliation');
            }
            if (affiliation.admin_id != req.userData.userID) {
                return res.status(401).send('Unauthorized');
            }
            LinkedAccountDB.find({affiliation_id: req.params.affiliation_id}, function(err, linked_accounts) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!linked_accounts) {
                    return res.status(404).send('No linked_accounts');
                }
                return res.status(200).send(linked_accounts);
            })
        })
    }else{
        return res.status(401).send('Unauthorized');
    }
})
module.exports = router;
