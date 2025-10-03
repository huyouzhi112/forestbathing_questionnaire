function sortData(data, title) {
    try {
        if (["participantNumber", "name"].includes(title)) {
            data.sort((a, b) => {
                // console.log(a,b)
                let first = valueFromTitles(title, a)
                let second = valueFromTitles(title, b)
                if (first && second) {

                } else if (first && !second) {
                    return 2
                } else if (!first && second) {
                    return -1
                } else {
                    return 1
                }
                if (first.toLowerCase() > second.toLowerCase()) {
                    return 2
                } else if (first.toLowerCase() == second.toLowerCase()) {
                    return 1
                } else {
                    return -1
                }
            })
        } else {

            data.sort((a, b) => {
                let first = valueFromTitles(title, a)
                let second = valueFromTitles(title, b)
                if (first && second) {

                } else if (first && !second) {
                    return 2
                } else if (!first && second) {
                    return -1
                } else {
                    return 1
                }
                if (first > second) {
                    return 2
                } else if (first == second) {
                    return 1
                } else {
                    return -1
                }
            })
        }

    } catch (e) {
        console.log(e)
    }

}
function createTitles(entity_type, study, studyId = null) {
    if (entity_type == global.cognitive_centivizer) {
        if (study === "coda") {
            return {
                gameID: "Game ID",
                participantNumber: "Participant Number",
                sessionNumber: "Session Number",
                isDemo: "Is Demo",
                trialNum: "Trial Num",
                attemptNum: "Attempt Num",
                picture: "Picture",
                word: "Word",
                responseKeys: "Response Keys",
                responseTime: "Response Time",
                discCond: "Dis Cond",
                correctResponse: "Correct Response",
                accuracy: "Accuracy",
                scoreChange: "RTScore",
                trialScore: "Trial Score",
                dateTime: "Date Time"
            };
        } else if (study === "tune") {
            return {
                cognitiveCentivizerId: "Game ID",
                participantNumber: "Participant Number",
                sessionNumber: "Session Number",
                tune: "Tune",
                responseKeys: "Response",
                reactionTime: "Response Time",
                correctResponse: "Correct Response",
                target: "Target",
                prime: "Prime",
                blockNumber: "Block Number",
                accuracy: "Accuracy",
                scoreChange: "RTScore",
                trialScore: "Trial Score",
                startTime: "Date Time"
            };
        } else if (study === "mood") {
            return {
                cognitiveCentivizerId: "Game ID",
                participantNumber: "Participant Number",
                sessionNumber: "Session Number",
                reactionTime: "Response Time",
                blockNumber: "Block Number",
                gameName: "Game",
                trialNum: "Trial Number",
                attemptNum: "Attempt Number",
                accuracy: "Accuracy",
                scoreChange: "RTScore",
                trialScore: "Trial Score",
                responseLocation: "Response Location",
                targetThere: "Target There",
                firstTargetLocation: "First Target Location",
                secondTargetLocation: "Second Target Location",
                isSameTargetLocation: "Target Is Same Location",
                firstTargetExpression: "First Target Expression",
                secondTargetExpression: "Second Target Expression",
                isSameTargetExpression: "Target Is Same Expression",
                isDistractorTrial: "Is Distractor Trial",
                isDistractorHit: "Distractor is Hit",
                firstDistractorLocation: "First Distractor Location",
                firstDistractorExpression: "First Distractor Expression",
                secondDistractorLocation: "Second Distractor Location",
                secondDistractorExpression: "Second Distractor Expression",
                isSameDistractorExpression: "Distractor Is Same Expression",
                startTime: "Date Time"
            };
        } else if (study == "Button Box") {
            return {
                participantNumber: "Participant Number",
                sessionNumber: "Session Number",
                age: "age",
                buttonBoxType: "Button Box Type",
                startTime: "StartTime",
                endTime: "EndTime",
                finalScore: "Final Score",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                name: "name",
                reactionTime: "reactionTime",
                block: "block",
            }
        } else if (study == "engagement") {
            return { // data fields for engagement study new games
                participantNumber: "Participant Number",
                sessionNumber: "Session Number",
                startTime: "StartTime",
                endTime: "EndTime",
                finalScore: "Final Score",
                isCongruent: "isCongruent",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                reactionTime: "reactionTime",
                point: "point",
                block: "block",
                rewardCondition: "rewardCondition",
                engagementQ: "engagementQ",
                ratings: "ratings"
            };
        } else if (study == "UWO Clinical") {
            return { // data fields for UWO Clinical Study
                participantNumber: "participantNumber",
                block: "block",
                congruentChance: "probability",
                consecutiveCount: "consecutive count",
                startTime: "start time",
                endTime: "end time",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                moleTypes: "moleTypes",
                name: "name",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                ratings: "ratings"
            };
        } else if (study == "UWO Reliability") {
            return { // data fields for UWO Reliability Study
                participantNumber: "participantNumber",
                block: "block",
                congruentChance: "probability",
                consecutiveCount: "consecutive count",
                startTime: "start time",
                endTime: "end time",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                moleTypes: "moleTypes",
                name: "name",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
            };
        } else if (study == "UWO Adversity") {
            return { // data fields for UWO Adversity Study
                participantNumber: "participantNumber",
                block: "block",
                congruentChance: "probability",
                consecutiveCount: "consecutive count",
                startTime: "start time",
                endTime: "end time",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                moleTypes: "moleTypes",
                name: "name",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
            };
        } else if (study == "LTC") {
            return { // data fields for LTC
                participantNumber: "participantNumber",
                congruentChance: "probability",
                startTime: "start time",
                endTime: "end time",
                finalScore: "finalScore",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                moleTypes: "moleTypes",
                name: "name",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                moleDuration: "moleDuration"
            };
        } else if (study == "HAM") {
            return { // data fields for HealthyAgeMart
                participantNumber: "participantNumber",
                userId: "UserId",
                congruentChance: "probability",
                startTime: "start time",
                endTime: "end time",
                finalScore: "finalScore",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                interactionType: "interactionType",
                moleTypes: "moleTypes",
                name: "name",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                moleDuration: "moleDuration"
            };
        } else if (study === "4VRYoung") {
            return {
                participant_number: "participantNumber",
                video_title: "videoTitle",
                createdAt: "startTime",
                num_seconds_played: "pedaledTime (s)",
                total_seconds: "totalTime (s)",
                proportion: "videoPlaythrough (%)",
                num_pedals: "numPedals",
                pedals_per_minutes: "pedalsPerMinutes",
                total_distance: "totalDistance (km)",
                headset_number: "headsetNumber",
            }
        } else if (study === "ForestBathing") {
            return {
                participant_number: "participantNumber",
                session_number: "sessionNumber",
                start_time: "startTime",
                check_point_time: "checkPointTime",
                check_point_id: "checkPointId",
                path_id: "pathId",
                condition_id: "conditionId",
                num_pedals: "numPedals",
                duration: "duration (s)",
            }
        } else if (study === "ForestBathingQuiz") {
            return {
                participant_number: "participantNumber",
                session_number: "sessionNumber",
                start_time: "startTime",
                end_time: "endTime",
                check_point_id: "checkPointId",
                question_id: "questionId",
                response: "response",
                accuracy: "accuracy"
            }
        } else if (study === "socialGameData") {
            return {
                id: "id",
                participant_number: "participantNumber",
                condition: "condition",
                session_number: "sessionNumber",
                start_time: "startTime",
                check_point_time: "check_point_time",
                check_point_id: "checkPointId",
                num_pedals: "num_pedals",
                createdAt: "createdAt",
                updatedAt: "updatedAt"
            }
        } else if (study === "Forest Bathing Questionnaire") {
            return {
                participantNumber: "participantNumber",
                sessionNumber: "sessionNumber",
                phase: "phase",
                sias1: "sias1",
                sias2: "sias2",
                sias3: "sias3",
                sias4: "sias4",
                sias5: "sias5",
                sias6: "sias6",
                sias7: "sias7",
                sias8: "sias8",
                sias9: "sias9",
                sias10: "sias10",
                sias11: "sias11",
                sias12: "sias12",
                sias13: "sias13",
                sias14: "sias14",
                sias15: "sias15",
                sias16: "sias16",
                sias17: "sias17",
                sias18: "sias18",
                sias19: "sias19",
                sias20: "sias20",
                panas1: "panas1",
                panas2: "panas2",
                panas3: "panas3",
                panas4: "panas4",
                panas5: "panas5",
                panas6: "panas6",
                panas7: "panas7",
                panas8: "panas8",
                panas9: "panas9",
                panas10: "panas10",
                ros1: "ros1",
                ros2: "ros2",
                ros3: "ros3",
                ros4: "ros4",
                ros5: "ros5",
                ros6: "ros6",
                vrnq1: "vrnq1",
                vrnq2: "vrnq2",
                vrnq3: "vrnq3",
                vrnq4: "vrnq4",
                vrnq5: "vrnq5",
                vrnq6: "vrnq6",
                vrnq8: "vrnq8",
                vrnq7: "vrnq7",
                vrnq9: "vrnq9",
                vrnq10: "vrnq10",
                vrnq11: "vrnq11",
                vrnq12: "vrnq12",
                vrnq13: "vrnq13",
                vrnq14: "vrnq14",
                vrnq15: "vrnq15",
                vrnq16: "vrnq16",
                vrnq17: "vrnq17",
                sus1: "sus1",
                sus2: "sus2",
                sus3: "sus3",
                sus4: "sus4",
                sus5: "sus5",
                sus6: "sus6",
                sps1: "sps1",
                sps2: "sps2",
                sps3: "sps3",
                sps4: "sps4",
                sps5: "sps5",
                sps6: "sps6",
                spin1: "spin1",
                spin2: "spin2",
                spin3: "spin3",
                spin4: "spin4",
                spin5: "spin5",
                spin6: "spin6",
                spin7: "spin7",
                spin8: "spin8",
                spin9: "spin9",
                spin10: "spin10",
                spin11: "spin11",
                spin12: "spin12",
                spin13: "spin13",
                spin14: "spin14",
                spin15: "spin15",
                spin16: "spin16",
                spin17: "spin17",
                smsad1: "smsad1",
                smsad2: "smsad2",
                smsad3: "smsad3",
                smsad4: "smsad4",
                smsad5: "smsad5",
                smsad6: "smsad6",
                smsad7: "smsad7",
                smsad8: "smsad8",
                smsad9: "smsad9",
                smsad10: "smsad10",
                stai1: "stai1",
                stai2: "stai2",
                stai3: "stai3",
                stai4: "stai4",
                stai5: "stai5",
                stai6: "stai6",
                stai7: "stai7",
                stai8: "stai8",
                stai9: "stai9",
                stai10: "stai10",
                stai11: "stai11",
                stai12: "stai12",
                stai13: "stai13",
                stai14: "stai14",
                stai15: "stai15",
                stai16: "stai16",
                stai17: "stai17",
                stai18: "stai18",
                stai19: "stai19",
                stai20: "stai20",
                vrise1: "vrise1",
                vrise2: "vrise2",
                vrise3: "vrise3",
                vrise4: "vrise4",
                vrise5: "vrise5",
                ieq1: "ieq1",
                ieq2: "ieq2",
                ieq3: "ieq3",
                ieq4: "ieq4",
                ieq5: "ieq5",
                ieq6: "ieq6",
                ieq7: "ieq7",
                ieq8: "ieq8",
                ieq9: "ieq9",
                ieq10: "ieq10",
                ieq11: "ieq11",
                ieq12: "ieq12",
                ieq13: "ieq13",
                ieq14: "ieq14",
                ieq15: "ieq15",
                ieq16: "ieq16",
                ieq17: "ieq17",
                ieq18: "ieq18",
                ieq19: "ieq19",
                ieq20: "ieq20",
                ieq21: "ieq21",
                ieq22: "ieq22",
                ieq23: "ieq23",
                ieq24: "ieq24",
                ieq25: "ieq25",
                ieq26: "ieq26",
                ieq27: "ieq27",
                ieq28: "ieq28",
                siasOrder: "siasOrder",
                panasOrder: "panasOrder",
                rosOrder: "rosOrder",
                spsOrder: "spsOrder",
                spinOrder: "spinOrder",
                smsadOrder: "smsadOrder",
                staiOrder: "staiOrder",
                vriseOrder: "vriseOrder",
                ieqOrder: "ieqOrder",
                vrnqOrder: "vrnqOrder",
                susOrder: "susOrder",
                comments: "comments",
                createdAt: "createdAt",
                updatedAt: "updatedAt",
                startTime: "startTime",
                endTime: "endTime",
            };
        } else if (study === "Forest Ch3 Order") {
            return {
                participant_number: "participant_number",
                session_number: "session_number",
                rank1: "rank1",
                rank2: "rank2",
                rank3: "rank3",
                rank4: "rank4",
                rank5: "rank5",
                rank6: "rank6",
                rank7: "rank7",
                rank8: "rank8",
                createdAt: "createdAt",
                updatedAt: "updatedAt"
            }
        } else if (study === "ForestTopics") {
            return {
                Participant_number: "Participant_number",
                condition: "condition",
                Session_number: "Session_number",
                Checkpoint_id: "Checkpoint_id",
                Sequence: "Sequence",
                Topic_list: "Topic_list",
                Topic_chosen: "Topic_chosen",
                Browse_time: "Browse_time",
                CreatedAt: "CreatedAt",
            }
        } else if (study === "ForestPrepareTime") {
            return {
                Participant_number: "Participant_number",
                condition: "condition",
                Session_number: "Session_number",
                Checkpoint_id: "Checkpoint_id",
                Sequence: "Sequence",
                ReadNoticeTime: "ReadNoticeTime",
                CreatedAt: "CreatedAt",
            }
        } else if (study === "ForestComment") {
            return {
                participant_number: "participant_number",
                session_number: "session_number",
                phase: "phase",
                condition: "condition",
                anxiety_group: "anxiety_group",
                checkpoint: "checkpoint",
                self_efficacy: "self_efficacy",
                overall: "overall",
                created_at: "created_at",
            }
        }else if (study === "ForestNewQuestionnaire") {
            return {
                participant_number: "participant_number",
                session_number: "session_number",
                phase: "phase",
                condition: "condition",
                anxiety_group: "anxiety_group",
                SPIN: "SPIN",
                PSAS: "PSAS",
                ROS: "ROS",
                SUDS: "SUDS",
                MSQ: "MSQ",
                MSQ_Sum: "MSQ_Sum",
                CEQ: "CEQ",
                IEQ: "IEQ",
                SEQ: "SEQ",
                SPIN_order: "SPIN_order",
                PSAS_order: "PSAS_order",
                ROS_order: "ROS_order",
                SEQ_order: "SEQ_order",
                created_at: "created_at",
            }
        }else if (study === "ForestNewQuestionnaireJapan") {
            return {
                participant_number: "participant_number",
                session_number: "session_number",
                phase: "phase",
                condition: "condition",
                anxiety_group: "anxiety_group",
                SPIN: "SPIN",
                PSAS: "PSAS",
                ROS: "ROS",
                SUDS: "SUDS",
                MSQ: "MSQ",
                CEQ: "CEQ",
                IEQ: "IEQ",
                SEQ: "SEQ",
                SPIN_order: "SPIN_order",
                PSAS_order: "PSAS_order",
                ROS_order: "ROS_order",
                created_at: "created_at",
                updated_at: "updated_at",
            }
        }else if (study === "ForestCommentJapan") {
            return {
                participant_number: "participant_number",
                session_number: "session_number",
                phase: "phase",
                condition: "condition",
                anxiety_group: "anxiety_group",
                checkpoint: "checkpoint",
                created_at: "created_at",
                updated_at: "updated_at",
            }
        }else if (study === "ForestCopies") {
            return {
                id: "id",
                combination: "combination",
                max_selections: "max_selections",
                current_selections: "current_selections",
            }
        }else if (study === "ForestSettings") {
            return {
                Participant_number: "Participant_number",
                condition: "condition",
                Session_number: "Session_number",
                Checkpoint_id: "Checkpoint_id",
                Sequence: "Sequence",
                Environment_setting: "Environment_setting",
                Audience_size: "Audience_size",
                Distraction_level: "Distraction_level",
                Browse_time: "Browse_time",
                CreatedAt: "CreatedAt",
            }
        }else if (study === "HAMART") {
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                language: "language",
                congruentChance: "probability",
                consecutiveCount: "consecutiveCount",
                createdAt: "createdAt",
                endTime: "endTime",
                finalScore: "finalScore",
                emotion: "emotion",
                hatChange: "hatChange",
                highProbHole: "highProbHole",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                isPractice: "isPractice",
                isCongruent: "isCongruent",
                interactionType: "interactionType",
                maxMoleNum: "maxMoleNum",
                moleDuration: "moleDuration",
                moleInterval: "moleInterval",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                scoreChange: "scoreChange",
                startTime: "startTime",
                targetColour: "targetColour",
                totalTrials: "totalTrials",
                trialNum: "trialNum",
                updatedAt: "updatedAt",
                waitTime: "waitTime",
            }
        } else if (studyId === "f9bd1341-9280-4d2c-b365-290601faaa95") { // MIE242 2023 Lab3 
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                language: "language",
                congruentChance: "probability",
                consecutiveCount: "consecutiveCount",
                createdAt: "createdAt",
                endTime: "endTime",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                emotion: "emotion",
                greaterNumber: "greaterNumber",
                hatChange: "hatChange",
                highProbHole: "highProbHole",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                interactionType: "interactionType",
                maxMoleNum: "maxMoleNum",
                moleDuration: "moleDuration",
                moleInterval: "moleInterval",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                scoreChange: "scoreChange",
                startTime: "startTime",
                targetColour: "targetColour",
                totalTrials: "totalTrials",
                trialNum: "trialNum",
                updatedAt: "updatedAt",
                waitTime: "waitTime",
                distractor: "distractor",
            }
        } else if (studyId === "63e6ca57-c53d-404b-bd17-66269019d1be" || studyId === "d5d66bcc-e94d-4896-be01-4cd7577ebe1c") { // MIE242 2023 and 2024 Lab4
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                orderNumber: "orderNumber",
                language: "language",
                createdAt: "createdAt",
                updatedAt: "updatedAt",
                startTime: "startTime",
                endTime: "endTime",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                interactionType: "interactionType",
                moleDuration: "moleDuration",
                moleInterval: "moleInterval",
                cryDuration: "cryDuration",
                moleTypes: "moleTypes",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                position1: "position1",
                position2: "position2",
                position3: "position3",
                position4: "position4",
                position5: "position5",
                position6: "position6",
                cardSelected: "cardSelected",
                cardSelectedList: "cardSelectedList",
                cardUnselectedList: "cardUnselectedList",
                cardShownList: "cardShownList",
                cardHiddenList: "cardHiddenList",
                livesChange: "livesChange",
                livesCurrent: "livesCurrent",
                scoreChange: "scoreChange",
                scoreCurrent: "scoreCurrent",
                finalScore: "finalScore",
                setChange: "setChange",
                level: "level",
                cardList: "cardList",
                numLives: "numLives",
                results: "results",
                gameEnd: "gameEnd",
                trialNum: "trialNum",
                totalTrials: "totalTrials",
                numHitCard: "numHitCard",
                levelsPlayed: "levelsPlayed",
                gameComplete: "gameComplete",
            }
        } else if (studyId === "382cb9f9-94be-4a68-aadf-fbdc472339ae" || studyId === "4c7c7f8e-99c7-45e2-a69e-ac9ccc5d06ea" || studyId === "0223c4d1-f7f7-454a-8bfd-5dd784a33538" 
            || studyId === "19fc0c60-0de9-480a-a622-758cc5d1333b" || studyId === "35c45255-ff83-4832-b8e5-3e3e081415f6" || studyId === "88324fac-32e7-4633-ba72-4d685e7bec59" 
            || studyId === "35c45255-ff83-4832-b8e5-3e3e081415f6_2025" || studyId === "19fc0c60-0de9-480a-a622-758cc5d1333b_2025" || studyId === "88324fac-32e7-4633-ba72-4d685e7bec59_2025" ) { // Senior Regular and Senior Gardener and US High School and MIE 242 2024
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                language: "language",
                congruentChance: "probability",
                consecutiveCount: "consecutiveCount",
                createdAt: "createdAt",
                endTime: "endTime",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                emotion: "emotion",
                greaterNumber: "greaterNumber",
                hatChange: "hatChange",
                highProbHole: "highProbHole",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                interactionType: "interactionType",
                maxMoleNum: "maxMoleNum",
                moleDuration: "moleDuration",
                trialMoleDuration: "trialMoleDuration",
                moleInterval: "moleInterval",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                scoreChange: "scoreChange",
                startTime: "startTime",
                targetColour: "targetColour",
                totalTrials: "totalTrials",
                trialNum: "trialNum",
                updatedAt: "updatedAt",
                waitTime: "waitTime",
            };
        } else if (studyId === "943eead2-3195-4b20-bc8e-be4fbe6db5cd") { // Senior Card
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                language: "language",
                congruentChance: "probability",
                consecutiveCount: "consecutiveCount",
                createdAt: "createdAt",
                endTime: "endTime",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                emotion: "emotion",
                greaterNumber: "greaterNumber",
                hatChange: "hatChange",
                highProbHole: "highProbHole",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                interactionType: "interactionType",
                maxMoleNum: "maxMoleNum",
                moleDuration: "moleDuration",
                trialMoleDuration: "trialMoleDuration",
                moleInterval: "moleInterval",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                scoreChange: "scoreChange",
                startTime: "startTime",
                targetColour: "targetColour",
                totalTrials: "totalTrials",
                trialNum: "trialNum",
                updatedAt: "updatedAt",
                waitTime: "waitTime",
                distractor: "distractor",
            }
        } else if (studyId === "69554d6f-8c9e-4c31-bccd-b2e039f54e89") { // Florida Study
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                language: "language",
                congruentChance: "probability",
                consecutiveCount: "consecutiveCount",
                createdAt: "createdAt",
                endTime: "endTime",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                emotion: "emotion",
                greaterNumber: "greaterNumber",
                hatChange: "hatChange",
                highProbHole: "highProbHole",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                interactionType: "interactionType",
                maxMoleNum: "maxMoleNum",
                moleDuration: "moleDuration",
                trialMoleDuration: "trialMoleDuration",
                moleInterval: "moleInterval",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                scoreChange: "scoreChange",
                startTime: "startTime",
                targetColour: "targetColour",
                totalTrials: "totalTrials",
                trialNum: "trialNum",
                updatedAt: "updatedAt",
                waitTime: "waitTime",
            };
        }

        else if (studyId === "brainme_word_game_data") { // Brain-Me Word Detailed Data
            return {
                studyId: "Study ID",
                cognitiveCentivizerId: "Cognitive Centivizer ID",
                sessionNumber: "Session Number",
                participantNumber: "Participant Number",
                blockNumber: "Block Number",
                keywordNumber: "Keyword Number",
                language: "Language",
                createdAt: "Created At",
                endTime: "End Time",
                finalScore: "Final Score",
                holeId: "Hole ID",
                holeIds: "Hole IDs",
                holeLayout: "Hole Layout",
                interactionType: "Interaction Type",
                moleDuration: "Mole Duration",
                trialMoleDuration: "Trial Mole Duration",
                moleInterval: "Mole Interval",
                moleTypes: "Mole Types",
                numHoles: "Number of Holes",
                numRows: "Number of Rows",
                reactionTime: "Reaction Time",
                rule: "Rule",
                scoreChange: "Score Change",
                startTime: "Start Time",
                totalTrials: "Total Trials",
                trialNum: "Trial Number",
                updatedAt: "Updated At",
                isCongruent: "Is Congruent"
            };
        }
        else if (studyId.trim() === "mie242_demographics" || studyId.trim() === "mie242_demographics_reuse_2024") {
            return {
                userId: "userId",
                labNumber: "labNumber",
                sex: "sex",
                age: "age",
                ipAddress: "ipAddress",
                createdAt: "createdAt",
                updatedAt: "updatedAt",
            };

        }
        else if (studyId.trim() === "mie242_2025_demographics") {
            return {
                userId: "userId",
                sex: "sex",
                age: "age",
                ipAddress: "ipAddress",
                createdAt: "createdAt",
                updatedAt: "updatedAt",
            };

        }
        else if (studyId.trim().includes("Demographics")) {

            return {
                userId: "userId",
                nickname: "nickname",
                sex: "sex",
                age: "age",
                consent: "consent",
                createdAt: "createdAt",
                updatedAt: "updatedAt",
                tabletId: "tabletId",
                ipAddress: "ipAddress",
                InitialIpAddress: "InitialIpAddress",
            };
        }
        else if (studyId.trim() === "ipAddress") {
            return {
                id: "id",
                userId: "userId",
                studyId: "studyId",
                ipAddress: "ipAddress",
                createdAt: "createdAt",
                updatedAt: "updatedAt",
            };

        }
        else if (studyId === "0b02ddff-c018-4537-aec9-fea05b85e571") { // EEG
            return {
                studyId: "studyId",
                cognitiveCentivizerId: "cognitiveCentivizerId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                language: "language",
                congruentChance: "probability",
                consecutiveCount: "consecutiveCount",
                createdAt: "createdAt",
                endTime: "endTime",
                finalScore: "finalScore",
                isCongruent: "isCongruent",
                emotion: "emotion",
                greaterNumber: "greaterNumber",
                hatChange: "hatChange",
                highProbHole: "highProbHole",
                holeProb: "holeProb",
                holeIds: "holeIds",
                holeId: "holeId",
                holeLayout: "holeLayout",
                interactionType: "interactionType",
                maxMoleNum: "maxMoleNum",
                moleDuration: "moleDuration",
                trialMoleDuration: "trialMoleDuration",
                moleInterval: "moleInterval",
                moleTypes: "moleTypes",
                nBack: "nBack",
                name: "name",
                numHoles: "numHoles",
                numRows: "numRows",
                reactionTime: "reactionTime",
                rule: "rule",
                ruleSwitch: "ruleSwitch",
                scoreChange: "scoreChange",
                startTime: "startTime",
                targetColour: "targetColour",
                totalTrials: "totalTrials",
                trialNum: "trialNum",
                updatedAt: "updatedAt",
                waitTime: "waitTime",
                distractor: "distractor",
                trialTime: "trialTime",
                trialUnixTime: "trialUnixTime",
            }
        }
        else if (studyId.trim() === "tagme_only_game_data") {
            return {
                studyId: "Study ID",
                cognitiveCentivizerId: "Cognitive Centivizer ID",
                sessionNumber: "Session Number",
                participantNumber: "Participant Number",
                blockNumber: "Block Number",
                language: "Language",
                createdAt: "Created At",
                endTime: "End Time",
                finalScore: "Final Score",
                holeId: "Hole ID",
                holeLayout: "Hole Layout",
                interactionType: "Interaction Type",
                moleDuration: "Mole Duration",
                trialMoleDuration: "Trial Mole Duration",
                moleInterval: "Mole Interval",
                moleType: "Mole Type",
                numHoles: "Number of Holes",
                numRows: "Number of Rows",
                reactionTime: "Reaction Time",
                scoreChange: "Score Change",
                startTime: "Start Time",
                totalTrials: "Total Trials",
                trialNum: "Trial Number",
                updatedAt: "Updated At"
            };
        }

        return {
            studyId: "studyId",
            cognitiveCentivizerId: "cognitiveCentivizerId",
            sessionNumber: "sessionNumber",
            participantNumber: "participantNumber",
            blockNumber: "blockNumber",
            language: "language",
            congruentChance: "probability",
            consecutiveCount: "consecutiveCount",
            createdAt: "createdAt",
            endTime: "endTime",
            finalScore: "finalScore",
            isCongruent: "isCongruent",
            emotion: "emotion",
            greaterNumber: "greaterNumber",
            hatChange: "hatChange",
            highProbHole: "highProbHole",
            holeProb: "holeProb",
            holeIds: "holeIds",
            holeId: "holeId",
            holeLayout: "holeLayout",
            interactionType: "interactionType",
            maxMoleNum: "maxMoleNum",
            moleDuration: "moleDuration",
            moleInterval: "moleInterval",
            moleTypes: "moleTypes",
            nBack: "nBack",
            name: "name",
            numHoles: "numHoles",
            numRows: "numRows",
            reactionTime: "reactionTime",
            rule: "rule",
            ruleSwitch: "ruleSwitch",
            scoreChange: "scoreChange",
            startTime: "startTime",
            targetColour: "targetColour",
            totalTrials: "totalTrials",
            trialNum: "trialNum",
            updatedAt: "updatedAt",
            waitTime: "waitTime",
        };
    } else if (entity_type == global.interactions) {
        return {
            cognitiveCentivizerId: "Game ID",
            id: "Interaction #",
            trialNum: "Trial Number",
            time: "Time",
            reactionTime: "RT",
            interactionType: "Type of Interaction",
            scoreChange: "Score Change",
            moleType: "Mole Type",
        };
    } else if (entity_type == global.misses) {
        return {
            cognitiveCentivizerId: "Game ID",
            id: "Miss #",
            trialNum: "Trial Number",
            time: "Time",
            interactionType: "Type of Interaction",
            scoreChange: "Score Change",
        };
    } else if (entity_type == global.trials) {
        return {
            cognitiveCentivizerId: "Game ID",
            id: "Trial #",
            startTime: "Start Time",
            holeIds: "Hole Ids",
            moleTypes: "Mole Types",
            greaterNumber: "Greater Number",
            waitTime: "Wait Time",
            targetColour: "Target Colour",
            rule: "Rule",
            highProbHole: "High Prob Hole",
        };
    }
}

