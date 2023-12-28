import React, {useEffect, useState, useRef}from 'react';
import {useHistory} from 'react-router-dom';
import {useAudioPlayer} from 'react-use-audio-player';

import audio from '../../../../../../public/asset/NonVRForestBathing/audio/C4_MountainMeditation.mp3';
import './index.css';

export default function CP4Ins1() {
  // Load the audio
  const {load} = useAudioPlayer();
  const text = useRef(null);

  // Show content with button want-to-read
  const [display, setDisplay] = useState('inline');

  // Show scrollbar and next button
  const startime = 45000 - 10000;
  const duration = 435000;
  const scrollInterval = 100;
  const [scroll, setscroll] = useState('hidden');
  const [isShow, setButton] = useState(false);
  
  useEffect(() =>{
    load(audio, {
      autoplay: true,
      onend: () => {
        setscroll('scroll');
        setButton((isShow) => !isShow);
        clearTimeout(timer1)
      }
    });
    let timer1 = setTimeout(textScroll, startime);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  function showContent() {
    setDisplay('none');
  };

  const position = useRef(0)
  function textScroll() {
    const scrollHeight = text.current.scrollHeight - text.current.clientHeight;
    const scrollUnit = (scrollHeight / ((duration - startime) / scrollInterval));

    let timer2 = setInterval(() =>{
      if (text.current.scrollHeight - position.current <= text.current.clientHeight) {
        clearInterval(timer2)
      };
      position.current = position.current + scrollUnit;
      text.current.scrollTop = position.current;
    }, scrollInterval);
  };

  // To the next page
  const history = useHistory();

  function next() {
    history.push('/NonVRForestbathing/Save/4');
  };

  return (
    <div className='check-point'>
      <div className='instruction-container'>
        <h2 className='instruction-title'>Meditation Exercise - Mountain Meditation</h2>
        <div className='cover' style={{'display':display}}>
          <button className='want-to-read' onClick={showContent}>I also want to read the text.</button>
        </div>
        <div className='reading' style={{'overflowY': scroll}} ref={text}>
          <text className='reading-content'>
            This meditation is typically done seated, on the floor or in a chair. Start by connecting with the support beneath you, feeling the sensations of contact. Find a stable and poised posture, aligning your upper body over your hips and relaxing your shoulders.  
            <br></br>
            <br></br>
            Close your eyes and turn your attention to your breath. Feel each breath's natural rhythm and flow.
            <br></br>
            <br></br>
            Now, focus on a distant mountain. Gradually bring it into your awareness. Notice its shape, lofty peaks, solid base, and any distinctive features - snow-covered summits, trees, granite sides, or cascading streams.
            <br></br>
            <br></br>
            As you observe the mountain, try to merge with it. Envision your body becoming the mountain, with your head as the peak and your body mirroring its form. Feel rooted, grounded, and unmoving, like the mountain. 
            <br></br>
            <br></br>
            With each breath, sense yourself becoming a breathing mountain, alive yet unwavering in your inner stillness.  
            <br></br>
            <br></br>
            As you sit here, becoming aware of the fact that as the sun travels across the sky, the light and shadows and colours are changing virtually moment by moment in the mountain's stillness, and the surface teems with life and activity… streams, melting snow, waterfalls, plants and wildlife.   
            <br></br>
            <br></br>
            As the mountain sits, seeing and feeling how night follows day and day follows night. The bright warming sun, followed by the cool night sky studded with stars, and the gradual dawning of a new day…  
            <br></br>
            <br></br>
            Through it all, the mountain just sits, experiencing change in each moment, constantly changing, yet always just being itself. It remains still as the seasons flow into one another and as the weather changes moment by moment and day by day, calmness abiding all change…  
            <br></br>
            <br></br>
            In summer, there is no snow on the mountain except perhaps for the very peaks or in crags shielded from direct sunlight  
            <br></br>
            <br></br>
            In the fall, the mountain may wear a coat of brilliant fiery colours.  
            <br></br>
            <br></br>
            In winter, a blanket of snow and ice.   
            <br></br>
            <br></br>
            In any season, it may find itself at times enshrouded in clouds or fog or pelted by freezing rain. 
            <br></br>
            <br></br>
            People may come to see the mountain and comment on how beautiful it is or how it's not a good day to see the mountain, that it's too cloudy or rainy or foggy or dark.
            <br></br>
            <br></br>
            None of this matters to the mountain, which remains at all times its essential self. Clouds may come and clouds may go, tourists may like it or not. The mountain's magnificence and beauty are not changed one bit by whether people see it or not, seen or unseen, in sun or clouds, broiling or frigid, day or night.  
            <br></br>
            <br></br>
            It just sits, being itself.  
            <br></br>
            <br></br>
            At times visited by violent storms, buffeted by snow and rain and winds of unthinkable magnitude. Through it all, the mountain sits.  
            <br></br>
            <br></br>
            Spring comes, trees leaf out, flowers bloom in the high meadows and slopes, birds sing in the trees once again. Streams overflow with the waters of melting snow.   
            <br></br>
            <br></br>
            Through it all, the mountain continues to sit, unmoved by the weather, by what happens on its surface, by the world of appearances… remaining its essential self, through the seasons, the changing weather, the activity ebbing and flowing on its surface…   
            <br></br>
            <br></br>
            In the same way, as we sit in meditation, we can learn to experience the mountain, we can embody the same central, unwavering stillness and groundedness in the face of everything that changes in our own lives, over seconds, over hours, over years. In our lives and in our meditation practice, we constantly experience the changing nature of mind and body and of the outer world, we have our own periods of light and darkness, activity and inactivity, our moments of colour and our moments of drabness.   
            <br></br>
            <br></br>
            It's true that we experience storms of varying intensity and violence in the outer world and in our own minds and bodies, buffeted by high winds, by cold and rain, we endure periods of darkness and pain, as well as the moments of joy and uplift, even our appearance changes constantly, experiencing a weather of it's own…  
            <br></br>
            <br></br>
            By becoming the mountain in our meditation practice, we can embody its strength and stability and adopt them for our own. We can use its essence to support our energy to encounter each moment with mindfulness and equanimity and clarity.  
            <br></br>
            <br></br>
            It may help us to see that our thoughts and feelings, our preoccupations, our emotional storms and crises, and even the things that happen to us are very much like the weather on the mountain. We tend to take it all personally, but we can find wisdom in a mountain's ability to remain stable amid the changing weather around it.
            <br></br>
            <br></br>
            The weather of our own lives is not to be ignored or denied, it is to be encountered, honoured, felt, known for what it is, and held in awareness… And in holding it in this way, we come to know a deeper silence and stillness and wisdom. 
            <br></br>
            <br></br>
            Mountains have much to teach us. If you resonate with their strength, use them as a meditation anchor. Picture a mountain, and let it remind you to sit mindfully with resolve and wakefulness, in true stillness. 
          </text>
        </div>
        {isShow && <button className='cp-button' onClick={next}>Next</button>}
      </div>
    </div>
  );
}
