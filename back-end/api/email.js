"use strict";

var nodemailer = require('nodemailer');
const express = require('express');
const router = express.Router();

// Reference 
// https://stackoverflow.com/a/43487662
// https://stackoverflow.com/a/26196619
// This is not a very secure way to do this but with the other method (oauth)
// there is a rate limit of 100 emails per token unless we publish the app

var transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: 'centivizer.labs@gmail.com',
        pass: 'CentivizerPass1@'
    }
});

const email_body = `Hello,

A new resident has been detected using the Centivizer system. Please use the instructions below to tag the resident:

1. Connect a computer, tablet or mobile phone to the “CENT06” wifi network.
2. In your browser (Chrome, Safari, etc) enter “http://192.168.0.100:8080/html/login.html”
3. Login with the credentials provided to you by the Centivizer team.
4. Use the Tag me page to tag the resident. Choose a photo which shows the resident clearly.

The system will now be able to recognize the resident you have tagged.

If you have any questions, please contact the Centizer team.

Thank you.`

let email = {
    from: 'centivizer.labs@gmail.com',
    to: '',
    subject: 'New Resident Detected Using the System',
    text: email_body
}

/**
 * Route sending new resident email notifications.
 * @name post/
 * @function
 * @inner
 * @param {string} path - Path added to this router's URL
 */
router.route('/')
    .post(async (req, res) => {
        try {
            if (req.body.key == "thisIsNtGrEaTSecur1tyBuTBe773rTh4nN0Thing") {
                email.to = req.body.email
                await transporter.sendMail(email)
                return res.status(201).json({
                    success: true,
                    message: "Email sent successfully"
                })
            } else {
                throw Error("Invalid key")
            }
        } catch (e) {
            console.log(e)
            return res.status(500).json({
                success: false,
            })
        }
    })

//For testing usage_email function using postman
/*router.route('/usage')
    .post(async (req, res) => {
        try {
            let date = new Date();
            let timeStamp = date.getTime();
            timeStamp -= timeStamp % (24 * 60 * 60 * 1000)+1;
            usage_email(timeStamp);
            //let d = new Date();
            //usage_email(d.getTime());
            return res.status(201).json({
                success: true,
                message: "Email sent successfully"
            })
        } catch (e) {
            console.log(e)
            return res.status(500).json({
                success: false,
            })
        }
    })*/

module.exports = router;