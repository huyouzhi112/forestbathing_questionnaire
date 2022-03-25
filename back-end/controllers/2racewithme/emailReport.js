"use strict";

var nodemailer = require('nodemailer');
const sequelize = require('../../sql/database/connection');
const {Op} = require("sequelize");
const race_with_me_data = require('../../sql/src/models/physical_centivizer/race_with_me_data');
const residents = require('../../sql/src/models/long_term_care_models/resident');
const {peddleToDistanceMultiplier} = require('../globals');
const gameData = require('../../controllers/2racewithme/gameData');

// Reference 
// https://stackoverflow.com/a/43487662
// https://stackoverflow.com/a/26196619
// This is not a very secure way to do this but with the other method (oauth)
// there is a rate limit of 100 emails per token unless we publish the app

const TEST = process.env.ISDEV && process.env.ISDEV == 'true';
// Email the report is from (this is pretty unsecure...)
let from_email;
let from_password;
// Emails which will receive the full report
let full_report_receivers;
let tester_email = 'gabriel.ken.bailey@gmail.com';

// For Testing you will have to create your own email because google might not give permission to your machine
if (!TEST) {
    from_email = 'centivizer.labs@gmail.com'; 
    from_password = 'CentivizerPass1@';
    full_report_receivers = [tester_email,'chignell@mie.utoronto.ca','brian.nejati@utoronto.ca','foadnej@gmail.com'];
} else {
    from_email = 'centivizer.test@gmail.com'; 
    from_password = 'J#TUG?^96!_HA?dqzC]>Y&tM';
    full_report_receivers = [tester_email];
}

// Who will receive ip-specific reports. Has structure ip_address: array of emails, report type name, reciever(s) name or identifier. Last two are optional, only email(s) are needed. 


//Should eventually be stored in the db (though at that point these reports will have been replaced by the dashboard)
let location_specific = [
    {
        adminId: "6b26677d-e4d2-4b72-ba01-84c430d11920",
        emails: TEST ? [tester_email] : ['dbarton@ycc-cira.ca',tester_email],
        type: "YCC",
        name: "Debbie",
    },
    {
        unitId: "008006",
        emails: TEST ? [tester_email] : ['rsaintil@shannex.com',tester_email],
        type: "Moncton",
        name: "Raymonde",
    },
    //For testing
    {
        unitId: "12345678901234",
        emails: [tester_email],
        type: "LOCAL TEST",
        name: "Tester"
    },
]


/**
 * Sends a usage report email for 2RaceWithMe data for the last 24h.
 * @param {timestamp} timestamp - The timestamp from which the previous 24h is calculated from.
 */
