const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

// Connect to database
const ResidentDB = require('../models/user_models/resident');
const AffiliationDB = require('../models/affiliation');
const GroupDB = require('../models/group');
const StaffDB = require('../models/user_models/staff')
const LinkedAccountDB = require('../models/user_models/linked_accounts')
// const ScoresDB = require('../models/score');

const helper = require('../functions/helper');
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const { Joi, celebrate } = require('celebrate');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')



// Routing
router.route('/')
    //Get all residents in database, non detailed
    .get(checkAuth, async function (req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher') {
            try {
                const resident = await ResidentDB.find().select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident(s)'
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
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
// Have to check for GET method
router.route('/:residentID')
    .get(checkAuth, async function (req, res) {
        // Check authorization
        if (req.userData.user_type === 'System' || req.userData.user_type === 'Researcher' || (req.userData.user_type === 'Resident' && req.userData.userID == req.params.residentID)) {
            try {
                const resident = await ResidentDB.findOne({ _id: req.params.residentID }).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                // Verify if admin and resident belong to same affiliation
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                }
                if (!affiliation.resident_ids.toString().includes(req.params.residentID)) {
                    return res.status(401).json({
                        success: false,
                        error: "Unauthorized"
                    });
                }
                const resident = await ResidentDB.findOne({ _id: req.params.residentID }).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    resident: resident
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Staff') {
            try {
                const resident = await ResidentDB.findOne({ _id: req.params.residentID }).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.params.residentID
                    });
                }
                const group = await GroupDB.findOne({ staff_ids: req.userData.userID, resident_ids: req.params.residentID });
                if (!group) {
                    // Not within same group
                    const staff = await StaffDB.findById(req.userData.userID);
                    // Check if within same affiliation, get less
                    if (staff.affiliation_id.toString() == resident.affiliation_id.toString()) {
                        resident.session_ids = {};
                        resident.username = '';
                        return res.status(200).json({
                            success: true,
                            resident: resident
                        });
                    } else {
                        return res.status(401).json({
                            success: false,
                            error: 'Unauthorized'
                        });
                    }
                } else {
                    // Within same group
                    return res.status(200).json({
                        success: true,
                        resident: resident
                    });
                }
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'LinkedAccount') {
            try {
                //Verify if resident is getting himself
                const resident = await ResidentDB.findOne({ _id: req.params.residentID }).select('-__v -_id -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch resident ID: ' + req.params.residentID
                    });
                }
                // Verify if the linked account is linked to resident
                console.log(resident.linked_account_ids)
                console.log(req.userData.userID);
                if (resident.linked_account_ids.toString().includes(req.userData.userID)) {
                    return res.status(200).json({
                        success: true,
                        resident: resident
                    });
                } else {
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
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
    })
    .put(checkAuth, celebrate({
        params: Joi.object().keys({
            residentID: Joi.string().alphanum().length(24).required()
        }),
        body: SignupEditValidation.residents_PUT_schema
    }), async function (req, res) {
        // Prevent req.body to change senstive information
        delete req.body.affiliation_id;
        delete req.body.username;
        delete req.body.password;
        delete req.body.subscription_status;
        delete req.body.session_ids;
        delete req.body.linked_account_ids;
        delete req.body.group_ids;
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Resident' && req.userData.userID == req.params.residentID)) {
            try {
                const resident = await ResidentDB.findOneAndUpdate({ _id: req.params.residentID }, req.body, { new: true }).select('-__v -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update resident ID: ' + req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'Resident ID: ' + resident._id + ' successfully updated.'
                });
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                // Verify if admin and resident belong to same affiliation
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                }
                // Verify if admin and resident belong to same affiliation
                if (!affiliation.resident_ids.toString().includes(req.params.residentID)) {
                    return res.status(401).json({
                        success: false,
                        error: "Unauthorized"
                    });
                }
                const resident = await ResidentDB.findOneAndUpdate({ _id: req.params.residentID }, req.body, { new: true }).select('-__v -salt -saltedHash');
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to fetch and update resident ID: ' + req.params.residentID
                    });
                }
                return res.status(200).json({
                    success: true,
                    message: 'Resident ID: ' + resident._id + ' successfully updated.'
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
    .delete(checkAuth, async function (req, res) {
        if (req.userData.user_type === 'System') {
            // Remove resident
            try {
                const resident = await ResidentDB.findOneAndRemove({ _id: req.params.residentID });
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to delete resident ID: ' + req.params.residentID
                    });
                }
                //Remove resident from affiliation's list of residents
                const affiliation = await AffiliationDB.findByIdAndUpdate(resident.affiliation_id, { $pull: { resident_ids: resident._id } });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Affiliation's resident list was not updated"
                    });
                }
                // Update group's resident lists
                await GroupDB.update(
                    { _id: { $in: resident.group_ids } },
                    { $pull: { resident_ids: resident._id } },
                    { multi: true }
                )
                await LinkedAccountDB.update(
                    { _id: { $in: resident.linked_account_ids } },
                    { $pull: { linked_account_ids: resident._id } },
                    { multi: true }
                )

                return res.status(200).json({
                    success: true,
                    message: resident._id + " was deleted and Affiliation's resident list updated successfuly"
                });
                // await GroupDB.update({_id:resident.group_ids},{$pull:{resident_ids:resident._id}}, { multi: true })
                // await LinkedAccountDB.update({_id:resident.linked_account_ids},{$pull:{linked_account_ids:resident._id}}, { multi: true })
                // Remove resident from groups and linked account linking
                // let groupAndErrors = [];
                // pullResFromGroups(0, resident._id, resident.group_ids, groupAndErrors, function () {
                //     pullResFromLinkedAccount(0, resident._id, resident.linked_account_ids, groupAndErrors, function () {
                //         return res.status(200).json({
                //             success: true,
                //             message: resident._id + " was deleted and Affiliation's resident list updated successfuly",
                //             groupUpdateMessage: groupAndErrors
                //         });
                //     });
                // })
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            console.log('multiple')
            // Remove resident
            try {
                // Verify if resident belonds to admin's affiliation
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find affiliation that your admin account is apart of"
                    });
                }
                if (!affiliation.resident_ids.toString().includes(req.params.residentID)) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                const resident = await ResidentDB.findOneAndDelete({ _id: req.params.residentID });
                if (!resident) {
                    return res.status(404).json({
                        success: false,
                        error: 'Unable to delete resident ID: ' + req.params.residentID
                    });
                }

                await GroupDB.update(
                    { _id: { $in: resident.group_ids } },
                    { $pull: { resident_ids: resident._id } },
                    { multi: true }
                )
                await LinkedAccountDB.update(
                    { _id: { $in: resident.linked_account_ids } },
                    { $pull: { linked_account_ids: resident._id } },
                    { multi: true }
                )
                console.log('1affiliation residents', affiliation.resident_ids.length)
                //Remove resident from affiliation's list of residents
                await AffiliationDB.findByIdAndUpdate(affiliation._id, { $pull: { resident_ids: resident._id } })
                // affiliation.resident_ids.forEach((_id, index) => {
                //     if (_id.toString() == req.params.residentID) {
                //         affiliation.resident_ids.splice(index, 1);
                //     }
                // })
                // console.log('2affiliation residents' , affiliation.resident_ids.length)

                // await affiliation.save();
                console.log('3affiliation residents', affiliation.resident_ids.length)
                return res.status(200).json({
                    success: true,
                    message: resident._id + " was deleted and Affiliation's resident list updated successfuly"
                });
                //  // await GroupDB.update({_id:resident.group_ids},{$pull:{resident_ids:resident._id}}, { multi: true })
                // // await LinkedAccountDB.update({_id:resident.linked_account_ids},{$pull:{linked_account_ids:resident._id}}, { multi: true })
                // // Remove resident from groups and linked account linking
                // let groupAndErrors = [];
                // pullResFromGroups(0, resident._id, resident.group_ids, groupAndErrors, function () {
                //     pullResFromLinkedAccount(0, resident._id, resident.linked_account_ids, groupAndErrors, function () {
                //         return res.status(200).json({
                //             success: true,
                //             message: "Resident ID:" + resident._id + " was deleted and Affiliation's resident list updated successfuly",
                //             groupUpdateMessage: groupAndErrors
                //         });
                //     })
                // })
            } catch (error) {
                console.log(error);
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

function hasDuplicates(array) {
    var valuesSoFar = Object.create(null);
    for (var i = 0; i < array.length; ++i) {
        var value = array[i];
        if (value in valuesSoFar) {
            return true;
        }
        valuesSoFar[value] = true;
    }
    return false;
}

router.post('/signup', checkAuth, celebrate({ body: SignupEditValidation.residents_POST_schema }),
    async function (req, res) {
        if (req.body.group_ids && hasDuplicates(req.body.group_ids)) {
            return res.status(400).json({
                success: false,
                error: 'Bad Request, group_ids have duplicates'
            });
        }
        console.log(req.body);
        if (!req.body.username || !req.body.password) {
            return res.status(400).json({
                success: false,
                error: 'Username or Password is missing from request'
            });
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            console.log('fail regex test')
            return res.status(400).json({
                success: false,
                error: 'Username or Password is incorrect'
            });
        }
        // Add this resident to User Database
        if (req.userData.user_type === 'System') {
            try {
                if (!req.body.affiliation_id) {
                    return res.status(400).json({
                        success: false,
                        error: "Missing affiliation id in request"
                    });
                }
                const affiliation = await AffiliationDB.findById(req.body.affiliation_id);
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID: " + req.body.affiliation_id
                    });
                }
                if (req.body.group_ids) {
                    // Verify if groups are under the affiliation 
                    let verified = true;
                    req.body.group_ids.forEach((group) => {
                        if (!affiliation.group_ids.toString().includes(group)) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all group_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }
                // Verify if linked_accounts are under the affiliation 
                if (req.body.linked_account_ids) {
                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        if (!affiliation.linked_account_ids.toString().includes(link)) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all linked_account_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }
                newUser = helper.encryptUserPassword(req.body.password);
                const resident = await ResidentDB.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age: req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids: [],
                    status: req.body.status || '',
                    // photo:[], //leave empty for now
                    // audio:[], // leave empty for now
                    group_ids: req.body.group_ids || [],
                    affiliation_id: /* req.body.affiliation_id || */ null,
                    subscription_status: true,
                    linked_account_ids: req.body.linked_account_ids || []
                });

                // Update affiliation resident list
                await AffiliationDB.findByIdAndUpdate(affiliation._id, { $push: { resident_ids: resident._id } })

                // affiliation.resident_ids.push(resident._id);
                // await affiliation.save();
                await ResidentDB.findByIdAndUpdate(resident._id, { affiliation_id: affiliation._id })
                // resident.affiliation_id = affiliation._id;

                // If no groups
                if (req.body.group_ids || req.body.linked_account_ids) {
                    // Update group's resident lists
                    if(req.body.group_ids){
                        await GroupDB.update(
                            { _id: { $in: req.body.group_ids } },
                            { $push: { resident_ids: resident._id } },
                            { multi: true }
                        )
                    }

                    // Update group's resident lists
                    if(req.body.linked_account_ids){
                        await LinkedAccountDB.update(
                            { _id: { $in: req.body.linked_account_ids } },
                            { $push: { linked_account_ids: resident._id } },
                            { multi: true }
                        )
                    }

                    return res.status(200).json({
                        resident: {
                            id: resident._id,
                            success: true,
                            message: 'Resident created successfully',
                            username: resident.username
                        }
                    });
                    // await resident.save();
                    // resident = deleteSaltAndHash(resident);

                }
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident._id,
                    username: resident.username
                });
                // let groupAndErrors = {
                //     groupSuccessfullyAddedTo:[],
                //     groupErrorToAdd:[]
                // };
                // // await GroupDB.update({_id:req.body.group_ids},{$push:{resident_ids:resident._id}},{multi:true});
                // await pushResToGroups(0, resident._id, req.body.group_ids, groupAndErrors, async function() {
                //     groupAndErrors.groupSuccessfullyAddedTo.forEach((_id) => {
                //         resident.group_ids.push(_id);
                //     });
                //     await resident.save();
                //     return res.status(500).json({
                //         groupAndErrors: groupAndErrors,
                //         resident: {
                //             id: resident._id,
                //             username: resident.username
                //         }
                //     });
                // })
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admin') {
            try {
                const affiliation = await AffiliationDB.findOne({ admin_id: req.userData.userID });
                if (!affiliation) {
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch affiliationID associated with your account "
                    });
                }

                // Verify if groups are under the affiliation 
                if (req.body.group_ids) {
                    let verified = true;
                    req.body.group_ids.forEach((group) => {
                        if (!affiliation.group_ids.toString().includes(group)) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all group_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }

                // Verify if linked_accounts are under the affiliation 
                if (req.body.linked_account_ids) {
                    let verified = true;
                    req.body.linked_account_ids.forEach((link) => {
                        if (!affiliation.linked_account_ids.toString().includes(link)) {
                            verified = false;
                        }
                    })
                    if (!verified) {
                        return res.status(401).json({
                            success: false,
                            error: "Not all linked_account_ids in request are apart of the affiliation your account is in charge of"
                        })
                    }
                }
                newUser = helper.encryptUserPassword(req.body.password);
                //Create resident under affiliation of admin

                const resident = await ResidentDB.create({
                    username: req.body.username,
                    salt: newUser.salt || '',
                    saltedHash: newUser.saltedHash || '',
                    first_name: req.body.first_name,
                    middle_name: req.body.middle_name || '',
                    last_name: req.body.last_name,
                    birth_date: new Date(req.body.birth_date),
                    age: req.body.age || -1,
                    gender: req.body.gender || '',
                    email: req.body.email || '',
                    country: req.body.country || '',
                    session_ids: [],
                    status: req.body.status || '',
                    // photo:[], //leave empty for now
                    // audio:[], // leave empty for now
                    group_ids: req.body.group_ids || [],
                    affiliation_id: /* req.body.affiliation_id || */ null,
                    subscription_status: true,
                    linked_account_ids: req.body.linked_account_ids || []
                });

                // Update affiliation resident list
                await AffiliationDB.findByIdAndUpdate(affiliation._id, { $push: { resident_ids: resident._id } })

                // affiliation.resident_ids.push(resident._id);
                // await affiliation.save();
                await ResidentDB.findByIdAndUpdate(resident._id, { affiliation_id: affiliation._id })
                // affiliation.resident_ids.push(resident._id);
                // await affiliation.save();
                // resident.affiliation_id = affiliation._id;

                // If no groups
                if (req.body.group_ids || req.body.linked_account_ids) {
                    // Update group's resident lists
                    if(req.body.group_ids){
                        await GroupDB.update(
                            { _id: { $in: req.body.group_ids } },
                            { $push: { resident_ids: resident._id } },
                            { multi: true }
                        )
                    }

                    // Update group's resident lists
                    if(req.body.linked_account_ids){
                        await LinkedAccountDB.update(
                            { _id: { $in: req.body.linked_account_ids } },
                            { $push: { linked_account_ids: resident._id } },
                            { multi: true }
                        )
                    }

                    return res.status(200).json({
                        resident: {
                            id: resident._id,
                            success: true,
                            message: 'Resident created successfully',
                            username: resident.username
                        }
                    });
                    // await resident.save();
                    // resident = deleteSaltAndHash(resident);

                }
                return res.status(201).json({
                    success: true,
                    message: 'Resident created successfully',
                    id: resident._id,
                    username: resident.username
                });
                // await resident.save();

                // let groupAndErrors = {
                //     groupSuccessfullyAddedTo:[],
                //     groupErrorToAdd:[]
                // };
                // // await GroupDB.update({_id:req.body.group_ids},{$push:{resident_ids:resident._id}},{multi:true});
                // await pushResToGroups(0, resident._id, req.body.group_ids, groupAndErrors, async function() {
                //     groupAndErrors.groupSuccessfullyAddedTo.forEach((_id) => {
                //         resident.group_ids.push(_id);
                //     });
                //     await resident.save();
                //     return res.status(500).json({
                //         groupAndErrors: groupAndErrors,
                //         resident: {
                //             id: resident._id,
                //             username: resident.username
                //         }
                //     });
                // })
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

router.post('/login', celebrate({ body: AuthenticateValidation.login }), function (req, res) {
    login.login(req, res, ResidentDB)
})
router.put('/edit/change_password', checkAuth, celebrate({ body: AuthenticateValidation.change_password }), function (req, res) {
    edit_account.change_password(req, res, ResidentDB);
})
module.exports = router;