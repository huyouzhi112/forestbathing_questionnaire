"use strict";

const express = require('express');
const router = express.Router();
const ResearcherSQL = require('../sql/src/models/cognitive_centivizer_research/researcher')
const ResearcherRoleSQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveResearcherRole')
const StudySQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveStudy')
const ParticipantSQL = require('../sql/src/models/cognitive_centivizer_research/participant')

const tag_me_again = require("../sql/src/models/cognitive_centivizer_research/games/again/tagme-again")
const tag_me_again_trials = require("../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-trials")
const tag_me_again_interactions = require("../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-interactions")
const tag_me_again_misses = require("../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-misses")

const tag_me_bigger = require("../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger")
const tag_me_bigger_trials = require("../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger-trials")
const tag_me_bigger_interactions = require("../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger-interactions")
const tag_me_bigger_misses = require("../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger-misses")

const tag_me_switch = require("../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch")
const tag_me_switch_trials = require("../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch-trials")
const tag_me_switch_interactions = require("../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch-interactions")
const tag_me_switch_misses = require("../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch-misses")

const tag_me_where = require("../sql/src/models/cognitive_centivizer_research/games/where/tagme-where")
const tag_me_where_trials = require("../sql/src/models/cognitive_centivizer_research/games/where/tagme-where-trials")
const tag_me_where_interactions = require("../sql/src/models/cognitive_centivizer_research/games/where/tagme-where-interactions")
const tag_me_where_misses = require("../sql/src/models/cognitive_centivizer_research/games/where/tagme-where-misses")

const tag_me_quick = require("../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick")
const tag_me_quick_trials = require("../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-trials")
const tag_me_quick_interactions = require("../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-interactions")
const tag_me_quick_misses = require("../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-misses")

const tag_me_same = require("../sql/src/models/cognitive_centivizer_research/games/same/tagme-same")
const tag_me_same_trials = require("../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-trials")
const tag_me_same_interactions = require("../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-interactions")
const tag_me_same_misses = require("../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-misses")

const tag_me_only = require("../sql/src/models/cognitive_centivizer_research/games/only/tagme-only")
const tag_me_only_trials = require("../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-trials")
const tag_me_only_interactions = require("../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-interactions")
const tag_me_only_misses = require("../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-misses")
const global = require('../controllers/globals')
const helper = require('../functions/helper');
const login = require('../controllers/login')
const errors_list = require('../controllers/errors')

