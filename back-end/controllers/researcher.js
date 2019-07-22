const fs = require('fs');
const { AsyncParser } = require('json2csv');
const { Transform } = require('json2csv');
const { Readable } = require('stream');
const csv = require('fast-csv')
// Returns if value is a date object
function isDate(value) {
    return value instanceof Date;
}

exports.excel = function (req, res, DB, name, fields, arrayKeys) {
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
                createExcel(req, res, DB, name, fields, arrayKeys);
            }
        }
        else {
            createExcel(req, res, DB, name, fields, arrayKeys);
        }
    });
}


const createExcel = async function (req, res, DB, name, fields, arrayKeys) {
    // const rows = [
    //     { A:'a', B:'b' },
    //     { A:'a1', B:'b1' },
    //     { A:'a2', B:'b2' },
    // ];
    // for(let i = 0; i < 10;i++){
    //     rows.push({A:'ofdskajofkdsa',B:'saokfjsadofj',C:'sadfokdsajf',D:'dsafosafoksafosa',E:'fdsaokdksa'})
    // }
    const startTime = Date.now()
    console.log('start', startTime-Date.now())
    const rows=[]
    const sessionData = {
        datetime: Date.now(),
        gameID: 1,
        interactions: [
            {
                moleType: 'a',
                responseTime: 1,
                hitType: 'a',
                ruleSwitch: 1,
                holeProb: 1,
                waitTime: 1
            },
            {
                moleType: 'b',
                responseTime: 2,
                hitType: 'b',
                ruleSwitch: 2,
                // holeProb: 2,
                waitTime: 2
            },
            {
                moleType: 'c',
                responseTime: 3,
                hitType: 'c',
                // ruleSwitch: 3,
                holeProb: 3,
                waitTime: 3
            }
        ]
    }
    const staticData={
        datetime:sessionData.datetime,
        gameID:sessionData.gameID
    }
    sessionData.interactions.forEach((interact) => {
        rows.push(
            {
                datetime: staticData.datetime,
                gameID:staticData.gameID,
                moleType: interact.moleType,
                responseTime: interact.responseTime,
                hitType: interact.hitType,
                ruleSwitch: interact.ruleSwitch,
                holeProb: interact.holeProb,
                waitTime: interact.waitTime
            }
        )
    })
    console.log('begin csv writing', Date.now()-startTime)
    // for (let i = 0; i < 2; i++) {
    //     sessionData.interactions.push({
    //         moleType: 'b',
    //         responseTime: 2,
    //         hitType: 'b',
    //         ruleSwitch: 2,
    //         holeProb: 2,
    //         waitTime: 2
    //     })
    // }
    try{
        csv.writeToPath((__dirname+ `/tmp.csv`), rows)
        .on('error', err => console.error(err))
        .on('finish', () =>{
            console.log('Done writing.', Date.now()-startTime)
            return res.status(200).send('Done Writing') 
        });
    }catch(err){
        console.log(err);
    }

/*     // input stream
    const input =await DB.find().lean()//.cursor();
    input.forEach((o)=>JSON.stringify(o))
    // output stream
    const outputPath = `back-end/${name}-files/${name}-${Date.now()}.csv`;
    const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
    //format
    // const format =csv.format()
    // pipe
    csv.write(input).pipe(output);
    return res.status(200).send('ok') */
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
   /*   // Read DB stream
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
    const processor = input.pipe(json2csv).pipe(output); */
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
// sessions indexed by datetime
// return excel of all sessions > last excel datetime
// if more than 1000 sessions.... will be slow, thus use
// if(newNumberOfSessions>0){
//     createExcelForNewSessions();
// }