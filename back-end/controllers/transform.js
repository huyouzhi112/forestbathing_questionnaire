"use strict";

const fs = require('fs');
const { AsyncParser } = require('json2csv');
const { Transform } = require('json2csv');
const streamTransformer = require('stream').Transform;

// Fields
let fields;
let arraykeys;
let name;
let userid;
//console.log('args', process.argv, process.argv[2])
if (process.argv[2] == 'cognitive') {
  if (process.argv[3]) {
    name = 'cognitive'
    userid = process.argv[3];
    fields = ['_id', 'group', 'task', 'guest_id', 'datetime', 'interactions.responseTime', 'interactions.correctHit', 'interactions.falseAlarm', 'interactions.miss', 'interactions.correctRejection'];

  } else {
    name = 'cognitive';
    fields = ['_id', 'guest_id','age','gameVersion', 'gameID', 'currentDeviceID','interactions.moleType', 'interactions.responseTime', 'interactions.hitType', 'interactions.hitProb', 'interactions.ruleSwitch', 'interactions.waitTime'];

  }
  arraykeys = ['interactions'];
} else if (process.argv[2] == 'cognitivefmri') {
  name = 'cognitivefmri'
  // userid=process.argv[3];
  //, 'guest_id','datetime',
  fields = ['_id', 'participantName', 'sessionNumber', 'gameID', 'runNumber', 'age',
    'finalScore', 'gameVersion', 'ip_address',
    'start_time', 'end_time',
    'firstTrigger', 'firstTriggerOfRun', 'firstMole',
    'interactions.timeUp',
    'interactions.timeSinceFirstTriggerOfRun',
    'interactions.timeSinceInitialTrigger',
    'interactions.timeSinceRunStart',
    'interactions.timeSinceTrigger',
    'interactions.responseTime',
    'interactions.hitType', 'interactions.targetHole', 'interactions.holeRow',
    'interactions.holeColumn', 'interactions.currentScore',
    'interactions.time', 'interactions.trigger' /*,'interactions.triggers.time','interactions.triggers.trigger' */];
  arraykeys = ['interactions'];
} else if (process.argv[2] == 'agewell' || process.argv[2] == 'validationuwo'||process.argv[2] == 'idadults') {
  name = 'cognitivefmri'
  // userid=process.argv[3];
  //, 'guest_id','datetime',
  fields = ['_id', 'participantName', 'sessionNumber', 'gameID', 'runNumber', 'age',
    'finalScore', 'gameVersion', 'ip_address',
    'start_time', 'end_time',
    'firstTrigger', 'firstTriggerOfRun', 'firstMole',
    'interactions.timeUp',
    // 'interactions.timeSinceFirstTriggerOfRun',
    // 'interactions.timeSinceInitialTrigger',
    'interactions.timeSinceRunStart',
    // 'interactions.timeSinceTrigger',
    'interactions.responseTime',
    'interactions.hitType', 'interactions.targetHole', 'interactions.holeRow',
    'interactions.holeColumn', 'interactions.currentScore',
    'interactions.time', 
    /*'interactions.trigger' ,'interactions.triggers.time','interactions.triggers.trigger' */];
  arraykeys = ['interactions'];
}  else if (process.argv[2]=='psy100') {
  name = process.argv[2]
  // userid=process.argv[3];
  //, 'guest_id','datetime',
  // fields = ['_id', 'group', 'task', 'guest_id', 'datetime', 'interactions.responseTime', 'interactions.hitType', 'interactions.holeRow', 'interactions.holeColumn', 'interactions.currentScore','interactions.waitTime','interactions.ruleSwitch'];
  fields = ['_id', 'guest_id','age','gameVersion', 'gameID',
  'currentDeviceID','datetime', 'interactions.responseTime',
   'interactions.hitType', 'interactions.holeProb', 'interactions.ruleSwitch', 'interactions.rule',
  'interactions.waitTime','interactions.holeRow','interactions.holeColumn',
  'interactions.targetRow','interactions.targetColumn','interactions.currentScore'];

  arraykeys = ['interactions'];
} else if (process.argv[2] == 'chinarural'||process.argv[2]=='japan'||process.argv[2]=='psy100'||process.argv[2]=='forJapan') {
  name = process.argv[2]
  // userid=process.argv[3];
  //, 'guest_id','datetime',
  // fields = ['_id', 'group', 'task', 'guest_id', 'datetime', 'interactions.responseTime', 'interactions.hitType', 'interactions.holeRow', 'interactions.holeColumn', 'interactions.currentScore','interactions.waitTime','interactions.ruleSwitch'];
  fields = ['_id', 'guest_id','age','gameVersion', 'gameID',
  'currentDeviceID','datetime', 'interactions.responseTime',
   'interactions.hitType', 'interactions.holeProb', 'interactions.ruleSwitch', 
  'interactions.waitTime','interactions.holeRow','interactions.holeColumn','interactions.currentScore'];

  arraykeys = ['interactions'];
}else if (process.argv[2] == 'cognitivefriday') {
  // if(process.argv[3]){
  name = 'cognitive'
  userid = 'Entire_friday_lab';
  fields = ['_id', 'group', 'task', 'guest_id', 'datetime', 'interactions.responseTime', 'interactions.correctHit', 'interactions.falseAlarm', 'interactions.miss', 'interactions.correctRejection'];

  // }else{
  // name = 'cognitive';
  // fields = ['_id', 'user_id', 'group_ids', 'gameID', 'interactions.moleType', 'interactions.responseTime', 'interactions.hitType', 'interactions.hitProb', 'interactions.ruleSwitch', 'interactions.waitTime'];

  // }
  arraykeys = ['interactions'];
} else if (process.argv[2] == 'peddler') {
  name = 'peddler';
  arraykeys = ['eventList'];
  fields = ['_id', 'group_ids', 'user_id', 'affiliation_id', 'activity', 'datetime', 'eventList.timestamp', 'eventList.typeOfInteraction', 'eventList.interaction', 'eventList.elapsedTime']
} else if (process.argv[2] == 'experiential') {
  name = 'experiential'
  arraykeys = ['events'];
  fields = ['_id', 'group_ids', 'collisions', 'user_id', 'affiliation_id', 'settings.todo_style', 'speedEngine.gameMode', 'speedEngine.minSpeed', 'speedEngine.acceleration', 'speedEngine.maxSpeed', 'speedEngine.speed', 'speedEngine.deceleration', 'speedEngine.acc_acceleration', 'speedEngine.dcc_deceleration', 'speedEngine.friction',
    'speedEngine.rot_speed_control', 'speedEngine.rot_speed', 'speedEngine.rot_acc', 'speedEngine.rot_speed_threshold', 'speedEngine.rotationSpeed',
    'speedEngine.onIntersection_times', 'speedEngine.speed_buffer_factor',
    'off_road.1', 'off_road.2', 'off_road.3', 'off_road.4', 'off_road.5', 'off_road.6', 'datetime',
    'events.start_time', 'events.end_time', 'events.start_coor_x', 'events.start_coor_y', 'events.start_coor_z', 'events.end_coor_x', 'events.end_coor_y', 'events.end_coor_z', 'events.operation',
    'events.NPC', 'events.x', 'events.y', 'events.complete',
    'events.speed', 'events.instant_end_acceleration',
    'input_aggregate.num_inputs', 'input_aggregate.max_time_without_input', 'input_aggregate.collisions', 'input_aggregate.collision_time',
    'interactions.num_interations', 'interactions.completed_interations',
    'todo_info.total_num_todo_items', 'todo_info.num_todo_completed']
  // ['_id','group_ids','collisions','user_id','affiliation_id','settings.todo_style','speedEngine.gameMode','speedEngine.minSpeed','speedEngine.acceleration','speedEngine.maxSpeed','speedEngine.speed','speedEngine.deceleration','speedEngine.acc_acceleration','speedEngine.dcc_deceleration','speedEngine.friction',
  // 'speedEngine.rot_speed_control', 'speedEngine.rot_speed', 'speedEngine.rot_acc', 'speedEngine.rot_speed_threshold', 'speedEngine.rotationSpeed', 
  // 'speedEngine.onIntersection_times', 'speedEngine.speed_buffer_factor',
  // 'off_road.1','off_road.2','off_road.3','off_road.4', 'off_road.5', 'off_road.6',       
  // 'datetime','time_stamps.start_time','time_stamps.end_time','time_stamps.start_coor_x','time_stamps.start_coor_y','time_stamps.start_coor_z','time_stamps.end_coor_x','time_stamps.end_coor_y','time_stamps.end_coor_z','time_stamps.operation',
  // 'NPCs.start_time','NPCs.NPC','NPCs.x','NPCs.y','NPCs.complete',
  // 'speed_report.start_time','speed_report.end_time','speed_report.speed','speed_report.instant_end_acceleration',
  // 'input_aggregate.num_inputs','input_aggregate.max_time_without_input','input_aggregate.collisions','input_aggregate.collision_time',
  // 'interactions.num_interations','interactions.completed_interations',
  // 'todo_info.total_num_todo_items','todo_info.num_todo_completed']
} else {
  //console.log('no name')
}



