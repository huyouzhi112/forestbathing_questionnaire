const fs = require('fs');
const { AsyncParser } = require('json2csv');
const { Transform } = require('json2csv');
const { Readable } = require('stream');
const csv = require('fast-csv')
const { fork } = require('child_process');

// Returns if value is a date object
function isDate(value) {
    return value instanceof Date;
}
const cognitiveCentivizerFields=[{
    _id:'_id',
    group_ids:'group_ids',
    user_id:'user_id',
    affiliation_id:'affiliation_id',
    activity:'activity',
    datetime:'datetime',
    moleType:'interactions.moleType',
    responseTime:'interactions.responseTime',
    hitType:'interactions.hitType',
    hitProb:'interactions.hitProb',
    ruleSwitch:'interactions.ruleSwitch',
    waitTime:'interactions.waitTime'

}]
const cognitiveCentivizerArrayKeys = 'interactions'
const cognitiveCentivizerNonArrayKeys = ['_id', 'user_id', 'group_ids', 'gameID','interactions.moleType','interactions.responseTime','interactions.hitType','interactions.hitProb','interactions.ruleSwitch','interactions.waitTime']

exports.excel = function (req, res, DB, name) {
    fs.readdir(`back-end/${name}-files`, (error, entries) => {
        const timeToUpdate = process.env.TIME_TO_UPDATE_EXCEL;//Math.pow(8.64,7)
        if (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
            // console.log(entries); // ["file1.js", "file2.js"]
        }
        console.log(entries.length)
        if (entries.length >= 1 || !entries) {
            let dateMostRecent = entries[entries.length - 1].split("-")[1].split(".")[0]
            // // Updates every day
            if (Date.now() - dateMostRecent < timeToUpdate) {
                return res.status(200).send(`${process.env.domain}back-end/${name}-files/${name}-${dateMostRecent}.csv`);
            } else {
                createExcel(req, res, DB, name);
            }
        }
        else {
            createExcel(req, res, DB, name);
        }
    });
}
const workingcreateExcel =  async function (req, res, DB, name) {
    // output stream
    const outputPath = `back-end/${name}-files/${name}-${1563821053876}.csv`;
    const output = fs.createWriteStream(outputPath, { encoding: 'utf8' ,flags:'a'});
    fields = cognitiveCentivizerFields;
    arrayKeys = cognitiveCentivizerArrayKeys;
    nonArrayKeys= cognitiveCentivizerNonArrayKeys;
    const startTime = Date.now();
    //input
    console.log('array',arrayKeys)
    const input = DB.find().lean().cursor();
    input.on('data',function(session){
        console.log('delay', Date.now()-startTime)
        // console.log('got data',session);
        let rows ='';
        session[arrayKeys].forEach((interact) => {
            // STATIC
            let rowObj=[]
            let rowString='';
            nonArrayKeys.forEach((key)=>{
                rowObj[key]=session[key]
                rowString+=session[key] + ','
            })
            // ARRAY
            for(let key in interact){
                if(key=='_id'){
                }else{
                    rowObj[key]=interact[key];
                    rowString+=interact[key]+','
                }
            }
            rowString+='\r\n'
            rows+= rowString

            // console.log(rowObj)
            // csv.writeToString(rowObj).then(data => console.log(data));

            // csv.writeToStream(process.stdout,rowObj)

            // return JSON.stringify(rowObj)
        })
        
        output.write(rows,function(err){
                console.log('write', Date.now()-startTime)

                if(err){
                    console.log(err);

                }
            })
    })
    input.on('close',function(){
        return res.status(200).send("DONE!")
    })

    // csv.writeToString(fields).then(data => console.log(data));

    // csv.writeToStream(process.stdout,fields)


    // input stream
    /* const input =await DB.find().lean()//.cursor();
    input.forEach((o)=>JSON.stringify(o))
    // output stream
    const outputPath = `back-end/${name}-files/${name}-${Date.now()}.csv`;
    const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
    //format
    // const format =csv.format()
    // pipe
    csv.write(input).pipe(output);
    return res.status(200).send('ok')  */
    // Read DB stream
   /*  const input = new Readable({ objectMode: true });
    input._read = () => { };

    const objectEmitter = DB.find().lean().cursor();
    // input.on('error', function (err) {
    //     console.error(err)
    //   })
    objectEmitter.on('data', function (doc) {
        input.push(doc);
        // console.log(doc);
        // doc = JSON.stringify(doc);
        // console.log(doc)
    })
    objectEmitter.on('error', (error) => {
        console.log('error', error)
    });
    objectEmitter.on('close', (error) => {
        input.push(null)
    });
    // Transform stream
    const outputPath = `back-end/${name}-files/${name}-${Date.now()}.csv`;
    const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
    const opts = { fields,unwind: arrayKeys}
    const transformOpts = { highWaterMark: 8192,  objectMode: true };
    new Transform()
    const json2csv = new Transform(opts, transformOpts);
    const processor = input.pipe(json2csv).pipe(output); */
     // Read DB stream
    const input = DB.find().lean().cursor();
    // input.on('error', function (err) {
    //     console.error(err)
    //   })
    input.on('data', function (doc) {
        // console.log(doc);
        // doc = JSON.stringify(doc);
        // console.log(doc)
    })
    // Transform stream
    const outputPath =`back-end/${name}-files/${name}-${Date.now()}.csv`;
    const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
    const opts = {fields, unwind: arrayKeys}
    const transformOpts = { highWaterMark: 8192,objectMode:true  };
    const json2csv = new Transform( opts,transformOpts);
    const processor = input.pipe(json2csv).pipe(output); 
    // processor
    // .on('data', chunk => (chunk = chunk.toString()))
    // asyncParser.fromInput(input).toOutput(output).promise()
    // .then(csv => {
    //     console.log(csv)
    //     return res.status(200).send(process.env.domain+outputPath); //Return output path to get as a static file
    // })
    // .catch(error =>{
    //     return res.status(500).json({
    //         success: false,
    //         error: error.message
    //     });
    // });;

    // Write to file stream
    /*     DB.find().lean().exec(function(error, data){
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
            // .on('end', () => {}/* console.log(csv))
            // .on('error', err => {}/* console.error(err) );
            
            // // You can also listen for events on the conversion and see how the header or the lines are coming out.
            // asyncParser.transform
            // .on('header', header =>{} /* console.log(header) )
            // .on('line', line =>{}/* console.log(line) )
            // .on('error', err =>{} /* console.log(err) );
            
            asyncParser.input.push(data); // DATA FROM THE DATABASE
            asyncParser.input.push(null); 
        
        
    
            
            // Writing to file.csv
            asyncParser./*fromInput(input).toOutput(output).promise()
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
        }) */
}

