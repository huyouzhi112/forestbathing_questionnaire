const fs = require('fs');
const { AsyncParser } = require('json2csv');
const { Transform } = require('json2csv');
const streamTransformer = require('stream').Transform;

// Fields
let fields;
let arraykeys;
let name;
console.log('args',process.argv,process.argv[2])
if(process.argv[2]=='cognitive'){
  name = 'cognitive';
  arraykeys= ['interactions'];
  fields = ['_id', 'user_id', 'group_ids', 'gameID', 'interactions.moleType', 'interactions.responseTime', 'interactions.hitType', 'interactions.hitProb', 'interactions.ruleSwitch', 'interactions.waitTime'];
}else if(process.argv[2]=='peddler'){
  name = 'peddler';
  arraykeys= ['eventList'];
  fields = ['_id','group_ids','user_id','affiliation_id','activity','datetime','eventList.timestamp','eventList.typeOfInteraction','eventList.interaction','eventList.elapsedTime']
}else if(process.argv[2]=='experiential'){
  name = 'experiential'
  arraykeys=['time_stamps','NPCs','speed_report','collisions'];
  fields = ['_id','group_ids','collisions','user_id','affiliation_id','settings.todo_style','speedEngine.gameMode','speedEngine.minSpeed','speedEngine.acceleration','speedEngine.maxSpeed','speedEngine.speed','speedEngine.deceleration','speedEngine.acc_acceleration','speedEngine.dcc_deceleration','speedEngine.friction',
                            'off_road.1','off_road.2','off_road.3','off_road.4',       
                            'dateTime','time_stamps.start_time','time_stamps.end_time','time_stamps.start_coor.x','time_stamps.start_coor.y','time_stamps.start_coor.z','time_stamp.end_coor.x','time_stamp.end_coor.y','time_stamp.end_coor.z','operation',
                            'NPCs.start_time','NPCs.NPC','NPCs.x','NPCs.y','NPCs.complete',
                            'speed_report.start_time','speed_report.end_time','speed_report.speed','speed_report.instant_end_acceleration',
                            'input_aggregate.num_inputs','input_aggregate.max_time_without_input','input_aggregate.collisions','input_aggregate.collision_time',
                            'interactions.num_interations','interactions.completed_interations',
                            'todo_info.total_num_todo_items','todo_info.num_todo_completed']
}else{
  console.log('no name')
}



// Stream to push from DB stream to json2csv stream
const myTransform = new streamTransformer({
  writableObjectMode: true,
  readableObjectMode: true,
  emitClose:true,
  transform(chunk, encoding, callback) {
    // Coerce the chunk to a number if necessary.
    //   chunk |= 0;

    // Transform the chunk into something else.
    const data = chunk//.toString();
    // const data = chunk.toString();
    // Push the data onto the readable queue.
    callback(null, data);
  }
});
myTransform.on('data', (chunk) => {
  // console.log('chunk', chunk)
});
myTransform.setEncoding('utf8')

process.on('message', (session) => {
  if (session != 'end') {
    // console.log('new session', session);
    myTransform.push(session, 'utf8');

  }else{
    console.log('my transform ended')
    myTransform.push(null);
  }

})

// JSON2CSV stream
const opts = { fields: fields, unwind: arraykeys, quote: '' }
const transformOpts = { highWaterMark: 8192, objectMode: true };
const json2csv = new Transform(opts, transformOpts);
json2csv.on('data', function (data) {
  // console.log('json ', data)
})
json2csv.on('end',function(){
  console.log('json2csv ended')
  // output.push(null);
})

// FileWriter Stream
const outputPath = `back-end/${name}-files/${name}-${Date.now()}.csv`;
const output = fs.createWriteStream(outputPath, { encoding: 'utf8', flags: 'a' });
output.on('finish',function(){
  console.log('output ended')
  process.send({newFile:process.env.domain + outputPath});
  process.send('killme')
})

// Piping streams
myTransform.pipe(json2csv).pipe(output);