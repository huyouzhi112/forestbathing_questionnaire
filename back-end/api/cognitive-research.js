"use strict";

const express = require('express');
const router = express.Router();
const ResearcherSQL = require('../sql/src/models/cognitive_centivizer_research/researcher')
const ResearcherRoleSQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveResearcherRole')
const StudySQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveStudy')
const ParticipantSQL = require('../sql/src/models/cognitive_centivizer_research/participant')
// const againSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-again')
// const quickSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-quick')
// const whereSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-where')
// const sameSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-same')
// const biggerSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-bigger')
// const onlySQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-only')
// const switchSQL = require('../sql/src/models/cognitive_centivizer_research/games/tagme-switch')
function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
return Math.floor(Math.random() * (max - min + 1)) + min;
}
function trueOrFalse(){
    if(Math.random()>0.5){
        return true
    }
    return false
}
router.post('/createStudies', async function(req,res){
    try{
        let researcherTypes = ['Intern','Doctor Researcher','Researcher Assistant']
        let reseachers= []
        let researcherRoles = []
        for(let i =0;i<5*req.body.numStudies;i++){
            let researcher = {
                first_name:generateName(),
                last_name:generateName(),
                username:generateName() + Math.random(),
                salt:"Pasdlsaf1@",
                saltedHash:"fkjao21j0",
                email: generateName() + Math.random()+"@gmail.com",
            }
            reseachers.push(researcher)
        }
        const newresearchers = await ResearcherSQL.bulkCreate(reseachers)


        let studies = []

        for(let i = 0;i<req.body.numStudies;i++){
            studies.push({
                study_name:"study"+i+generateName(),
                start_time:Date.now(),
                Location_IRB:generateName(),
                Ethics_Protocol_Number:getRandomInt(0,134010),
                description: generateName(),
                headResearcherId: newresearchers[i].id
            })
        }
        console.log(studies)
        const createdStudies = await StudySQL.bulkCreate(studies)
        let study_ids = []
        createdStudies.forEach((p)=>{
            study_ids.push(p.id)
            let newRole = {
                researcherId: p.headResearcherId,
                cognitiveStudyId: p.id,
                role:"Head Researcher",
                permission_view:true,
                permission_download:true,
                permission_edit:true,
                permission_head_researcher:true
            }
            researcherRoles.push(newRole)
        })

        newresearchers.forEach((r)=>{
            let moreThanOne = false
            if(Math.random()>.8){
                // 20% more than 1
                moreThanOne = true;
            }
            if(moreThanOne){
                for (let i =0;i <getRandomInt(0,5);i++){
                    let role = {
                        researcherId: r.id,
                        cognitiveStudyId: study_ids[getRandomInt(0,study_ids.length )],
                        role:researcherTypes[getRandomInt(0, researcherTypes.length )],
                        permission_view:trueOrFalse(),
                        permission_download:trueOrFalse(),
                        permission_edit:trueOrFalse(),
                        permission_head_researcher:false
                    }
                    let alreadyExists = false
                    researcherRoles.forEach((existingRole)=>{
                        if(existingRole.researcherId == role.researcherId && existingRole.cognitiveStudyId == role.cognitiveStudyId){
                            alreadyExists = true
                        }
                    })
                    if(!alreadyExists){
                        researcherRoles.push(role)
                    }
                }
            }else{
                let role = {
                    researcherId: r.id,
                    cognitiveStudyId: study_ids[getRandomInt(0,study_ids.length )],
                    role:researcherTypes[getRandomInt(0, researcherTypes.length )],
                    permission_view:trueOrFalse(),
                    permission_download:trueOrFalse(),
                    permission_edit:trueOrFalse(),
                    permission_head_researcher:false
                }
                let alreadyExists = false
                researcherRoles.forEach((existingRole)=>{
                    if(existingRole.researcherId == role.researcherId && existingRole.cognitiveStudyId == role.cognitiveStudyId){
                        alreadyExists = true
                    }
                })
                if(!alreadyExists){
                    researcherRoles.push(role)
                }
            }

        })
        const roles = await ResearcherRoleSQL.bulkCreate(researcherRoles)
        return res.status(200).json({
            success:true,
            study_ids:study_ids,
            newresearchers:newresearchers,
            roles:roles
        })
    }catch(e){
        console.log(e)
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
router.post('/createParticipants', async function(req,res){
    try{
        let participants = []
        for(let i = 0;i<req.body.numParticipants;i++){
            participants.push({
                first_name:generateName(),
                last_name:generateName()
            })
        }
        const createdParticipants = await ParticipantSQL.bulkCreate(participants)
        let participant_ids = []
        createdParticipants.forEach((p)=>{
            participant_ids.push(p.id)
        })
        return res.status(200).json({
            success:true,
            participant_ids:participant_ids
        })
    }catch(e){
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
router.post('/sendOrder', async function(req,res){
    try{
        if(!req.body.allTrials){
            return res.status(400).json({
                success:false,
                error:"Missing trials"
            })
        }
        if(req.body.gameType=='quick'){
            await quickSQL.bulkCreate(req.body.allTrials)
        }else if(req.body.gameType=='again'){
            await againSQL.bulkCreate(req.body.allTrials)
            
        }else if(req.body.gameType=='switch'){
            await switchSQL.bulkCreate(req.body.allTrials)
            
        }
        else if(req.body.gameType=='same'){
            await sameSQL.bulkCreate(req.body.allTrials)
            
        }
        else if(req.body.gameType=='bigger'){
            await biggerSQL.bulkCreate(req.body.allTrials)
            
        }
        else if(req.body.gameType=='only'){
            await onlySQL.bulkCreate(req.body.allTrials)
            
        }else if(req.body.gameType=='where'){
            await whereSQL.bulkCreate(req.body.allTrials)
            
        }else{
            throw Error("Invalid game type")
        }

        return res.status(200).json({
            success:true,
            message:"Created trials"
        })

    }catch(e){
        console.log(e.message, req.body.gameType)
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})

function capFirst(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function getRandomInt(min, max) {
  	return Math.floor(Math.random() * (max - min)) + min;
}

function generateName(){
	var name1 = ["abandoned","able","absolute","adorable","adventurous","academic","acceptable","acclaimed","accomplished","accurate","aching","acidic","acrobatic","active","actual","adept","admirable","admired","adolescent","adorable","adored","advanced","afraid","affectionate","aged","aggravating","aggressive","agile","agitated","agonizing","agreeable","ajar","alarmed","alarming","alert","alienated","alive","all","altruistic","amazing","ambitious","ample","amused","amusing","anchored","ancient","angelic","angry","anguished","animated","annual","another","antique","anxious","any","apprehensive","appropriate","apt","arctic","arid","aromatic","artistic","ashamed","assured","astonishing","athletic","attached","attentive","attractive","austere","authentic","authorized","automatic","avaricious","average","aware","awesome","awful","awkward","babyish","bad","back","baggy","bare","barren","basic","beautiful","belated","beloved","beneficial","better","best","bewitched","big","big-hearted","biodegradable","bite-sized","bitter","black","black-and-white","bland","blank","blaring","bleak","blind","blissful","blond","blue","blushing","bogus","boiling","bold","bony","boring","bossy","both","bouncy","bountiful","bowed","brave","breakable","brief","bright","brilliant","brisk","broken","bronze","brown","bruised","bubbly","bulky","bumpy","buoyant","burdensome","burly","bustling","busy","buttery","buzzing","calculating","calm","candid","canine","capital","carefree","careful","careless","caring","cautious","cavernous","celebrated","charming","cheap","cheerful","cheery","chief","chilly","chubby","circular","classic","clean","clear","clear-cut","clever","close","closed","cloudy","clueless","clumsy","cluttered","coarse","cold","colorful","colorless","colossal","comfortable","common","compassionate","competent","complete","complex","complicated","composed","concerned","concrete","confused","conscious","considerate","constant","content","conventional","cooked","cool","cooperative","coordinated","corny","corrupt","costly","courageous","courteous","crafty","crazy","creamy","creative","creepy","criminal","crisp","critical","crooked","crowded","cruel","crushing","cuddly","cultivated","cultured","cumbersome","curly","curvy","cute","cylindrical","damaged","damp","dangerous","dapper","daring","darling","dark","dazzling","dead","deadly","deafening","dear","dearest","decent","decimal","decisive","deep","defenseless","defensive","defiant","deficient","definite","definitive","delayed","delectable","delicious","delightful","delirious","demanding","dense","dental","dependable","dependent","descriptive","deserted","detailed","determined","devoted","different","difficult","digital","diligent","dim","dimpled","dimwitted","direct","disastrous","discrete","disfigured","disgusting","disloyal","dismal","distant","downright","dreary","dirty","disguised","dishonest","dismal","distant","distinct","distorted","dizzy","dopey","doting","double","downright","drab","drafty","dramatic","dreary","droopy","dry","dual","dull","dutiful","each","eager","earnest","early","easy","easy-going","ecstatic","edible","educated","elaborate","elastic","elated","elderly","electric","elegant","elementary","elliptical","embarrassed","embellished","eminent","emotional","empty","enchanted","enchanting","energetic","enlightened","enormous","enraged","entire","envious","equal","equatorial","essential","esteemed","ethical","euphoric","even","evergreen","everlasting","every","evil","exalted","excellent","exemplary","exhausted","excitable","excited","exciting","exotic","expensive","experienced","expert","extraneous","extroverted","extra-large","extra-small","fabulous","failing","faint","fair","faithful","fake","false","familiar","famous","fancy","fantastic","far","faraway","far-flung","far-off","fast","fat","fatal","fatherly","favorable","favorite","fearful","fearless","feisty","feline","female","feminine","few","fickle","filthy","fine","finished","firm","first","firsthand","fitting","fixed","flaky","flamboyant","flashy","flat","flawed","flawless","flickering","flimsy","flippant","flowery","fluffy","fluid","flustered","focused","fond","foolhardy","foolish","forceful","forked","formal","forsaken","forthright","fortunate","fragrant","frail","frank","frayed","free","French","fresh","frequent","friendly","frightened","frightening","frigid","frilly","frizzy","frivolous","front","frosty","frozen","frugal","fruitful","full","fumbling","functional","funny","fussy","fuzzy","gargantuan","gaseous","general","generous","gentle","genuine","giant","giddy","gigantic","gifted","giving","glamorous","glaring","glass","gleaming","gleeful","glistening","glittering","gloomy","glorious","glossy","glum","golden","good","good-natured","gorgeous","graceful","gracious","grand","grandiose","granular","grateful","grave","gray","great","greedy","green","gregarious","grim","grimy","gripping","grizzled","gross","grotesque","grouchy","grounded","growing","growling","grown","grubby","gruesome","grumpy","guilty","gullible","gummy","hairy","half","handmade","handsome","handy","happy","happy-go-lucky","hard","hard-to-find","harmful","harmless","harmonious","harsh","hasty","hateful","haunting","healthy","heartfelt","hearty","heavenly","heavy","hefty","helpful","helpless","hidden","hideous","high","high-level","hilarious","hoarse","hollow","homely","honest","honorable","honored","hopeful","horrible","hospitable","hot","huge","humble","humiliating","humming","humongous","hungry","hurtful","husky","icky","icy","ideal","idealistic","identical","idle","idiotic","idolized","ignorant","ill","illegal","ill-fated","ill-informed","illiterate","illustrious","imaginary","imaginative","immaculate","immaterial","immediate","immense","impassioned","impeccable","impartial","imperfect","imperturbable","impish","impolite","important","impossible","impractical","impressionable","impressive","improbable","impure","inborn","incomparable","incompatible","incomplete","inconsequential","incredible","indelible","inexperienced","indolent","infamous","infantile","infatuated","inferior","infinite","informal","innocent","insecure","insidious","insignificant","insistent","instructive","insubstantial","intelligent","intent","intentional","interesting","internal","international","intrepid","ironclad","irresponsible","irritating","itchy","jaded","jagged","jam-packed","jaunty","jealous","jittery","joint","jolly","jovial","joyful","joyous","jubilant","judicious","juicy","jumbo","junior","jumpy","juvenile","kaleidoscopic","keen","key","kind","kindhearted","kindly","klutzy","knobby","knotty","knowledgeable","knowing","known","kooky","kosher","lame","lanky","large","last","lasting","late","lavish","lawful","lazy","leading","lean","leafy","left","legal","legitimate","light","lighthearted","likable","likely","limited","limp","limping","linear","lined","liquid","little","live","lively","livid","loathsome","lone","lonely","long","long-term","loose","lopsided","lost","loud","lovable","lovely","loving","low","loyal","lucky","lumbering","luminous","lumpy","lustrous","luxurious","mad","made-up","magnificent","majestic","major","male","mammoth","married","marvelous","masculine","massive","mature","meager","mealy","mean","measly","meaty","medical","mediocre","medium","meek","mellow","melodic","memorable","menacing","merry","messy","metallic","mild","milky","mindless","miniature","minor","minty","miserable","miserly","misguided","misty","mixed","modern","modest","moist","monstrous","monthly","monumental","moral","mortified","motherly","motionless","mountainous","muddy","muffled","multicolored","mundane","murky","mushy","musty","muted","mysterious","naive","narrow","nasty","natural","naughty","nautical","near","neat","necessary","needy","negative","neglected","negligible","neighboring","nervous","new","next","nice","nifty","nimble","nippy","nocturnal","noisy","nonstop","normal","notable","noted","noteworthy","novel","noxious","numb","nutritious","nutty","obedient","obese","oblong","oily","oblong","obvious","occasional","odd","oddball","offbeat","offensive","official","old","old-fashioned","only","open","optimal","optimistic","opulent","orange","orderly","organic","ornate","ornery","ordinary","original","other","our","outlying","outgoing","outlandish","outrageous","outstanding","oval","overcooked","overdue","overjoyed","overlooked","palatable","pale","paltry","parallel","parched","partial","passionate","past","pastel","peaceful","peppery","perfect","perfumed","periodic","perky","personal","pertinent","pesky","pessimistic","petty","phony","physical","piercing","pink","pitiful","plain","plaintive","plastic","playful","pleasant","pleased","pleasing","plump","plush","polished","polite","political","pointed","pointless","poised","poor","popular","portly","posh","positive","possible","potable","powerful","powerless","practical","precious","present","prestigious","pretty","precious","previous","pricey","prickly","primary","prime","pristine","private","prize","probable","productive","profitable","profuse","proper","proud","prudent","punctual","pungent","puny","pure","purple","pushy","putrid","puzzled","puzzling","quaint","qualified","quarrelsome","quarterly","queasy","querulous","questionable","quick","quick-witted","quiet","quintessential","quirky","quixotic","quizzical","radiant","ragged","rapid","rare","rash","raw","recent","reckless","rectangular","ready","real","realistic","reasonable","red","reflecting","regal","regular","reliable","relieved","remarkable","remorseful","remote","repentant","required","respectful","responsible","repulsive","revolving","rewarding","rich","rigid","right","ringed","ripe","roasted","robust","rosy","rotating","rotten","rough","round","rowdy","royal","rubbery","rundown","ruddy","rude","runny","rural","rusty","sad","safe","salty","same","sandy","sane","sarcastic","sardonic","satisfied","scaly","scarce","scared","scary","scented","scholarly","scientific","scornful","scratchy","scrawny","second","secondary","second-hand","secret","self-assured","self-reliant","selfish","sentimental","separate","serene","serious","serpentine","several","severe","shabby","shadowy","shady","shallow","shameful","shameless","sharp","shimmering","shiny","shocked","shocking","shoddy","short","short-term","showy","shrill","shy","sick","silent","silky","silly","silver","similar","simple","simplistic","sinful","single","sizzling","skeletal","skinny","sleepy","slight","slim","slimy","slippery","slow","slushy","small","smart","smoggy","smooth","smug","snappy","snarling","sneaky","sniveling","snoopy","sociable","soft","soggy","solid","somber","some","spherical","sophisticated","sore","sorrowful","soulful","soupy","sour","Spanish","sparkling","sparse","specific","spectacular","speedy","spicy","spiffy","spirited","spiteful","splendid","spotless","spotted","spry","square","squeaky","squiggly","stable","staid","stained","stale","standard","starchy","stark","starry","steep","sticky","stiff","stimulating","stingy","stormy","straight","strange","steel","strict","strident","striking","striped","strong","studious","stunning","stupendous","stupid","sturdy","stylish","subdued","submissive","substantial","subtle","suburban","sudden","sugary","sunny","super","superb","superficial","superior","supportive","sure-footed","surprised","suspicious","svelte","sweaty","sweet","sweltering","swift","sympathetic","tall","talkative","tame","tan","tangible","tart","tasty","tattered","taut","tedious","teeming","tempting","tender","tense","tepid","terrible","terrific","testy","thankful","that","these","thick","thin","third","thirsty","this","thorough","thorny","those","thoughtful","threadbare","thrifty","thunderous","tidy","tight","timely","tinted","tiny","tired","torn","total","tough","traumatic","treasured","tremendous","tragic","trained","tremendous","triangular","tricky","trifling","trim","trivial","troubled","true","trusting","trustworthy","trusty","truthful","tubby","turbulent","twin","ugly","ultimate","unacceptable","unaware","uncomfortable","uncommon","unconscious","understated","unequaled","uneven","unfinished","unfit","unfolded","unfortunate","unhappy","unhealthy","uniform","unimportant","unique","united","unkempt","unknown","unlawful","unlined","unlucky","unnatural","unpleasant","unrealistic","unripe","unruly","unselfish","unsightly","unsteady","unsung","untidy","untimely","untried","untrue","unused","unusual","unwelcome","unwieldy","unwilling","unwitting","unwritten","upbeat","upright","upset","urban","usable","used","useful","useless","utilized","utter","vacant","vague","vain","valid","valuable","vapid","variable","vast","velvety","venerated","vengeful","verifiable","vibrant","vicious","victorious","vigilant","vigorous","villainous","violet","violent","virtual","virtuous","visible","vital","vivacious","vivid","voluminous","wan","warlike","warm","warmhearted","warped","wary","wasteful","watchful","waterlogged","watery","wavy","wealthy","weak","weary","webbed","wee","weekly","weepy","weighty","weird","welcome","well-documented","well-groomed","well-informed","well-lit","well-made","well-off","well-to-do","well-worn","wet","which","whimsical","whirlwind","whispered","white","whole","whopping","wicked","wide","wide-eyed","wiggly","wild","willing","wilted","winding","windy","winged","wiry","wise","witty","wobbly","woeful","wonderful","wooden","woozy","wordy","worldly","worn","worried","worrisome","worse","worst","worthless","worthwhile","worthy","wrathful","wretched","writhing","wrong","wry","yawning","yearly","yellow","yellowish","young","youthful","yummy","zany","zealous","zesty","zigzag","rocky"];
	return capFirst(name1[getRandomInt(0, name1.length + 1)]);

}
module.exports = router;