"use strict";

const express = require('express');
const router = express.Router();
const fs = require('fs');
const jwt = require("jsonwebtoken");
let spawn = require('child_process').spawn;
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
// const ResearcherSQL = require("../sql/src/models/long_term_care_models/notusingresearcher")
const PeddlerDB = require('../models/pedalexerciser');
const ExperientialDB = require('../models/experientialcentivizer');
const CognitiveDB = require('../models/cognitivecentivizer')
const CognitiveFridayDB = require('../models/cognitivecentivizerfriday')
const CognitiveFRMIDB = require('../models/cognitivecentivizerfmri')
const isResearcher = require('../middleware/isResearcher')
const helper = require('../functions/helper');
const login = require('../controllers/login')
const researcher = require('../controllers/researcher')
// Require library
const { Joi, celebrate } = require('celebrate');

// Connect to database
const ResearcherDB = require('../models/user_models/researcher');
const checkAuth = require('../middleware/check-auth');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')

const StudySQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveStudy')
const ParticipantSQL = require('../sql/src/models/cognitive_centivizer_research/participant')
// const againSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-again')
// const quickSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-quick')
// const whereSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-where')
// const sameSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-same')
// const biggerSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-bigger')
// const onlySQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-only')
// const switchSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-switch')

const global = require('../controllers/globals');

// Routing
router.route('/')
    //Get all users in database, non detailed
/*     .get(checkAuth, function (req, res) {
        // Check authorzation
        if (req.userData.user_type === global.system) {
            ResearcherDB.find().select('-salt -saltedHash')
                .then(researchers => {
                    if (!researchers) {
                        return res.status(404).json({
                            success: false,
                            message: 'Unable to fetch researcher(s)'
                        });
                    }
                    return res.status(200).json({
                        success: true,
                        researcher: researchers
                    });
                    // else {
                    //     res.status(200).json({
                    //         researcher: researchers
                    //     });
                    // }
                })
                .catch(err => {
                    return res.status(500).json({
                        success: false,
                        error: err.message
                    });
                });
            // ResearcherDB.find({}, function(err, researchers) {
            //     if (err) {
            //         return res.status(500).send({ error: err });
            //     }
            //     researchers.forEach(researcher => {
            //         researcher = helper.deleteSaltAndHash(researcher);
            //     });
            //     return res.status(200).send({researchers: researchers});
            // })
        } else {
            return res.status(401).send({ error: 'Unauthorized' });
        }
    }) */

// Have to check for GET method
/* router.route('/:researcherID')
    .get(checkAuth, async function (req, res) {
        // Check authorization
        if (req.userData.user_type === global.system || (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID)) {
            try {
                const researcher = await ResearcherSQL.findByPk(req.userData.userID)
                if (!researcher) {
                    return res.status(404).json({
                        success: false,
                        message: 'Unable to fetch researcher ID: ' + req.params.researcherID
                    });
                }
                return res.status(200).json({
                    success: true,
                    researcher: researcher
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
    .put(checkAuth,
        celebrate({
            params: Joi.object().keys({
                researcherID: Joi.string().length(36).required()
            }),
            body: SignupEditValidation.researchers_PUT_schema
        }),
        async function (req, res) {
            delete req.body.username;
            delete req.body.password;
            if (req.userData.user_type === global.system || (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID)) {
                try {
                    const researcher = await ResearcherSQL.findByPk(req.userData.userID)
                    if (!researcher) {
                        return res.status(404).json({
                            success: false,
                            message: 'Unable to fetch researcher ID: ' + req.params.researcherID
                        });
                    }
                    await researcher.update(req.body)
                    return res.status(200).json({
                        success: true,
                        message: resident.id + " was updated"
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
    .delete(checkAuth,async function (req, res) {
        if (req.userData.user_type === global.system) {
            try {
                const researcher = await ResearcherSQL.findByPk(req.userData.userID)
                if (!researcher) {
                    return res.status(404).json({
                        success: false,
                        message: 'Unable to fetch researcher ID: ' + req.params.researcherID
                    });
                }
                await researcher.destroy()
                return res.status(200).json({
                    success: true,
                    message: 'Researcher ID: ' + researcher.id + ' deleted successfully'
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
 */
