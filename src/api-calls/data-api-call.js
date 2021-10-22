// get file from s3 bucket 

// backend side generate presigned url for the file we want to display for resident
'use strict'
const AWS = require('aws-sdk')
const fs = require('fs')
const util = require('util')
const writeFile = util.promisify(fs.writeFile)
const ACCESS_KEY_ID = "ENTER ACCESS KEY ID HERE"
const SECRET_ACCESS_KEY = "ENTER SECRET ACCESS KEY HERE"
const BUCKET_NAME = "ENTER BUCKET NAME HERE"
var s3 = new AWS.S3({
    accessKeyId: ACCESS_KEY_ID,
    secretAccessKey: SECRET_ACCESS_KEY,
    endpoint: new AWS.Endpoint("https://s3.pilw.io")
})
var params = {
    Key: 'test.txt',
    Bucket: BUCKET_NAME
}
s3.getObject(params).promise().then((data) => {
    writeFile('./test.txt', data.Body)
    console.log('file downloaded successfully')
}).catch((err) => {
    throw err
})

// client side fetch data by presigned url
export default function getdata(presignedUrl) {
    const response = await fetch(presignedUrl, {
        method: "PUT",
        body: file 
        headers: {
            "x-amz-server-side-encryption-aws-kms-key-id": "KEY_ID",
            "x-amz-server-side-encryption-context": "arn:aws:s3:::bucket_ARN"
        }
    });
}

//

