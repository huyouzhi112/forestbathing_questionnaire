const fs = require('fs');
const { AsyncParser } = require('json2csv');
const csv = require('csv')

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
        const outputPath =`back-end/${name}-files/${name}-${Date.now()}.csv`;
        const columns= {
            _id:'id',
            datetime:'datetime',
            gameID:'gameID',
            interactions:'interactions',
            iojga:'interactions',
            oik:'interactions',
            k:'interactions',
            oibk:'interactions',
            ii:'interactions',
            oibnk:'interactions'

        }
        
        const stringifier = csv.stringify({ header: true, columns: columns });
        DB.find()
        .stream()
        .pipe(csv.transform(function(record){
        //   record = record.toObject() //convert mongoose document to JS object
          return Object.keys(record).map(function(key){return record[key]}) // return array of columns
        }))
        .pipe(stringifier)
        .pipe(fs.createWriteStream(outputPath))
        /* stringify(data,function(err,records){
            const path = `back-end/${name}-files/${name}-${Date.now()}.csv`;
            fs.writeFile(path,records,function(err){
                return res.status(200).send('http://localhost:8000/'+path);
            })
        }) */
        // data=JSON.stringify(data) //Stringify data
        // // const fields =
        // const opts = { fields };
        // const transformOpts = { fields,highWaterMark: 8192 , unwind: arrayKeys };
        
        // const asyncParser = new AsyncParser(transformOpts);
        
        // // const input = createReadStream('file.csv', { encoding: 'utf8' });
        // const outputPath =`back-end/${name}-files/${name}-${Date.now()}.csv`;
        // const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });
        // let csv = '';
        // asyncParser.processor
        // .on('data', chunk => (csv += chunk.toString()))
        // .on('end', () => {}/* console.log(csv) */)
        // .on('error', err => {}/* console.error(err) */);
        
        // // You can also listen for events on the conversion and see how the header or the lines are coming out.
        // asyncParser.transform
        // .on('header', header =>{} /* console.log(header) */)
        // .on('line', line =>{}/* console.log(line) */)
        // .on('error', err =>{} /* console.log(err) */);
        
        // asyncParser.input.push(data); // DATA FROM THE DATABASE
        // asyncParser.input.push(null); 
    
    

        
        // // Writing to file.csv
        // asyncParser./*fromInput(input).*/toOutput(output).promise()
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
    })
}
