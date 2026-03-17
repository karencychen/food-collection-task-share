//lsas questionnaire timeline
    
const lsasScaleGroups = [
  { name: "fear",      labels: ["0<br>None", "1<br>Mild", "2<br>Moderate", "3<br>Severe"] },
  { name: "avoidance", 
    labels: [
      "0<br>Never<br><small>(0%)</small>", 
      "1<br>Occasionally<br><small>(1-33%)</small>", 
      "2<br>Often<br><small>(33-67%)</small>", 
      "3<br>Usually<br><small>(67-100%)</small>"
    ]}
];

const lsasQuestions = [
    { prompt: "1. Telephoning in public.<br><small><i>speaking on the phone in a public space</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "2. Participating in small groups. <br><small><i>having a discussion with a few others</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "3. Eating in public places.<br><small><i>do you tremble or feel awkward handling food?</i></small>",  scale_groups: lsasScaleGroups },
    { prompt: "4. Drinking with others in public places.<br><small><i>refers to any beverage including alcohol</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "5. Talking to people in authority.<br><small><i>for example, a boss or teacher</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "6. Acting, performing or giving a talk in front of an audience.<br><small><i>refers to a large audience</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "7. Going to a party.<br><small><i>an average party to which you may be invited, assume you know some but not all people at the party</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "8. Working while being observed.<br><small><i>any type of work you might do including school work or housework</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "9. Writing while being observed.<br><small><i>for example, signing a check in a bank</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "10. Calling someone you don&apos;t know very well.", scale_groups: lsasScaleGroups },
    { prompt: "11. Talking with people you don&apos;t know very well.",    scale_groups: lsasScaleGroups },
    { prompt: "12. Meeting strangers.<br><small><i>assume others are of average importance to you</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "13. Urinating in a public bathroom.<br><small><i>assume that others are sometimes present, as might normally be expected</i></small>",  scale_groups: lsasScaleGroups },
    { prompt: "14. Entering a room when others are already seated.<br><small><i>refers to a small group, and nobody has to move seats for you</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "15. Being the center of attention.<br><small><i>telling a story to a group of people</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "16. Speaking up at a meeting.<br><small><i>speaking from your seat in a small meeting or standing up in place in a large meeting</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "17. Taking a test.", scale_groups: lsasScaleGroups },
    { prompt: "18. Expressing a disagreement or disapproval to people you don&apos;t know very well.", scale_groups: lsasScaleGroups },
    { prompt: "19. Looking at people you don&apos;t know very well in the eyes.<br><small><i>refers to appropriate eye contact</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "20. Giving a report to a group.<br><small><i>refers to an oral report to a small group</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "21. Trying to pick up someone.<br><small><i>refers to a single person attempting to initiate a relationship with a stranger</i></small>",    scale_groups: lsasScaleGroups },
    { prompt: "22. Returning goods to a store.", scale_groups: lsasScaleGroups },
    { prompt: "23. Giving a party.",  scale_groups: lsasScaleGroups },
    { prompt: "24. Resisting a high pressure salesperson.<br><small><i>avoidance refers to listening to the salesperson for too long</i></small>", scale_groups: lsasScaleGroups },
    { prompt: "25. Showing up at work and realizing you forgot to put your pants on.", scale_groups: lsasScaleGroups },
].map(q => ({ required: true, ...q }));

const lsas = {
  type: jsPsychSurveyLikertMultiple,
  preamble: `
  <h3>Liebowitz Social Anxiety Scale</h3>
  <p>This measure assesses the way that social anxiety plays a role in your life across a variety of situations.</p>
  <p>Read each situation carefully and answer two questions about that situation. The first question asks how anxious or fearful you feel in the situation. The second question asks how often you avoid the situation.
  <br>If you come across a situation that you ordinarily do not experience, imagine <i>&ldquo;what if you were faced with that situation&rdquo;</i>, and then rate the degree to which you would fear this hypothetical situation and how often you would tend to avoid it.</p>
  <p>Please base your ratings on the way that the situations have affected you in the <b>last week</b>.</p>`,
  group_headers: ["Fear", "Avoidance"],
  questions: lsasQuestions,
  on_load: function() {
    const displayElement = document.getElementById('jspsych-target');
    document.body.style.backgroundImage = 'url("img/backgrounds/field_bg.jpg")';
    document.body.style.backgroundSize = 'cover';
    displayElement.style.backgroundImage = 'url("img/backgrounds/field_bg.jpg")';
    displayElement.style.backgroundSize = 'cover';
    displayElement.style.minHeight = '100vh';
  }
}