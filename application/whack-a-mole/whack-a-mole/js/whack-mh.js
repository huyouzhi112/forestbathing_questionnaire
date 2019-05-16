window.onload = function() {
    console.log("Ready to Whack!");

    data = {
        "easy": {
            "numberOfHoles": 6,
            "timerMin": 0,
            "timerSec": 30,
            "baseScore": 0,
            "correctHitPoint": 1,
            "missHitPoint": 0,
            "badHitPoint": 0,
            "popUpFrequency": 2
        },
        "medium": {
            "numberOfHoles": 6,
            "timerMin": 0,
            "timerSec": 30,
            "baseScore": 0,
            "correctHitPoint": 1,
            "missHitPoint": -1,
            "badHitPoint": -2,
            "popUpFrequency": 2,
            "moleHatProb": 30
        },
        "hard": {
            "nBack": 1,
            "numberOfHoles": 3,
            "timerMin": 0,
            "timerSec": 30,
            "baseScore": 60,
            "correctHitPoint": 2,
            "missHitPoint": -1,
            "badHitPoint": -2,
            "popUpFrequency": 2,
            "nBackProb": 20 
        }
    }

    let N, numberOfHoles, 
        timerMin, timerSec, 
        baseScore, correctHitPoint, 
        missHitPoint, popUpFrequency, 
        nbackProb, moleHatProb;
    const game = document.querySelector('.game');
    const keys = ['81', '87', '69', '65', '83', '68'];

    const SERVER_URL = 'http://99.79.49.40:8000';

    // Set the music
    const musicBg = new Audio('./media/sounds/musica.wav');
    const whackSound = new Audio('./media/sounds/oww.wav');
    const whackMissSound = new Audio('./media/sounds/whack.wav');

    // Set the default moles and hole
    const holeImg = 'url("./media/images/hole.png")';
    const moleHat = 'url("./media/images/molehat.png")';
    const moleHatIncorrent = 'url("./media/images/molehatincorrect.png")';
    const mole = 'url("./media/images/basicmole.png")';
    const moleIncorrect = 'url("./media/images/wrongMole.png")';
    const moleCorrent = 'url("./media/images/basicmolecorrect2.png")';
  

    function setDefault() {
        var userDefault = data[localStorage.level];
        // var userDefault = JSON.parse(data);
        // userDefault = userDefault[localStorage.level];

        try {
            localStorage.setItem('nBack', userDefault['nBack']);
            localStorage.setItem('numberOfHoles', userDefault['numberOfHoles']);
            localStorage.setItem('timerMin', userDefault['timerMin']);
            localStorage.setItem('timerSec', userDefault['timerSec']);
            localStorage.setItem('baseScore', userDefault['baseScore']);
            localStorage.setItem('correctHitPoint', userDefault['correctHitPoint']);
            localStorage.setItem('missHitPoint', userDefault['missHitPoint']);
            localStorage.setItem('incorrectHitPoint', userDefault['badHitPoint']);
            localStorage.setItem('popUpFrequency', userDefault['popUpFrequency']);
            localStorage.setItem('nbackProb', userDefault['nBackProb']);
            localStorage.setItem('moleHatProb', userDefault['moleHatProb']);
        } catch {}
    }

    if (localStorage.length <= 4){
        setDefault();
    }

    function getDefault() {
        try {
            // Assign defualt setting to variables
            N = parseInt(localStorage.getItem('nBack'));
            numberOfHoles = parseInt(localStorage.getItem('numberOfHoles'));
            timerMin = parseInt(localStorage.getItem('timerMin'));
            timerSec = parseInt(localStorage.getItem('timerSec'));
            baseScore = parseFloat(localStorage.getItem('baseScore'));
            correctHitPoint = parseFloat(localStorage.getItem('correctHitPoint'));
            missHitPoint = parseFloat(localStorage.getItem('missHitPoint'));
            incorrectHitPoint = parseFloat(localStorage.getItem('incorrectHitPoint'));
            popUpFrequency = parseFloat(localStorage.getItem('popUpFrequency'));
            nbackProb = parseInt(localStorage.getItem('nbackProb'));
            moleHatProb = parseInt(localStorage.getItem('moleHatProb'));
        } catch {}        
    }
    
    /**
     * Set up holes on the game board
     * @param {int} nHoles  Number of total holes
     */
    function setHoles(nHoles) {
        for(i = 0; i < nHoles; i++) {
            const hole = document.createElement('div');
            hole.classList.add('hole');
            hole.classList.add('hole'+keys[i]);
            const mole = document.createElement('div');
            mole.classList.add('mole');
            mole.classList.add('mole'+keys[i]);
            hole.appendChild(mole);
            if(nHoles < 4) {
                hole.style.backgroundPosition = "center";
            }
            hole.style.backgroundImage = holeImg;
            game.appendChild(hole);
        }
    }

    getDefault();
    setHoles(numberOfHoles);

    const TIME_TOTAL = timerMin * 60 + timerSec;
    const IDLE_TIME = 15;

    // Declare the variables
    const holes = document.querySelectorAll('.hole');
    const scoreBoard = document.querySelector('#score');
    const timerCount = document.querySelector('#timer');
    const hitScore = document.querySelector('#hits');
    const missScore = document.querySelector('#misses');
    const badHitScore = document.querySelector('#badHits');
    const moles = document.querySelectorAll('.mole');
    const startButton = document.getElementById('ctrlBtn');
    const btns = document.querySelectorAll('button');
    // const quitButton = document.getElementById('quit');

    let probMoleHat = moleHatProb;
    
    let molesBg = [];
    let moleFlag = 0;
    let lastHole;
    let lastMole;
    let timeUp = false;
    let timeHit;
    let timeMoleUp;
    let moleUp = 1;
    let normalMoleUp = 0;
    let idleTimeCount;
    let timerTotal = TIME_TOTAL;
    let score = baseScore;
    let miss = 0;
    let hit = 0;
    let badHit = 0;
    let interaction = [];

    // Flag for enabling buttons between operation or playing game
    let btnFlag = false;

    function setGame() {
        molesBg = [];
        moleFlag = 0;
        lastHole;
        lastMole;
        timerTotal = TIME_TOTAL;
        scoreBoard.innerHTML = baseScore;
        timerCount.innerHTML = Math.floor(TIME_TOTAL/60) + " : " + (TIME_TOTAL%60);
        hitScore.innerHTML = "0";
        missScore.innerHTML = "0";
        badHitScore.innerHTML = "0";
        timeUp = false;
        // btnFlag = false;
        startButton.disabled = false;
        score = baseScore;
        miss = 0;
        hit = 0;
        badHit = 0;
        moleUp = 1;
        normalMoleUp = 0;
        holes.forEach(hole => function() {
            hole.classList.remove('up');
            hole.classList.remove('moleHat');
        });
    }

    function sendScores(method, url, data) {
        console.log("Sending scores...");
        var xhr = new XMLHttpRequest();
        xhr.onload = function() {
            if (xhr.status != 200) {
                console.log("[" + xhr.status + "]" + xhr.responseText);
            } else {
                // console.log(xhr.responseText);
            }
        }
        xhr.open(method, url, true);
        xhr.send(data);
    }
    
    /**
     * Construct the JSON file and download to local (device) storage
     */
    function setJSON() {
        var date = new Date();
        var jsonObj = {};
        jsonObj['residentID'] = localStorage.userID;
        jsonObj['age'] = localStorage.age;
        jsonObj['dateTime'] = date.toISOString();
        jsonObj['data'] = {};
        jsonObj['data']['level'] = localStorage.level;
        jsonObj['data']['setting'] = {};        
        jsonObj['data']['setting']['numberOfHoles'] = numberOfHoles;
        jsonObj['data']['setting']['timerMin'] = timerMin;
        jsonObj['data']['setting']['timerSec'] = timerSec;
        jsonObj['data']['setting']['baseScore'] = baseScore;
        jsonObj['data']['setting']['correctHitPoint'] = correctHitPoint;
        jsonObj['data']['setting']['missHitPoint'] = missHitPoint;
        jsonObj['data']['setting']['badHitPoint'] = incorrectHitPoint;
        jsonObj['data']['setting']['popUpFrenquency'] = popUpFrequency;
        try {
            jsonObj['data']['setting']['nBack'] = N;
            jsonObj['data']['setting']['nBackProp'] = nbackProb;
            jsonObj['data']['setting']['moleHatProp'] = moleHatProb;
        } catch {}

        jsonObj['data']['finalScore'] = {};
        jsonObj['data']['finalScore']['totalScore'] = score;
        jsonObj['data']['finalScore']['hitScore'] = hit;
        jsonObj['data']['finalScore']['missScore'] = miss;
        jsonObj['data']['finalScore']['badHitScore'] = badHit;

        jsonObj['data']['interaction'] = interaction;
        
        var json = JSON.stringify(jsonObj);
        var blob = new Blob([json], {type: "application/json"});
        
        var scoreObj = {};
        scoreObj['residentID'] = jsonObj['residentID'];
        scoreObj['age'] = localStorage.age;
        scoreObj['level'] = jsonObj['data']['level'];
        scoreObj['dateTime'] = jsonObj['dateTime'];
        scoreObj['interaction'] = interaction;

        var xhr = new XMLHttpRequest();
        xhr.onload = function() {
            if (xhr.status != 200) {
                console.log("[" + xhr.status + "]" + xhr.responseText);
            } else {
                scoreObj['sessionID'] = xhr.responseText.slice(1, -1);
                
                var score = JSON.stringify(scoreObj);
                var blob1 = new Blob([score], {type: "application/json"});

                sendScores('POST', SERVER_URL + '/api/scores', blob1);
            }
        }
        xhr.open('POST', SERVER_URL + '/api/sessions', jsonObj, true);
        xhr.send(blob);

        // Use FileSaver.js
        // saveAs(blob, localStorage.userID + "_" + localStorage.level + "_" + date.getTime() + ".json");
    }

    /**
     * Load the moles with number on their shirts followed by the number of holes
     * @param {int} nHoles  Number of total holes
     */
    function loadMolesWithNumber(nHoles) {
        for(i=0; i<nHoles; i++) {
            molesBg.push("url('./media/images/basicmole"+i+".png')");
        }
    }

    function randomTime(min, max) {
        return Math.round(Math.random() * max - min + min);
    }

    function resetMole() {
        lastMole = undefined;
        moleFlag = 0;
    }

    /**
     * Random the hole to pop the mole up
     * @param {int} holes 
     * @returns {Element} hole
     */
    function randomHole(holes) {
        const idx = Math.floor(Math.random() * holes.length);
        const hole = holes[idx];
        if (hole === lastHole) {
            // console.log('Ah nah thats the same one bud');
            return randomHole(holes);
        }
        lastHole = hole;
        return hole;
    }

    /**
     * Random the shown-up mole
     * @param {int} nMoles 
     * @returns {Element} mole
     */
    function randomMole(nMoles) {
        const idx = Math.floor(Math.random() * nMoles);
        const mole = molesBg[idx];
        if (lastMole != undefined) {
            if (randomMoleProb(nbackProb/100)) {
                console.log("same mole");
                moleFlag++;
                return lastMole;
            } else {
                if (mole === lastMole) {
                    // console.log('Ah nah same mole man');
                    return randomMole(nMoles);
                } 
                moleFlag = 0;
            }
        }
        lastMole = mole;
        moleFlag++;
        return mole;
    }

    /**
     * Random the probability of moles for different purposes
     * E.g.
     * 0.7 is for showing up either basic mole or mole with hate.
     * nbackProb is for N-Back problem deciding the next one should be repeated or not.
     * @param {float} prob  Proability of showing a mole for different purposes
     */
    function randomMoleProb(prob) {
        var ranProb = Math.random();
        // console.log(ranProb);
        return ranProb <= prob;
    }

    function enableMoleSounds(hitType) {
        switch(hitType) {
            case 'miss' || 'bad':
                whackMissSound.play();
                break;
            case 'hit':
                whackSound.play();
                break;
            default:
                break;
        }
    }
    
    /**
     * Update scores based on what the hit's type
     * @param {String} hitType  miss | hit | bad
     */
    function updateScores(hitType) {
        switch(hitType) {
            case 'miss':
                score = score + missHitPoint;
                scoreBoard.innerHTML = score;
                miss = miss + missHitPoint;
                missScore.innerHTML = miss;
                break;
            case 'hit':
                score = score + correctHitPoint;
                scoreBoard.innerHTML = score;
                hit = hit + correctHitPoint;
                hitScore.innerHTML = hit;
                break;
            case 'bad':
                score = score + incorrectHitPoint;
                scoreBoard.innerHTML = score;
                badHit = badHit + incorrectHitPoint;
                badHitScore.innerHTML = badHit;
                break;
            default:
                break;
        }
    }

    /**
     * Countdown timer
     */
    function updateTimer() {
        if (timerTotal === 0) {
            musicBg.pause();
            return;
        }
        timerTotal = timerTotal - 1;
        timerCount.innerHTML = Math.floor(timerTotal/60) + " : " + (timerTotal%60); 
    }

    function checkIdleTime() {
        idleTimeCount++;
        if(idleTimeCount >= IDLE_TIME) {
            alert("Page Timeout!");
            location.href = "version.html";
        }
    }

    function updateInteraction(moleType, hitType) {
        var timeInteraction = (timeHit - timeMoleUp);
        console.log(moleUp);
        interaction[moleUp-1] = {
            "moleType": moleType,
            "responseTime": timeInteraction,
            "hitType": hitType
        };

        moleUp++;
    }
    
    /**
     * Mole pops up
     */
    function peep() {
        // const time = randomTime(3000, 5000);
        var hole = holes[0];
        if (holes.length > 1) {
            hole = randomHole(holes);
        }
        // Check if moleHat hasn't pop up in 4 times in a row
        if (normalMoleUp == 4) {
            probMoleHat = 50;
        }
        // Get the probability of showing basic mole
        if (randomMoleProb(probMoleHat/100)) {
            timeMoleUp = Date.now();
            hole.classList.add('moleHat');
            hole.style.backgroundImage = moleHat;
            normalMoleUp = 0;
            probMoleHat = moleHatProb;
        } else {
            timeMoleUp = Date.now();
            hole.classList.add('up');
            hole.style.backgroundImage = mole;
            normalMoleUp++;
        }
        
        // What to do next after popUpFrequency * 1000 ms. if mole still pops up.
        setTimeout(() => {
            timeHit = timeMoleUp + (popUpFrequency * 1000);

            if (hole.classList.contains('moleHat')) {
                hole.classList.remove('moleHat');
                updateInteraction("moleHat", "miss");
            } else if (hole.classList.contains('up')){
                hole.classList.remove('up');
                enableMoleSounds('miss');
                updateScores('miss');
                updateInteraction("normalMole", 'miss');
            }

            hole.style.backgroundImage = holeImg;
            if (!timeUp) peep();
            else console.log('Timeout!')
        }, popUpFrequency * 1000);
    }

    /**
     * EventListener whenever mole is hit!
     * @param {Event} e 
     */
    function bonk(e) {
        timeHit = Date.now();

        if (this.classList.contains('moleHat')) {
            enableMoleSounds('bad');
            updateScores('bad');
            updateInteraction("moleHat", "hit");
            this.classList.remove('moleHat');
            this.style.backgroundImage = moleHatIncorrent;
        } else if (this.classList.contains('up')) {
            enableMoleSounds('hit');
            updateScores('hit');
            updateInteraction("normalMole", "hit");
            this.classList.remove('up');
            this.style.backgroundImage = moleCorrent;
        } else {
            enableMoleSounds('miss')
            updateScores('miss');
            updateInteraction("hole", "hit");
        }
        
        setTimeout(() => {
            this.classList.remove('up');
            this.style.backgroundImage = holeImg;
        }, 300);
        
        scoreBoard.innerHTML = score;
    }

    // Change cursor every time mouse clicks
    function changeCursor() {
        console.log('Hammer!');
        document.body.style.cursor = 'url(media/images/hammer-click.png), auto';
        setTimeout(() => {
            console.log('Back to Normal');
            document.body.style.cursor = 'url(media/images/hammer-normal.png), auto';
        }, 200);
    }

    // Enable keyboard to hit mole
    function hitMole(e) {
        if(!keys.includes(e.keyCode.toString()) && !btnFlag) return;
        document.getElementsByClassName(`hole${e.keyCode}`)[0].click();
    }

    // Start game when press startButton
    function startGame(e) {
        console.log('Start');
        setGame();
        musicBg.play()
        peep();
        var timer = setInterval(updateTimer, 1000);
        setTimeout(() => {
            timeUp = true;
            btnFlag = false;
            startButton.disabled = false;
            setJSON();
            // resetGame();
            clearInterval(timer);
            holes.forEach(hole => function() {
                hole.classList.remove('up');
                hole.classList.remove('moleHat');
            });
            musicBg.pause();
            toggleModal();
        }, TIME_TOTAL * 1000);
    }

    var modal = document.querySelector(".modal");
    // var trigger = document.querySelector(".trigger");
    var closeButton = document.querySelector(".close-button");

    function toggleModal() {
        modal.classList.toggle("show-modal");
    }

    // trigger.addEventListener("click", toggleModal);
    closeButton.addEventListener("click", toggleModal);

    // Set up the cursor when the document is loading
    // document.body.style.cursor = 'url(media/images/hammer-normal.png), auto';
    
    /**
     * Click other elements
     * E.g. click the button for starting game, going back home
     * @param {EventHandler} e 
     */
    function clickBtn(e) {
        if(!keys.includes(e.keyCode.toString())) return;
        // q
        if(e.keyCode === 81) {
            try {
                btns[0].click();
            }
            catch(err) {
                return;
            }
        }
        // w
        if(e.keyCode === 87) {
            try {
                btns[1].click();
            }
            catch(err) {
                return;
            }
        }
        // e
        if(e.keyCode === 69) {
            try {
                btns[2].click();
            }
            catch(err) {
                return;
            }
        }
        // a
        if(e.keyCode === 65) {
            try {
                btns[3].click();
            }
            catch(err) {
                return;
            }
        }
        // s
        if(e.keyCode === 83) {
            try {
                btns[4].click();
            }
            catch(err) {
                return;
            }
        }
        // d
        if(e.keyCode === 68) {
            try {
                btns[5].click();
            }
            catch(err) {
                return;
            }
        }
    }

    // Set up the cursor when the document is loading
    // document.body.style.cursor = 'url(media/images/hammer-normal.png), auto';

    document.addEventListener('keydown', function(e) {
        // Reset the idle time counter to '0' whenever there is an event to the page
        idleTimeCount = 0;

        // 1. Check btnFlag to enable buttons for playing game
        if (btnFlag) {
            hitMole(e);
        }
        // 2. If btnFlag is false, click on other elements. 
        else {
            if(!keys.includes(e.keyCode.toString())) return;
            clickBtn(e);
        }
    });

    startButton.addEventListener('click', function() {
        // Reset the idle time counter to '0' whenever there is an event to the page
        idleTimeCount = 0;

        // 0. Set btnFlag to 'true' to enable buttons for playing game
        btnFlag = true;        
        // 1. Change play button to reset
        startButton.disabled = true;
        // 2. Start game after 3 seconds
        setTimeout(() => {
            startButton.innerHTML = "Reset Game";
            startGame()
        }, 3000);
    });

    // moles.forEach(mole => mole.addEventListener('click', bonk));
    holes.forEach(hole => hole.addEventListener('click', bonk));

    // Check idle time every second
    // setInterval(checkIdleTime, 1000);
};