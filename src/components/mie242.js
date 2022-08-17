import React, { useState, useRef} from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, View, StyleSheet, TextInput } from 'react-native'
import { Text } from 'react-native-paper'

// import { login } from '../api-calls/user-api-calls'
import { fetchGameDataForStudy, loginResearch } from '../api-calls/data-api-calls'
// import { createCSV } from '../api-calls/api-helper'
import './login.css'


export default function RegisterScreen(props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const researchTitles = {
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
}
function createCSV(titles, data) {
    let csvString = ''
    for (let title in titles) {
        csvString += titles[title] + ','

    }
    csvString += "\n"
    let result = createCSVFromCompleteArray(titles, data)
    csvString += result
    let blob = new Blob([csvString], { type: "text/plain;charset=utf-8" })
    var url = URL.createObjectURL(blob);
    var downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = "report.csv";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    return blob
  }
  
  /* 
      Array who's values' keys don't change
  */
  function createCSVFromCompleteArray(titles, data) {
    titles = Object.keys(titles);
    result = ""
    for (const row of data) {
        for (const key of titles) {
            // need to do this incase there's a comma
            let field = String(row[key])
            if (field.includes(',')) {
                // Do this to escape the commas and quotes
                field = field.replace(/"/g, '')
                field = "\"" + field + "\""
            }
            result += field + ',';
        }
        result += "\n";
    }
    return result
  }
  const onLoginPressed = async (e) => {
    e.preventDefault()
    loginResearch(username, password)
        .then((data) => {
            setUsername('')
            setPassword('')
            alert("You have successfully logged in")
            // window.location.reload()
        })
        .catch((error) => {
            alert(`Error occur on login`)
            console.log(error)
        }
        )
  }
  
  const onFetchPressed = async (e) => {
    e.preventDefault()
    const select = document.getElementById('studyIdText');
    const value = select.options[select.selectedIndex].value;
    const gameData = await fetchGameDataForStudy(value, "", false /*aka isCoda*/)
    createCSV(researchTitles, gameData)
  }

  const token = localStorage.getItem('token')
  const user_type = localStorage.getItem('user_type')

    return (


<div id='body_pane'>
    <h1>MIE Labs Data</h1>
    <br/>   
    <View style={styles.inputView}>
    <TextInput
        style={styles.inputText}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.inputText}
        placeholder={"username"}
        placeholderTextColor={"#6C6C6C"}
        onChangeText={(val) => setUsername(val)}
        value={username}
        />
        </View>
        <View style={styles.inputView}>
    <TextInput
        style={styles.inputText}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.inputText}
        placeholder={"password"}
        placeholderTextColor={"#6C6C6C"}
        onChangeText={(val) => setPassword(val)}
        value={password}
        />
        </View>
    <TouchableOpacity
           style={styles.loginButton} 
           onPress={onLoginPressed}
          >
            <Text style={styles.signupButtonText}>Login</Text>
          </TouchableOpacity>
   
    LOGIN TYPE
    <select name="" id="logintype">
        <option value="researcher">Researcher</option>
    </select>
    <br/>
    Lab:
    <select name="" id="studyIdText">
        <option value="7d33bb65-0b29-4c58-b6fd-7ff4f2fb6434">lab1</option>
        <option value="919e7262-b06c-4d9d-88ba-a6cf2b52e45d">lab2</option>
        <option value="fe2528e9-722c-49cc-88dc-f1411a9058b8">lab3</option>
    </select>
    <TouchableOpacity
           style={styles.fetchButton} 
           onPress={onFetchPressed}
          >
            <Text style={styles.signupButtonText}>Fetch lab Study Data</Text>
          </TouchableOpacity>
    </div>
    )
}

const styles = StyleSheet.create({
    signup_container: {
      flex: 1,
      backgroundColor: "#FFFFFF",
      justifyContent: "center",
      alignItems: "center",
    },
    inputView: {
      width: "80%",
      maxWidth: "460px",
      borderRadius: 7,
      borderWidth: 2,
      borderColor: "#237171",
      height: 35,
      marginBottom: "2vh",
      justifyContent: "center",
      alignItems: "center",
      top: 30,
    },
    inputText: {
      width: "90%",
      color: "#2F2E2E",
      outlineStyle: 'none'
    },
    loginButton: {
      marginTop: "8vh",
      backgroundColor: "#237171",
      borderRadius: 30,
      paddingVertical: 10,
      paddingHorizontal: 12,
      width: "25%",
      maxWidth: "200px",
      alignItems: "center",
      alignSelf: "center",
      justifyContent: "center",
    },
    fetchButton: {
        backgroundColor: "#237171",
        borderRadius: 30,
        paddingVertical: 10,
        paddingHorizontal: 12,
        width: "35%",
        alignItems: "center",
        alignSelf: "center",
        justifyContent: "center",
      },
    signupButtonText: {
      fontSize: 20,
      fontWeight: "700",
      color: "white"
    },
    bottomLinkContainer: {
      marginTop: "5vh",
      alignItems: "center",
      marginBottom: "5vh"
    },

  })