// Stream to push from DB stream to json2csv stream
const myTransform = new streamTransformer({
  writableObjectMode: true,
  readableObjectMode: true,
  emitClose: true,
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
  // //console.log('chunk', chunk)
});
myTransform.setEncoding('utf8')

process.on('message', (session) => {
  if (session != 'end') {
    // //console.log('new session', session);
    if (name == 'experiential') {
      // let myarray =[];
      // myarray=myarray.concat(session.NPCs);
      let myarray = [];
      myarray = myarray.concat(session.NPCs);
      myarray = myarray.concat(session.time_stamps);
      myarray = myarray.concat(session.speed_report);
      //console.log(session.NPCs.length, session.time_stamps.length, session.speed_report.length);

      session.NPCs = [];
      session.time_stamps = [];
      session.speed_report = [];
      //console.log(session.myarray);
      // myarray=myarray.concat(session.time_stamps);
      // myarray=myarray.concat(session.speed_report);

      myarray.sort((a, b) => {
        if (a.start_time > b.start_time) {
          return 1;
        } else if (a.start_time < b.start_time) {
          return -1;
        } else {
          return 0;
        }
      })
      //console.log(myarray);
      session.events = myarray

    }
    if (name == 'cognitivefmri') {
      // let myarray =[];
      // myarray=myarray.concat(session.NPCs);
      let myarray = [];
      myarray = myarray.concat(session.interactions);
      myarray = myarray.concat(session.triggers);

      // session.NPCs=[];
      // session.time_stamps=[];
      // session.speed_report=[];
      //console.log(session.myarray);
      // myarray=myarray.concat(session.time_stamps);
      // myarray=myarray.concat(session.speed_report);

      myarray.sort((a, b) => {
        if ((a.time || a.timeUp) > (b.time || b.timeUp)) {
          return 1;
        } else if ((a.time || a.timeUp) < (b.time || b.timeUp)) {
          return -1;
        } else {
          if ((a.time || a.timeSinceRunStart) > (b.time || b.timeSinceRunStart)) {
            return 1;
          } else if ((a.time || a.timeSinceRunStart) < (b.time || b.timeSinceRunStart)) {
            return -1;
          }
          return 0;
        }
      })
      //console.log(myarray);
      session.interactions = myarray

    }
    //console.log(session);

    myTransform.push(session, 'utf8');

  } else {
    //console.log('my transform ended')
    myTransform.push(null);
  }

})

// JSON2CSV stream
const opts = { fields: fields, unwind: arraykeys, quote: '' }
const transformOpts = { highWaterMark: 8192, objectMode: true };
const json2csv = new Transform(opts, transformOpts);
json2csv.on('data', function (data) {
  // //console.log('json ', data)
})
json2csv.on('end', function () {
  //console.log('json2csv ended')
  // output.push(null);
})

let outputPath = `back-end/${name}-files/${name}-${Date.now()}.csv`;
// FileWriter Stream
if (userid && userid.length > 0) {
  outputPath = `back-end/friday-lab-files/${name}-${userid}-${Date.now()}.csv`;

}
const output = fs.createWriteStream(outputPath, { encoding: 'utf8', flags: 'a' });
output.on('finish', function () {
  //console.log('output ended')
  process.send({ newFile: process.env.domain + outputPath });
  process.send('killme')
})

// Piping streams
myTransform.pipe(json2csv).pipe(output);