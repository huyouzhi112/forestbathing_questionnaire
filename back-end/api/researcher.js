const express = require('express');
const router = express.Router();
const fs = require('fs');

const PeddlerDB = require('../models/pedalexerciser');
const ExperientialDB = require('../models/experientialcentivizer');
const CognitiveDB= require('../models/cognitivecentivizer')
const helper = require('../functions/helper');
const login = require('../controllers/login')
const researcher = require('../controllers/researcher')
// Require library
const {Joi, celebrate} =require('celebrate');

// Connect to database
const ResearcherDB = require('../models/user_models/researcher');
const checkAuth = require('../middleware/check-auth');
const LoginValidation = require("../request-schemas/accounts/login")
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

router.post('/login',celebrate({body:LoginValidation.login}),  function(req,res){
    login.login(req,res,ResearcherDB)
})

// router.get('/resident_data/:from-:to',checkAuth,function(req,res){
//     var startDate= req.params.from;
//     var endDate= req.params.to;
//     console.log(req.params.from)
//     console.log(req.params.to)
//     console.log(startDate)
//     console.log(endDate)
//     if(req.userData.user_type==='Researcher'||req.userData.user_type==='System'){
//         fs.readdir("back-end/filters", (err, entries) => {
//             const timeToUpdate=10000;//Math.pow(8.64,7)
//             if (err) {
//                 return res.status(500).json({
//                     success: false,
//                     error: error.message
//                 });
//                 // console.log(entries); // ["file1.js", "file2.js"]
//             }
//             console.log(entries.length)
//             if(entries.length>=1||!entries){
//                 // let dateMostRecent=entries[entries.length-1].split("-")[1].split(".")[0]
//                 // // Updates every day
//                 // if(Date.now()-dateMostRecent<timeToUpdate){
//                 //     return res.status(200).send(`back-end/files/file-${dateMostRecent}.csv`);
//                 // }else{
//                 SessionDB.find({datetime: {$gte: startDate, $lte: endDate}}).lean().exec({},function(err, data){
//                     // console.log(data);
//                     if(err){
//                         return res.status(500).json({
//                             success: false,
//                             error: error.message
//                         });
//                     }
//                     if(!data){
//                         return res.status(404).send('Unable to fetch resident information')
//                     }
//                     data=JSON.stringify(data) //Stringify data
//                     const fields = ['_id', 'activity', 'datetime', 'data'];
//                     const opts = { fields };
//                     const transformOpts = { highWaterMark: 8192 };
                    
//                     const asyncParser = new AsyncParser(opts, transformOpts);
//                     // const input = createReadStream('file.csv', { encoding: 'utf8' });
//                     const outputPath =`back-end/filters/file-${Date.now()}.csv`;
//                     const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
//                     let csv = '';
//                     asyncParser.processor
//                     .on('data', chunk => (csv += chunk.toString()))
//                     .on('end', () => console.log(csv))
//                     .on('error', err => console.error(err));
                    
//                     // You can also listen for events on the conversion and see how the header or the lines are coming out.
//                     asyncParser.transform
//                     .on('header', header => console.log(header))
//                     .on('line', line => console.log(line))
//                     .on('error', err => console.log(err));
                    
//                     asyncParser.input.push(data); // DATA FROM THE DATABASE
//                     asyncParser.input.push(null); 
                
                
                    
                    
//                     //Writing to file.csv
//                     asyncParser./*fromInput(input).*/toOutput(output).promise()
//                     .then(csv => {
//                         console.log(csv)
//                         return res.status(200).send(outputPath); //Return output path to get as a static file
//                     })
//                     .catch(error =>{
//                         return res.status(500).json({
//                             success: false,
//                             error: error.message
//                         });
//                     });;
//                 })
//                 // }
//             }
//             else{
//                 SessionDB.find({datetime: {$gte: startDate, $lte: endDate}}).lean().exec({},function(error, data){
//                     // console.log(data);
//                     if(err){
//                         return res.status(500).json({
//                             success: false,
//                             error: error.message
//                         });
//                     }
//                     if(!data){
//                         return res.status(404).send('Unable to fetch resident information')
//                     }
//                     data=JSON.stringify(data) //Stringify data
//                     const fields = ['_id', 'activity', 'datetime', 'data'];
//                     const opts = { fields };
//                     const transformOpts = { highWaterMark: 8192 };
                    