router.post('/signup', checkAuth, async function (req, res) {
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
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
    if (!req.body.study_name) {
        return res.status(400).json({
            success: false,
            error: 'No study name'
        });
    }
    if (req.userData.user_type === global.system) {

        try {
            const checkAffiliation = await AffiliationSQL.findOne({where:{affiliation_name:req.body.study_name}})
            if(checkAffiliation){
                return res.status(400).json({
                    success:false,
                    error:"A research project with this name already exists"
                })
            }
            const newUser = helper.encryptUserPassword(req.body.password);
            const researcher = await AdminSQL.create({
                username: req.body.username,
                salt: newUser.salt || '',
                saltedHash: newUser.saltedHash || '',
                first_name: req.body.first_name,
                last_name: req.body.last_name,
                email: req.body.email || '',
                isResearcher:true,
            })
            const affiliation = await AffiliationSQL.create({
                affiliation_name:req.body.study_name,
                isResearchProject:true,
                permission_staff_create_group:false,
                permission_staff_edit_group:false,
                permission_staff_delete_group:false,
                permission_staff_only_view_groups_and_residents_apart_of:false,
                permission_staff_create_linked:false,
                permission_staff_edit_linked:false,
                permission_staff_delete_linked:false,
                permission_staff_create_resident:false,
                permission_staff_edit_resident:false,
                permission_staff_delete_resident:false,
                permission_staff_create_staff:false,
                permission_staff_edit_staff:false,
                permission_staff_delete_staff:false,
            })
            await affiliation.setAdmin(researcher)
            return res.status(201).json({
                success:true,
                id:researcher.id,
                studyID: affiliation.id
            })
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

router.post('/login', celebrate({ body: AuthenticateValidation.login }), async function(req,res){
    login.login(req, res, AdminSQL)

})


/* async function (req, res) {


    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username/Email or Password is missing from request'
        });
    }

    try {
        let user
        if (!req.body.username.toString().includes('@')) {
            user = await ResearcherDB.findOne({ username: req.body.username });

        } else {
            user = await ResearcherDB.findOne({ email: req.body.username })
        }
        console.log(ResearcherDB.modelName)
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Username/Email and password do not match'
            });
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({
                success: false,
                error: 'Username/Email and password do not match'
            });
        } else {

            // Setup cookie and session for this user
            let token
            if (user.username.includes('japan')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "japan" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                );
            } else if (user.username.includes('china')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "china" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )

            }else if (user.username.includes('fmri')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "fmri" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )

            }else if (user.username.includes('newbrunswick')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "newbrunswick" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )

            }else if (user.username.includes('agewell')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "agewell" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )
            }else if (user.username.includes('idadults')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "idadults" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )
            }else if (user.username.includes('validationuwo')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "validationuwo" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )
            }else if (user.username.includes('psy100')) {
                token = jwt.sign(
                    { email: user.username, userId: user._id, user_type: ResearcherDB.modelName, researchType: "psy100" },
                    process.env.JWT_KEY,
                    { expiresIn: "100h" }
                )
            }
            return res.status(200).json({
                success: true,
                token: token,
                expiresIn: 60 * 60 * 100,
                user: user
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message + process.env.JWT_KEY
        });
    }
}) */
/* router.put('/edit/change_password', checkAuth, celebrate({ body: AuthenticateValidation.change_password }), function (req, res) {
    edit_account.change_password(req, res, ResearcherDB);
}) */

function isDate(value) {
    return value instanceof Date;
}

router.get('/data/peddler', checkAuth, function (req, res) {
    researcher.excel(req, res, PeddlerDB, 'peddler')
})
router.get('/data/experiential', checkAuth, function (req, res) {
    researcher.excel(req, res, ExperientialDB, 'experiential')
})
router.get('/data/cognitive', checkAuth, function (req, res) {
    researcher.excel(req, res, CognitiveDB, 'cognitive')
})
router.get('/data/cognitivefriday', checkAuth, function (req, res) {
    researcher.excel(req, res, CognitiveFridayDB, 'cognitivefriday')
})
router.get('/data/cognitive/:userID', checkAuth, function (req, res) {
    researcher.excel(req, res, CognitiveFridayDB, 'cognitive', req.params.userID)
})
router.get('/data/cognitivefmri', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveFRMIDB, 'cognitivefmri')
})
router.get('/data/chinarural', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveDB, 'chinarural')
})
router.get('/data/japan', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveDB, 'japan')
})
router.get('/data/japandemo', function (req, res) {
    researcher.excel(req, res, CognitiveDB, 'forJapan')
})
router.get('/data/psy100', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveDB, 'psy100')
})
router.get('/data/agewell', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveFRMIDB, 'agewell')
})
router.get('/data/idadults', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveFRMIDB, 'idadults')
})
router.get('/data/validationuwo', checkAuth, isResearcher, function (req, res) {
    researcher.excel(req, res, CognitiveFRMIDB, 'validationuwo')
})

router.get('/data/bson/newbrunswick/:DB_ID', checkAuth, isResearcher,function (req, res) {
    let acceptableDBs= ['experientialcentivizers', 'pedalexercisers','virtualrealities','users']
    if(!acceptableDBs.includes(req.params.DB_ID)){
        return res.status(404).json({  success: false,
            message: 'Unable to fetch ' + req.params.DB_ID})
    }
    // if a lot of people use mongodump will have to create file first then send it back to them so that
    // stuff doesn't get conflicted
    var args = ['--db', 'centivizer_newbrunswick', 
    '--collection', req.params.DB_ID,
    '--out','back-end/bin/',
    '--query', "{ ip_address:'::ffff:142.166.42.222::ffff:142.166.42.222'}"],mongodump = spawn( 'mongodump' , args);
    mongodump.stdout.on('data', function (data) {
        console.log('stdout: ' + data);
    });
    mongodump.stderr.on('data', function (data) {
        console.log('stderr: ' + data);
    });
    mongodump.on('exit', function (code) {
        console.log('mongodump exited with code ' + code);
    });
    return res.status(200).json({success:true,
        message:"Access data here: " + process.env.domain + "back-end/bin/centivizer_newbrunswick/",
        link: process.env.domain + "back-end/bin/centivizer_newbrunswick/"
    })
    

})
module.exports = router;