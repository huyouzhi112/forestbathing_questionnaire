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
                data: speed[document.getElementById("speedSelector").value], //[2, 1, 0, 5, 3, 1, 2, 20, 10, 22, 17, 9, 19, 3, 12, 11, 8, 15, 18, 18, 7, 15, 23, 11, 16, 10, 14, 7, 23, 22, 21, 16, 3, 19, 12, 5, 25, 20, 22, 24],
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
        const thresholdPercent = 5;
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

        // let favMaps = JSON.parse(localStorage.getItem("videos")) || [];
        // let favMapsData = {
        //     labels: Object.keys(favMaps), //['Toronto Harbourfront', 'London Sunset', 'Tokyo Night', 'Other'],
        //     datasets:[{
        //         label:'Favourite Maps',
        //         data: Object.values(favMaps), //[60, 20, 15, 5],
        //         backgroundColor: colors,
        //     }],
        // }

        let favMapsChart = document.getElementById('favMapsChart').getContext('2d');
        let favMapsDonutChart = new Chart(favMapsChart, {
            type:'doughnut',
            data: {
                labels: slices.map(o => o.label),
                datasets: [{
                    data: slices.map(o => o.value),
                    backgroundColor: colors,
                    borderWidth: 1
                }]
            },
            options:{
                maintainAspectRatio: false,
                responsive: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                    }
                }
            }
        });

        var today = new Date();

        let weekData = userData.thisWeekMinutes || []
        let monthData = userData.weekMinutesInYear || []
        let yearData = userData.minutesInYear || []
        // let yearArray = Object.values(yearData)

        // ignore following two lines for now
        // var currMonthMinutes = today.getMonth()
        // document.getElementById("leftMinutes") = currMonthMinutes

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const days2021 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

        let weekNameMinutes = monthNames[today.getMonth()] + " " + (today.getDate()-today.getDay()+1) + " - " + (today.getDate()-today.getDay()+7); //"08/16" + " - " + "08/22";
        let monthNameMinutes = monthNames[today.getMonth()]; //"August 2021";
        let yearNameMinutes = today.getFullYear(); //"2021";
        document.getElementById("timeFrameMinutes").innerHTML = yearNameMinutes;
        
        const weekMinutes = document.getElementById('weekButtonMinutes');
        const monthMinutes = document.getElementById('monthButtonMinutes');
        const yearMinutes = document.getElementById('yearButtonMinutes');

        weekMinutes.addEventListener('click', changeWeekMinutes);
        monthMinutes.addEventListener('click', changeMonthMinutes);
        yearMinutes.addEventListener('click', changeYearMinutes);

        let weekDataMinutes = {
            labels:['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
            datasets:[{
                label:'solo',
                data: weekData, //[44,10,30,46,20,20,31],
                backgroundColor:"#60b4b8"
            },
            {
                label:'with family',
                data: [], //[13,37,6,10,34,13,16],
                backgroundColor:"#6bd4db"
            }
        ]}
        let monthDataMinutes = {
            labels:['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'solo',
                data: monthData[today.getMonth()], //[22,90,53,18],
                backgroundColor:"#60b4b8"
            },
            {
                label:'with family',
                data: [], //[30,12,4,71,2],
                backgroundColor:"#6bd4db"
            }
        ]}
        let yearDataMinutes = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'solo',
                data: yearData, //[66,147,76,113,194,192,51,79,168,32,140,163],
                backgroundColor:"#60b4b8"
            },
            {
                label:'with family',
                data: [], //[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], //[78,198,54,68,15,98,152,193,181,26,77,97],
                backgroundColor:"#6bd4db"
            }
        ]}

        let minutesChart = document.getElementById('minutesChart').getContext('2d');
        let minutesBarChart = new Chart(minutesChart, {
            type:'bar',
            data:yearDataMinutes,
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
        }
        function changeMonthMinutes() {
            minutesBarChart.config.data = monthDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = monthNameMinutes;
        }
        function changeYearMinutes() {
            minutesBarChart.config.data = yearDataMinutes;
            minutesBarChart.update();
            document.getElementById("timeFrameMinutes").innerHTML = yearNameMinutes;
        }


        let averageSpeedInYear = userData.speedInYear || []
        let averageSpeedInYearArray = Object.values(averageSpeedInYear)
        let averageSpeedMonth = userData.weekSpeedInYear || []

        // let weekNameAverageSpeed = "07/19 - 07/25";
        let monthNameAverageSpeed = monthNames[today.getMonth()];
        let yearNameAverageSpeed = today.getFullYear();
        document.getElementById("timeFrameAverageSpeed").innerHTML = yearNameAverageSpeed;
        
        // const weekAverageSpeed = document.getElementById('weekButtonAverageSpeed');
        const monthAverageSpeed = document.getElementById('monthButtonAverageSpeed');
        const yearAverageSpeed = document.getElementById('yearButtonAverageSpeed');

        // weekAverageSpeed.addEventListener('click', changeWeekAverageSpeed);
        monthAverageSpeed.addEventListener('click', changeMonthAverageSpeed);
        yearAverageSpeed.addEventListener('click', changeYearAverageSpeed);

        // let weekDataAverageSpeed = {
        //     labels:['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
        //     datasets:[{
        //         label:'Average Speed',
        //         data:[0.7, 0.5, 0.3, 0.6, 0.9, 0.5, 0.4],
        //         backgroundColor:"#3eb4ba"
        //     }]
        // }
        let monthDataAverageSpeed = {
            labels:['week 1', 'week 2', 'week 3', 'week 4', 'week 5'],
            datasets:[{
                label:'Average Speed',
                data: averageSpeedMonth[today.getMonth()], //[3.7, 4.5, 2.3, 5.6],
                backgroundColor:"#3eb4ba"
            }]
        }
        let yearDataAverageSpeed = {
            labels:['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
            datasets:[{
                label:'Average Speed',
                data: averageSpeedInYearArray, //[2, 4, 2.5, 4.6, 1, 3.2, 7, 1, 3.5, 1.4, 3, 7.4],
                backgroundColor:"#3eb4ba"
            }]
        }

        let averageSpeedChart = document.getElementById('averageSpeedChart').getContext('2d');
        let averageSpeedBarChart = new Chart(averageSpeedChart, {
            type:'bar',
            data:yearDataAverageSpeed,
            options:{
                maintainAspectRatio: false,
                responsive: false,
                plugins: {
                    legend: {
                        display: false,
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
                                return value + 'm/s';
                            }
                        }
                    }
                }
            }
        });

        // function changeWeekAverageSpeed() {
        //     averageSpeedBarChart.config.data = weekDataAverageSpeed;
        //     averageSpeedBarChart.update();
        //     document.getElementById("timeFrameAverageSpeed").innerHTML = weekNameAverageSpeed;
        // }
        function changeMonthAverageSpeed() {
            averageSpeedBarChart.config.data = monthDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = monthNameAverageSpeed;
        }
        function changeYearAverageSpeed() {
            averageSpeedBarChart.config.data = yearDataAverageSpeed;
            averageSpeedBarChart.update();
            document.getElementById("timeFrameAverageSpeed").innerHTML = yearNameAverageSpeed;
        }
    }
}
main()
