"use strict";

var nodemailer = require('nodemailer');
const sequelize = require('../../sql/database/connection');
const {Op} = require("sequelize");
const tagme_ltc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');

// Reference 
// https://stackoverflow.com/a/43487662
// https://stackoverflow.com/a/26196619
// This is not a very secure way to do this but with the other method (oauth)
// there is a rate limit of 100 emails per token unless we publish the app

// Email the report is from (this is pretty unsecure...)
let from_email = 'centivizer.labs@gmail.com';
let from_password = 'CentivizerPass1@';

// Emails which will receive the full report
let full_report_receivers = ['gabriel.ken.bailey@gmail.com','chignell@mie.utoronto.ca','brian.nejati@utoronto.ca','foadnej@gmail.com'];

// For Testing:
// you might have to create your own email because google might not give permission to your machine
// from_email = 'centivizer.test@gmail.com'; 
// from_password = 'J#TUG?^96!_HA?dqzC]>Y&tM';
// full_report_receivers = ['gabriel.ken.bailey@gmail.com'];

/**
 * Sends a usage report email for ltc Braintagger data for the last 24h.
 * @param {timestamp} timestamp - The timestamp from which the previous 24h is calculated from.
 */
async function usage_email(timestamp) {
    try {
        let date2 = new Date(timestamp)
        let date1 = new Date(date2);
        date1.setDate(date1.getDate() - 1);

        const data = await tagme_ltc.findAll({
            where: {
                startTime: {
                    [Op.between]: [date1.toISOString(), date2.toISOString()]
                }
            }
        });
        

        //Process data:
        
        let games = [];
        for(let i=0; i<data.length;i++) {
            games.push({
                LTCName: data[i].LTCName,
                tabletID: data[i].tabletID,
                participantNumber: data[i].participantNumber,
                name: data[i].name,
                finalScore: data[i].finalScore,
                start_time: data[i].startTime,
            });
        }

        // Send main email:
        let header = ['LTC Name','Tablet ID','pNum','Game','Final Score','Start Time'];
        let data_string = makeTableHTML(games,header);
        
        let email_html = createEmailHTML(date2, data_string, "ltc Braintagger", "all", data, games);
        
        let usage_email = {
            from: from_email,
            to: full_report_receivers,
            subject: 'Braintagger LTC Usage Report',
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
        console.log('Braintagger ltc usage report sent.');
    } catch (e) {
        console.log(e);
    }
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
                myArray[myArray.length-1].push(myJson[i][key])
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
function createEmailHTML(date, data_string, type, name = "", data = {}, locations = {}) {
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
    // if(type != "full"){
    //     email += `<p>No email will be sent on days where no data is recorded from your location.</p>`
    // }
    email += `<p>Thank You.</p>
    <!-- locations: `+JSON.stringify(locations)+` -->
    <!-- data: `+JSON.stringify(data)+` -->
    </body>
    </html>`
    return email;
}

module.exports.usage_email = usage_email;