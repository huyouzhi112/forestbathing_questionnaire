"use strict";

const fs = require('fs');
const { fork } = require('child_process');


exports.excel = function (req, res, DB, name,userid) {
    if(userid){
        createExcel(req, res, DB, name,userid);
    }else{
        fs.readdir(`back-end/${name}-files`, (error, entries) => {
            const timeToUpdate = process.env.TIME_TO_UPDATE_EXCEL;//Math.pow(8.64,7)
            if (error) {
                console.log('got an error')
                return res.status(500).json({
                    success: false,
                    message: error.message
                });
                // console.log(entries); // ["file1.js", "file2.js"]
            }
            console.log(entries.length)
            if (entries.length >= 1 || !entries) {
                let dateMostRecent = entries[entries.length - 1].split("-")[1].split(".")[0]
                // // Updates every day
                if (Date.now() - dateMostRecent < timeToUpdate) {
                    console.log('within recent')
                    return res.status(200).send(`${process.env.DOMAIN}back-end/${name}-files/${name}-${dateMostRecent}.csv`);
                } else {
                    createExcel(req, res, DB, name);
                }
            }
            else {
                createExcel(req, res, DB, name);
            }
        });
    }

}
const createExcel =  function (req, res, DB, name,userid) {
    let input;
    if(userid){
        input = DB.find({guest_id:userid}).select('-__v').lean().cursor();
    }else{
        if(name == 'cognitivefriday'){
            input = DB.find().sort({guest_id:1}).select('-__v').lean().cursor();

        }else if(name =='cognitivefmri'){
            input = DB.find({studyName:"With Triggers"}).sort({participantName:1}).collation({locale: "en_US", numericOrdering: true})
            .select('-__v').lean().cursor();

        }else if(name =='agewell'){
            input = DB.find({studyName:"AGEWELL"}).sort({participantName:1}).collation({locale: "en_US", numericOrdering: true})
            .select('-__v').lean().cursor();

        }else if(name =='idadults'){
            input = DB.find({studyName:"ID-adults"}).sort({participantName:1}).collation({locale: "en_US", numericOrdering: true})
            .select('-__v').lean().cursor();

        }else if(name =='validationuwo'){
            input = DB.find({studyName:"Validation-UWO"}).sort({participantName:1}).collation({locale: "en_US", numericOrdering: true})
            .select('-__v').lean().cursor();

        }else if(name =='chinarural'){
            input = DB.find({gameVersion:"ChinaRural"}).select('-__v').lean().cursor();

        }else if(name =='japan'){
            input = DB.find({gameVersion:"Japan"}).select('-__v').lean().cursor();

        }else if(name =='forJapan'){
            input = DB.find({gameVersion:"forJapan"}).select('-__v').lean().cursor();

        }
        else if(name =='psy100'){
            input = DB.find({gameVersion:"psy100"}).select('-__v').lean().cursor();

        }else{
            input = DB.find().select('-__v').lean().cursor();

        }

    }
    input.on('data',function(session){
        child.send(session)
    })
    input.on('close',function(){
        child.send('end')
    })
    const child = fork('back-end/controllers/transform.js',[name,userid]);
    child.on('exit',function(){
        console.log('child exited!')
    })
    child.on('message',function(data){
        if(data.newFile){
            console.log(data.newFile)
            return res.status(200).json({urlForData:data.newFile});
        }
        if(data.toString()=='killme'){
            console.log('child is killed')
            child.kill();
        }
    })
}
