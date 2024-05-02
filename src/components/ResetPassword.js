import React, { useState } from 'react'
import TextInput from '../helpers/TextInput'
import { Button } from 'react-native'

import { emailValidator } from '../helpers/emailValidator'
import './login.css'

export default function ResetPassword({ navigation }) {
  const [email, setEmail] = useState({ value: '', error: '' })

  const sendResetPasswordEmail = () => {
    const emailError = emailValidator(email.value)
    if (emailError) {
      setEmail({ ...email, error: emailError })
      return
    }
    window.location = "/video-conferencing-call/login";
  }

  return (
    <div id = 'card'>
      <img src="/asset/centivizer_logo.png" id='logo'/>
        <h1>2RaceWithMe<br></br>PWA ResetPassword</h1>
      <TextInput
        label="E-mail address"
        returnKeyType="done"
        value={email.value}
        onChangeText={(text) => setEmail({ value: text, error: '' })}
        error={!!email.error}
        errorText={email.error}
        autoCapitalize="none"
        autoCompleteType="email"
        textContentType="emailAddress"
        keyboardType="email-address"
        description="You will receive email with password reset link."
      />

      <Button
      onPress={sendResetPasswordEmail}
      title="Submit"
      
      accessibilityLabel="Login"
    />

    </div>
  )
}
