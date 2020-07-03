'use strict'

const express = require('express');
const router = express.Router();
const {Sequelize, Op} = require('sequelize');

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const search = require('../controllers/search');

router.get('/search-by-name/:queryString', async function(req, res){
    let results = await search.search_by_name(req.params.queryString);
    return res.status(200).json({
        success: true,
        results: results,
    });
});

module.exports = router;