//                     const asyncParser = new AsyncParser(opts, transformOpts);
//                     // const input = createReadStream('file.csv', { encoding: 'utf8' });
//                     const outputPath =`back-end/filters/file-${Date.now()}.csv`;
//                     const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
//                     let csv = '';
//                     asyncParser.processor
//                     .on('data', chunk => (csv += chunk.toString()))
//                     .on('end', () => console.log(csv))
//                     .on('error', err => console.error(err));
                    
//                     // You can also listen for events on the conversion and see how the header or the lines are coming out.
//                     asyncParser.transform
//                     .on('header', header => console.log(header))
//                     .on('line', line => console.log(line))
//                     .on('error', err => console.log(err));
                    
//                     asyncParser.input.push(data); // DATA FROM THE DATABASE
//                     asyncParser.input.push(null); 
                
                
                    
                    
//                     //Writing to file.csv
//                     asyncParser./*fromInput(input).*/toOutput(output).promise()
//                     .then(csv => {
//                         console.log(csv)
//                         return res.status(200).send(outputPath); //Return output path to get as a static file
//                     })
//                     .catch(err =>{
//                         console.error(err)
//                         return res.status(500).send(err);
//                         });;
//                 })
//             }
//         });
        
//     } else {
//         return res.status(401).json({
//             success: false,
//             error: 'Unauthorized' 
//         });
//     }
// })

// Returns if value is a date object
function isDate (value) {
    return value instanceof Date;
}

router.get('/data/peddler',checkAuth,function(req,res){
    researcher.excel(req,res,PeddlerDB,'peddler',[{
        _id:'_id',
        group_ids:'group_ids',
        user_id:'user_id',
        affiliation_id:'affiliation_id',
        activity:'activity',
        datetime:'datetime',
        timestamp:'eventList.timestamp',
        typeOfInteraction:'eventList.typeOfInteraction',
        interaction:'eventList.interaction',
        elapsedTime:'eventList.elapsedTime'
    }],['eventList'], ['_id','group_ids','user_id','affiliation_id','activity','datetime'])
})
router.get('/data/experiential',checkAuth,function(req,res){
    researcher.excel(req,res,ExperientialDB,'experiential','_id,group_ids, collisions,user_id,affiliation_id,settings.todo_style,'
                            +'speedEngine.gameMode,speedEngine.minSpeed,speedEngine.acceleration,speedEngine.maxSpeed,speedEngine.speed,speedEngine.deceleration,speedEngine.acc_acceleration,speedEngine.dcc_acceleration,speedEngine.friction,'+
                            'off_road.1,off_road.2,off_road.3,off_road.4,'+        
                            'dateTime,time_stamps.start_time,time_stamps.end_time,time_stamps.start_coor.x,time_stamps.start_coor.y,time_stamps.start_coor.z,time_stamp.end_coor.x,time_stamp.end_coor.y,time_stamp.end_coor.z,operation,'+
                            'NPCs.start_time,NPCs.NPC,NPCs.x,NPCs.y,NPCs.complete'+
                            'speed_report.start_time,speed_report.end_time,speed_report.speed,speed_report.instant_end_acceleration,'+
                            'input_aggregate.num_inputs,input_aggregate.max_time_without_input,input_aggregate.collisions,input_aggregate.collision_time,'+
                            'interactions.num_interations,interactions.completed_interations,'+
                            'todo_info.total_num_todo_items,todo_info.num_todo_completed'+'\r\n',
                            ['time_stamps','NPCs','speed_report','collisions'])


})
router.get('/data/cognitive',checkAuth,function(req,res){
    researcher.excel(req,res,CognitiveDB,'cognitive')
})
module.exports = router;