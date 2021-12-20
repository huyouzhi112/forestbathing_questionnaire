async function main(){
    const userData = await getResidentData();
    if(userData){
        document.getElementById("distance_summary").innerHTML = userData.distanceCovered.toFixed(2)
        document.getElementById("video_summary").innerHTML = userData.timesPlayed
        document.getElementById("hours_summary").innerHTML = userData.totalTime.toFixed(0)
        document.getElementById("maps_summary").innerHTML = userData.totalMapsDiscovered

        let speedBlock = document.getElementById("speedSelector")
        let speed = userData.speed || [];
        Object.keys(speed).map((item, index)=>{
            var option = document.createElement("option");
            option.value = item;
            option.text  = item;
            if (index == 0) {
                option.selected = true;
            }
            speedBlock.appendChild(option)
        })

        let speedLabels = []
        if (speed[document.getElementById("speedSelector").value] === undefined) {
            speedLabels = []
        }
        else {
            speedLabels = Array.from(Array(speed[document.getElementById("speedSelector").value].length)).map((_, i) => 5 + i * 5)
        }

        let speedData = {
            labels: Array.from(Array(speedLabels.length)).map((_, i) => 5 + i * 5), //[5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100,105,110,115,120,125,130,135,140,145,150,155,160,165,170,175,180,185,190,195],
            datasets:[{
                label:'Speed',
                data: speed[document.getElementById("speedSelector").value],
                backgroundColor: "#3eb4ba",
            }],
        }

        let seconds = []
        if (speed[document.getElementById("speedSelector").value] === undefined) {
            seconds = []
        }
        else {
            seconds = Array.from(Array(speed[document.getElementById("speedSelector").value].length)).map((_, i) => 5 + i * 5)
        }

        let speedChart = document.getElementById('speedChart').getContext('2d');
        let speedLineChart = new Chart(speedChart, {
            type:'line',
            data:speedData,
            options:{
                maintainAspectRatio: false,
                responsive: false,
                plugins: {
                    legend: {
                        display: false,
                    },
                    title:{
                        display:false,
                        text:'Toronto Harbourfront', // name of video
                    },
                },
                scales: {
                    x: {
                        // title: {
                        //     display: true,
                        //     text: 'seconds'
                        // },
                        // suggestedMin: 0,
                        ticks: {
                        // beginAtZero: true,
                            callback: function(value, index, seconds) {
                                return 5*value + 's';
                            }
                        }
                    },
                    y: {
                        suggestedMin: 0,
                        ticks: {
                            beginAtZero: true,
                            callback: function(value, index, values) {
                                return value + 'km/h';
                            }
                        }
                    }
                }
            }
        });
        document.getElementById('speedSelector').addEventListener("change",()=>{
            let newSpeedData = {
                labels:Array.from(Array(speed[document.getElementById("speedSelector").value].length)).map((_, i) => 5 + i * 5),
                datasets:[{
                    label:'Speed',
                    data: speed[document.getElementById("speedSelector").value],
                    backgroundColor: "#3eb4ba",
                }],
                }
                speedLineChart.config.data = newSpeedData
                speedLineChart.update();
        },false)

        let favMaps = userData.videos || [];
        let labels = Object.keys(favMaps);

        // grouping smalls slices method obtained from https://stackoverflow.com/questions/61212912/how-to-group-smaller-pie-chart-slices-together-to-improve-readability-in-chartjs
        const values = Object.values(favMaps).map(v => Number(v));
        const valueSum = values.reduce((a, b) => a + b, 0);
        const thresholdPercent = 0; // point at which entries should be grouped under "Other"
        const slices = values.map((v, i) => ({ label: labels[i], value: v }))
        .reduce((accumulator, currObj) => {
            const percent = 100 * currObj.value / valueSum;
            if (percent < thresholdPercent) {
            const others = accumulator.find(o => o.label == 'Others');
            if (!others) {
                return accumulator.concat({ label: 'Others', value: currObj.value });
            }
            others.value += currObj.value;
            } else {
            accumulator.push(currObj);
            }
            return accumulator;
        }, []);

        let myLabels = slices.map(o => o.label);
        let myData = slices.map(o => o.value);

        arrayOfObj = myLabels.map(function(d, i) {
            return {
                label: d,
                data: myData[i] || 0
            };
        });
        sortedArrayOfObj = arrayOfObj.sort(function(a, b) {
            return b.data - a.data;
        });
        
        newArrayLabel = [];
        newArrayData = [];
        sortedArrayOfObj.forEach(function(d){
        newArrayLabel.push(d.label);
        newArrayData.push(d.data);
        });

        // colours repeat after 20 entries
        let colors = [
            'rgb(107,212,219)',
            'rgb(246,127,119)',
            'rgb(255,211,145)',
            'rgb(96,153,45)',
            'rgb(217,187,249)',
            'rgb(7,59,76)',
            'rgb(156,13,56)',
            'rgb(214,219,178)',
            'rgb(149,147,217)',
            'rgb(98,88,52)',
            'rgb(204,89,210)',
            'rgb(172,172,172)',
            'rgb(77,104,90)',
            'rgb(3,26,107)',
            'rgb(0,175,84)',
            'rgb(252,236,82)',
            'rgb(165,190,0)',
            'rgb(175,210,233)',
            'rgb(249,194,46)',
            'rgb(12,10,62)'
        ];

        let favMapsChart = document.getElementById('favMapsChart').getContext('2d');

        // previously a donut chart, but not practical for large amount of data
        // let favMapsDonutChart = new Chart(favMapsChart, {
        //     type:'doughnut',
        //     data: {
        //         labels: slices.map(o => o.label),
        //         datasets: [{
        //             data: slices.map(o => o.value),
        //             backgroundColor: colors,
        //             borderWidth: 1
        //         }]
        //     },
        //     options:{
        //         maintainAspectRatio: false,
        //         responsive: false,
        //         plugins: {
        //             legend: {
        //                 display: true,
        //                 position: 'bottom',
        //             }
        //         }
        //     }
        // });

        let favMapsBarChart = new Chart (favMapsChart, {
            type:'bar',
            data: {
                labels: newArrayLabel,
                datasets: [{
                    data: newArrayData,
                    backgroundColor: colors
                }]
            },
            options:{
                maintainAspectRatio: false,
                responsive: true,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false,
                        position: 'bottom',
                    }
                }
            }
        });

        const entriesToShow = 9 // an approximation, reality is a bit more
        // 325/x = entriesToShow/total
        var adjustedHeight = (325*(userData.totalMapsDiscovered)/entriesToShow).toFixed(0)
        const heightText = `${adjustedHeight}px`
        document.getElementById("subcontainer").style.height = heightText


        var today = new Date();
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const days2021 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
        let currentWeek = userData.currentWeek // shared variable
        let weekStartDates = userData.weekStartDates || [] // shared variable

        // MINUTES CARD

        // let dailyMinutes = userData.dailyMinutes || []
        let dailyMinutesByWeek = userData.dailyMinutesByWeek || []
        // let weekData = dailyMinutesByWeek[currentWeek]

        let weekMinutesInYear = userData.weekMinutesInYear || []
        weekMinutesInYear = Object.values(weekMinutesInYear)
        var minutesArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (var i = 0; i < 12; i++) {
            var minutesNestedArrayCopy = []
            for (var j = 0; j < 5; j++) {
                minutesNestedArrayCopy.push(weekMinutesInYear[i][j])
            }
            minutesArrayCopy.push(minutesNestedArrayCopy)
        }
        var weeklyMinutesArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (var i = 0; i < 51; i++) {
            var weeklyMinutesNestedArrayCopy = []
            for (var j = 0; j < 7; j++) {
                weeklyMinutesNestedArrayCopy.push(dailyMinutesByWeek[i][j])
            }
            weeklyMinutesArrayCopy.push(weeklyMinutesNestedArrayCopy)
        }
        let minutesInYear = userData.minutesInYear || []

        var currWeekMinutes
        var currMonthMinutes
        var visited_minutes = false; // to record current/first month to be displayed
        if (!visited_minutes) {
            currWeekMinutes = currentWeek
            currMonthMinutes = today.getMonth()
            visited_minutes = true
        }
        // show week chart first
        var on_weekly_minutes_chart = true;
        var on_monthly_minutes_chart = false;

        let weekNameMinutes = monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + weekStartDates[currWeekMinutes][1] + " - " + monthNames[Number(weekStartDates[currWeekMinutes+1][0])] + " " + (Number(weekStartDates[currWeekMinutes+1][1])-1);
        if ((Number(weekStartDates[currWeekMinutes+1][1])-1) == 0)
            weekNameMinutes = monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + weekStartDates[currWeekMinutes][1] + " - " + monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + days2021[Number(weekStartDates[currWeekMinutes][0])];
        let monthNameMinutes = monthNames[currMonthMinutes]
        let yearNameMinutes = today.getFullYear();
        document.getElementById("timeFrameMinutes").innerHTML = weekNameMinutes; // show month chart first
        
        const weekMinutes = document.getElementById('weekButtonMinutes');
        const monthMinutes = document.getElementById('monthButtonMinutes');
        const yearMinutes = document.getElementById('yearButtonMinutes');

        weekMinutes.addEventListener('click', changeWeekMinutes);
        monthMinutes.addEventListener('click', changeMonthMinutes);
        yearMinutes.addEventListener('click', changeYearMinutes);

        let leftArrowMinutes = document.getElementById('leftMinutes');
        leftArrowMinutes.addEventListener('click', prevMinutes);
        let rightArrowMinutes = document.getElementById('rightMinutes');
        rightArrowMinutes.addEventListener('click', nextMinutes);

        let weekDataMinutes = {
            labels:['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
            datasets:[{
                label:'solo',
                data: dailyMinutesByWeek[currWeekMinutes],
                backgroundColor:"#60b4b8"
            },
            {
                label:'with family',
                data: [],
                backgroundColor:"#6bd4db"
            }
        ]}
        let monthDataMinutes = {
            labels:['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'solo',
                data: weekMinutesInYear[currMonthMinutes],
                backgroundColor:"#60b4b8"
            },
            {
                label:'with family',
                data: [],
                backgroundColor:"#6bd4db"
            }
        ]}
        let yearDataMinutes = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'solo',
                data: minutesInYear,
                backgroundColor:"#60b4b8"
            },
            {
                label:'with family',
                data: [],
                backgroundColor:"#6bd4db"
            }
        ]}

        let minutesChart = document.getElementById('minutesChart').getContext('2d');
        let minutesBarChart = new Chart(minutesChart, {
            type:'bar',
            data:weekDataMinutes, // show week chart first
            options:{
                maintainAspectRatio: false,
                responsive: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                    },
                    y: {
                        stacked: true,
                        ticks: {
                            callback: function(value, index, values) {
                                return value + 'min';
                            }
                        }
                    }
                }
            }
        });

        function changeWeekMinutes() {
            minutesBarChart.config.data = weekDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = weekNameMinutes;
            on_weekly_minutes_chart = true;
            on_monthly_minutes_chart = false;
        }
        function changeMonthMinutes() {
            minutesBarChart.config.data = monthDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = monthNameMinutes;
            on_weekly_minutes_chart = false;
            on_monthly_minutes_chart = true;
        }
        function changeYearMinutes() {
            minutesBarChart.config.data = yearDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = yearNameMinutes;
            on_weekly_minutes_chart = false;
            on_monthly_minutes_chart = false;
        }

        function prevMinutes() {
            if (on_monthly_minutes_chart) {
                if (currMonthMinutes > 0)
                    currMonthMinutes--;
                for (var i = 0; i < 5; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 5; i++) {
                    minutesBarChart.data.datasets[0].data.push(minutesArrayCopy[currMonthMinutes][i])
                }
                monthNameMinutes = monthNames[currMonthMinutes]
                document.getElementById('timeFrameMinutes').innerHTML = monthNames[currMonthMinutes]
                minutesBarChart.update();
            }
            else if (on_weekly_minutes_chart) {
                if (currWeekMinutes > 0)
                currWeekMinutes--;
                for (var i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.push(weeklyMinutesArrayCopy[currWeekMinutes][i])
                }
                weekNameMinutes = monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + weekStartDates[currWeekMinutes][1] + " - " + monthNames[Number(weekStartDates[currWeekMinutes+1][0])] + " " + (Number(weekStartDates[currWeekMinutes+1][1])-1);
                if ((Number(weekStartDates[currWeekMinutes+1][1])-1) == 0)
                    weekNameMinutes = monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + weekStartDates[currWeekMinutes][1] + " - " + monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + days2021[Number(weekStartDates[currWeekMinutes][0])];
                document.getElementById('timeFrameMinutes').innerHTML = weekNameMinutes
                minutesBarChart.update();
            }
        }

        function nextMinutes() {
            if (on_monthly_minutes_chart) {
                if (currMonthMinutes < 11)
                    currMonthMinutes++;
                for (var i = 0; i < 5; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 5; i++) {
                    minutesBarChart.data.datasets[0].data.push(minutesArrayCopy[currMonthMinutes][i])
                }
                monthNameMinutes = monthNames[currMonthMinutes]
                document.getElementById('timeFrameMinutes').innerHTML = monthNames[currMonthMinutes]
                minutesBarChart.update();
            }
            else if (on_weekly_minutes_chart) {
                if (currWeekMinutes < 50)
                    currWeekMinutes++;
                for (var i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.push(weeklyMinutesArrayCopy[currWeekMinutes][i])
                }
                weekNameMinutes = monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + weekStartDates[currWeekMinutes][1] + " - " + monthNames[Number(weekStartDates[currWeekMinutes+1][0])] + " " + (Number(weekStartDates[currWeekMinutes+1][1])-1);
                if ((Number(weekStartDates[currWeekMinutes+1][1])-1) == 0)
                    weekNameMinutes = monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + weekStartDates[currWeekMinutes][1] + " - " + monthNames[Number(weekStartDates[currWeekMinutes][0])] + " " + days2021[Number(weekStartDates[currWeekMinutes][0])];
                document.getElementById('timeFrameMinutes').innerHTML = weekNameMinutes
                minutesBarChart.update();
            }
        }

        // AVERAGE SPEED CARD

        let dailyAverageSpeedByWeek = userData.dailyAverageSpeedByWeek || []
        let weekSpeedInYear = userData.weekSpeedInYear || []
        weekSpeedInYear = Object.values(weekSpeedInYear)
        var speedArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (var i = 0; i < 12; i++) {
            var speedNestedArrayCopy = []
            for (var j = 0; j < 5; j++) {
                speedNestedArrayCopy.push(weekSpeedInYear[i][j])
            }
            speedArrayCopy.push(speedNestedArrayCopy)
        }
        var weeklyAverageSpeedArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (var i = 0; i < 51; i++) {
            var weeklyAverageSpeedNestedArrayCopy = []
            for (var j = 0; j < 7; j++) {
                weeklyAverageSpeedNestedArrayCopy.push(dailyAverageSpeedByWeek[i][j])
            }
            weeklyAverageSpeedArrayCopy.push(weeklyAverageSpeedNestedArrayCopy)
        }
        let speedInYear = userData.speedInYear || []

        var currWeekSpeed
        var currMonthSpeed
        var visited_speed = false; // to record current/first month to be displayed
        if (!visited_speed) {
            currWeekSpeed = currentWeek
            currMonthSpeed = today.getMonth()
            visited_speed = true
        }
        // show week chart first
        var on_weekly_speed_chart = true;
        var on_monthly_speed_chart = false;

        let weekNameAverageSpeed = monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + weekStartDates[currWeekSpeed][1] + " - " + monthNames[Number(weekStartDates[currWeekSpeed+1][0])] + " " + (Number(weekStartDates[currWeekSpeed+1][1])-1);
        if ((Number(weekStartDates[currWeekSpeed+1][1])-1) == 0)
            weekNameAverageSpeed = monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + weekStartDates[currWeekSpeed][1] + " - " + monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + days2021[Number(weekStartDates[currWeekSpeed][0])];
        let monthNameAverageSpeed = monthNames[currMonthSpeed];
        let yearNameAverageSpeed = today.getFullYear();
        document.getElementById("timeFrameAverageSpeed").innerHTML = weekNameAverageSpeed; // show week chart first
        
        const weekAverageSpeed = document.getElementById('weekButtonAverageSpeed');
        const monthAverageSpeed = document.getElementById('monthButtonAverageSpeed');
        const yearAverageSpeed = document.getElementById('yearButtonAverageSpeed');

        weekAverageSpeed.addEventListener('click', changeWeekAverageSpeed);
        monthAverageSpeed.addEventListener('click', changeMonthAverageSpeed);
        yearAverageSpeed.addEventListener('click', changeYearAverageSpeed);

        let leftArrowSpeed = document.getElementById('leftSpeed');
        leftArrowSpeed.addEventListener('click', prevSpeed);
        let rightArrowSpeed = document.getElementById('rightSpeed');
        rightArrowSpeed.addEventListener('click', nextSpeed);

        let weekDataAverageSpeed = {
            labels:['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
            datasets:[{
                label:'Average Speed',
                data: dailyAverageSpeedByWeek[currWeekSpeed],
                backgroundColor:"#3eb4ba"
            }]
        }
        let monthDataAverageSpeed = {
            labels:['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'Average Speed',
                data: weekSpeedInYear[currMonthSpeed],
                backgroundColor:"#3eb4ba"
            }]
        }
        let yearDataAverageSpeed = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'Average Speed',
                data: speedInYear,
                backgroundColor:"#3eb4ba"
            }]
        }

        let averageSpeedChart = document.getElementById('averageSpeedChart').getContext('2d');
        let averageSpeedBarChart = new Chart(averageSpeedChart, {
            type:'bar',
            data:weekDataAverageSpeed, // show week chart first
            options:{
                maintainAspectRatio: false,
                responsive: false,
                plugins: {
                    legend: {
                        display: false,
                        // position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        // stacked: true,
                    },
                    y: {
                        // stacked: true,
                        ticks: {
                            callback: function(value, index, values) {
                                return value + 'km/h';
                            }
                        }
                    }
                }
            }
        });

        function changeWeekAverageSpeed() {
            averageSpeedBarChart.config.data = weekDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = weekNameAverageSpeed;
            on_weekly_speed_chart = true;
            on_monthly_speed_chart = false;
        }
        function changeMonthAverageSpeed() {
            averageSpeedBarChart.config.data = monthDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = monthNameAverageSpeed;
            on_weekly_speed_chart = false;
            on_monthly_speed_chart = true;
        }
        function changeYearAverageSpeed() {
            averageSpeedBarChart.config.data = yearDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = yearNameAverageSpeed;
            on_weekly_speed_chart = false;
            on_monthly_speed_chart = false;
        }

        function prevSpeed() {
            if (on_monthly_speed_chart) {
                if (currMonthSpeed > 0)
                    currMonthSpeed--;
                for (var i = 0; i < 5; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 5; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(speedArrayCopy[currMonthSpeed][i])
                }
                monthNameSpeed = monthNames[currMonthSpeed]
                document.getElementById('timeFrameAverageSpeed').innerHTML = monthNames[currMonthSpeed]
                averageSpeedBarChart.update();
            }
            else if (on_weekly_speed_chart) {
                if (currWeekSpeed > 0)
                currWeekSpeed--;
                for (var i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(weeklyAverageSpeedArrayCopy[currWeekSpeed][i])
                }
                weekNameAverageSpeed = monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + weekStartDates[currWeekSpeed][1] + " - " + monthNames[Number(weekStartDates[currWeekSpeed+1][0])] + " " + (Number(weekStartDates[currWeekSpeed+1][1])-1);
                if ((Number(weekStartDates[currWeekSpeed+1][1])-1) == 0)
                    weekNameAverageSpeed = monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + weekStartDates[currWeekSpeed][1] + " - " + monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + days2021[Number(weekStartDates[currWeekSpeed][0])];
                document.getElementById('timeFrameAverageSpeed').innerHTML = weekNameAverageSpeed
                averageSpeedBarChart.update();
            }
        }

        function nextSpeed() {
            if (on_monthly_speed_chart) {
                if (currMonthSpeed < 11)
                    currMonthSpeed++;
                for (var i = 0; i < 5; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 5; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(speedArrayCopy[currMonthSpeed][i])
                }
                monthNameSpeed = monthNames[currMonthSpeed]
                document.getElementById('timeFrameAverageSpeed').innerHTML = monthNames[currMonthSpeed]
                averageSpeedBarChart.update();
            }
            else if (on_weekly_speed_chart) {
                if (currWeekSpeed < 50)
                    currWeekSpeed++;
                for (var i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(weeklyAverageSpeedArrayCopy[currWeekSpeed][i])
                }
                weekNameAverageSpeed = monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + weekStartDates[currWeekSpeed][1] + " - " + monthNames[Number(weekStartDates[currWeekSpeed+1][0])] + " " + (Number(weekStartDates[currWeekSpeed+1][1])-1);
                if ((Number(weekStartDates[currWeekSpeed+1][1])-1) == 0)
                    weekNameAverageSpeed = monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + weekStartDates[currWeekSpeed][1] + " - " + monthNames[Number(weekStartDates[currWeekSpeed][0])] + " " + days2021[Number(weekStartDates[currWeekSpeed][0])];
                document.getElementById('timeFrameAverageSpeed').innerHTML = weekNameAverageSpeed
                averageSpeedBarChart.update();
            }
        }

        // DISTANCE CARD

        // let dailyDistanceByWeek = userData.dailyDistanceByWeek || []

        let weekDistanceInYear = userData.weekDistanceInYear || []
        weekDistanceInYear = Object.values(weekDistanceInYear)
        var distanceArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (var i = 0; i < 12; i++) {
            var distanceNestedArrayCopy = []
            for (var j = 0; j < 5; j++) {
                distanceNestedArrayCopy.push(weekDistanceInYear[i][j])
            }
            distanceArrayCopy.push(distanceNestedArrayCopy)
        }
        var weeklyDistanceArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (var i = 0; i < 51; i++) {
            var weeklyDistanceNestedArrayCopy = []
            for (var j = 0; j < 7; j++) {
                weeklyDistanceNestedArrayCopy.push(dailyMinutesByWeek[i][j]*dailyAverageSpeedByWeek[i][j]/60)
            }
            weeklyDistanceArrayCopy.push(weeklyDistanceNestedArrayCopy)
        }
        let week51 = []
        if (week51.length == 0) {
            for (var j = 0; j < 7; j++) {
                week51.push(dailyMinutesByWeek[50][j]*dailyAverageSpeedByWeek[50][j]/60)
            }
        }
        let distanceInYear = userData.distanceInYear || []

        var currWeekDistance
        var currMonthDistance
        var visited_distance = false; // to record current/first month to be displayed
        if (!visited_distance) {
            currWeekDistance = currentWeek
            currMonthDistance = today.getMonth()
            visited_distance = true
        }
        // show week chart first
        var on_weekly_distance_chart = true;
        var on_monthly_distance_chart = false;

        // let weekNameDistance = "";
        let weekNameDistance = monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + weekStartDates[currWeekDistance][1] + " - " + monthNames[Number(weekStartDates[currWeekDistance+1][0])] + " " + (Number(weekStartDates[currWeekDistance+1][1])-1);
        if ((Number(weekStartDates[currWeekDistance+1][1])-1) == 0)
            weekNameDistance = monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + weekStartDates[currWeekDistance][1] + " - " + monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + days2021[Number(weekStartDates[currWeekDistance][0])];
        let monthNameDistance = monthNames[currMonthDistance];
        let yearNameDistance = today.getFullYear();
        document.getElementById("timeFrameDistance").innerHTML = weekNameDistance; // show week chart first
        
        const weekDistance = document.getElementById('weekButtonDistance');
        const monthDistance = document.getElementById('monthButtonDistance');
        const yearDistance = document.getElementById('yearButtonDistance');

        weekDistance.addEventListener('click', changeWeekDistance);
        monthDistance.addEventListener('click', changeMonthDistance);
        yearDistance.addEventListener('click', changeYearDistance);

        let leftArrowDistance = document.getElementById('leftDistance');
        leftArrowDistance.addEventListener('click', prevDistance);
        let rightArrowDistance = document.getElementById('rightDistance');
        rightArrowDistance.addEventListener('click', nextDistance);
        
        let weekDataDistance = {
            labels:['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
            datasets:[{
                label:'Distance',
                data: weeklyDistanceArrayCopy[currWeekDistance],
                backgroundColor:"#3eb4ba"
            }]
        }
        let monthDataDistance = {
            labels:['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'Distance',
                data: weekDistanceInYear[currMonthDistance],
                backgroundColor:"#3eb4ba"
            }]
        }
        let yearDataDistance = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'Distance',
                data: distanceInYear,
                backgroundColor:"#3eb4ba"
            }]
        }

        let distanceChart = document.getElementById('distanceChart').getContext('2d');
        let distanceBarChart = new Chart(distanceChart, {
            type:'bar',
            data:weekDataDistance, // show week chart first
            options:{
                maintainAspectRatio: false,
                responsive: false,
                plugins: {
                    legend: {
                        display: false,
                    }
                },
                scales: {
                    y: {
                        ticks: {
                            callback: function(value, index, values) {
                                return value + 'km';
                            }
                        }
                    }
                }
            }
        });

        function changeWeekDistance() {
            distanceBarChart.config.data = weekDataDistance;
            distanceBarChart.update();
            document.getElementById("timeFrameDistance").innerHTML = weekNameDistance;
            on_weekly_distance_chart = true;
            on_monthly_distance_chart = false;
        }
        function changeMonthDistance() {
            distanceBarChart.config.data = monthDataDistance;
            distanceBarChart.update();
            document.getElementById("timeFrameDistance").innerHTML = monthNameDistance;
            on_weekly_distance_chart = false;
            on_monthly_distance_chart = true;
        }
        function changeYearDistance() {
            distanceBarChart.config.data = yearDataDistance;
            distanceBarChart.update();
            document.getElementById("timeFrameDistance").innerHTML = yearNameDistance;
            on_weekly_distance_chart = false;
            on_monthly_distance_chart = false;
        }

        function prevDistance() {
            if (on_monthly_distance_chart) {
                if (currMonthDistance > 0)
                    currMonthDistance--;
                for (var i = 0; i < 5; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 5; i++) {
                    distanceBarChart.data.datasets[0].data.push(distanceArrayCopy[currMonthDistance][i])
                }
                monthNameDistance = monthNames[currMonthDistance]
                document.getElementById('timeFrameDistance').innerHTML = monthNames[currMonthDistance]
                distanceBarChart.update();
            }
            else if (on_weekly_distance_chart) {
                if (currWeekDistance > 0)
                currWeekDistance--;
                for (var i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.push(weeklyDistanceArrayCopy[currWeekDistance][i])
                }
                weekNameDistance = monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + weekStartDates[currWeekDistance][1] + " - " + monthNames[Number(weekStartDates[currWeekDistance+1][0])] + " " + (Number(weekStartDates[currWeekDistance+1][1])-1);
                if ((Number(weekStartDates[currWeekDistance+1][1])-1) == 0)
                    weekNameDistance = monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + weekStartDates[currWeekDistance][1] + " - " + monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + days2021[Number(weekStartDates[currWeekDistance][0])];
                document.getElementById('timeFrameDistance').innerHTML = weekNameDistance
                distanceBarChart.update();
            }
        }

        function nextDistance() {
            if (on_monthly_distance_chart) {
                if (currMonthDistance < 11)
                    currMonthDistance++;
                for (var i = 0; i < 5; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 5; i++) {
                    distanceBarChart.data.datasets[0].data.push(distanceArrayCopy[currMonthDistance][i])
                }
                monthNameDistance = monthNames[currMonthDistance]
                document.getElementById('timeFrameDistance').innerHTML = monthNames[currMonthDistance]
                distanceBarChart.update();
            }
            else if (on_weekly_distance_chart) {
                if (currWeekDistance < 50)
                    currWeekDistance++;
                for (var i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (var i = 0; i < 7; i++) {
                    if (currWeekDistance == 50)
                        distanceBarChart.data.datasets[0].data.push(week51[i])
                    else
                        distanceBarChart.data.datasets[0].data.push(weeklyDistanceArrayCopy[currWeekDistance][i])
                }
                weekNameDistance = monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + weekStartDates[currWeekDistance][1] + " - " + monthNames[Number(weekStartDates[currWeekDistance+1][0])] + " " + (Number(weekStartDates[currWeekDistance+1][1])-1);
                if ((Number(weekStartDates[currWeekDistance+1][1])-1) == 0)
                    weekNameDistance = monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + weekStartDates[currWeekDistance][1] + " - " + monthNames[Number(weekStartDates[currWeekDistance][0])] + " " + days2021[Number(weekStartDates[currWeekDistance][0])];
                document.getElementById('timeFrameDistance').innerHTML = weekNameDistance
                distanceBarChart.update();
            }
        }

        const startTimeElement = document.getElementById("timeFilterStart");
        const endTimeElement = document.getElementById("timeFilterEnd");
        // console.log(userData.dateDuration);
        let startDateDuration = userData.dateDuration.startDate;
        let endDateDuration = userData.dateDuration.endDate;
        if (startDateDuration && endDateDuration) {
            // Get only the date
            startDateDuration = startDateDuration.split('T')[0];
            endDateDuration = endDateDuration.split('T')[0];

            // Set the range
            startTimeElement.setAttribute('min', startDateDuration);
            startTimeElement.setAttribute('max', endDateDuration);
            endTimeElement.setAttribute('min', startDateDuration);
            endTimeElement.setAttribute('max', endDateDuration);
            startTimeElement.value = startDateDuration;
            endTimeElement.value = endDateDuration;
        }
        document.getElementById("timeFilterSubmit").addEventListener('click', async () => {
            // console.log(startTime, endTime)
            const filterData = await getResidentDataWithTimeFilter(startTimeElement.value, endTimeElement.value);
            if (filterData) {
                document.getElementById("distance_summary").innerHTML = filterData.distanceCovered.toFixed(2)
                document.getElementById("video_summary").innerHTML = filterData.timesPlayed
                document.getElementById("hours_summary").innerHTML = filterData.totalTime.toFixed(0)
                document.getElementById("maps_summary").innerHTML = filterData.totalMapsDiscovered
            }

        });
    }
}
main()
