// Forgive me for I have sinned. This is the only way I could think of to join so many different tables with different columns
const query = `SELECT * FROM (SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime  
    FROM \`centivizer\`.\`tagme-again-interactions\`
    union all
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-bigger-interactions\`
    union all
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-only-interactions\`
    union all
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-quick-interactions\`
    union all
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-same-interactions\`
    union all
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-switch-interactions\`
    union all
    SELECT
    "interaction" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeId AS holeIds, id, interactionType, moletype AS moleTypes, reactionTime, NULL AS rule, scoreChange,NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-where-interactions\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-again-trials\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-bigger-trials\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-only-trials\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-quick-trials\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, targetColour, NULL AS time, trialNum, updatedAt, waitTime 
    FROM \`centivizer\`.\`tagme-same-trials\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-switch-trials\`
    union all
    SELECT 
     "trial" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, highProbHole, holeIds, NULL AS id, NULL AS interactionType, moleTypes, NULL AS reactionTime, NULL AS rule, NULL AS scoreChange, startTime, NULL AS targetColour, NULL AS  time, trialNum, updatedAt, NULL AS waitTime 
    FROM \`centivizer\`.\`tagme-where-trials\`
    union all
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-again-misses\`
    union all 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-bigger-misses\`
    union all 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-only-misses\`
    union all 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-quick-misses\`
    union all 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-same-misses\`
    union all 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-switch-misses\`
    union all 
    SELECT "misses" as type, cognitiveCentivizerId, createdAt, NULL AS greaterNumber, NULL AS highProbHole, NULL AS holeIds, id, interactionType, NULL AS moleTypes, NULL AS reactionTime, NULL AS rule, scoreChange, NULL AS startTime, NULL AS targetColour, time, trialNum, updatedAt, NULL AS waitTime	  
    FROM \`centivizer\`.\`tagme-where-misses\`) as data 
    JOIN
    (SELECT blockNumber, congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, maxMoleNum, moleDuration, moleInterval, name, nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-agains\`
    WHERE studyId=:studyId
    UNION ALL
    SELECT  blockNumber, congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-biggers\`
    WHERE studyId=:studyId
    UNION ALL
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-onlies\`
    WHERE studyId=:studyId
    UNION ALL
    SELECT blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-quicks\`
    WHERE studyId=:studyId
    UNION ALL
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-sames\`
    WHERE studyId=:studyId
    UNION ALL
    SELECT  blockNumber, NULL AS congruentChance, consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-switches\`
    WHERE studyId=:studyId
    UNION ALL
    SELECT  blockNumber, NULL AS congruentChance, NULL AS consecutiveCount, createdAt, cryDuration, endTime, finalScore, NULL AS hatChange, holeLayout, id, language, NULL AS maxMoleNum, moleDuration, moleInterval, name, NULL AS nBack, numHoles, numRows, orderNumber, participantId, participantNumber, sessionNumber, startTime, studyId, NULL AS totalTrials, updatedAt
    FROM \`centivizer\`.\`tagme-wheres\`
    WHERE studyId=:studyId
    ) AS game
    ON data.cognitiveCentivizerId=game.id;`

module.exports = query;