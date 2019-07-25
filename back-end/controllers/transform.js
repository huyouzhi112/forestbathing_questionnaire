const fs = require('fs');
const { AsyncParser } = require('json2csv');
const { Transform } = require('json2csv');
const streamTransformer = require('stream').Transform;

// All Transform streams are also Duplex Streams.
const myTransform = new streamTransformer({
    writableObjectMode: true,
    readableObjectMode: true,

    transform(chunk, encoding, callback) {
      // Coerce the chunk to a number if necessary.
    //   chunk |= 0;
  
      // Transform the chunk into something else.
      const data = chunk//.toString();
        // const data = chunk.toString();
      // Push the data onto the readable queue.
      callback(null,  data);
    }
  });
//   myTransform.setEncoding('utf8')
myTransform.on('data', (chunk) => console.log('chunk',chunk));
myTransform.setEncoding('utf8')

//second 
const secondTransform = new streamTransformer({
    writableObjectMode: true,
    readableObjectMode: true,

    transform(chunk, encoding, callback) {
      // Coerce the chunk to a number if necessary.
    //   chunk |= 0;
        console.log('achunk',chunk)
      // Transform the chunk into something else.
      const data = chunk;
        // const data = chunk.toString();
      // Push the data onto the readable queue.
      callback(null, /* '0'.repeat(data.length % 2) +  */data);
    }
  });
//   myTransform.setEncoding('utf8')
secondTransform.on('data', (chunk) => console.log('secondchunk',chunk));
secondTransform.setEncoding('utf8')
name = 'cognitive'

const outputPath = `back-end/${name}-files/${name}-${Date.now()}.csv`;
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
const opts = {fields:cognitiveCentivizerNonArrayKeys, unwind: [cognitiveCentivizerArrayKeys],quote: ''}
const transformOpts = { highWaterMark: 8192,objectMode:true  };
const json2csv = new Transform( opts,transformOpts);
json2csv.on('data',function(data){
    console.log('json ', data)
})
const output = fs.createWriteStream(outputPath, { encoding: 'utf8' ,flags:'a'});
process.on('message', (session)=>{

        console.log('new session', session);
        myTransform.push(session,'utf8');

}) 
myTransform/* .pipe(secondTransform) */.pipe(json2csv).pipe(output);