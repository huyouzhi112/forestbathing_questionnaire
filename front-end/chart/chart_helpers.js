        // create all arrays for caching
        window.WMfullDateArray = [];
        window.WMfullScoreArray = [];
        window.CSfullDateArray = [];
        window.CSfullScoreArray = [];
        window.RIfullDateArray = [];
        window.RIfullScoreArray = [];
        
        window.WMconfig;
        window.myWMLine;
        window.CSconfig;
        window.myCSLine;
        window.RIconfig;
        window.myRILine;
            
        window.currWMfilter = "week";
        window.currCSfilter = "week";
        window.currRIfilter = "week";
        window.scoreIndex;
        
        window.chartColors = {
        	// for centivizer proj
        	blue: 'rgb(50, 169, 243)',
        	red: 'rgb(255, 99, 132)',
	        yellow: 'rgb(255, 205, 86)',

        };
        
        var color = Chart.helpers.color;
        
        var configTemplate = {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'title for chart',
                    lineTension: 0,
                    backgroundColor: color(window.chartColors.blue).alpha(0.3).rgbString(),
                    borderColor: window.chartColors.blue,
                    fill: true,
                    data: [],

                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                title: {
                    text: 'Chart.js Time Scale'
                },
                scales: {
                    xAxes: [{
                        type: 'time',
                        time: {
                            unit: 'day',
                            unitStepSize: 1,
                            displayFormats: {
                                'day': 'MMM DD',
                                'month': 'MMM DD',
                                'year': 'MMM DD'
                            },
                            tooltipFormat: 'll HH:mm'
                        },
                        scaleLabel: {
                            display: true,
                            labelString: 'Date'
                        }
                    }],
                    yAxes: [{
                        scaleLabel: {
                            display: true,
                            labelString: 'Score'
                        }
                    }]
                },
            }
        };
        
        function createConfig() {
            var config;
            return config = JSON.parse(JSON.stringify(configTemplate));
        }
        
        function createChart(currConfig, nameString, htmlElement, fullDateArray, fullScoreArray) {
            
            currConfig.data.datasets[0].label = nameString;
            
            var currCtx = document.getElementById(htmlElement).getContext('2d');
            var line = new Chart(currCtx, currConfig);
            
            graphHistory (currConfig, fullDateArray, fullScoreArray, 'week');
            line.update(0);
            
            return line;
        }

        function createButtonFilter(buttonID, currConfig, currLine, filter) {
        
            document.getElementById(buttonID).addEventListener('click', function() {
                
                if(currConfig.data.datasets[0].label == "Cognitive Speed Chart"){
                    currCSfilter = filter;
                    fullDateArray = CSfullDateArray;
                    fullScoreArray = CSfullScoreArray;
                }
                else if(currConfig.data.datasets[0].label == "Working Memory Chart"){
                    currWMfilter = filter;
                    fullDateArray = WMfullDateArray;
                    fullScoreArray = WMfullScoreArray;
                }
                else if (currConfig.data.datasets[0].label == "Response Inhibition Chart"){
                    currRIfilter = filter;
                    fullDateArray = RIfullDateArray;
                    fullScoreArray = RIfullScoreArray;
                }
                else{
                    console.log("Error: config name does not match expected")
                }
                graphHistory (currConfig, fullDateArray, fullScoreArray, filter);
                currLine.update(0);
            }); 
        }
    
        function randomNum(max, min){
            return Math.floor(Math.random()*(max - min));
        }
        
        /* random data generation for populating data */
        function randomDate() {
            // get month
            var mm = randomNum(12, 1).toString();
            var dd = randomNum(31, 1).toString();
            var yyyy = 2019;
            return moment(yyyy + '-' + mm + '-' + dd);
        }
        
        function getRandDateArray (numDates) {
            var startdate = new moment();
            // add random date that is 1-200 hours from start date
            var dateArray = [];
            for (var i = 0; i < numDates; i++){
                var endDate = moment(startdate).subtract(moment.duration(randomNum(3,1), 'days'));
                startdate = endDate;
                dateArray.unshift(endDate);
            }
            return dateArray;
        }
        
        function getRandScoresArray (numScores) {
            var scoreArray = [];
            for (var i = 0; i < numScores; i++){
                scoreArray.push(randomNum(1500,1));
            }
            return scoreArray;
        }
        
        // allign scores array with date array with filter
        function allignScore (scoreArray, num) {
            var newScoreArray = [];
            
            for (var i = scoreArray.length; i >= scoreArray.length - num; i--){
                newScoreArray.unshift(scoreArray[i]); 
            }
            
            return newScoreArray;
        }
        
        // graph history with given filter (week, month, year)
        function graphHistory (config, dateArray, scoreArray, filter) {
            
            config.data.labels = [];
            config.data.datasets[0].data = [];
            
            var historyLength = 0;
            if(filter == 'week'){
                historyLength = 7;

            }
            else if(filter == 'month'){
                historyLength = 90;

            }
            else if(filter == 'year'){
                historyLength = 360;
            }
            else{
                console.log("ERROR: incorrect filter, enter either week, month, or year");
            }
            
            var newDateArray = generateHistory(dateArray, historyLength);
            var newScoreArray = allignScore(scoreArray, newDateArray.length-1);

            config.data.labels = newDateArray;
            config.data.datasets[0].data = newScoreArray;
            
            if(filter == 'week') {
                config.options.scales.xAxes[0].time.unit = 'day';
                config.options.scales.xAxes[0].time.unitStepSize = 1;
            }
            else if(filter == 'month') {
                config.options.scales.xAxes[0].time.unit = 'day';
                config.options.scales.xAxes[0].time.unitStepSize = 20;
            }
            else if(filter == 'year') {
                config.options.scales.xAxes[0].time.unit = 'month';
                config.options.scales.xAxes[0].time.unitStepSize = 1;
            }
            else {
                console.log("ERROR: incorrect filter, enter either week, month, or year")
            }
            
        }
        
        // generate history with given duration (in days)
        function generateHistory (dateArray, duration) {
            
            var newDateArray = [];
            var totalDates = dateArray.length-1;
            var firstDate = moment(dateArray[totalDates]);
            var pastDate = moment(firstDate.subtract(moment.duration(duration, 'days'))); 
            newDateArray.unshift(firstDate);
            
            for (var i = totalDates; i >= 0; i--) {
                if(dateArray[i].isAfter(pastDate) | dateArray[i].isSame(firstDate)) {
                    newDateArray.unshift(dateArray[i]);
                }
                else{
                   break;
               }
            }
            return newDateArray;
        }
        
        
        function updateAllScores(currScore) {

                parseScore(currScore);
                graphHistory (WMconfig, WMfullDateArray, WMfullScoreArray, currWMfilter);
                graphHistory (CSconfig, CSfullDateArray, CSfullScoreArray, currCSfilter);
                graphHistory (RIconfig, RIfullDateArray, RIfullScoreArray, currRIfilter);
                myWMLine.update(0);
                myCSLine.update(0);
                myRILine.update(0);
        }

        function createUpdateButton(buttonID, currScore) {

            document.getElementById(buttonID).addEventListener('click', function() {
                
                // new scores is to mimic API response from server, is just same array but added with some points
                parseScore(currScore);
                graphHistory (WMconfig, WMfullDateArray, WMfullScoreArray, currWMfilter);
                graphHistory (CSconfig, CSfullDateArray, CSfullScoreArray, currCSfilter);
                graphHistory (RIconfig, RIfullDateArray, RIfullScoreArray, currRIfilter);
                myWMLine.update(0);
                myCSLine.update(0);
                myRILine.update(0);

            }); 
        }
        
        /*function parseScore (currScores) {
            
            var scoreArray = JSON.parse(currScores);
            
            // if all new arrays, push in value from beginning
            if(CSfullDateArray.length == 0 | WMfullDateArray.length == 0 | RIfullDateArray.length == 0) {
                var totalScores = scoreArray["Scores"].length;
                for (var i = 0 ; i < totalScores; i++ ){

                    if(scoreArray["Scores"][i]["CognitiveSpeed"] > -1){
                        CSfullScoreArray.push(scoreArray["Scores"][i]["CognitiveSpeed"]);
                        CSfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    if(scoreArray["Scores"][i]["WorkingMemory"] > -1){
                        WMfullScoreArray.push(scoreArray["Scores"][i]["WorkingMemory"]);
                        WMfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    if(scoreArray["Scores"][i]["ResponseInhibition"] > -1){
                        RIfullScoreArray.push(scoreArray["Scores"][i]["ResponseInhibition"]);
                        RIfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    
                    scoreIndex = totalScores;
                }
            }
            // if previously had value, just append onto previous array (save computation time)
            else if (totalScores > scoreIndex) {
                for (var i = scoreIndex; i < totalScores; i++ ){

                    if(scoreArray["Scores"][i]["CognitiveSpeed"] > -1){
                        CSfullScoreArray.push(scoreArray["Scores"][i]["CognitiveSpeed"]);
                        CSfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    if(scoreArray["Scores"][i]["WorkingMemory"] > -1){
                        WMfullScoreArray.push(scoreArray["Scores"][i]["WorkingMemory"]);
                        WMfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    if(scoreArray["Scores"][i]["ResponseInhibition"] > -1){
                        RIfullScoreArray.push(scoreArray["Scores"][i]["ResponseInhibition"]);
                        RIfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                }
            }
        }*/
        
        function parseScore (currScores) {
            
            var scoreArray = JSON.parse(currScores);
            
            // empty all.
            WMfullDateArray = [];
            WMfullScoreArray = [];
            CSfullDateArray = [];
            CSfullScoreArray = [];
            RIfullDateArray = [];
            RIfullScoreArray = [];
            
                var totalScores = scoreArray["Scores"].length;
                for (var i = 0 ; i < totalScores; i++ ){

                    if(scoreArray["Scores"][i]["CognitiveSpeed"] > -1){
                        CSfullScoreArray.push(scoreArray["Scores"][i]["CognitiveSpeed"]);
                        CSfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    if(scoreArray["Scores"][i]["WorkingMemory"] > -1){
                        WMfullScoreArray.push(scoreArray["Scores"][i]["WorkingMemory"]);
                        WMfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    if(scoreArray["Scores"][i]["ResponseInhibition"] > -1){
                        RIfullScoreArray.push(scoreArray["Scores"][i]["ResponseInhibition"]);
                        RIfullDateArray.push(moment(scoreArray["Scores"][i]["DateTime"]));
                    }
                    
                }
    
        }
        
        // get todays date in ISO format
        function getToday () {
            return moment();
        }
        
        /* currently unused start */

        function addNewDate (dateArray) {
            var endDate = dateArray[dateArray.length-1];
            var newDate = moment(endDate).subtract(moment.duration(randomNum(7,1), 'days')); 
            dateArray.unshift(newDate);
        }
        
        function addNewScore (scoreArray) {
            scoreArray.unshift(randomNum(1500,1));
        }
        
        function removeScore (scoreArray) {
            scoreArray.shift();
        }
        
        function removeDate (dateArray) {
            dateArray.shift();
        }
        