const createExcel =  function (req, res, DB, name) {
    const cognitiveCentivizerFields=[{
        _id:'_id',
        group_ids:'group_ids',
        user_id:'user_id',
        affiliation_id:'affiliation_id',
        activity:'activity',
        datetime:'datetime',
        moleType:'interactions.moleType',
        responseTime:'interactions.responseTime',
        hitType:'interactions.hitType',
        hitProb:'interactions.hitProb',
        ruleSwitch:'interactions.ruleSwitch',
        waitTime:'interactions.waitTime'
    
    }]
    const cognitiveCentivizerArrayKeys = 'interactions'
    const cognitiveCentivizerNonArrayKeys = ['_id', 'user_id', 'group_ids', 'gameID','interactions.moleType','interactions.responseTime','interactions.hitType','interactions.hitProb','interactions.ruleSwitch','interactions.waitTime']
    fields = cognitiveCentivizerFields;
    arrayKeys = cognitiveCentivizerArrayKeys;
    nonArrayKeys= cognitiveCentivizerNonArrayKeys;
    const startTime = Date.now()

    // console.log('start', startTime-Date.now())

    // console.log(DB.modelName);
    // const data = await CogCenDB.find()
    const input = DB.find().select('-__v').lean().cursor(/* {transform: JSON.stringify,objectMode:true} */ );
    input.on('data',function(session){
        child.send(session)
        // JSON.stringify(session);
        // console.log(session+'\r\n');
    })
    input.on('close',function(){
        child.send('end')
    })
    // input.pipe(process.stdout)
    // const child = spawn('wc');
    /* const child = spawn(process.execPath,['./back-end/controllers/transform.js','child'] ,
    {
        // stdio, stdout, stderr, other channel (pipe channel)
        stdio:[null,null,'inherit','pipe']
    } ); */
    const child = fork('back-end/controllers/transform.js');
    // child.send(name);
    // child.on('message', rows => {
    //     console.log('rows',rows)
    //     // csv.format({headers:[]})
    //     console.log('begin csv writing', Date.now()-startTime)

    // //   res.end(`Sum is ${sum}`);
    // });
     //input.pipe(child.stdin);
    // child.stdout.pipe(process.stdout); 
    // let net = require('net')
    // let pipe = new net.Socket({fd:3});
    // pipe.write('killme')
    // child.stdio[3].on('data',function(data){
    //     console.log(data.toString());
    //     // if(data.toString()==='killme'){
    //     //     console.log('RIP')
    //     //     child.kill();
    //     // }
    //     // else if(data.toString()==='its kko'){
    //     //     console.log("Its kkko")
    //     // }
    // })

    // process.stdout.pipe(child.stdin)
    // for await (const data of child.stdout) {
    //     console.log(`stdout from the child: ${data}`);
    //   };
    // transform(data);
    // console.log('get data',Date.now()-startTime);
    // const rows=fields
   

    // await asyncHelper(data,rows,arrayKeys,nonArrayKeys);

    

}
const kkcreateExcel = async function (req, res, DB, name) {
    const cognitiveCentivizerFields=[{
        _id:'_id',
        group_ids:'group_ids',
        user_id:'user_id',
        affiliation_id:'affiliation_id',
        activity:'activity',
        datetime:'datetime',
        moleType:'interactions.moleType',
        responseTime:'interactions.responseTime',
        hitType:'interactions.hitType',
        hitProb:'interactions.hitProb',
        ruleSwitch:'interactions.ruleSwitch',
        waitTime:'interactions.waitTime'
    
    }]
    const cognitiveCentivizerArrayKeys = 'interactions'
    const cognitiveCentivizerNonArrayKeys = ['_id', 'user_id', 'group_ids', 'gameID','interactions.moleType','interactions.responseTime','interactions.hitType','interactions.hitProb','interactions.ruleSwitch','interactions.waitTime']
    fields = cognitiveCentivizerFields;
    arrayKeys = cognitiveCentivizerArrayKeys;
    nonArrayKeys= cognitiveCentivizerNonArrayKeys;
    const startTime = Date.now()

    console.log('start', startTime-Date.now())

    console.log(DB.modelName);
    const data = await DB.find()
    const rows=fields
    data.forEach((sessionData)=>{
        console.log(sessionData);
        sessionData[arrayKeys].forEach((interact) => {
            // STATIC
            let rowObj={
                // _id:sessionData._id
                // datetime: sessionData.datetime,
                // gameID:sessionData.gameID
            }
            nonArrayKeys.forEach((key)=>{
                rowObj[key]=sessionData[key]
            })
            // ARRAY
            for(let key in interact){
                if(key=='_id'){

                }else{
                    rowObj[key]=interact[key];

                }
            }
            rows.push(rowObj)

        })
    })
    csv.writeToPath((__dirname+ `/tmp.csv`), rows)
        .on('error', err => console.error(err))
        .on('finish', () =>{
            console.log('Done writing.', Date.now()-startTime)
            return res.status(200).send('Done Writing') 
        });
    console.log('get data',Date.now()-startTime);
    // const rows=fields
    console.log(nonArrayKeys);
   
    // await asyncHelper(data,rows,arrayKeys,nonArrayKeys);

    

}
const farcreateExcel=async function(req,res,DB,name){
    for(let i =0;i<100;i++){
        for(let j=0;j<100;j++){
            console.log(i,j);
        }
    }
    return res.status(200).send('Success')
}