function createScoreTitles(entity_type, study, studyId = null) {
    if (entity_type == global.cognitive_centivizer) {
        if (studyId === "brainme_word_game_data") { // Brain-Me Word Score Data
            return {
                id: "id",
                studyId: "studyId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                name: "name",
                totalTrials: "totalTrials",
                finalScore: "finalScore",
                startTime: "startTime",
                endTime: "endTime"
            }
        }
        else if (studyId === "63e6ca57-c53d-404b-bd17-66269019d1be" || studyId === "d5d66bcc-e94d-4896-be01-4cd7577ebe1c") { // MIE242 2023 Lab4 & MIE242 2024 Lab4
            return {
                id: "id",
                studyId: "studyId",
                sessionNumber: "sessionNumber",
                participantNumber: "participantNumber",
                blockNumber: "blockNumber",
                name: "name",
                totalTrials: "totalTrials",
                finalScore: "finalScore",
                startTime: "startTime",
                endTime: "endTime",
                numHitCard: "numHitCard",
                levelsPlayed: "levelsPlayed",
                gameComplete: "gameComplete",
            }
        }
        return {
            id: "id",
            studyId: "studyId",
            sessionNumber: "sessionNumber",
            participantNumber: "participantNumber",
            blockNumber: "blockNumber",
            name: "name",
            totalTrials: "totalTrials",
            finalScore: "finalScore",
            startTime: "startTime",
            endTime: "endTime"
        }
    }
}


function valueFromTitles(title, entity) {
    // console.log(title,entity)
    if (title == "startTime" || title == "endTime") {
        if (entity['session']) {
            return moment(entity['session'][title]).format('MM/DD/YY');
        }
        return moment(entity[title]).format('MM/DD/YY');
    } else if (title == 'misses' || title == 'trials' || title == 'interactions') {
        return entity[title].length
    } else if (entity['session']) {
        return entity['session'][title]
    } else {
        return entity[title]
    }
}
let search_terms = ['sessionNumber', 'name', 'startTime']
function searchThroughData(inputData, data) {
    if (inputData == '') {
        return data
    }
    let matchingData = []
    let indexes = []
    inputData = inputData.toLowerCase()
    data.forEach((datapoint, index) => {
        for (let key in datapoint['session']) {
            // console.log(key)
            if (datapoint['session'][key] && search_terms.includes(key)) {
                if (datapoint['session'][key].toString().toLowerCase().includes(inputData)) {
                    if (!indexes.includes(index)) {
                        matchingData.push(datapoint)
                        indexes.push(index)
                    }
                }
            }

        }
    })
    return matchingData
}