const sequelize = require('../sql/database/connection')
router.route('/researcher')
.get(async function (req,res){
    try{
        if(req.userData.user_type != global.system){
            return res.status(401).json({
                success:false,
                error: "Unauthorized"
            })
        }
        const researchers = await ResearcherSQL.findAll()
        return res.status(200).json({
            success:true,
            researchers:researchers
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
.post(async function (req,res){
    try{
        // check authentication
        if(req.userData.user_type != global.system){
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }
        //check username and password validity
        if (!req.body.username || !req.body.password) {
            return errors_list.username_or_password_missing(res);
        }

        const strongRegex = new RegExp(process.env.STRONG_REGEX);
        if (!strongRegex.test(req.body.password)) {
            return errors_list.username_or_password_incorrect(res);
        }
        //encrypt password and create new profile
        let newUser = helper.encryptUserPassword(req.body.password);
        let researcher = {
            first_name:req.body.first_name,
            last_name:req.body.last_name,
            username:req.body.username,
            email: req.body.email,
            salt: newUser.salt,
            saltedHash: newUser.saltedHash,
        }
        let newResearcher = await ResearcherSQL.create(researcher)
        return res.status(201).json({
            success:true,
            message:"Successfully created researcher",
            id: newResearcher.id
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
router.route('/study')
.get(async function (req,res){
    try{
        if(req.userData.user_type != global.system){
            return res.status(401).json({
                success:false,
                error: "Unauthorized"
            })
        }
        const studies = await StudySQL.findAll()
        return res.status(200).json({
            success:true,
            studies:studies
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
.post(async function (req,res){
    try{
        if(req.userData.user_type != global.researcher){
            return res.status(401).json({
                success:false,
                error: "You must be a researcher to create a new study"
            })
        }
        const researcher = await ResearcherSQL.findByPk(req.userData.userID)
        if(!researcher){
            return res.status(404).json({
                success:false,
                error: "Unable to fetch researcherID: " + req.userData.userID
            })
        }
        const study = await StudySQL.create({
            study_name:req.body.study_name || "No Study Name",
            start_time:Date.now(),
            Location_IRB:req.body.Location_IRB || "No Location IRB",
            Ethics_Protocol_Number:req.body.Ethics_Protocol_Number || -1,
            description: req.body.description || "No Description",
            headResearcherId: researcher.id
        })
        return res.status(201).json({
            success:true,
            message:"Successfully create session",
            id:study.id
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
router.post('/login',async function (req,res){
    login.login(req,res,ResearcherSQL)
})
router.get('/study/:studyId',async function(req,res){
    try{
        if(req.userData.user_type == global.researcher){
            const researcher = await ResearcherSQL.findByPk(req.userData.userID)
            if(!researcher){
                return res.status(404).json({
                    success:false,
                    error: "Unable to fetch researcherID: " + req.userData.userID
                })
            }
            const study = await StudySQL.findByPk(req.params.studyId)
            if(!study){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch studyID: " + req.params.studyId
                })
            }

        } else if(req.userData.user_type == global.system){

        }else{
            return res.status(401).json({
                success:false,
                error: "You must be a researcher of this study to fetch the data"
            })
        }
        console.log(`SELECT * FROM tagme-quicks where studyId='${req.params.studyId}' FULL OUTER JOIN tagme-quick-interactions ON tagme-quicks.id=tagme-quick-interactions.cognitiveCentivizerId`)
        const quicks = await sequelize.query(" SELECT * FROM `tagme-agains` LEFT JOIN `tagme-again-interactions` ON `tagme-again-interactions`.id=`tagme-again-interactions`.cognitiveCentivizerId UNION ALL SELECT * FROM `tagme-agains` RIGHT JOIN  `tagme-again-interactions` ON `tagme-again-interactions`.id=`tagme-again-interactions`.cognitiveCentivizerId WHERE `tagme-agains`.studyId = '0efe9072-5153-4f7c-bdfb-8de80fe37114';")
        // const quicks = tag_me_quick.findAll({where:{studyId:req.params.studyId},include:[tag_me_quick_interactions,tag_me_quick_misses,tag_me_quick_trials]})
        // const wheres = await tag_me_where.findAll({where:{studyId:req.params.studyId},include:[tag_me_where_interactions,tag_me_where_misses,tag_me_where_trials]})
        // const agains = await tag_me_again.findAll({where:{studyId:req.params.studyId},include:[tag_me_again_interactions,tag_me_again_misses,tag_me_again_trials]})
        // const biggers = await tag_me_bigger.findAll({where:{studyId:req.params.studyId},include:[tag_me_bigger_interactions,tag_me_bigger_misses,tag_me_bigger_trials]})
        // const sames = await tag_me_same.findAll({where:{studyId:req.params.studyId},include:[tag_me_same_interactions,tag_me_same_misses,tag_me_same_trials]})
        // const switchs = await tag_me_switch.findAll({where:{studyId:req.params.studyId},include:[tag_me_switch_interactions,tag_me_switch_misses,tag_me_switch_trials]})
        // const onlys = await tag_me_only.findAll({where:{studyId:req.params.studyId},include:[tag_me_only_interactions,tag_me_only_misses,tag_me_only_trials]})

        return res.status(201).json({
            success:true,
            sessions:{
                quicks:quicks[0],
                // wheres:wheres,
                // agains:agains,
                // biggers:biggers,
                // sames:sames,
                // switchs:switchs,
                // onlys:onlys
            }

        })
    }catch(e){
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
module.exports = router;