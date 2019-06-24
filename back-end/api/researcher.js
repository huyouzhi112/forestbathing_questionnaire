const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const jwt = require("jsonwebtoken");
const fs = require('fs');

const { AsyncParser } = require('json2csv');
var PeddlerDB = require('../models/pedalexerciser')
var ExperientialDB = require('../models/experientialcentivizer')
var ResidentDB = require('../models/user_models/resident')
var helper = require('../functions/helper')
// Require library

// Connect to database
const ResearcherDB = require('../models/user_models/researcher');
const checkAuth = require('../middleware/check-auth');
function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}
// Authentication
var checkPassword = function(username, password){
    var hash = crypto.createHmac('sha512', username.salt);
    hash.update(password);
    var value = hash.digest('base64');
    return (username.saltedHash === value);
};
// Encrypt a new user's password
function encryptUserPassword(username, password) {
    user = {};
    if (password) {
        var salt = crypto.randomBytes(16).toString('base64');
        var hash = crypto.createHmac('sha512', salt);
        hash.update(password);
        user.salt = salt;
        user.saltedHash = hash.digest('base64');
    } else {
        user.salt = null;
        user.saltedHash = null;
    }
    user.username = username;

    return user;
};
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
                        message: 'Unable to fetch researcher(s)'
                    });
                } 
                return res.status(200).json({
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
                    error: err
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
                        message: 'Unable to fetch researcher ID: ' + req.params.researcherID
                    });
                }
                return res.status(200).json({
                    researcher: researcher
                });
                // else {
                //     res.status(200).json({
                //         researcher: researchers
                //     });
                // }
                
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
            // ResearcherDB.findOne({_id: req.params.researcherID}, function(err, user) {
            //     if (err) {
            //         console.log(err);
            //         return res.status(404).send('ResidentID: ' + req.params.researcherID + ' is not found.');
            //     }
            //     if(!user){
            //         return res.status(404).send('Unable to find userID: ' + req.params.researcherID);
            //     }
            //     user=deleteSaltAndHash(user);
            //     return res.status(200).send(user);
            // })
        // }else if(req.userData.user_type==='Researcher' && req.userData.userID==req.params.researcherID){
        // //Verify if user is getting himself
        // ResearcherDB.findOne({_id: req.params.researcherID}, function(err, user) {
        //     if (err) {
        //         console.log(err);
        //         return res.status(404).send('ResidentID: ' + req.params.researcherID + ' is not found.');
        //     }
        //     if(!user){
        //         return res.status(404).send('Unable to find userID: ' + req.params.researcherID);
        //     }
        //     user=deleteSaltAndHash(user);
        //     return res.status(200).send(user);
        // })
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    })
    .put(checkAuth,function(req, res) {
        delete req.body.username;
        delete req.body.password;
        if (req.userData.user_type === 'System' || (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID)){
            ResearcherDB.findByIdAndUpdate(req.params.researcherID, req.body, {new: true})
            .select('-salt -saltedHash -__v')
            .then(researcher => {
                if (!researcher) {
                    return res.status(404).json({
                        message: 'Unable to update research ID: ' + req.params.researcherID
                    });
                }
                return res.status(200).json({
                    researcher: researcher
                });
                // else {
                //     res.status(200).json({
                //         researcher: researchers
                //     });
                // }
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
        //     ResearcherDB.findOneAndUpdate({ _id: req.params.researcherID}, req.body, function (err, user) {
        //         if (err) {
        //             return res.status(500).send(err);
        //         }
        //         if(!user){
        //             return res.status(404).send('Unable to find userID:' + req.params.user_id);
        //         }else{
        //             return res.status(200).send(user._id + ' successfully updated.');
        //         }
        //     })
        // }else if (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID) {
        //     //Verify if the user is changing himself
        //     ResearcherDB.findOneAndUpdate({ _id: req.params.researcherID}, req.body, function (err, user) {
        //         if (err) {
        //             return res.status(500).send(err);
        //         }
        //         if(!user){
        //             return res.status(404).send('Unable to find userID:' + req.params.user_id);
        //         }else{
        //             return res.status(200).send(user._id + ' successfully updated.');
        //         }
        //     })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .delete(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System'){
            ResearcherDB.findByIdAndRemove(req.params.researcherID)
            .then(researcher => {
                if (!researcher) {
                    return res.status(404).json({
                        message: 'Unable to delete researcher ID: ' + req.params.researcherID
                    });
                } 
                return res.status(200).json({
                    message: 'Researcher ID: ' + researcher._id + ' deleted successfully'
                });
                // else {
                //     res.status(200).json({
                //         message: 'Researcher ID: ' + researcher._id + ' deleted successfully'
                //     });
                // }
            })
            .catch(err => {
                return res.status(500).json({
                    error: err
                });
            });
            // Remove user
            // ResearcherDB.findOneAndRemove({ _id: req.params.researcherID}, function (err, user) {
            //     if (err) {
            //         return res.status(500).send(err);
            //     }
            //     if(!user){
            //         return res.status(404).send("Unable to delete userID: "+ req.params.researcherID);
            //     }
            //     return res.status(200).send(user._id + " was deleted");
            // })
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    })


router.post('/signup', checkAuth,function(req, res) {
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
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
        // ,function(err,user){
        //     if(err){
        //         console.log(err);
        //         return res.status(500).send('Unable to create new user');
        //     }
        //     user=deleteSaltAndHash(user);
        //     return res.status(200).send(user);
        // })
    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})

router.post('/login', function(req, res) {
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({ error: 'Bad Request' });
    }
    ResearcherDB.findOne({username: req.body.username})
    .then(user => {
        if (!user) {
            res.status(404).send({
                error: 'Username: ' + req.body.username + ' is not found.'
            });
        } else {
            if (!helper.checkPassword(user, req.body.password)) {
                res.status(401).json({
                    error: 'Password is incorrect.'
                });
            } else {
                const token = jwt.sign(
                    { /*email:user.username,*/ userId: user._id, user_type: ResearcherDB.modelName},
                    "secret_this_should_be_longer",
                    { expiresIn: "100h" }
                );
                  
                return res.status(200).json({
                    token: token,
                    expiresIn: 3600,
                    userId: user._id
                });
            }
        }
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({
            error: err
        });
    });

    // Encrypt password before query database
    // ResearcherDB.findOne({username: req.body.username},function(err, user){
    //     // There should only be one system
    //     if (err) {
    //         return res.status(500).send(err);
    //     } else if (user === null) {
    //         return res.status(404).send(req.body.username + ' is not found.');
    //     } else {
    //         if (!checkPassword(user, req.body.password)) {
    //             return res.status(401).send('Password is incorrect.');
    //         } else {
    //             console.log(user)
    //             // Setup cookie and session for this user
    //             const token = jwt.sign(
    //                 { /*email:user.username,*/ userId:user._id,user_type:ResearcherDB.modelName},
    //                 "secret_this_should_be_longer",
    //                 { expiresIn: "100h" }
    //               );
                  
    //              return res.status(200).json({
    //                 token: token,
    //                 expiresIn: 3600,
    //                 userId: user._id
    //               });
                
    //         }
    //     }
    // })
})

router.get('/resident_data/:from-:to',checkAuth,function(req,res){
var startDate= req.params.from;
var endDate= req.params.to;
console.log(req.params.from)
console.log(req.params.to)
console.log(startDate)
console.log(endDate)
if(req.userData.user_type==='Researcher'||req.userData.user_type==='System'){
    fs.readdir("back-end/filters", (err, entries) => {
        const timeToUpdate=10000;//Math.pow(8.64,7)
        if (err) {
            return res.status(500).send(err);
            // console.log(entries); // ["file1.js", "file2.js"]
        }
        console.log(entries.length)
        if(entries.length>=1||!entries){
            // let dateMostRecent=entries[entries.length-1].split("-")[1].split(".")[0]
            // // Updates every day
            // if(Date.now()-dateMostRecent<timeToUpdate){
            //     return res.status(200).send(`back-end/files/file-${dateMostRecent}.csv`);
            // }else{
            SessionDB.find({datetime: {$gte: startDate, $lte: endDate}}).lean().exec({},function(err, data){
                // console.log(data);
                if(err){
                    return res.status(500).send(err)
                }
                if(!data){
                    return res.status(404).send('Unable to fetch resident information')
                }
                data=JSON.stringify(data) //Stringify data
                const fields = ['_id', 'activity', 'datetime', 'data'];
                const opts = { fields };
                const transformOpts = { highWaterMark: 8192 };
                
                const asyncParser = new AsyncParser(opts, transformOpts);
                // const input = createReadStream('file.csv', { encoding: 'utf8' });
                const outputPath =`back-end/filters/file-${Date.now()}.csv`;
                const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
                let csv = '';
                asyncParser.processor
                .on('data', chunk => (csv += chunk.toString()))
                .on('end', () => console.log(csv))
                .on('error', err => console.error(err));
                
                // You can also listen for events on the conversion and see how the header or the lines are coming out.
                asyncParser.transform
                .on('header', header => console.log(header))
                .on('line', line => console.log(line))
                .on('error', err => console.log(err));
                
                asyncParser.input.push(data); // DATA FROM THE DATABASE
                asyncParser.input.push(null); 
            
            
                
                
                //Writing to file.csv
                asyncParser./*fromInput(input).*/toOutput(output).promise()
                .then(csv => {
                    console.log(csv)
                    return res.status(200).send(outputPath); //Return output path to get as a static file
                })
                .catch(err =>{
                        console.error(err)
                        return res.status(500).send(err);
                    });;
            })
            // }
        }
        else{
            SessionDB.find({datetime: {$gte: startDate, $lte: endDate}}).lean().exec({},function(err, data){
                // console.log(data);
                if(err){
                    return res.status(500).send(err)
                }
                if(!data){
                    return res.status(404).send('Unable to fetch resident information')
                }
                data=JSON.stringify(data) //Stringify data
                const fields = ['_id', 'activity', 'datetime', 'data'];
                const opts = { fields };
                const transformOpts = { highWaterMark: 8192 };
                
                const asyncParser = new AsyncParser(opts, transformOpts);
                // const input = createReadStream('file.csv', { encoding: 'utf8' });
                const outputPath =`back-end/filters/file-${Date.now()}.csv`;
                const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
                let csv = '';
                asyncParser.processor
                .on('data', chunk => (csv += chunk.toString()))
                .on('end', () => console.log(csv))
                .on('error', err => console.error(err));
                
                // You can also listen for events on the conversion and see how the header or the lines are coming out.
                asyncParser.transform
                .on('header', header => console.log(header))
                .on('line', line => console.log(line))
                .on('error', err => console.log(err));
                
                asyncParser.input.push(data); // DATA FROM THE DATABASE
                asyncParser.input.push(null); 
            
            
                
                
                //Writing to file.csv
                asyncParser./*fromInput(input).*/toOutput(output).promise()
                .then(csv => {
                    console.log(csv)
                    return res.status(200).send(outputPath); //Return output path to get as a static file
                })
                .catch(err =>{
                     console.error(err)
                     return res.status(500).send(err);
                    });;
            })
        }
    });
    
}else{
    return res.status(401).send('Unauthorized');
}



})
// Returns if value is a date object
function isDate (value) {
    return value instanceof Date;
    }


router.get('/data/peddler',checkAuth,function(req,res){

    if(req.userData.user_type==='Researcher' || req.userData.user_type==='System'){

        fs.readdir("back-end/peddler-files", (err, entries) => {
            const timeToUpdate=process.env.TIME_TO_UPDATE_EXCEL;
            if (err) {
                return res.status(500).send(err);
                // console.log(entries); // ["file1.js", "file2.js"]
            }
            console.log(entries.length)
            if(entries.length>=1||!entries){
                let dateMostRecent=entries[entries.length-1].split("-")[1].split(".")[0]
                // Updates every day
                if(Date.now()-dateMostRecent<timeToUpdate){
                    return res.status(200).send(`peddler-files/peddler-${dateMostRecent}.csv`);
                }else{
                    
                    PeddlerDB.find().lean().exec({},function(err, sessions){
                        // var fields = Object.keys(sessions[0])
                        // // console.log(sessions[0].speeds);
                        // console.log(sessions[0])
                        // fields.push(Object.keys((sessions[0].speeds[0])))
                        // fields.push(Object.keys((sessions[0].eventList[0])))
                        // fields.splice(fields.indexOf('__v'),1);
                        // fields.splice(fields.indexOf('eventList'),1);
                        // fields.splice(fields.indexOf('activity'),1);
            
                        // fields.splice(fields.indexOf('speeds'),1);
                        var fields = '_id,speeds.timestamp,speeds.typeOfInteraction,speeds.interaction,eventList.timestamp,eventList.typeOfInteraction,eventList.interaction,datetime\r\n'
                        var headers =fields// fields.join(',');
                        csv= headers + '\r\n';
                        console.log(csv);
                        var replacer = function(key, value) { return value === null ? '' : value } 
            
                        sessions.forEach(function(session,index){
                            let isDone=false;
                            delete session.user_id;
                
                            let largestArraySize = 0;
                            let arrays=[session.speeds,session.eventList];
                            const numberOfArrays=2;
                            for(let i =0;i<numberOfArrays;i++){
                                if(arrays[i].length>largestArraySize){
                                    largestArraySize=arrays[i].length;
                                }
                            }
                            let ind=0;
                            console.log(largestArraySize);
                            while(ind<largestArraySize){
                                console.log('start line')
                                let line='';
                
                                for(let key in session){
                                    // Date
                                    if(isDate(session[key])){
                                        if(ind<=0){
                                        line = line + session[key];
                                        }
                                        line = line +',';
                                    }
                                    // Empty array: searching for number of fields
                                    else if(Array.isArray(session[key]) &&session[key].length==0){
                                        const obj = PeddlerDB.schema.obj[key][0];
                                        console.log(key,obj);
            
                                        const numCommas = Object.keys(obj).length;
                                        console.log('hi',numCommas)
                                        for(let i = 0; i<numCommas;i++){
                                            line =line +',';
                                        }
                                    }
                                    // Array that is shorter than longest array on 3rd, just add commas
                                    else if(Array.isArray(session[key]) && ind > session[key].length -1 &&session[key].length>0){
                                        console.log('short array')
                                        const object = session[key][0];
                
                                        for(let objKey in object){
                                            if(objKey==='_id'){
                
                                            }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                                const theObject= object[objKey]
                                                for(let ob in theObject){
                                                    // line = line +theObject[ob];
                                                    line = line +','
                                                }
                                            }else{
                                            console.log(objKey);
                                            // console.log(object[objKey]);
                                            // line = line + object[objKey];
                                            line = line +',';
                                            }
                                        }
                                    }
                                    // Array: will add session[key][ind][objKey]
                                    else if(Array.isArray(session[key]) &&session[key].length>0){
                                        // console.log('array')
                                        const object = session[key][ind]
                                        // console.log(object)
                                    
                                        for(let objKey in object){
                                            if(objKey==='_id'){
                
                                            }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                                const theObject= object[objKey]
                                                for(let ob in theObject){
                                                    line = line +theObject[ob];
                                                    line = line +','
                                                }
                                            }else{
                                                console.log(object[objKey]);
                                                line = line + object[objKey];
                                                line = line +',';
                                            }
                                           
                                        }
                                        
                                        // if object
                
                                        // if number
                                        // if array
                                    }
                                    // Not array, but past first line
                                    else if(!Array.isArray(session[key]) && ind > 0 && key !='_id'){
                                        // Literal on second lines
                                        if(typeof session[key] ==='object'){
                                            for(let objKey in session[key]){
                                                line = line +','
                                                console.log(session[key][objKey])
                                            }
                                        }else{
                                            console.log(session[key])
                                            line = line +',';
                                        }
                                   
                                    }
                
                                    // Object ID, will just add comma
                                    else if(typeof session[key]==='object' && key =='_id'){
                                        console.log('id')
                                        
                                        line = line + session[key];
                                        line = line + ','
                
                
                                    }
                                    // Object, just add session[key][objKey]
                                    else if(typeof session[key] ==='object' && !Array.isArray(session[key]) && session[key]!==null){
                                        console.log('object')
                                        const object = session[key];
                                        for(let objKey in object){
                                            // console.log(objKey);
                                            // console.log(object[objKey]);
                                            line = line + object[objKey];
                                            line = line +',';
                                        }
                                    }
                                    // Literal, just add session[key]
                                    else{
                                        console.log('literal')
                                        line = line + session[key];
                                        line = line + ','
                
                                    }
                                }  
                
                                ind++;
                                line = line + '\r\n';
                                csv=csv+line;
                            }
                
                            
                
                        })
                
                       /*  sessions.forEach(function(session, index){
                            var line1;
                            const firstSpeedJSON=(session.speeds[0]);
                            const firstEventJSON = (session.eventList[0]);
                            
                            line1 = session._id +','+session.datetime+','+ session.user_id+',' 
                            if(firstSpeedJSON){
                                line1=line1+firstSpeedJSON.timestamp +',' + firstSpeedJSON.typeOfInteraction+','+ firstSpeedJSON.interaction+',';
                                
                            }else{
                                line1+=',,,'
                            }
                            if(firstEventJSON){
                                line1=line1+firstEventJSON.timestamp+','+firstEventJSON.typeOfInteraction+','+firstEventJSON.interaction;
            
                            }else{
                                line1+=',,'
                            }
                            line1+='\r\n'
                            csv = csv+line1;
                            console.log(line1);
                             var speedAndInteractionLines;
                            //  speedsJSON.splice(0,1);
                            //  eventListsJSON.splice(0,1);
                             
                             let longerArrayLength=0;
                             if(session.speeds.length>session.eventList.length){
                                 longerArrayLength=session.speeds.length;
                             }else{
                                 longerArrayLength=session.eventList.length;
                             }
                            //  const numberOfFields= Object.keys(JSON.parse(sessions[0].eventLists[0])).length + Object.keys(JSON.parse(sessions[0].speeds[0])).length
                            //  +Object.keys(JSON.parse(sessions[0])).length - 2;
                            // console.log(sessions[0])
                            //  const numberOfFieldsNotArray = Object.keys(JSON.parse(sessions[0])).length - 2;
                             for(var row = 1;row<longerArrayLength;row++){
                                const speedsRowJSON=(session.speeds[row]);
                                const eventListRowJSON =(session.eventList[row]);
            
                                 for(var col=0;col<3;col++){
                                        csv= csv+',';
                                 }
                                 if(speedsRowJSON){
                                    csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
            
                                 }else{
                                     csv=csv+',,,'
                                 }
                                 if(eventListRowJSON){
                                    csv=csv+eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
            
                                 }else{
                                     csv=csv+',,'
                                 }
                                //  csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
                                //  +eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
            
                                 csv = csv+'\r\n';
            
                             }
                    
                    //     sessions.forEach(session => {
                    //         var dataObject;
                    //         try {
                    //             dataObject=JSON.parse(session.data);
                    //         }catch(err){
                    //             // dataObject;
                    //         }
                    //         // console.log(dataObject);
                    //         for(var key in dataObject){
                    //             // console.log (typeof dataObject)
                    //             session[key] = dataObject[key];
                    //             // console.log(session);
                    //         }
                    //         delete session.data;
                    // //     });
                        // let sessionFlatten = [];
                        // i = 1;
                        // sessions.forEach(session => {
                        //     flatten(session, sessionFlatten, i + '.');
                        //     i++;
                        // });
            
                        // console.log(Object.keys(sessions[sessions.length-1]));
                        // var json = sessions
                        // var fields = Object.keys(json[0])
                        // fields.splice(fields.indexOf('__v'),1);
                        // console.log(fields);
                        // var replacer = function(key, value) { return value === null ? '' : value } 
                        // var csv = json.map(function(row){
                        // return fields.map(function(fieldName){
                        //     return JSON.stringify(row[fieldName], replacer)
            
                    
                        // }).join(',')
                        // })
                        // csv.unshift(fields.join(',')) // add header column
            
            
                        // console.log(csv)
                   
                    })*/ 
                    const date = Date.now()
                    fs.writeFile(`back-end/peddler-files/peddler-${date}.csv`,csv
                    ,function(err){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(200).send('File created: ' +  `peddler-files/peddler-${date}.csv`)
                    }); 
                    })
                }
            }else{
                PeddlerDB.find().lean().exec({},function(err, sessions){
                    // var fields = Object.keys(sessions[0])
                    // // console.log(sessions[0].speeds);
                    // console.log(sessions[0])
                    // fields.push(Object.keys((sessions[0].speeds[0])))
                    // fields.push(Object.keys((sessions[0].eventList[0])))
                    // fields.splice(fields.indexOf('__v'),1);
                    // fields.splice(fields.indexOf('eventList'),1);
                    // fields.splice(fields.indexOf('activity'),1);
        
                    // fields.splice(fields.indexOf('speeds'),1);
                    var fields = '_id,speeds.timestamp,speeds.typeOfInteraction,speeds.interaction,eventList.timestamp,eventList.typeOfInteraction,eventList.interaction,datetime\r\n'
                    var headers =fields// fields.join(',');
                    csv= headers + '\r\n';
                    console.log(csv);
                    var replacer = function(key, value) { return value === null ? '' : value } 
        
                    sessions.forEach(function(session,index){
                        let isDone=false;
                        delete session.user_id;
            
                        let largestArraySize = 0;
                        let arrays=[session.speeds,session.eventList];
                        const numberOfArrays=2;
                        for(let i =0;i<numberOfArrays;i++){
                            if(arrays[i].length>largestArraySize){
                                largestArraySize=arrays[i].length;
                            }
                        }
                        let ind=0;
                        console.log(largestArraySize);
                        while(ind<largestArraySize){
                            console.log('start line')
                            let line='';
            
                            for(let key in session){
                                // Date
                                if(isDate(session[key])){
                                    if(ind<=0){
                                    line = line + session[key];
                                    }
                                    line = line +',';
                                }
                                // Empty array: searching for number of fields
                                else if(Array.isArray(session[key]) &&session[key].length==0){
                                    const obj = PeddlerDB.schema.obj[key][0];
                                    console.log(key,obj);
        
                                    const numCommas = Object.keys(obj).length;
                                    console.log('hi',numCommas)
                                    for(let i = 0; i<numCommas;i++){
                                        line =line +',';
                                    }
                                }
                                // Array that is shorter than longest array on 3rd, just add commas
                                else if(Array.isArray(session[key]) && ind > session[key].length -1 &&session[key].length>0){
                                    console.log('short array')
                                    const object = session[key][0];
            
                                    for(let objKey in object){
                                        if(objKey==='_id'){
            
                                        }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                            const theObject= object[objKey]
                                            for(let ob in theObject){
                                                // line = line +theObject[ob];
                                                line = line +','
                                            }
                                        }else{
                                        console.log(objKey);
                                        // console.log(object[objKey]);
                                        // line = line + object[objKey];
                                        line = line +',';
                                        }
                                    }
                                }
                                // Array: will add session[key][ind][objKey]
                                else if(Array.isArray(session[key]) &&session[key].length>0){
                                    // console.log('array')
                                    const object = session[key][ind]
                                    // console.log(object)
                                
                                    for(let objKey in object){
                                        if(objKey==='_id'){
            
                                        }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                            const theObject= object[objKey]
                                            for(let ob in theObject){
                                                line = line +theObject[ob];
                                                line = line +','
                                            }
                                        }else{
                                            console.log(object[objKey]);
                                            line = line + object[objKey];
                                            line = line +',';
                                        }
                                       
                                    }
                                    
                                    // if object
            
                                    // if number
                                    // if array
                                }
                                // Not array, but past first line
                                else if(!Array.isArray(session[key]) && ind > 0 && key !='_id'){
                                    // Literal on second lines
                                    if(typeof session[key] ==='object'){
                                        for(let objKey in session[key]){
                                            line = line +','
                                            console.log(session[key][objKey])
                                        }
                                    }else{
                                        console.log(session[key])
                                        line = line +',';
                                    }
                               
                                }
            
                                // Object ID, will just add comma
                                else if(typeof session[key]==='object' && key =='_id'){
                                    console.log('id')
                                    
                                    line = line + session[key];
                                    line = line + ','
            
            
                                }
                                // Object, just add session[key][objKey]
                                else if(typeof session[key] ==='object' && !Array.isArray(session[key]) && session[key]!==null){
                                    console.log('object')
                                    const object = session[key];
                                    for(let objKey in object){
                                        // console.log(objKey);
                                        // console.log(object[objKey]);
                                        line = line + object[objKey];
                                        line = line +',';
                                    }
                                }
                                // Literal, just add session[key]
                                else{
                                    console.log('literal')
                                    line = line + session[key];
                                    line = line + ','
            
                                }
                            }  
            
                            ind++;
                            line = line + '\r\n';
                            csv=csv+line;
                        }
            
                        
            
                    })
            
                   /*  sessions.forEach(function(session, index){
                        var line1;
                        const firstSpeedJSON=(session.speeds[0]);
                        const firstEventJSON = (session.eventList[0]);
                        
                        line1 = session._id +','+session.datetime+','+ session.user_id+',' 
                        if(firstSpeedJSON){
                            line1=line1+firstSpeedJSON.timestamp +',' + firstSpeedJSON.typeOfInteraction+','+ firstSpeedJSON.interaction+',';
                            
                        }else{
                            line1+=',,,'
                        }
                        if(firstEventJSON){
                            line1=line1+firstEventJSON.timestamp+','+firstEventJSON.typeOfInteraction+','+firstEventJSON.interaction;
        
                        }else{
                            line1+=',,'
                        }
                        line1+='\r\n'
                        csv = csv+line1;
                        console.log(line1);
                         var speedAndInteractionLines;
                        //  speedsJSON.splice(0,1);
                        //  eventListsJSON.splice(0,1);
                         
                         let longerArrayLength=0;
                         if(session.speeds.length>session.eventList.length){
                             longerArrayLength=session.speeds.length;
                         }else{
                             longerArrayLength=session.eventList.length;
                         }
                        //  const numberOfFields= Object.keys(JSON.parse(sessions[0].eventLists[0])).length + Object.keys(JSON.parse(sessions[0].speeds[0])).length
                        //  +Object.keys(JSON.parse(sessions[0])).length - 2;
                        // console.log(sessions[0])
                        //  const numberOfFieldsNotArray = Object.keys(JSON.parse(sessions[0])).length - 2;
                         for(var row = 1;row<longerArrayLength;row++){
                            const speedsRowJSON=(session.speeds[row]);
                            const eventListRowJSON =(session.eventList[row]);
        
                             for(var col=0;col<3;col++){
                                    csv= csv+',';
                             }
                             if(speedsRowJSON){
                                csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
        
                             }else{
                                 csv=csv+',,,'
                             }
                             if(eventListRowJSON){
                                csv=csv+eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
        
                             }else{
                                 csv=csv+',,'
                             }
                            //  csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
                            //  +eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
        
                             csv = csv+'\r\n';
        
                         }
                
                //     sessions.forEach(session => {
                //         var dataObject;
                //         try {
                //             dataObject=JSON.parse(session.data);
                //         }catch(err){
                //             // dataObject;
                //         }
                //         // console.log(dataObject);
                //         for(var key in dataObject){
                //             // console.log (typeof dataObject)
                //             session[key] = dataObject[key];
                //             // console.log(session);
                //         }
                //         delete session.data;
                // //     });
                    // let sessionFlatten = [];
                    // i = 1;
                    // sessions.forEach(session => {
                    //     flatten(session, sessionFlatten, i + '.');
                    //     i++;
                    // });
        
                    // console.log(Object.keys(sessions[sessions.length-1]));
                    // var json = sessions
                    // var fields = Object.keys(json[0])
                    // fields.splice(fields.indexOf('__v'),1);
                    // console.log(fields);
                    // var replacer = function(key, value) { return value === null ? '' : value } 
                    // var csv = json.map(function(row){
                    // return fields.map(function(fieldName){
                    //     return JSON.stringify(row[fieldName], replacer)
        
                
                    // }).join(',')
                    // })
                    // csv.unshift(fields.join(',')) // add header column
        
        
                    // console.log(csv)
               
                })*/ 
                const date = Date.now()
                fs.writeFile(`back-end/peddler-files/peddler-${date}.csv`,csv
                ,function(err){
                    if(err){
                        return res.status(500).send(err);
                    }
                    return res.status(200).send('File created: ' +  `peddler-files/peddler-${date}.csv`)
                }); 
                })
            }
        })

    }else{
        return res.status(401).send("Unauthorized");
    }
        // var json = 
        //     {
        //         timestamp:Date.now(),
        //         typeOfInteractions:[
                    
        //             {type:"Fiat", model:"500", color:"wtypeOfInteractione"},
                    
                
                    
        //             {type:"Fiat", model:"500", color:"wtypeOfInteractione"},
                    
                
                    
        //             {type:"Fiat", model:"500", color:"wtypeOfInteractione"}
                    
        //         ]
        //     };
        // fs.readdir("back-end/files", (err, entries) => {
        //     const timeToUpdate=10000;//Math.pow(8.64,7)
        //     if (err) {
        //         return res.status(500).send(err);
        //         // console.log(entries); // ["file1.js", "file2.js"]
        //     }
        //     console.log(entries.length)
        //     if(entries.length>=1||!entries){
        //         let dateMostRecent=entries[entries.length-1].split("-")[1].split(".")[0]
        //         // Updates every day
        //         if(Date.now()-dateMostRecent<timeToUpdate){
        //             return res.status(200).send(`back-end/files/file-${dateMostRecent}.csv`);
        //         }else{
        //             SessionDB.find().lean().exec({},function(err, data){
        //                 // console.log(data);
        //                 if(err){
        //                     return res.status(500).send(err)
        //                 }
        //                 if(!data){
        //                     return res.status(404).send('Unable to fetch resident information')
        //                 }
        //  //     sessions.forEach(session => {
        // //         var dataObject;
        // //         try {
        // //             dataObject=JSON.parse(session.data);
        // //         }catch(err){
        // //             // dataObject;
        // //         }
        // //         // console.log(dataObject);
        // //         for(var key in dataObject){
        // //             // console.log (typeof dataObject)
        // //             session[key] = dataObject[key];
        // //             // console.log(session);
        // //         }
        // //         delete session.data;
        // // //     });
        //                 data.forEach(session => {
        //                     var dataObject;
        //                     try {
        //                         dataObject=JSON.parse(session.data);
        //                     }catch(err){
        //                         // dataObject;
        //                     }
        //                     // console.log(dataObject);
        //                     for(var key in dataObject[0]){
        //                         session[key]=[];
        //                         // console.log (typeof dataObject)
        //                         for(var i =0; i<dataObject.length;i++){
        //                         session[key].push ( dataObject[i][key]);
        //                             console.log('hi')
        //                         }
        //                         // console.log(session);
        //                     }
        //                 delete session.data;
        //                 });
        //                 data=JSON.stringify(data) //Stringify data

        //                 const fields = ['_id', 'activity', 'datetime', 'type','model', 'color'];
        //                 const opts = { fields };
        //                 const transformOpts = { highWaterMark: 8192 };
                        
        //                 const asyncParser = new AsyncParser(opts, transformOpts);
        //                 // const input = createReadStream('file.csv', { encoding: 'utf8' });
        //                 const outputPath =`back-end/files/file-${Date.now()}.csv`;
        //                 const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
        //                 let csv = '';
        //                 asyncParser.processor
        //                 .on('data', chunk => (csv += chunk.toString()))
        //                 .on('end', () => console.log(csv))
        //                 .on('error', err => console.error(err));
                        
        //                 // You can also listen for events on the conversion and see how the header or the lines are coming out.
        //                 asyncParser.transform
        //                 .on('header', header => console.log(header))
        //                 .on('line', line => console.log(line))
        //                 .on('error', err => console.log(err));
                        
        //                 asyncParser.input.push(data); // DATA FROM THE DATABASE
        //                 asyncParser.input.push(null); 
                    
                    
                        
                        
        //                 //Writing to file.csv
        //                 asyncParser./*fromInput(input).*/toOutput(output).promise()
        //                 .then(csv => {
        //                     console.log(csv)
        //                     return res.status(200).send(outputPath); //Return output path to get as a static file
        //                 })
        //                 .catch(err =>{
        //                      console.error(err)
        //                      return res.status(500).send(err);
        //                     });;
        //             })
        //         }
        //     }
        //     else{
        //         SessionDB.find().lean().exec({},function(err, data){
        //             // console.log(data);
        //             if(err){
        //                 return res.status(500).send(err)
        //             }
        //             if(!data){
        //                 return res.status(404).send('Unable to fetch resident information')
        //             }
        //             data=JSON.stringify(data) //Stringify data
        //             const fields = ['_id', 'activity', 'datetime',  'type','model', 'color'];
        //             const opts = { fields };
        //             const transformOpts = { highWaterMark: 8192 };
                    
        //             const asyncParser = new AsyncParser(opts, transformOpts);
        //             // const input = createReadStream('file.csv', { encoding: 'utf8' });
        //             const outputPath =`back-end/files/file-${Date.now()}.csv`;
        //             const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
        //             let csv = '';
        //             asyncParser.processor
        //             .on('data', chunk => (csv += chunk.toString()))
        //             .on('end', () => console.log(csv))
        //             .on('error', err => console.error(err));
                    
        //             // You can also listen for events on the conversion and see how the header or the lines are coming out.
        //             asyncParser.transform
        //             .on('header', header => console.log(header))
        //             .on('line', line => console.log(line))
        //             .on('error', err => console.log(err));
                    
        //             asyncParser.input.push(data); // DATA FROM THE DATABASE
        //             asyncParser.input.push(null); 
                
                
                    
                    
        //             //Writing to file.csv
        //             asyncParser./*fromInput(input).*/toOutput(output).promise()
        //             .then(csv => {
        //                 console.log(csv)
        //                 return res.status(200).send(outputPath); //Return output path to get as a static file
        //             })
        //             .catch(err =>{
        //                  console.error(err)
        //                  return res.status(500).send(err);
        //                 });;
        //         })
        //     }
        // });
        

})
router.get('/data/experiential',checkAuth,function(req,res){
    if(req.userData.user_type==='Researcher' || req.userData.user_type==='System'){
        fs.readdir("back-end/experiential-files", (err, entries) => {
            const timeToUpdate=process.env.TIME_TO_UPDATE_EXCEL;
            if (err) {
                return res.status(500).send(err);
                // console.log(entries); // ["file1.js", "file2.js"]
            }
            console.log(entries.length)
            if(entries.length>=1||!entries){
                let dateMostRecent=entries[entries.length-1].split("-")[1].split(".")[0]
                // Updates every day
                if(Date.now()-dateMostRecent<timeToUpdate){
                    return res.status(200).send(`experiential-files/experiential-${dateMostRecent}.csv`);
                }else{
                    
                        ExperientialDB.find().lean().exec({},function(err, sessions){
                        
                            var csv='_id,collisions,settings.todo_style,'
                            +'speedEngine.gameMode,speedEngine.minSpeed,speedEngine.acceleration,speedEngine.maxSpeed,speedEngine.speed,speedEngine.deceleration,speedEngine.acc_acceleration,speedEngine.dcc_acceleration,speedEngine.friction,'+
                            'off_road.1,off_road.2,off_road.3,off_road.4,'+        
                            'dateTime,time_stamps.start_time,time_stamps.end_time,time_stamps.start_coor.x,time_stamps.start_coor.y,time_stamps.start_coor.z,time_stamp.end_coor.x,time_stamp.end_coor.y,time_stamp.end_coor.z,operation,'+
                            'NPCs.start_time,NPCs.NPC,NPCs.x,NPCs.y,NPCs.complete'+
                            'speed_report.start_time,speed_report.end_time,speed_report.speed,speed_report.instant_end_acceleration,'+
                            'input_aggregate.num_inputs,input_aggregate.max_time_without_input,input_aggregate.collisions,input_aggregate.collision_time,'+
                            'interactions.num_interations,interactions.completed_interations,'+
                            'todo_info.total_num_todo_items,todo_info.num_todo_completed'+'\r\n';
                            
                            sessions.forEach(function(session,index){
                                delete session.user_id;
                    
                                let largestArraySize = 0;
                    
                                let arrays=[session.NPCs,session.collisions, session.speed_report,session.time_stamps];
                                for(let i =0;i<arrays.length;i++){
                                    if(arrays[i].length>largestArraySize){
                                        largestArraySize=arrays[i].length;
                                    }
                                }
                                let ind=0;
                                console.log(largestArraySize);
                                while(ind<largestArraySize){
                                    console.log('start line')
                                    let line='';
                    
                                    for(let key in session){
                                        // Date
                                        if(isDate(session[key])){
                                            if(ind<=0){
                                            line = line + session[key];
                                            }
                                            line = line +',';
                                        } 
                                        // Empty array: searching for number of fields
                                        else if(Array.isArray(session[key]) &&session[key].length==0){
                                            const obj = ExperientialDB.schema.obj[key][0];
                                            if(obj){
                                                const numCommas = Object.keys(obj).length;
                                                for(let i = 0; i<numCommas;i++){
                                                    line =line +',';
                                                }
                                            }else{
                                                line = line +','
                                            }

                                        }
                                        // Array that is shorter than longest array on 3rd, just add commas
                                        else if(Array.isArray(session[key]) && ind > session[key].length -1 &&session[key].length>0){
                                            console.log('short array')
                                            const object = session[key][0];
                    
                                            for(let objKey in object){
                                                if(objKey==='_id'){
                    
                                                }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                                    const theObject= object[objKey]
                                                    for(let ob in theObject){
                                                        // line = line +theObject[ob];
                                                        line = line +','
                                                    }
                                                }else{
                                                console.log(objKey);
                                                // console.log(object[objKey]);
                                                // line = line + object[objKey];
                                                line = line +',';
                                                }
                                            }
                                        }
                                        // Array: will add session[key][ind][objKey]
                                        else if(Array.isArray(session[key]) &&session[key].length>0){
                                            // console.log('array')
                                            const object = session[key][ind]
                                            // console.log(object)
                                        
                                            for(let objKey in object){
                                                if(objKey==='_id'){
                    
                                                }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                                    const theObject= object[objKey]
                                                    for(let ob in theObject){
                                                        line = line +theObject[ob];
                                                        line = line +','
                                                    }
                                                }else{
                                                    console.log(object[objKey]);
                                                    line = line + object[objKey];
                                                    line = line +',';
                                                }
                                            
                                            }
                                            
                                            // if object
                    
                                            // if number
                                            // if array
                                        }
                                        // Not array, but past first line
                                        else if(!Array.isArray(session[key]) && ind > 0 && key !='_id'){
                                            // Literal on second lines
                                            if(typeof session[key] ==='object'){
                                                for(let objKey in session[key]){
                                                    line = line +','
                                                    console.log(session[key][objKey])
                                                }
                                            }else{
                                                console.log(session[key])
                                                line = line +',';
                                            }
                                    
                                        }
                    
                                        // Object ID, will just add comma
                                        else if(typeof session[key]==='object' && key =='_id'){
                                            console.log('id')
                                            
                                            line = line + session[key];
                                            line = line + ','
                    
                    
                                        }
                                        // Object, just add session[key][objKey]
                                        else if(typeof session[key] ==='object' && !Array.isArray(session[key]) && session[key]!==null){
                                            console.log('object')
                                            const object = session[key];
                                            for(let objKey in object){
                                                // console.log(objKey);
                                                // console.log(object[objKey]);
                                                line = line + object[objKey];
                                                line = line +',';
                                            }
                                        }
                                        // Literal, just add session[key]
                                        else{
                                            console.log('literal')
                                            line = line + session[key];
                                            line = line + ','
                    
                                        }
                                    }  
                    
                                    ind++;
                                    line = line + '\r\n';
                                    csv=csv+line;
                                }
                    
                                
                    
                            })
                    
                    /*         var fields = '_id,datetime,user_id,speeds.timestamp,speeds.typeOfInteraction,speeds.interaction,eventList.timestamp,eventList.typeOfInteraction,eventList.interaction\r\n'
                            var headers =fields// fields.join(',');
                            csv= headers + '\r\n';
                            console.log(csv);
                            var replacer = function(key, value) { return value === null ? '' : value } 
                    
                            
                            sessions.forEach(function(session, index){
                                var line1;
                                const firstSpeedJSON=(session.speeds[0]);
                                const firstEventJSON = (session.eventList[0]);
                                
                                line1 = session._id +','+session.datetime+','+ session.user_id+',' 
                                if(firstSpeedJSON){
                                    line1=line1+firstSpeedJSON.timestamp +',' + firstSpeedJSON.typeOfInteraction+','+ firstSpeedJSON.interaction+',';
                                    
                                }else{
                                    line1+=',,,'
                                }
                                if(firstEventJSON){
                                    line1=line1+firstEventJSON.timestamp+','+firstEventJSON.typeOfInteraction+','+firstEventJSON.interaction;
                    
                                }else{
                                    line1+=',,'
                                }
                                line1+='\r\n'
                                csv = csv+line1;
                                console.log(line1);
                                var speedAndInteractionLines;
                                //  speedsJSON.splice(0,1);
                                //  eventListsJSON.splice(0,1);
                                
                                let longerArrayLength=0;
                                if(session.speeds.length>session.eventList.length){
                                    longerArrayLength=session.speeds.length;
                                }else{
                                    longerArrayLength=session.eventList.length;
                                }
                                //  const numberOfFields= Object.keys(JSON.parse(sessions[0].eventLists[0])).length + Object.keys(JSON.parse(sessions[0].speeds[0])).length
                                //  +Object.keys(JSON.parse(sessions[0])).length - 2;
                                // console.log(sessions[0])
                                //  const numberOfFieldsNotArray = Object.keys(JSON.parse(sessions[0])).length - 2;
                                for(var row = 1;row<longerArrayLength;row++){
                                    const speedsRowJSON=(session.speeds[row]);
                                    const eventListRowJSON =(session.eventList[row]);
                    
                                    for(var col=0;col<3;col++){
                                            csv= csv+',';
                                    }
                                    if(speedsRowJSON){
                                        csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
                    
                                    }else{
                                        csv=csv+',,,'
                                    }
                                    if(eventListRowJSON){
                                        csv=csv+eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
                    
                                    }else{
                                        csv=csv+',,'
                                    }
                                    //  csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
                                    //  +eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
                    
                                    csv = csv+'\r\n';
                    
                                }
                        
                    
                        })*/
                        const date = Date.now()
                        fs.writeFile(`back-end/experiential-files/experiential-${date}.csv`,csv
                        ,function(err){
                            if(err){
                                return res.status(500).send(err);
                            }
                            return res.status(200).send('File created: ' +  `experiential-files/experiential-${date}.csv`)
                        });  
                    })
                }
            }else{
                ExperientialDB.find().lean().exec({},function(err, sessions){
                        
                    var csv='_id,collisions,settings.todo_style,'
                    +'speedEngine.gameMode,speedEngine.minSpeed,speedEngine.acceleration,speedEngine.maxSpeed,speedEngine.speed,speedEngine.deceleration,speedEngine.acc_acceleration,speedEngine.dcc_acceleration,speedEngine.friction,'+
                    'off_road.1,off_road.2,off_road.3,off_road.4,'+        
                    'dateTime,time_stamps.start_time,time_stamps.end_time,time_stamps.start_coor.x,time_stamps.start_coor.y,time_stamps.start_coor.z,time_stamp.end_coor.x,time_stamp.end_coor.y,time_stamp.end_coor.z,operation,'+
                    'NPCs.start_time,NPCs.NPC,NPCs.x,NPCs.y,NPCs.complete'+
                    'speed_report.start_time,speed_report.end_time,speed_report.speed,speed_report.instant_end_acceleration,'+
                    'input_aggregate.num_inputs,input_aggregate.max_time_without_input,input_aggregate.collisions,input_aggregate.collision_time,'+
                    'interactions.num_interations,interactions.completed_interations,'+
                    'todo_info.total_num_todo_items,todo_info.num_todo_completed'+'\r\n';
                    
                    sessions.forEach(function(session,index){
                        delete session.user_id;
            
                        let largestArraySize = 0;
            
                        let arrays=[session.NPCs,session.collisions, session.speed_report,session.time_stamps];
                        for(let i =0;i<arrays.length;i++){
                            if(arrays[i].length>largestArraySize){
                                largestArraySize=arrays[i].length;
                            }
                        }
                        let ind=0;
                        console.log(largestArraySize);
                        while(ind<largestArraySize){
                            console.log('start line')
                            let line='';
            
                            for(let key in session){
                                // Date
                                if(isDate(session[key])){
                                    if(ind<=0){
                                    line = line + session[key];
                                    }
                                    line = line +',';
                                } 
                                // Empty array: searching for number of fields
                                else if(Array.isArray(session[key]) &&session[key].length==0){
                                    const obj = ExperientialDB.schema.obj[key][0];
                                    if(obj){
                                        const numCommas = Object.keys(obj).length;
                                        for(let i = 0; i<numCommas;i++){
                                            line =line +',';
                                        }
                                    }else{
                                        line = line +','
                                    }

                                }
                                // Array that is shorter than longest array on 3rd, just add commas
                                else if(Array.isArray(session[key]) && ind > session[key].length -1 &&session[key].length>0){
                                    console.log('short array')
                                    const object = session[key][0];
            
                                    for(let objKey in object){
                                        if(objKey==='_id'){
            
                                        }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                            const theObject= object[objKey]
                                            for(let ob in theObject){
                                                // line = line +theObject[ob];
                                                line = line +','
                                            }
                                        }else{
                                        console.log(objKey);
                                        // console.log(object[objKey]);
                                        // line = line + object[objKey];
                                        line = line +',';
                                        }
                                    }
                                }
                                // Array: will add session[key][ind][objKey]
                                else if(Array.isArray(session[key]) &&session[key].length>0){
                                    // console.log('array')
                                    const object = session[key][ind]
                                    // console.log(object)
                                
                                    for(let objKey in object){
                                        if(objKey==='_id'){
            
                                        }else if(Object.keys(object[objKey]).length>0 && typeof object[objKey] ==='object'){
                                            const theObject= object[objKey]
                                            for(let ob in theObject){
                                                line = line +theObject[ob];
                                                line = line +','
                                            }
                                        }else{
                                            console.log(object[objKey]);
                                            line = line + object[objKey];
                                            line = line +',';
                                        }
                                    
                                    }
                                    
                                    // if object
            
                                    // if number
                                    // if array
                                }
                                // Not array, but past first line
                                else if(!Array.isArray(session[key]) && ind > 0 && key !='_id'){
                                    // Literal on second lines
                                    if(typeof session[key] ==='object'){
                                        for(let objKey in session[key]){
                                            line = line +','
                                            console.log(session[key][objKey])
                                        }
                                    }else{
                                        console.log(session[key])
                                        line = line +',';
                                    }
                            
                                }
            
                                // Object ID, will just add comma
                                else if(typeof session[key]==='object' && key =='_id'){
                                    console.log('id')
                                    
                                    line = line + session[key];
                                    line = line + ','
            
            
                                }
                                // Object, just add session[key][objKey]
                                else if(typeof session[key] ==='object' && !Array.isArray(session[key]) && session[key]!==null){
                                    console.log('object')
                                    const object = session[key];
                                    for(let objKey in object){
                                        // console.log(objKey);
                                        // console.log(object[objKey]);
                                        line = line + object[objKey];
                                        line = line +',';
                                    }
                                }
                                // Literal, just add session[key]
                                else{
                                    console.log('literal')
                                    line = line + session[key];
                                    line = line + ','
            
                                }
                            }  
            
                            ind++;
                            line = line + '\r\n';
                            csv=csv+line;
                        }
            
                        
            
                    })
            
            /*         var fields = '_id,datetime,user_id,speeds.timestamp,speeds.typeOfInteraction,speeds.interaction,eventList.timestamp,eventList.typeOfInteraction,eventList.interaction\r\n'
                    var headers =fields// fields.join(',');
                    csv= headers + '\r\n';
                    console.log(csv);
                    var replacer = function(key, value) { return value === null ? '' : value } 
            
                    
                    sessions.forEach(function(session, index){
                        var line1;
                        const firstSpeedJSON=(session.speeds[0]);
                        const firstEventJSON = (session.eventList[0]);
                        
                        line1 = session._id +','+session.datetime+','+ session.user_id+',' 
                        if(firstSpeedJSON){
                            line1=line1+firstSpeedJSON.timestamp +',' + firstSpeedJSON.typeOfInteraction+','+ firstSpeedJSON.interaction+',';
                            
                        }else{
                            line1+=',,,'
                        }
                        if(firstEventJSON){
                            line1=line1+firstEventJSON.timestamp+','+firstEventJSON.typeOfInteraction+','+firstEventJSON.interaction;
            
                        }else{
                            line1+=',,'
                        }
                        line1+='\r\n'
                        csv = csv+line1;
                        console.log(line1);
                        var speedAndInteractionLines;
                        //  speedsJSON.splice(0,1);
                        //  eventListsJSON.splice(0,1);
                        
                        let longerArrayLength=0;
                        if(session.speeds.length>session.eventList.length){
                            longerArrayLength=session.speeds.length;
                        }else{
                            longerArrayLength=session.eventList.length;
                        }
                        //  const numberOfFields= Object.keys(JSON.parse(sessions[0].eventLists[0])).length + Object.keys(JSON.parse(sessions[0].speeds[0])).length
                        //  +Object.keys(JSON.parse(sessions[0])).length - 2;
                        // console.log(sessions[0])
                        //  const numberOfFieldsNotArray = Object.keys(JSON.parse(sessions[0])).length - 2;
                        for(var row = 1;row<longerArrayLength;row++){
                            const speedsRowJSON=(session.speeds[row]);
                            const eventListRowJSON =(session.eventList[row]);
            
                            for(var col=0;col<3;col++){
                                    csv= csv+',';
                            }
                            if(speedsRowJSON){
                                csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
            
                            }else{
                                csv=csv+',,,'
                            }
                            if(eventListRowJSON){
                                csv=csv+eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
            
                            }else{
                                csv=csv+',,'
                            }
                            //  csv=csv + speedsRowJSON.timestamp+','+speedsRowJSON.typeOfInteraction+','+speedsRowJSON.interaction+','
                            //  +eventListRowJSON.timestamp+','+eventListRowJSON.typeOfInteraction+','+eventListRowJSON.interaction;
            
                            csv = csv+'\r\n';
            
                        }
                
            
                })*/
                const date = Date.now()
                fs.writeFile(`back-end/experiential-files/experiential-${date}.csv`,csv
                ,function(err){
                    if(err){
                        return res.status(500).send(err);
                    }
                    return res.status(200).send('File created: ' +  `experiential-files/experiential-${date}.csv`)
                });  
            })
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }


})
module.exports = router;