async function usage_email(timestamp) {
    try {
        let date2 = new Date(timestamp)
        let date1 = new Date(date2);
        date1.setDate(date1.getDate() - 1);

        residents.hasMany(race_with_me_data, {
            foreignKey: 'user_id'
        });
        race_with_me_data.belongsTo(residents, {
            foreignKey: 'user_id'
        });
        
        // const data = await race_with_me_data.findAll({
        //     attributes: ['ip_address', 'unit_id', 'user_id', 'video_title', 'timestamp', 'session_starts', 'video_starts', 'video_ends', 'pedals'],
        //     where: {
        //         timestamp: {
        //             [Op.between]: [date1.toISOString(), date2.toISOString()]
        //         }
        //     },
        //     include: {
        //         model: residents,
        //         attributes: ['username']
        //         },
        //     order: [
        //         ['ip_address', 'ASC'],
        //         ['unit_id', 'ASC'],
        //         ['timestamp', 'ASC'],
        //     ]
        // });
        // // Flatten data
        // for (let i = 0; i < data.length; i++) {
        //     if(data[i].dataValues.resident) {
        //         data[i].dataValues.username = data[i].dataValues.resident.username;
        //     } else {
        //         data[i].dataValues.username = null;
        //     }
        //     data[i] = data[i].dataValues;
        // }

        // //Process data:
        // let locations = []
        // if(data.length > 0){
        //     locations.push({
        //         loc: data[0].ip_address,
        //         start_index: 0
        //     })
        // }
        // let videos = [];
        // let vid = 0;
        // for(let i=0; i<data.length;i++) {
        //     if(data[i].ip_address != locations[locations.length-1].loc) {
        //         locations.push({
        //             loc: data[i].ip_address,
        //             start_index: i
        //         })
        //         vid = videos.length;
        //     }

        //     function updateTimeStats(timeTaken){
        //         videos[vid].duration = new Date(timeTaken).toISOString().substr(14, 5); //slightly overestimates duration to avoid 0 length showing up
        //         let timePedaling = new Date(videos[vid].time_pedaling);
        //         timePedaling = timePedaling.getTime();
        //         videos[vid].time_pedaling = new Date(videos[vid].time_pedaling).toISOString().substr(14, 5);
        //         videos[vid].pedals_per_min = timePedaling > 0 ? (videos[vid].pedals / (timePedaling / (1000*60))).toFixed(2) : 0;
        //         videos[vid].total_distance = (videos[vid].pedals * peddleToDistanceMultiplier /1000).toFixed(2)+' km';
                
        //     }

        //     if (vid < videos.length && data[i].session_starts > 0){
        //         let timeTaken = (data[i-1].timestamp-videos[vid].start_time)+5000;
        //         updateTimeStats(timeTaken);
        //         vid++;
        //     }

        //     if(data[i].video_starts > 0){// || (videos[vid] && (videos[vid].title != data[i].video_title))){
        //         videos.push({
        //             ip_address: data[i].ip_address,
        //             unit_id: data[i].unit_id,
        //             user_id: "None",
        //             username: "None",
        //             title: data[i].video_title,
        //             start_time: data[i].timestamp,
        //             pedals: 0,
        //             time_pedaling: 0,
        //         });
        //     }
            
        //     if (vid < videos.length) {
        //         videos[vid].pedals += data[i].pedals; //slightly underestimates pedals
        //         if (i > 0 && data[i].timestamp - data[i-1].timestamp < 7000 && data[i].pedals>0) {
        //             videos[vid].time_pedaling +=data[i].timestamp - data[i-1].timestamp;
        //         }
        //         if (data[i].user_id){
        //             videos[vid].user_id = data[i].user_id;
        //         }
        //         if (data[i].username) videos[vid].username = data[i].username;
        //         if (data[i].video_ends > 0){
        //             let timeTaken = (data[i].timestamp-videos[vid].start_time)+5000;
        //             updateTimeStats(timeTaken);
        //             vid++;
        //         }
        //     }
        // }

        // What we want
        /*
        ip_address
        unit_id
        user_id:
        username
        title
        start_time
        pedals
        time_pedaling
        duration
        pedals_per_min
        total_distance
        */

        let videos = await gameData.getGames(null, "", date1.getTime(), date2.getTime());
        let residentIds = [];
        videos.forEach((vid) => {
            if (!(vid.user_id in residentIds)) residentIds.push(vid.user_id);
        })
        let users = await residents.findAll({attributes: ['id', 'username'], where: {id: {[Op.in]: residentIds}}});
        let usernameMap = {};
        //console.log(users)
        for (const user of users) {
            usernameMap[user.id] = user.username;
        }

        let converter = function (video) {
            let newVid = {};
            newVid.ip_address = video.ip_address;
            newVid.unit_id = video.unit_id;
            newVid.user_id = video.user_id ? video.user_id : "None";
            newVid.username = video.user_id ? usernameMap[video.user_id] : "None";
            newVid.title = video.video_title;
            newVid.start_time = video.start_time;
            newVid.pedals = video.pedals;
            newVid.time_pedaling = video.time_pedaling;
            newVid.duration = video.total_time;
            newVid.pedals_per_min = video.pedals_per_min;
            newVid.total_distance = video.distance;
            return newVid;
        }

        videos.forEach((video) => {
            video = converter(video);
        })

        // Send main email:
        let header = ['IP Address','Unit ID','User ID','User','Video Title','Start Time','Pedals','Time Pedaling', 'Duration','Pedals per Minute','Total Distance'];
        let data_string = makeTableHTML(videos,header);
        
        let email_html = createEmailHTML(date2, data_string, "full 2racewithme", "all");
        
        let usage_email = {
            from: from_email,
            to: full_report_receivers,
            subject: '2RaceWithMe Usage Report',
            html: email_html
        }
        var email_transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: from_email, 
                pass: from_password
            }
        });
        await email_transporter.sendMail(usage_email);
        console.log('2racewithme usage report sent.');

        // Sent location-specific emails:
        for (const location of location_specific) {
            let loc_videos = [];
            if (location.adminId) {
                loc_videos = await gameData.getGames(location.adminId, "admin-data", date1.getTime(), date2.getTime());
            } else if (location.unitId) {
                loc_videos = await gameData.getGames(location.unitId, "unit-data", date1.getTime(), date2.getTime());
            }
            if(loc_videos.length == 0) continue;
            loc_videos.forEach((video) => {
                video = converter(video);
            })
            let loc_header = ['Unit ID','User','Video Title','Start Time','Pedals','Time Pedaling','Duration','Pedals per Minute','Total Distance'];
            let loc_data_string = makeTableHTML(loc_videos,loc_header,["ip_address","user_id"])

            let loc_email_html = createEmailHTML(date2, loc_data_string, location.type, location.name)
            let loc_usage_email = {
                from: from_email,
                to: location.emails,
                subject: '2RaceWithMe Usage Report',
                html: loc_email_html
            }
            await email_transporter.sendMail(loc_usage_email);
            console.log(location.type+' 2racewithme usage report sent.');
        }
    } catch (e) {
        console.log(e);
    }
}


