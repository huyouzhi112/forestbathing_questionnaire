import React from "react";
import LogoSVG from "../../../public/asset/logoNew.svg";
import moleHome from "../../../public/asset/mole_home.png";
import homePlayBackground from "../../../public/asset/home_play_background.png";
import centivizerProducts from "../../../public/asset/centivizer_products.png";
import leaderboard from "../../../public/asset/leaderboard.png";
import trophy from "../../../public/asset/trophy.png";
import centivizerIcon from "../../../public/asset/centivizer_icon.png";
import data1 from "../../../public/asset/data1.png";
import data2 from "../../../public/asset/data2.png";
import data3 from "../../../public/asset/data3.png";
import data4 from "../../../public/asset/data4.png";
import coin from "../../../public/asset/coin.png";
import averagehit from "../../../public/asset/averagehit2.png";
import scores from "../../../public/asset/scores.png";
import highscore from "../../../public/asset/highscore.png";
import star from "../../../public/asset/star.png";
import assignment from "../../../public/asset/icons/assignment.svg";
import selectedChecklistSelectorIcon from "../../../public/asset/icons/selectedChecklistSelectorIcon.svg";
import selectedResultsSelectorIcon from "../../../public/asset/icons/selectedResultsSelectorIcon.svg";
import unselectedChecklistSelectorIcon from "../../../public/asset/icons/unselectedChecklistSelectorIcon.svg";
import unselectedResultsSelectorIcon from "../../../public/asset/icons/unselectedResultsSelectorIcon.svg";
import arrowLeft from "../../../public/asset/icons/arrowLeft.svg";
import arrowRight from "../../../public/asset/icons/arrowRight.svg";
import hydrationLevel1Icon from "../../../public/asset/icons/calendar/hydration/hydrationLevel1Icon.svg";
import hydrationLevel2Icon from "../../../public/asset/icons/calendar/hydration/hydrationLevel2Icon.svg";
import hydrationLevel3Icon from "../../../public/asset/icons/calendar/hydration/hydrationLevel3Icon.svg";
import hydrationLevel4Icon from "../../../public/asset/icons/calendar/hydration/hydrationLevel4Icon.svg";
import hydrationLevel5Icon from "../../../public/asset/icons/calendar/hydration/hydrationLevel5Icon.svg";
import hydrationLevel6Icon from "../../../public/asset/icons/calendar/hydration/hydrationLevel6Icon.svg";
import hydrationLegendsTitleIcon from "../../../public/asset/icons/calendar/hydration/hydrationLegendsTitleIcon.svg";
import sleepLevel1Icon from "../../../public/asset/icons/calendar/sleep/sleepLevel1Icon.svg";
import sleepLevel2Icon from "../../../public/asset/icons/calendar/sleep/sleepLevel2Icon.svg";
import sleepLevel3Icon from "../../../public/asset/icons/calendar/sleep/sleepLevel3Icon.svg";
import sleepLevel4Icon from "../../../public/asset/icons/calendar/sleep/sleepLevel4Icon.svg";
import exerciseLevel1Icon from "../../../public/asset/icons/calendar/exercise/exerciseLevel1Icon.svg";
import exerciseLevel2Icon from "../../../public/asset/icons/calendar/exercise/exerciseLevel2Icon.svg";
import exerciseLevel3Icon from "../../../public/asset/icons/calendar/exercise/exerciseLevel3Icon.svg";
import exerciseLevel4Icon from "../../../public/asset/icons/calendar/exercise/exerciseLevel4Icon.svg";
import exerciseLevel5Icon from "../../../public/asset/icons/calendar/exercise/exerciseLevel5Icon.svg";
import socialInteractionLevel1Icon from "../../../public/asset/icons/calendar/socialInteraction/socialInteractionLevel1Icon.svg";
import socialInteractionLevel2Icon from "../../../public/asset/icons/calendar/socialInteraction/socialInteractionLevel2Icon.svg";
import socialInteractionLevel3Icon from "../../../public/asset/icons/calendar/socialInteraction/socialInteractionLevel3Icon.svg";
import socialInteractionLevel4Icon from "../../../public/asset/icons/calendar/socialInteraction/socialInteractionLevel4Icon.svg";
import socialInteractionLevel5Icon from "../../../public/asset/icons/calendar/socialInteraction/socialInteractionLevel5Icon.svg";
import energyLevel1Icon from "../../../public/asset/icons/calendar/energy/energyLevel1Icon.svg";
import energyLevel2Icon from "../../../public/asset/icons/calendar/energy/energyLevel2Icon.svg";
import energyLevel3Icon from "../../../public/asset/icons/calendar/energy/energyLevel3Icon.svg";
import energyLevel4Icon from "../../../public/asset/icons/calendar/energy/energyLevel4Icon.svg";
import energyLevel5Icon from "../../../public/asset/icons/calendar/energy/energyLevel5Icon.svg";
import calendarAddButton from "../../../public/asset/icons/calendar/addButton.svg";
import gamepad from "../../../public/asset/report/gamepad.png";
import smileFace from "../../../public/asset/report/face-laugh.png";
import clock from "../../../public/asset/report/clock.png";
import calendar from "../../../public/asset/report/calendar.png";
export const Images = {
  moleHome,
  homePlayBackground,
  centivizerProducts,
  data1,
  data2,
  data3,
  data4,
  coin,
  gamepad,
  smileFace,
  clock,
  calendar,
  leaderboard,
  trophy,
  averagehit,
  scores,
  highscore,
  star,
  centivizerIcon,
  assignment,
  selectedChecklistSelectorIcon,
  selectedResultsSelectorIcon,
  unselectedChecklistSelectorIcon,
  unselectedResultsSelectorIcon,
  arrowLeft,
  arrowRight,
  calendarAddButton,
  hydration: {
    Level1Icon: hydrationLevel1Icon,
    Level2Icon: hydrationLevel2Icon,
    Level3Icon: hydrationLevel3Icon,
    Level4Icon: hydrationLevel4Icon,
    Level5Icon: hydrationLevel5Icon,
    Level6Icon: hydrationLevel6Icon,
    LegendsTitleIcon: hydrationLegendsTitleIcon,
  },

  sleep: {
    Level1Icon: sleepLevel1Icon,
    Level2Icon: sleepLevel2Icon,
    Level3Icon: sleepLevel3Icon,
    Level4Icon: sleepLevel4Icon,
  },

  exercise: {
    Level1Icon: exerciseLevel1Icon,
    Level2Icon: exerciseLevel2Icon,
    Level3Icon: exerciseLevel3Icon,
    Level4Icon: exerciseLevel4Icon,
    Level5Icon: exerciseLevel5Icon,
  },

  socialInteraction: {
    Level1Icon: socialInteractionLevel1Icon,
    Level2Icon: socialInteractionLevel2Icon,
    Level3Icon: socialInteractionLevel3Icon,
    Level4Icon: socialInteractionLevel4Icon,
    Level5Icon: socialInteractionLevel5Icon,
  },

  energy: {
    Level1Icon: energyLevel1Icon,
    Level2Icon: energyLevel2Icon,
    Level3Icon: energyLevel3Icon,
    Level4Icon: energyLevel4Icon,
    Level5Icon: energyLevel5Icon,
  },
};

export const Logo = ({ height, width, style }) => (
  <LogoSVG
    height={height || "100%"}
    width={width || "auto"}
    style={style || {}}
  />
);
