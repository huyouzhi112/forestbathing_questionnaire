var express = require('express');
var router = express.Router();

//Connect to Database
var UserDB = require('../models/user_models/user');
var ResidentDB = require('../models/user_models/resident');
var AffiliationDB = require('../models/affiliation');
var GroupDB = require('../models/group');
var AdminDB = require('../models/user_models/admin');
var StaffDB = require('../models/user_models/staff');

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
        if (req.userData.user_type !== 'System') {
            return res.status(401).send('Unauthorized');
        } else {
            if (!req.body.affiliation_name) {
                return res.status(400).send('Bad Request');
            }
            AffiliationDB.create({
                affiliation_name: req.body.affiliation_name,
                address: req.body.address || '',
                num_of_units: req.body.num_of_units || 0,
                num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,
                admin_id: req.body.admin_id || 0,
                staff_ids: req.body.staff_ids || [],
                group_ids: req.body.group_ids || [],
                linked_account_ids:req.body.linked_account_ids||[]
            }, function(err, affiliation) {
                if (err) {
                    return res.status(500).send('Internal error');
                }
                return res.status(201).send('Affiliation successfully created');
            })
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
        if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOne({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send(affiliation);
            })
        }
        return res.status(401).send('Unauthorized');
    })
    // Edit the affiliation info
    .put(function(req, res) {
        if (req.userData.user_type === 'System') {
            AffiliationDB.findByIdAndUpdate(req.params.affiliation_id, req.body, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                return res.status(200).send(affiliation);
            })
        }
        if (req.userData.user_type === 'Admin') {
            AffiliationDB.findByIdAndUpdate({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send(affiliation);
            })
        }
        return res.status(401).send('Unauthorized');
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
                return res.status(200).send('Staff: '+ req.params.affiliation_id + ' was successfully deleted.');
            })
        }
        if (req.userData.user_type === 'Admin') {
            AffiliationDB.findByIdAndDelete({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send('There was a problem deleting affiliation,' + req.params.affiliation_id + '.');
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send('Staff: '+ req.params.affiliation_id + ' was deleted.');
            })
        }
        return res.status(401).send('Unauthorized');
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
        }
        if (req.userData.user_type === 'Admin') {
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
        }
        if (req.userData.user_type === 'Staff') {
            StaffDB.findOne({_id: req.userData.userID, affiliation_id: req.params.affiliation_id}, function(err, staff) {
                if (err) {
                    return res.status(500).send(err);
                } else {
                    if (!staff) {
                        return res.status(401).send('Unanthorized');
                    }
                    ResidentDB.find({affiliation_id: req.params.affiliation_id}, function(err, residents) {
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
        }
        return res.status(401).send('Unauthorized');
    })

// Only System Admin and Admin
router.route('/:affiliation_id/admin')
    // Get Admin of the affiliation info
    .get(function(req,res) {
        if (req.userData.user_type === 'System') {
            AdminDB.find({affiliation_id: req.params.affiliation_id}, function(err, admin) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!admin) {
                    return res.status(404).send('No admin');
                }
                if (admin._id === req.userData.userID) {
                    return res.status(200).send(admin);
                }
                return res.status(401).send('Unauthorized');
            })
        }
        if (req.userData.user_type === 'Admin') {
            AdminDB.findOne({affiliation_id: req.params.affiliation_id}, function(err, admin) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!admin) {
                    return res.status(404).send('Unauthorized');
                }
                if (admin._id !== req.userData.userID) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send(admin);
            })
        }
        return res.status(401).send('Unauthorized');
    })

// Only System Admin, Admin, and Staff (?)
router.route('/:affiliation_id/staffs')
    // Get ALL Staffs in the affiliation
    .get(function(req,res) {
        if (req.userData.user_type === 'System') {
            StaffDB.find({affiliationID: req.params.affiliationID}, function(err, staffs) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!staffs) {
                    return res.status(404).send('No staffs');
                }
                return res.status(200).send(staffs);
            })
        }
        if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOne({_id: req.params.affiliation_id}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(404).send('No affiliation');
                }
                if (affiliation.admin_id !== req.userData.user_type) {
                    return res.status(401).send('Unauthorized');
                }
                StaffDB.find({affiliationID: req.params.affiliationID}, function(err, staffs) {
                    if (err) {
                        return res.status(500).send(err);
                    }
                    if (!staffs) {
                        return res.status(404).send('No staffs');
                    }
                    return res.status(200).send(staffs);
                })
            })
        }
    })