/**
 * Sends a email formatted like a csv for 2RaceWithMe data for the period between the given timestamps.
 * @param {timestamp} timestamp1 - The timestamp that represents the start of the period
 * @param {timestamp} timestamp2 - The timestamp that represents the end of the period
 */
 async function custom_csv_email(timestamp1, timestamp2) {
    try {
        let date1 = new Date(timestamp1)
        let date2 = new Date(timestamp2)
        
        const data = await race_with_me_data.findAll({
            attributes: ['ip_address', 'unit_id', 'user_id', 'video_title', 'timestamp', 'session_starts', 'video_starts', 'video_ends', 'pedals'],
            where: {
                timestamp: {
                    [Op.between]: [date1.toISOString(), date2.toISOString()]
                }
            },
            order: [
                ['ip_address', 'ASC'],
                ['unit_id', 'ASC'],
                ['timestamp', 'ASC'],
            ]
        });

        //Process data:
        let locations = []
        if(data.length > 0){
            locations.push({
                loc: data[0].ip_address,
                start_index: 0
            })
        }
        let videos = [];
        let vid = 0;
        for(let i=0; i<data.length;i++) {
            if(data[i].ip_address != locations[locations.length-1].loc) {
                locations.push({
                    loc: data[i].ip_address,
                    start_index: i
                })
            }
            if(data[i].video_starts > 0){
                videos.push({
                    ip_address: data[i].ip_address,
                    unit_id: data[i].unit_id,
                    user_id: "None",
                    title: data[i].video_title,
                    start_time: data[i].timestamp,
                    pedals: data[i].pedals,
                });
            }
            
            if (vid < videos.length) {
                videos[vid].pedals += data[i].pedals; //slightly underestimates pedals
                if (data[i].user_id){
                    videos[vid].user_id = data[i].user_id;
                }
                if (data[i].video_ends > 0){
                    let timeTaken = (data[i].timestamp-videos[vid].start_time)+5000;
                    videos[vid].duration = new Date(timeTaken).toISOString().substr(11, 8); //slightly overestimates duration to avoid 0 length showing up
                    videos[vid].pedals_per_min = (videos[vid].pedals / (timeTaken/(1000*60))).toFixed(2);
                    videos[vid].total_distance = (videos[vid].pedals * peddleToDistanceMultiplier /1000).toFixed(2)+' km';
                    vid++;
                }
            }
        }

        let location = { // This is for YCC
            "::ffff:142.166.42.222::ffff:142.166.42.222": {
                emails: ['gabriel.ken.bailey@gmail.com'],
                type: "YCC",
                name: "Debbie",
            }}

        var email_transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: from_email, 
                pass: from_password
            }
        });
        
        // Sent location-specific emails:
        for(let i = 0; i < locations.length; i++) {
            if (locations[i].loc in location){
                let loc_videos = []
                // Brute force, consistent:
                for(const video of videos){
                    if(video.ip_address == locations[i].loc){
                        loc_videos.push(video)
                    }
                }
                let loc_header = ['Unit ID','User ID','Video Title','Start Time','Pedals','Duration','Pedals per Minute','Total Distance'];

                let loc_email_csv = makeCSV(loc_videos, loc_header, ["ip_address"])

                let email_html = `<!DOCTYPE html>
                    <html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
                    <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width,initial-scale=1">
                    <meta name="x-apple-disable-message-reformatting">
                    <title></title>
                    <style>
                    table {
                    border-collapse: collapse;
                    width: 100%;
                    }

                    th, td {
                    text-align: left;
                    padding: 8px;
                    }

                    tr:nth-child(even) {
                    background-color: #D6EEEE;
                    }
                    </style>
                    </head>
                    <body style="margin:0;padding:0;">
                    <p> Hello ,</p>
                    <p>This is the 2RaceWithMe monthly csv report.</p>
                    <pre>`+loc_email_csv+`</pre>
                    </body>
                    </html>`;

                let loc_usage_email = {
                    from: from_email,
                    to: ['gabriel.ken.bailey@gmail.com'],
                    subject: '2RaceWithMe csv '+date1.toDateString(),
                    html: email_html
                }
                await email_transporter.sendMail(loc_usage_email);
                console.log(location[locations[i].loc].type+' 2racewithme csv '+[date1.toISOString(), date2.toISOString()]+' sent.');
            }
        }
    } catch (e) {
        console.log(e);
    }
}

