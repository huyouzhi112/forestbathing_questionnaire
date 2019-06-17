const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const jwt = require("jsonwebtoken");
const fs = require('fs');

const { AsyncParser } = require('json2csv');
var SessionDB = require('../models/cognitivecentivizer');
var ResidentDB = require('../models/user_models/resident');

// Helper function
const helper = require('../functions/helper');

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

function flatten(object, addToList, prefix) {
    Object.keys(object).map(key => {
        if (object[key] === null) {
            addToList[prefix + key] = "";
        } else if (object[key] instanceof Array) {
            // addToList[prefix + key] = listToFlatString(object[key]);
            for (i in object[key]) {
                flatten(object[key][i], addToList, prefix + key + "." + i)
            }
        } else if (typeof object[key] == 'object' && !object[key].toLocaleDateString) {
            flatten(object[key], addToList, prefix + key + '.');
        } else {
            addToList[prefix + key] = object[key];
        }
    });
    return addToList;
 }

router.get('/resident_data/all',checkAuth,function(req,res){
        SessionDB.find().lean().exec({},function(err, sessions){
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
            let sessionFlatten = [];
            i = 1;
            sessions.forEach(session => {
                flatten(session, sessionFlatten, i + '.');
                i++;
            });

            console.log(Object.keys(sessions[sessions.length-1]));
            var json = sessions
            var fields = Object.keys(json[0])
            fields.splice(fields.indexOf('__v'),1);
            console.log(fields);
            var replacer = function(key, value) { return value === null ? '' : value } 
            var csv = json.map(function(row){
            return fields.map(function(fieldName){
                return JSON.stringify(row[fieldName], replacer)

        
            }).join(',')
            })
            csv.unshift(fields.join(',')) // add header column
            fs.writeFile('back-end/files/file-${dateMostRecent}.csv',csv.join('\r\n')
            ,function(err){
                if(err){
                    return res.status(500).send(err);
                }
                return res.status(200).send('File created: ' +  'back-end/files/file-${dateMostRecent}.csv')
            }); 

            // console.log(csv)
        })
        // var json = 
        //     {
        //         timestamp:Date.now(),
        //         hits:[
                    
        //             {type:"Fiat", model:"500", color:"white"},
                    
                
                    
        //             {type:"Fiat", model:"500", color:"white"},
                    
                
                    
        //             {type:"Fiat", model:"500", color:"white"}
                    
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
module.exports = router;