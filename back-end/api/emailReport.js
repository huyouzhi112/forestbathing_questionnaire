"use strict";

var nodemailer = require('nodemailer');
const sequelize = require('../sql/database/connection')

// Reference 
// https://stackoverflow.com/a/43487662
// https://stackoverflow.com/a/26196619
// This is not a very secure way to do this but with the other method (oauth)
// there is a rate limit of 100 emails per token unless we publish the app

/**
 * Returns an HTML formatted table given data and a list of column titles.
 * @param {JSON[]} dmyJSON - List of JSONs that contain the data
 * @param {string[]} header - List of titles for the columns
 * @returns {string} - The html string for a table
 */
function makeTableHTML(myJson,header) {
    // Change JSON to 2D array
    // from https://stackoverflow.com/a/30825159
    let myArray = [];
    for(let i =0; i < myJson.length; i++){
        myArray.push([])
        for(let key in myJson[i]){
            myArray[myArray.length-1].push(myJson[i][key])	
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
 * Sends a usage report email for 2RaceWithMe data for the last 24h.
 * @param {timestamp} timestamp - The timestamp from which the previous 24h is calculated from.
 */
async function usage_email(timestamp) {
    try {
        let date = new Date(timestamp)
        let date1 = new Date(date);
        date1.setDate(date1.getDate() - 1);
        //console.log(date,date1)
        let query = `SELECT ip_address, unit_id, user_id, SUM(session_starts) as session_starts, SUM(video_starts) as video_starts, SUM(pedals) as pedals 
        FROM (SELECT * FROM production_database.race_with_me_data where timestamp  between :date1 and :date2) as today
        group by ip_address, unit_id, user_id ;`;
        //console.log(query)

        const data = await sequelize.query(query,
            {
                replacements: { 
                                date1: date1.toISOString(),
                                date2: date.toISOString()}, 
                type: sequelize.QueryTypes.SELECT
            }
        )
        //console.log(JSON.stringify(data));
        let header = ['IP Address','Unit ID','User ID','Session Starts','Video Starts','Pedals'];
        let data_string = makeTableHTML(data,header)
        //console.log(data_string)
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
        <p> Hello,</p>
        <p>This is the 2RaceWithMe usage report for `+date.toISOString().slice(0,10)+`.</p>
        `+data_string+`
        <p>Thank You.</p>
        </body>
        </html>`
        let usage_email = {
            from: 'centivizer.test@gmail.com',
            to: ['gabriel.ken.bailey@gmail.com','chignell@mie.utoronto.ca'],
            subject: '2RaceWithMe Usage Report',
            html: email_html
        }
        var email_transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: 'centivizer.labs@gmail.com',
                pass: 'CentivizerPass1@'
            }
        });
        await email_transporter.sendMail(usage_email);
        console.log('Usage report sent.');
        
    } catch (e) {
        console.log(e);
    }
}

module.exports.usage_email = usage_email;