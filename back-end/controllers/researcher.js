const fs = require('fs');
const { AsyncParser } = require('json2csv');

// Returns if value is a date object
function isDate (value) {
    return value instanceof Date;
}

exports.excel=function(req,res,DB,name,fields,arrayKeys){
    fs.readdir(`back-end/${name}-files`, (error, entries) => {
        const timeToUpdate=process.env.TIME_TO_UPDATE_EXCEL;//Math.pow(8.64,7)
        if (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
            // console.log(entries); // ["file1.js", "file2.js"]
        }
        console.log(entries.length)
        if(entries.length>=1||!entries){
            let dateMostRecent=entries[entries.length-1].split("-")[1].split(".")[0]
            // // Updates every day
            if(Date.now()-dateMostRecent<timeToUpdate){
                return res.status(200).send(`${process.env.domain}back-end/${name}-files/${name}-${dateMostRecent}.csv`);
            }else{
                createExcel(req,res,DB,name,fields,arrayKeys);
            }
        }
        else{
            createExcel(req,res,DB,name,fields,arrayKeys);
        }
    });
}
const old = function(req,res,DB,name, fields,arrayKeys){
    if(req.userData.user_type==='Researcher' || req.userData.user_type==='System'){

        fs.readdir(`back-end/${name}-files`, (err, entries) => {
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
                    return res.status(200).send(`${name}-files/${name}-${dateMostRecent}.csv`);
                }else{
                    
                    DB.find().select('-__v').lean().exec({},function(err, sessions){
                        /* let first = sessions[0];
                        // get fields
                        fields = '';
                        for(let key in first){
                            if(Array.isArray(first[key])){
                                const obj = first[key][0];
                                for(let inKey in obj ){
                                    field = fields + key+'.'+inKey + ',';
                                }
                            }
                            else if(typeof first[key]==='object'){
                                const obj = first[key];
                                for(let inKey in obj ){
                                    field = fields + key+'.'+inKey + ',';
                                }
                            }else{
                                fields = fields +  key+','
                            }
                        }
                        fields = fields.substring(0,fields.length -1);
                        fields = fields + '\r\n';
                        csv = fields */
                        // let fields = Object.keys(sessions[0])
                        // // console.log(sessions[0].speeds);
                        // console.log(sessions[0])
                        // fields.push(Object.keys((sessions[0].speeds[0])))
                        // fields.push(Object.keys((sessions[0].eventList[0])))
                        // fields.splice(fields.indexOf('__v'),1);
                        // fields.splice(fields.indexOf('eventList'),1);
                        // fields.splice(fields.indexOf('activity'),1);
            
                        // fields.splice(fields.indexOf('speeds'),1);
                        // let fields = '_id,speeds.timestamp,speeds.typeOfInteraction,speeds.interaction,eventList.timestamp,eventList.typeOfInteraction,eventList.interaction,datetime\r\n'
                        let headers =fields// fields.join(',');
                        csv= headers + '\r\n';
                        // console.log(csv);
                        let replacer = function(key, value) { return value === null ? '' : value } 
            
                        sessions.forEach(function(session,index){

                            console.log('new session')
                            console.log(session)
                            // delete session.user_id;
                
                            let largestArraySize = 0;
                            let arrays=[];
                            // console.log(arrayKeys)
                            // console.log(session.speeds)
                            // console.log(arrayKeys.length)
                            for(let i=0;i<arrayKeys.length;i++){
                                arrays.push(session[arrayKeys[i]]);
                            }
                            // console.log('arrays',arrays)
                            // let arrays=[session.speeds,session.eventList];
                            const numberOfArrays=arrays.length;
                            for(let i =0;i<numberOfArrays;i++){
                                if(arrays[i].length>largestArraySize){
                                    largestArraySize=arrays[i].length;
                                }
                            }
                            let ind=0;
                            // console.log(largestArraySize);
                            while(ind<largestArraySize){
                                console.log('start line')
                                let line='';
                
                                for(let key in session){
                                    // Date
                                    if(isDate(session[key])){
                                        console.log('date')
                                        if(ind<=0){
                                            line = line + session[key];
                                        }
                                        line = line +',';
                                    }
                                    // Empty array: searching for number of fields
                                    else if(Array.isArray(session[key]) &&session[key].length==0){
                                        console.log('empty array')
                                        // console.log(DB.schema.obj[key][0]) /// for collisions which schema is empty, will error out
                                        
                                        //Empty Object ID array should be just one comma, otherwise will put in two
                                        if(key==='group_ids'){
                                            console.log('empty array, group_id')
                                            line=line+',';
                                        }
                                        else if( DB.schema.obj[key][0]){
                                            const obj = DB.schema.obj[key][0];
                                            // console.log(key,obj);
                                            const numCommas = Object.keys(obj).length;
                                            // console.log(key,Object.keys(obj),numCommas)
    
                                            // console.log('hi',numCommas)
                                            if(numCommas>0){
                                                for(let i = 0; i<numCommas;i++){
                                                    line =line +',';
                                                }
                                            }else{
                                                line = line+','
                                            }
                                        }else{
                                            line = line+','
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
                                            // console.log(objKey);
                                            // console.log(object[objKey]);
                                            // line = line + object[objKey];
                                            line = line +',';
                                            }
                                        }
                                    }
                                    // Array: will add session[key][ind][objKey]
                                    else if(Array.isArray(session[key]) &&session[key].length>0){
                                        console.log('array')
                                        const object = session[key][ind]
                                        // console.log(object)
                                    
                                        for(let objKey in object){
                                            console.log(objKey);
                                            if(objKey==='_id'){
                
                                            }   // Object ID, will just add comma
                                            else if(typeof object[objKey]==='object' && key =='group_ids'){
                                                // console.log('id')
                                                
                                                line = line + session[key];
                                                line = line + ','
                        
                        
                                            }else if(typeof object[objKey] ==='object'&& object[objKey]==null ){

                                                line = line  +','
                                            }else if(typeof object[objKey] ==='object'&&Object.keys(object[objKey]).length>0 ){
                                                const theObject= object[objKey]
                                                for(let ob in theObject){
                                                    line = line +theObject[ob];
                                                    line = line +','
                                                }
                                            }else{
                                                // console.log(object[objKey]);
                                                line = line + object[objKey];
                                                line = line +',';
                                            }
                                           
                                        }
                                        
                                        // if object
                
                                        // if number
                                        // if array
                                    }
                                    // Not array, but past first line
                                    else if((key !='_id'&&key!='user_id'&&key!='affiliation_id'&&key!='datetime')&&!Array.isArray(session[key]) && ind > 0){
                                        console.log('not array')
                                        // Literal on second lines
                                        if(typeof session[key] ==='object'){
                                            for(let objKey in session[key]){
                                                line = line +','
                                                // console.log(session[key][objKey])
                                            }
                                        }else{
                                            // console.log(session[key])
                                            line = line +',';
                                        }
                                   
                                    }
                                    // Object ID, will just add comma past first line
                                    else if(typeof session[key]==='object' && (key =='_id'||key =='user_id'||key =='affiliation_id' ||key =='datetime')&&ind>0){
                                        // console.log('id')
                                        console.log("comma object_id");
                                        line = line + ','
                
                
                                    }
                                    // Object ID, will just add comma
                                    else if(typeof session[key]==='object' && (key =='_id'||key =='user_id'||key =='affiliation_id')){
                                        // console.log('id')
                                        console.log(key);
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
                            let line1;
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
                             let speedAndInteractionLines;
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
                             for(let row = 1;row<longerArrayLength;row++){
                                const speedsRowJSON=(session.speeds[row]);
                                const eventListRowJSON =(session.eventList[row]);
            
                                 for(let col=0;col<3;col++){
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
                    //         let dataObject;
                    //         try {
                    //             dataObject=JSON.parse(session.data);
                    //         }catch(err){
                    //             // dataObject;
                    //         }
                    //         // console.log(dataObject);
                    //         for(let key in dataObject){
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
                        // let json = sessions
                        // let fields = Object.keys(json[0])
                        // fields.splice(fields.indexOf('__v'),1);
                        // console.log(fields);
                        // let replacer = function(key, value) { return value === null ? '' : value } 
                        // let csv = json.map(function(row){
                        // return fields.map(function(fieldName){
                        //     return JSON.stringify(row[fieldName], replacer)
            
                    
                        // }).join(',')
                        // })
                        // csv.unshift(fields.join(',')) // add header column
            
            
                        // console.log(csv)
                   
                    })*/ 
                    const date = Date.now()
                    fs.writeFile(`back-end/${name}-files/${name}-${date}.csv`,csv
                    ,function(err){
                        if(err){
                            return res.status(500).send(err);
                        }
                        return res.status(200).send('File created: ' +  `${name}-files/${name}-${date}.csv`)
                    }); 
                    })
                }
            }else{
                DB.find().lean().exec({},function(err, sessions){
                    // let fields = Object.keys(sessions[0])
                    // // console.log(sessions[0].speeds);
                    // console.log(sessions[0])
                    // fields.push(Object.keys((sessions[0].speeds[0])))
                    // fields.push(Object.keys((sessions[0].eventList[0])))
                    // fields.splice(fields.indexOf('__v'),1);
                    // fields.splice(fields.indexOf('eventList'),1);
                    // fields.splice(fields.indexOf('activity'),1);
        
                    // fields.splice(fields.indexOf('speeds'),1);
                    // let fields = '_id,speeds.timestamp,speeds.typeOfInteraction,speeds.interaction,eventList.timestamp,eventList.typeOfInteraction,eventList.interaction,datetime\r\n'
                    let headers =fields// fields.join(',');
                    csv= headers + '\r\n';
                    console.log(csv);
                    let replacer = function(key, value) { return value === null ? '' : value } 
        
                    sessions.forEach(function(session,index){
                        let isDone=false;
                        // delete session.user_id;
                        let arrays=[];
                        let largestArraySize = 0;
                        for(let key in arrayKeys){
                            arrays.push(session[key]);
                        }
                        // let array/*  */s=[session.speeds,session.eventList];
                        // const numberOfArrays=2;
                        for(let i =0;i<arrayKeys.length;i++){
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
                                    const obj = DB.schema.obj[key][0];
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
                        let line1;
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
                         let speedAndInteractionLines;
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
                         for(let row = 1;row<longerArrayLength;row++){
                            const speedsRowJSON=(session.speeds[row]);
                            const eventListRowJSON =(session.eventList[row]);
        
                             for(let col=0;col<3;col++){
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
                //         let dataObject;
                //         try {
                //             dataObject=JSON.parse(session.data);
                //         }catch(err){
                //             // dataObject;
                //         }
                //         // console.log(dataObject);
                //         for(let key in dataObject){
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
                    // let json = sessions
                    // let fields = Object.keys(json[0])
                    // fields.splice(fields.indexOf('__v'),1);
                    // console.log(fields);
                    // let replacer = function(key, value) { return value === null ? '' : value } 
                    // let csv = json.map(function(row){
                    // return fields.map(function(fieldName){
                    //     return JSON.stringify(row[fieldName], replacer)
        
                
                    // }).join(',')
                    // })
                    // csv.unshift(fields.join(',')) // add header column
        
        
                    // console.log(csv)
               
                })*/ 
                const date = Date.now()
                fs.writeFile(`back-end/${name}-files/${name}-${date}.csv`,csv
                ,function(err){
                    if(err){
                        return res.status(500).send(err);
                    }
                    return res.status(200).send('File created: ' +  `${name}-files/${name}-${date}.csv`)
                }); 
                })
            }
        })

    }else{
        return res.status(401).send("Unauthorized");
    }
}


const createExcel = function(req,res,DB, name,fields,arrayKeys){
    DB.find(/* {datetime: {$gte: startDate, $lte: endDate}} */).lean().exec({},function(error, data){
        // console.log(data);
        if(error){
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
        if(!data){
            return res.status(404).send('Unable to fetch resident information')
        }
        data=JSON.stringify(data) //Stringify data
        // const fields =
        const opts = { fields };
        const transformOpts = { fields,highWaterMark: 8192 , unwind: arrayKeys };
        
        const asyncParser = new AsyncParser(transformOpts);
        
        // const input = createReadStream('file.csv', { encoding: 'utf8' });
        const outputPath =`back-end/${name}-files/${name}-${Date.now()}.csv`;
        const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
        let csv = '';
        asyncParser.processor
        .on('data', chunk => (csv += chunk.toString()))
        .on('end', () => {}/* console.log(csv) */)
        .on('error', err => {}/* console.error(err) */);
        
        // You can also listen for events on the conversion and see how the header or the lines are coming out.
        asyncParser.transform
        .on('header', header =>{} /* console.log(header) */)
        .on('line', line =>{} /* console.log(line) */)
        .on('error', err =>{} /* console.log(err) */);
        
        asyncParser.input.push(data); // DATA FROM THE DATABASE
        asyncParser.input.push(null); 
    
    

        
        // Writing to file.csv
        asyncParser./*fromInput(input).*/toOutput(output).promise()
        .then(csv => {
            console.log(csv)
            return res.status(200).send(process.env.domain+outputPath); //Return output path to get as a static file
        })
        .catch(error =>{
            return res.status(500).json({
                success: false,
                error: error.message
            });
        });;
    })
}
// sessions indexed by datetime
// return excel of all sessions > last excel datetime
// if more than 1000 sessions.... will be slow, thus use
// if(newNumberOfSessions>0){
//     createExcelForNewSessions();
// }