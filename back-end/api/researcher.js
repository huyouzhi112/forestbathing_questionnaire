const express = require('express');
const router = express.Router();
const fs = require('fs');

const PeddlerDB = require('../models/pedalexerciser');
const ExperientialDB = require('../models/experientialcentivizer');
const CognitiveDB= require('../models/cognitivecentivizer')
const CognitiveFridayDB = require('../models/cognitivecentivizerfriday')
const CognitiveFRMIDB = require('../models/cognitivecentivizerfmri')

const helper = require('../functions/helper');
const login = require('../controllers/login')
const researcher = require('../controllers/researcher')
// Require library
const {Joi, celebrate} =require('celebrate');

// Connect to database
const ResearcherDB = require('../models/user_models/researcher');
const checkAuth = require('../middleware/check-auth');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')

// Routing
router.route('/') 
    //Get all users in database, non detailed
    .get(checkAuth, function(req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System'){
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
    })

// Have to check for GET method
router.route('/:researcherID')
    .get(checkAuth,function(req, res) {
        // Check authorization
        if(req.userData.user_type === 'System' || (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID)){
            ResearcherDB.findById(req.params.researcherID).select('-salt -saltedHash -__v')
            .then(researcher => {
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
            })
            .catch(err => {
                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            });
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
            researcherID :Joi.string().alphanum().length(24).required()
        }),
        body:SignupEditValidation.researchers_PUT_schema
    }),
        function(req, res) {
        delete req.body.username;
        delete req.body.password;
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID)){
            ResearcherDB.findByIdAndUpdate(req.params.researcherID, req.body, {new: true})
            .select('-salt -saltedHash -__v')
            .then(researcher => {
                if (!researcher) {
                    return res.status(404).json({
                        success: false,
                        message: 'Unable to update research ID: ' + req.params.researcherID
                    });
                }
                return res.status(200).json({
                    success: true,
                    researcher: researcher
                });
            })
            .catch(err => {
                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            });
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized' 
            });
        }
    })
    .delete(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System'){
            ResearcherDB.findByIdAndRemove(req.params.researcherID)
            .then(researcher => {
                if (!researcher) {
                    return res.status(404).json({
                        success: false,
                        message: 'Unable to delete researcher ID: ' + req.params.researcherID
                    });
                } 
                return res.status(200).json({
                    success: true,
                    message: 'Researcher ID: ' + researcher._id + ' deleted successfully'
                });
            })
            .catch(err => {
                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            });
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized' 
            });
        }
    })

router.post('/signup', checkAuth,celebrate({body:SignupEditValidation.researchers_POST_schema}),function(req, res) {
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }
    const strongRegex= new RegExp(process.env.STRONG_REGEX);
    if(!strongRegex.test(req.body.password)){
        console.log('fail regex test')
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }
    if (req.userData.user_type === 'System'){
        newUser = helper.encryptUserPassword(req.body.password);
        ResearcherDB.create({
            username: req.body.username,
            salt: newUser.salt || '',
            saltedHash: newUser.saltedHash || '',
            first_name: req.body.first_name,
            last_name: req.body.last_name,
            email: req.body.email || '',
            description: req.body.description || ''
        })
        .then(researcher => {
            return res.status(201).json({
                message: 'Research created successfully',
                id: researcher._id,
                username: researcher.username
            });
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
    } else {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized' 
        });
    }
})

router.post('/login',celebrate({body:AuthenticateValidation.login}),  function(req,res){
    login.login(req,res,ResearcherDB)
})
router.put('/edit/change_password',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    edit_account.change_password(req,res,ResearcherDB);
})

function isDate (value) {
    return value instanceof Date;
}

router.get('/data/peddler',checkAuth,function(req,res){
    researcher.excel(req,res,PeddlerDB,'peddler')
})
router.get('/data/experiential',checkAuth,function(req,res){
    researcher.excel(req,res,ExperientialDB,'experiential')
})
router.get('/data/cognitive',checkAuth,function(req,res){
    researcher.excel(req,res,CognitiveDB,'cognitive')
})
router.get('/data/cognitivefriday',checkAuth,function(req,res){
    researcher.excel(req,res,CognitiveFridayDB,'cognitivefriday')
})
router.get('/data/cognitive/:userID',checkAuth,function(req,res){
    researcher.excel(req,res,CognitiveFridayDB,'cognitive',req.params.userID)
})
router.get('/data/cognitivefmri',function(req,res){
    researcher.excel(req,res,CognitiveFRMIDB,'cognitivefmri')
})
router.get('/data/chinarural',function(req,res){
    researcher.excel(req,res,CognitiveDB,'chinarural')
})
router.get('/data/japan',function(req,res){
    researcher.excel(req,res,CognitiveDB,'japan')
})
module.exports = router;