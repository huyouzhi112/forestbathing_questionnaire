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
        let adjustedHeight = (325*(userData.totalMapsDiscovered)/entriesToShow).toFixed(0)
        const heightText = `${adjustedHeight}px`
        document.getElementById("subcontainer").style.height = heightText


        // HELPER FUNCTIONS
        // https://stackoverflow.com/questions/563406/add-days-to-javascript-date
        function addDays(date, days) {
            let result = new Date(date);
            result.setDate(result.getDate() + days);
            return result;
        }

        function parseDate(date) {
            let parsedDate = Date.parse(date)
            return new Date(parsedDate);
        }

        // VERY IMPORTANT: DEEP VS SHALLOW COPY
        // https://exploringjs.com/deep-js/ch_copying-objects-and-arrays.html
        function deepCopy(original) {
            if (Array.isArray(original)) {
                const copy = [];
                for (const [index, value] of original.entries()) {
                    copy[index] = deepCopy(value);
                }
                return copy;
            } else if (typeof original === 'object' && original !== null) {
                const copy = {};
                for (const [key, value] of Object.entries(original)) {
                    copy[key] = deepCopy(value);
                }
                return copy;
            } else {
                // Primitive value: atomic, no need to copy
                return original;
            }
        }
        
        // GLOBAL VARIABLES
        let today = new Date();
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const shortMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        let currentWeek = -1

        let startYear = userData.startYear

        let sundays = userData.sundays || []
        let dateFormatSundays = []
        for (let i = 0; i < sundays.length; i++) {
            dateFormatSundays.push(parseDate(sundays[i]))
        }
        
        let displayFormatSundays = []
        let displayFormatMonths = []
        let nestedArray = []
        let numEntries = []
        let count = 0;
        for (let i = 0; i < dateFormatSundays.length; i++) {
            if (i === 0)
                nestedArray = []
            else if (dateFormatSundays[i].getUTCMonth() !== dateFormatSundays[i-1].getUTCMonth()) {
                displayFormatSundays.push(nestedArray)
                numEntries.push(count)
                count = 0;
                nestedArray = []
            }
            nestedArray.push(shortMonthNames[dateFormatSundays[i].getUTCMonth()] + " " + dateFormatSundays[i].getUTCDate())
            if (nestedArray.length === 1) {
                displayFormatMonths.push(dateFormatSundays[i].getUTCMonth())
            }
            count++;
            if (i === dateFormatSundays.length - 1) {
                displayFormatSundays.push(nestedArray)
                numEntries.push(count)
            }
        }


        // MINUTES CARD

        // Data for week and month buttons
        let dailyMinutesByWeek = userData.newWeekDataMinutes || [] // userData.dailyMinutesByWeek || []
        
        currentWeek = userData.newWeekDataMinutes.length - 1 // used for all cards, set to current week, provided by length of above array

        let totalMinutesByWeek = []
        let monthlyMinutesArray = []
        let weeklyMinutesArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (let i = 0; i < userData.newWeekDataMinutes.length; i++) {
            let weeklyMinutesNestedArrayCopy = []
            let weeklyMinutesSum = 0
            for (let j = 0; j < 7; j++) {
                weeklyMinutesNestedArrayCopy.push(dailyMinutesByWeek[i][j])
                weeklyMinutesSum += dailyMinutesByWeek[i][j]
            }
            weeklyMinutesArrayCopy.push(weeklyMinutesNestedArrayCopy)
            totalMinutesByWeek.push(weeklyMinutesSum)
        }

        let minutesIndex = 0;
        for (let i = 0; i < numEntries.length; i++) {
            let nestedMinutesArray = []
            for (let j = 0; j < numEntries[i]; j++) {
                nestedMinutesArray.push(totalMinutesByWeek[minutesIndex])
                minutesIndex++;
            }
            monthlyMinutesArray.push(nestedMinutesArray)
        }

        // Data for year button
        let minutesInYear = userData.newYearDataMinutes || [] // userData.minutesInYear || []
        let yearlyMinutesArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (let i = 0; i < userData.newYearDataMinutes.length; i++) {
            let yearlyMinutesNestedArrayCopy = []
            for (let j = 0; j < 12; j++) {
                yearlyMinutesNestedArrayCopy.push(userData.newYearDataMinutes[i][j])
            }
            yearlyMinutesArrayCopy.push(yearlyMinutesNestedArrayCopy)
        }

        let currWeekMinutes
        let currMonthMinutes
        let currYearMinutes
        let visited_minutes = false; // to record current/first month to be displayed
        if (!visited_minutes) {
            currWeekMinutes = currentWeek
            currMonthMinutes = monthlyMinutesArray.length - 1
            currYearMinutes = today.getFullYear()
            visited_minutes = true
        }

        let on_weekly_minutes_chart = true; // show week chart first
        let on_monthly_minutes_chart = false;
        let on_yearly_minutes_chart = false;

        let weekNameMinutes = monthNames[parseDate(sundays[currentWeek]).getUTCMonth()] + " " + parseDate(sundays[currentWeek]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currentWeek]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currentWeek]), 6).getUTCDate()
        let monthNameMinutes = monthNames[displayFormatMonths[currMonthMinutes]]
        let yearNameMinutes = today.getFullYear();

        document.getElementById("timeFrameMinutes").innerHTML = weekNameMinutes; // show week chart first
        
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
            labels: deepCopy(displayFormatSundays[displayFormatSundays.length - 1]), // displayFormatSundays[displayFormatSundays.length - 1], // ['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'solo',
                data: deepCopy(monthlyMinutesArray[currMonthMinutes]), // weekMinutesInYear[currMonthMinutes],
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
                data: minutesInYear[currYearMinutes-startYear],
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
            on_yearly_minutes_chart = false;
        }
        function changeMonthMinutes() {
            minutesBarChart.config.data = monthDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = monthNameMinutes;
            on_weekly_minutes_chart = false;
            on_monthly_minutes_chart = true;
            on_yearly_minutes_chart = false;
        }
        function changeYearMinutes() {
            minutesBarChart.config.data = yearDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = yearNameMinutes;
            on_weekly_minutes_chart = false;
            on_monthly_minutes_chart = false;
            on_yearly_minutes_chart = true;
        }

        function prevMinutes() {
            if (on_monthly_minutes_chart) {
                if (currMonthMinutes > 0) {
                    currMonthMinutes--;
                    for (let i = 0; i < numEntries[currMonthMinutes+1]; i++) {
                        minutesBarChart.data.datasets[0].data.pop()
                        minutesBarChart.data.labels.pop()
                    }
                    for (let i = 0; i < numEntries[currMonthMinutes]; i++) {
                        minutesBarChart.data.datasets[0].data.push(monthlyMinutesArray[currMonthMinutes][i])
                        minutesBarChart.data.labels.push(displayFormatSundays[currMonthMinutes][i])
                    }
                    monthNameMinutes = monthNames[displayFormatMonths[currMonthMinutes]] // monthNames[currMonthMinutes]
                    document.getElementById('timeFrameMinutes').innerHTML = monthNameMinutes // monthNames[currMonthMinutes]
                    minutesBarChart.update();
                }
            }
            else if (on_weekly_minutes_chart) {
                if (currWeekMinutes > 0)
                    currWeekMinutes--;
                for (let i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.push(weeklyMinutesArrayCopy[currWeekMinutes][i])
                }
                weekNameMinutes = monthNames[parseDate(sundays[currWeekMinutes]).getUTCMonth()] + " " + parseDate(sundays[currWeekMinutes]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekMinutes]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekMinutes]), 6).getUTCDate()
                document.getElementById('timeFrameMinutes').innerHTML = weekNameMinutes
                minutesBarChart.update();
            }
            else if (on_yearly_minutes_chart) {
                if (currYearMinutes > startYear)
                    currYearMinutes--;
                for (let i = 0; i < 12; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 12; i++) {
                    minutesBarChart.data.datasets[0].data.push(yearlyMinutesArrayCopy[currYearMinutes-startYear][i])
                }
                yearNameMinutes = currYearMinutes
                document.getElementById('timeFrameMinutes').innerHTML = yearNameMinutes
                minutesBarChart.update();
            }
        }

        function nextMinutes() {
            if (on_monthly_minutes_chart) {
                if (currMonthMinutes < monthlyMinutesArray.length - 1) {
                    currMonthMinutes++;
                    for (let i = 0; i < numEntries[currMonthMinutes-1]; i++) {
                        minutesBarChart.data.datasets[0].data.pop()
                        minutesBarChart.data.labels.pop()
                    }
                    for (let i = 0; i < numEntries[currMonthMinutes]; i++) {
                        minutesBarChart.data.datasets[0].data.push(monthlyMinutesArray[currMonthMinutes][i])
                        minutesBarChart.data.labels.push(displayFormatSundays[currMonthMinutes][i])
                    }
                    monthNameMinutes = monthNames[displayFormatMonths[currMonthMinutes]]
                    document.getElementById('timeFrameMinutes').innerHTML = monthNameMinutes
                    minutesBarChart.update();
                }
            }
            else if (on_weekly_minutes_chart) {
                if (currWeekMinutes < weeklyMinutesArrayCopy.length - 1)
                    currWeekMinutes++;
                for (let i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 7; i++) {
                    minutesBarChart.data.datasets[0].data.push(weeklyMinutesArrayCopy[currWeekMinutes][i])
                }
                weekNameMinutes = monthNames[parseDate(sundays[currWeekMinutes]).getUTCMonth()] + " " + parseDate(sundays[currWeekMinutes]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekMinutes]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekMinutes]), 6).getUTCDate()
                document.getElementById('timeFrameMinutes').innerHTML = weekNameMinutes
                minutesBarChart.update();
            }
            else if (on_yearly_minutes_chart) {
                if (currYearMinutes < today.getFullYear())
                    currYearMinutes++;
                for (let i = 0; i < 12; i++) {
                    minutesBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 12; i++) {
                    minutesBarChart.data.datasets[0].data.push(yearlyMinutesArrayCopy[currYearMinutes-startYear][i])
                }
                yearNameMinutes = currYearMinutes
                document.getElementById('timeFrameMinutes').innerHTML = yearNameMinutes
                minutesBarChart.update();
            }
        }


        // AVERAGE SPEED CARD

        // Data for week and month buttons
        let dailyAverageSpeedByWeek = userData.newWeekDataSpeed || [] // userData.dailyAverageSpeedByWeek || []

        let totalSpeedByWeek = []
        let monthlySpeedArray = []
        let weeklyAverageSpeedArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (let i = 0; i < userData.newWeekDataSpeed.length; i++) {
            let weeklyAverageSpeedNestedArrayCopy = []
            let weeklySpeedSum = 0
            for (let j = 0; j < 7; j++) {
                weeklyAverageSpeedNestedArrayCopy.push(dailyAverageSpeedByWeek[i][j])
                weeklySpeedSum += dailyAverageSpeedByWeek[i][j]
            }
            weeklyAverageSpeedArrayCopy.push(weeklyAverageSpeedNestedArrayCopy)
            totalSpeedByWeek.push(weeklySpeedSum)
        }

        let speedIndex = 0;
        for (let i = 0; i < numEntries.length; i++) {
            let nestedSpeedArray = []
            for (let j = 0; j < numEntries[i]; j++) {
                nestedSpeedArray.push(totalSpeedByWeek[speedIndex])
                speedIndex++;
            }
            monthlySpeedArray.push(nestedSpeedArray)
        }

        // Data for year button
        let speedInYear = userData.newYearDataSpeed || []
        let yearlyAverageSpeedArrayCopy = [] // necessary for avoiding undefined array values for some reason
        for (let i = 0; i < userData.newYearDataSpeed.length; i++) {
            let yearlyAverageSpeedNestedArrayCopy = []
            for (let j = 0; j < 12; j++) {
                yearlyAverageSpeedNestedArrayCopy.push(userData.newYearDataSpeed[i][j])
            }
            yearlyAverageSpeedArrayCopy.push(yearlyAverageSpeedNestedArrayCopy)
        }

        let currWeekSpeed
        let currMonthSpeed
        let currYearSpeed
        let visited_speed = false; // to record current/first month to be displayed
        if (!visited_speed) {
            currWeekSpeed = currentWeek
            currMonthSpeed = monthlySpeedArray.length - 1
            currYearSpeed = today.getFullYear()
            visited_speed = true
        }
        
        let on_weekly_speed_chart = true; // show week chart first
        let on_monthly_speed_chart = false;
        let on_yearly_speed_chart = false;

        let weekNameAverageSpeed = monthNames[parseDate(sundays[currentWeek]).getUTCMonth()] + " " + parseDate(sundays[currentWeek]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currentWeek]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currentWeek]), 6).getUTCDate()
        let monthNameAverageSpeed =  monthNames[displayFormatMonths[currMonthSpeed]]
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
            labels: deepCopy(displayFormatSundays[currMonthSpeed]), // ['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'Average Speed',
                data: deepCopy(monthlySpeedArray[currMonthSpeed]), // weekSpeedInYear[currMonthSpeed],
                backgroundColor:"#3eb4ba"
            }]
        }
        let yearDataAverageSpeed = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'Average Speed',
                data: speedInYear[currYearSpeed-startYear],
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
            on_yearly_speed_chart = false;
        }
        function changeMonthAverageSpeed() {
            averageSpeedBarChart.config.data = monthDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = monthNameAverageSpeed;
            on_weekly_speed_chart = false;
            on_monthly_speed_chart = true;
            on_yearly_speed_chart = false;
        }
        function changeYearAverageSpeed() {
            averageSpeedBarChart.config.data = yearDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = yearNameAverageSpeed;
            on_weekly_speed_chart = false;
            on_monthly_speed_chart = false;
            on_yearly_speed_chart = true;
        }

        function prevSpeed() {
            if (on_monthly_speed_chart) {
                if (currMonthSpeed > 0) {
                    currMonthSpeed--;
                    for (let i = 0; i < numEntries[currMonthSpeed+1]; i++) {
                        averageSpeedBarChart.data.datasets[0].data.pop()
                        averageSpeedBarChart.data.labels.pop()
                    }
                    for (let i = 0; i < numEntries[currMonthSpeed]; i++) {
                        averageSpeedBarChart.data.datasets[0].data.push(monthlySpeedArray[currMonthSpeed][i])
                        averageSpeedBarChart.data.labels.push(displayFormatSundays[currMonthSpeed][i])
                    }
                    monthNameAverageSpeed = monthNames[displayFormatMonths[currMonthSpeed]]
                    document.getElementById('timeFrameAverageSpeed').innerHTML = monthNameAverageSpeed
                    averageSpeedBarChart.update();
                }
            }
            else if (on_weekly_speed_chart) {
                if (currWeekSpeed > 0)
                    currWeekSpeed--;
                for (let i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(weeklyAverageSpeedArrayCopy[currWeekSpeed][i])
                }
                weekNameAverageSpeed = monthNames[parseDate(sundays[currWeekSpeed]).getUTCMonth()] + " " + parseDate(sundays[currWeekSpeed]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekSpeed]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekSpeed]), 6).getUTCDate()
                document.getElementById('timeFrameAverageSpeed').innerHTML = weekNameAverageSpeed
                averageSpeedBarChart.update();
            }
            else if (on_yearly_speed_chart) {
                if (currYearSpeed > startYear)
                    currYearSpeed--;
                for (let i = 0; i < 12; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 12; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(yearlyAverageSpeedArrayCopy[currYearSpeed-startYear][i])
                }
                yearNameAverageSpeed = currYearSpeed
                document.getElementById('timeFrameAverageSpeed').innerHTML = yearNameAverageSpeed
                averageSpeedBarChart.update();
            }
        }

        function nextSpeed() {
            if (on_monthly_speed_chart) {
                if (currMonthSpeed < monthlySpeedArray.length - 1) {
                    currMonthSpeed += 1;
                    for (let i = 0; i < numEntries[currMonthSpeed-1]; i++) {
                        averageSpeedBarChart.data.datasets[0].data.pop()
                        averageSpeedBarChart.data.labels.pop()
                    }
                    for (let i = 0; i < numEntries[currMonthSpeed]; i++) {
                        averageSpeedBarChart.data.datasets[0].data.push(monthlySpeedArray[currMonthSpeed][i])
                        averageSpeedBarChart.data.labels.push(displayFormatSundays[currMonthSpeed][i])
                    }
                    monthNameAverageSpeed = monthNames[displayFormatMonths[currMonthSpeed]]
                    document.getElementById('timeFrameAverageSpeed').innerHTML = monthNameAverageSpeed
                    averageSpeedBarChart.update();
                }
            }
            else if (on_weekly_speed_chart) {
                if (currWeekSpeed < weeklyAverageSpeedArrayCopy.length - 1)
                    currWeekSpeed++;
                for (let i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 7; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(weeklyAverageSpeedArrayCopy[currWeekSpeed][i])
                }
                weekNameAverageSpeed = monthNames[parseDate(sundays[currWeekSpeed]).getUTCMonth()] + " " + parseDate(sundays[currWeekSpeed]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekSpeed]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekSpeed]), 6).getUTCDate()
                document.getElementById('timeFrameAverageSpeed').innerHTML = weekNameAverageSpeed
                averageSpeedBarChart.update();
            }
            else if (on_yearly_speed_chart) {
                if (currYearSpeed < today.getFullYear())
                    currYearSpeed++;
                for (let i = 0; i < 12; i++) {
                    averageSpeedBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 12; i++) {
                    averageSpeedBarChart.data.datasets[0].data.push(yearlyAverageSpeedArrayCopy[currYearSpeed-startYear][i])
                }
                yearNameAverageSpeed = currYearSpeed
                document.getElementById('timeFrameAverageSpeed').innerHTML = yearNameAverageSpeed
                averageSpeedBarChart.update();
            }
        }


        // DISTANCE CARD
        // Note: data for this card is obtained by multiplying the corresponding values for minutes and average speed, then dividing by 60(1h)

        // Data for week button
        let weeklyDistanceArray = []
        for (let i = 0; i < userData.newWeekDataMinutes.length; i++) {
            let weeklyDistanceNestedArrayCopy = []
            for (let j = 0; j < 7; j++) {
                weeklyDistanceNestedArrayCopy.push(dailyMinutesByWeek[i][j]*dailyAverageSpeedByWeek[i][j]/60)
            }
            weeklyDistanceArray.push(weeklyDistanceNestedArrayCopy)
        }

        // Data for month button
        let monthlyDistanceArray = []
        for (let i = 0; i < numEntries.length; i++) {
            let monthlyDistanceNestedArrayCopy = []
            for (let j = 0; j < numEntries[i]; j++) {
                monthlyDistanceNestedArrayCopy.push(monthlyMinutesArray[i][j]*monthlySpeedArray[i][j]/60)
            }
            monthlyDistanceArray.push(monthlyDistanceNestedArrayCopy)
        }

        // Data for year button
        let yearlyDistanceArray = []
        for (let i = 0; i < userData.newYearDataMinutes.length; i++) {
            let yearlyDistanceNestedArray = []
            for (let j = 0; j < 12; j++) {
                yearlyDistanceNestedArray.push(minutesInYear[i][j]*speedInYear[i][j]/60)
            }
            yearlyDistanceArray.push(yearlyDistanceNestedArray)
        }

        let currWeekDistance
        let currMonthDistance
        let currYearDistance
        let visited_distance = false; // to record current/first month to be displayed
        if (!visited_distance) {
            currWeekDistance = currentWeek
            currMonthDistance = monthlyDistanceArray.length - 1
            currYearDistance = today.getFullYear()
            visited_distance = true
        }
        
        let on_weekly_distance_chart = true; // show week chart first
        let on_monthly_distance_chart = false;
        let on_yearly_distance_chart = false;

        let weekNameDistance = monthNames[parseDate(sundays[currentWeek]).getUTCMonth()] + " " + parseDate(sundays[currentWeek]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currentWeek]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currentWeek]), 6).getUTCDate()
        let monthNameDistance = monthNames[displayFormatMonths[currMonthDistance]];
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
                data: deepCopy(weeklyDistanceArray[currWeekDistance]),
                backgroundColor:"#3eb4ba"
            }]
        }
        let monthDataDistance = {
            labels: deepCopy(displayFormatSundays[currMonthDistance]), // ['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'Distance',
                data: deepCopy(monthlyDistanceArray[currMonthDistance]), // weekDistanceInYear[currMonthDistance],
                backgroundColor:"#3eb4ba"
            }]
        }
        let yearDataDistance = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'Distance',
                data: deepCopy(yearlyDistanceArray[currYearDistance-startYear]),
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
            on_yearly_distance_chart = false;
        }
        function changeMonthDistance() {
            distanceBarChart.config.data = monthDataDistance;
            distanceBarChart.update();
            document.getElementById("timeFrameDistance").innerHTML = monthNameDistance;
            on_weekly_distance_chart = false;
            on_monthly_distance_chart = true;
            on_yearly_distance_chart = false;
        }
        function changeYearDistance() {
            distanceBarChart.config.data = yearDataDistance;
            distanceBarChart.update();
            document.getElementById("timeFrameDistance").innerHTML = yearNameDistance;
            on_weekly_distance_chart = false;
            on_monthly_distance_chart = false;
            on_yearly_distance_chart = true;
        }

        function prevDistance() {
            if (on_monthly_distance_chart) {
                if (currMonthDistance > 0) {
                    currMonthDistance--;
                    for (let i = 0; i < numEntries[currMonthDistance+1]; i++) {
                        distanceBarChart.data.datasets[0].data.pop()
                        distanceBarChart.data.labels.pop()
                    }
                    for (let i = 0; i < numEntries[currMonthDistance]; i++) {
                        distanceBarChart.data.datasets[0].data.push(monthlyDistanceArray[currMonthDistance][i])
                        distanceBarChart.data.labels.push(displayFormatSundays[currMonthDistance][i])
                    }
                    monthNameDistance = monthNames[displayFormatMonths[currMonthDistance]]
                    document.getElementById('timeFrameDistance').innerHTML = monthNameDistance
                    distanceBarChart.update();
                }
            }
            else if (on_weekly_distance_chart) {
                if (currWeekDistance > 0)
                    currWeekDistance--;
                for (let i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.push(weeklyDistanceArray[currWeekDistance][i])
                }
                weekNameDistance = monthNames[parseDate(sundays[currWeekDistance]).getUTCMonth()] + " " + parseDate(sundays[currWeekDistance]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekDistance]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekDistance]), 6).getUTCDate()
                document.getElementById('timeFrameDistance').innerHTML = weekNameDistance
                distanceBarChart.update();
            }
            else if (on_yearly_distance_chart) {
                if (currYearDistance > startYear)
                    currYearDistance--;
                for (let i = 0; i < 12; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 12; i++) {
                    distanceBarChart.data.datasets[0].data.push(yearlyDistanceArray[currYearDistance-startYear][i])
                }
                yearNameDistance = currYearDistance
                document.getElementById('timeFrameDistance').innerHTML = yearNameDistance
                distanceBarChart.update();
            }
        }

        function nextDistance() {
            if (on_monthly_distance_chart) {
                if (currMonthDistance < monthlyDistanceArray.length - 1) {
                    currMonthDistance++;
                    for (let i = 0; i < numEntries[currMonthDistance-1]; i++) {
                        distanceBarChart.data.datasets[0].data.pop()
                        distanceBarChart.data.labels.pop()
                    }
                    for (let i = 0; i < numEntries[currMonthDistance]; i++) {
                        distanceBarChart.data.datasets[0].data.push(monthlyDistanceArray[currMonthDistance][i])
                        distanceBarChart.data.labels.push(displayFormatSundays[currMonthDistance][i])
                    }
                    monthNameDistance = monthNames[displayFormatMonths[currMonthDistance]]
                    document.getElementById('timeFrameDistance').innerHTML = monthNameDistance
                    distanceBarChart.update();
                }
            }
            else if (on_weekly_distance_chart) {
                if (currWeekDistance < weeklyDistanceArray.length - 1)
                    currWeekDistance++;
                for (let i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 7; i++) {
                    distanceBarChart.data.datasets[0].data.push(weeklyDistanceArray[currWeekDistance][i])
                }
                weekNameDistance = monthNames[parseDate(sundays[currWeekDistance]).getUTCMonth()] + " " + parseDate(sundays[currWeekDistance]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekDistance]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekDistance]), 6).getUTCDate()
                document.getElementById('timeFrameDistance').innerHTML = weekNameDistance
                distanceBarChart.update();
            }
            else if (on_yearly_distance_chart) {
                if (currYearDistance < today.getFullYear())
                    currYearDistance++;
                for (let i = 0; i < 12; i++) {
                    distanceBarChart.data.datasets[0].data.pop()
                }
                for (let i = 0; i < 12; i++) {
                    distanceBarChart.data.datasets[0].data.push(yearlyDistanceArray[currYearDistance-startYear][i])
                }
                yearNameDistance = currYearDistance
                document.getElementById('timeFrameDistance').innerHTML = yearNameDistance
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
        document.getElementById("downloadBtn").addEventListener('click', async () => {
            const blob = await downloadCSV(startTimeElement.value, endTimeElement.value);
            var url = URL.createObjectURL(blob);
            var downloadLink = document.createElement("a");
            downloadLink.href = url;
            downloadLink.download = "report.csv";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        });
    }
}
main()
