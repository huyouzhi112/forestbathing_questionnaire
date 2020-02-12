const fs = require('fs');
const path = require('path');
const ncp = require('ncp').ncp;
const JavaScriptObfuscator = require('javascript-obfuscator');

/* 
    Create new folder name "non-obfuscated-NAME"
    Go through folder, ensure each file is a js file
    Duplicate each file into new folder
    Obfuscate first folder's contents
*/

let paths = ['./js']
const util = require('util');
const readdir = util.promisify(fs.readdir);
const readfile = util.promisify(fs.readFile);
const writefile = util.promisify(fs.writeFile);
const copy = util.promisify(ncp)
const mkdir = util.promisify(fs.mkdir);
ncp.limit = 16;
let options = {
    compact: true, // one line
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.75, // strong obfuscation
    deadCodeInjection: true, 
    deadCodeInjectionThreshold: 0.4,
    debugProtection: false,
    debugProtectionInterval: false,
    disableConsoleOutput: true,// console.log doesnt work
    identifierNamesGenerator: 'hexadecimal',
    log: false,
    renameGlobals: false,
    rotateStringArray: true,//obfuscation
    selfDefending: true,
    shuffleStringArray: true,
    splitStrings: true, // split string literals
    splitStringsChunkLength: '10',
    stringArray: true,
    stringArrayEncoding: 'base64',
    stringArrayThreshold: 0.75,
    transformObjectKeys: true,
    unicodeEscapeSequence: false
}
// Find every js file and obfuscate it, recursively enter the folders to find js files

paths.forEach(async(pth)=>{
    let newPath = path.dirname(pth) + "/non-obfuscated-" + path.basename(pth)
    await copy(pth,newPath)
    
    // ncp(pth, newPath, function (err) {
    //     if (err) {
    //       return console.error(err);
    //     }
    //     console.log('done!');
    //    });

    obfuscateHelper(pth)
    // const files = await readdir(pth)
    // if(!files){
    //     console.log("No Files")
    // }
    // files.forEach(file=>{
    //     while()
    //     console.log(file)
        
    // })
})
async function obfuscateHelper(_path){
    
    // console.log(fs.lstatSync(_path).isFile(),path.extname(_path))
    if(fs.lstatSync(_path).isFile()&&path.extname(_path)=='.js'){
        // Obfuscate
        // console.log('hi')
        const filecontents = await readfile(_path)
        // if(_path=='./js/setting.js'){
            // console.log(filecontents)
        // }
        try{
            console.log(_path)
            const obfuscatedResults = JavaScriptObfuscator.obfuscate(filecontents)
            await writefile(_path,obfuscatedResults.getObfuscatedCode())
        }catch(e){
            console.log(e.message)
        }  
        // console.log(obfuscatedResults.getObfuscatedCode())
        return
    }else{
        try{
            const files = await readdir(_path)
            if(!files){
                // This file is not a directory

                return 
            }
            files.forEach((file)=>{
                obfuscateHelper(_path + "/" + file)
            })
        }catch(e){
            // This file is not a directory
            return
        }
    }
}