/**
 * Creates a string representation of a csv given an array of jsons. Note that it only fixes commas, not double quotes or stranger characters.
 * @param {Array.<Json>} arrOfJsons The game data
 * @param {Array.<string>} header The headers for the csv
 * @param {Array.<string>} ignoreCols The columns that will be ignored
 * @returns 
 */
function makeCSV(arrOfJsons, header, ignoreCols=[]) {
    function objectToCSVRow(myJson) {
        let dataArray = new Array;
        for (let key in myJson) {
            if(!(ignoreCols.includes(key))) {
                let result = '';
                if(typeof myJson[key] === 'string' &&  myJson[key].includes(',')) {
                    //result = innerValue.replace(/"/g, '""');
                    result = '"' + myJson[key] + '"';
                } else {
                    result = myJson[key];
                }
                //let result = innerValue.replace(/"/g, '""');
                dataArray.push(result);
            }
        }
        return dataArray.join(',') + '\n';
    }
    let csvContent = "";
    csvContent += objectToCSVRow(header);
    arrOfJsons.forEach(function(item){
        csvContent += objectToCSVRow(item);
    }); 
    return csvContent
}

/**
 * Returns an HTML formatted table given data and a list of column titles.
 * @param {JSON[]} myJSON - List of JSONs that contain the data
 * @param {string[]} header - List of titles for the columns
 * @param {string[]} ignoreCols - List of which attributes in myJSON to ignore
 * @returns {string} - The html string for a table
 */
 function makeTableHTML(myJson, header, ignoreCols=[]) {
    // Change JSON to 2D array
    // from https://stackoverflow.com/a/30825159
    let myArray = [];
    for(let i =0; i < myJson.length; i++){
        myArray.push([])
        for(let key in myJson[i]){
            if(!(ignoreCols.includes(key))) {
                //console.log(myJson[i][key].constructor.name)
                if(myJson[i][key] instanceof Date) {
                    myArray[myArray.length-1].push(myJson[i][key].toLocaleString());
                } else{
                    myArray[myArray.length-1].push(myJson[i][key]);
                }
                
                
                
            }	
        }
    }
    // Create HTML table from 2D array
    // from https://stackoverflow.com/a/15164796
    let result_string = "<table border=1>";
    // Create header
    result_string += "<tr>";
    for(let j=0; j<header.length; j++){
        result_string += "<th>"+header[j]+"</th>";
    }
    result_string += "</tr>";
    // Fill in data
    for(let i=0; i<myArray.length; i++) {
        result_string += "<tr>";
        for(let j=0; j<myArray[i].length; j++){
            result_string += "<td>"+myArray[i][j]+"</td>";
        }
        result_string += "</tr>";
    }
    result_string += "</table>";

    return result_string;
}

/**
 * @param {Date} date - The current date.
 * @param {string} data_string - The string of the HTML data table.
 * @param {string} type - The type of the report ("full", "YCC").
 * @param {string} name - The name the reciever
 * @param {JSON} data - The json of the locations generated
 * @returns {string} The full email's HTML text.
 */
function createEmailHTML(date, data_string, type, name = "") {
    let email = `<!DOCTYPE html>
    <html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title></title>
    <style>
    table {
    border-collapse: collapse;
    width: 100%;
    }

    th, td {
    text-align: left;
    padding: 8px;
    }

    tr:nth-child(even) {
    background-color: #D6EEEE;
    }
    </style>
    </head>
    <body style="margin:0;padding:0;">
    <p> Hello `+name+`,</p>
    <p>This is the `+type+` 2RaceWithMe usage report for `+date.toISOString().slice(0,10)+`.</p>
    `+data_string;
    if(type != "full"){
        email += `<p>No email will be sent on days where no data is recorded from your location.</p>`
    }
    email += `<p>Thank You.</p>
    </body>
    </html>`
    // For bug testing if needed
    // <!-- locations: `+JSON.stringify(locations)+` -->
    // <!-- data: `+JSON.stringify(data)+` -->
    return email;
}

module.exports.usage_email = usage_email;
module.exports.custom_csv_email = custom_csv_email;