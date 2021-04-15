"use strict";

const express = require('express');
const router = express.Router();

const fs = require('fs').promises;
const path = require("path")
const getipaddress = require('../../controllers/getIPaddress');
const PATH_TO_GAME_DATA = 'physical_centivizer_data'
router.route('/')
.post(async (req,res)=>{
    try {
        req.body.ip_address = getipaddress.getIp(req);
        await fs.writeFile(path.join(`${PATH_TO_GAME_DATA}`,`${Date.now()}.json`), JSON.stringify(req.body))
        return res.status(200).json({
            success: true,
            message:"Data received successfully"
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
        })
    }
})
module.exports = router;