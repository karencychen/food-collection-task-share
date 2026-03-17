// BDI questionnaire timeline

const bdiScales = {
  q1:  [
    "<b>0</b> I do not feel sad",
    "<b>1</b> I feel sad",
    "<b>2</b> I am sad all the time and I can&apos;t snap out of it",
    "<b>3</b> I am so sad or unhappy that I can&apos;t stand it"
  ],
  q2:  [
    "<b>0</b> I am not particularly discouraged about the future",
    "<b>1</b> I feel discouraged about the future",
    "<b>2</b> I feel like I have nothing to look forward to",
    "<b>3</b> I am so sad or unhappy that I can&apos;t stand it"
  ],
  q3:  [
    "<b>0</b> I do not feel like a failure",
    "<b>1</b> I feel like I have failed more than the average person",
    "<b>2</b> As I look back on my life, all I can see is a lot of failures",
    "<b>3</b> I feel like I am a complete failure as a person"
  ],
  q4:  [
    "<b>0</b> I get as much satisfaction out of things as I used to",
    "<b>1</b> I don&apos;t enjoy things the way I used to",
    "<b>2</b> I don&apos;t get real satisfaction out of anything anymore",
    "<b>3</b> I am dissatisfied or bored with everything"
  ],
  q5:  [
    "<b>0</b> I don&apos;t feel particularly guilty",
    "<b>1</b> I feel guilty a good part of the time",
    "<b>2</b> I feel quite guilty most of the time",
    "<b>3</b> I feel guilty all the time"
  ],
  q6:  [
    "<b>0</b> I don&apos;t feel I am being punished",
    "<b>1</b> I feel I may be punished",
    "<b>2</b> I expect to be punished",
    "<b>3</b> I feel I am being punished"
  ],
  q7:  [
    "<b>0</b> I don&apos;t feel disappointed in myself",
    "<b>1</b> I am disappointed in myself",
    "<b>2</b> I am disgusted with myself",
    "<b>3</b> I hate myself"
  ],
  q8:  [
    "<b>0</b> I don&apos;t feel I am any worse than anybody else",
    "<b>1</b> I am critical of myself for my weaknesses or mistakes",
    "<b>2</b> I blame myself all the time for my faults",
    "<b>3</b> I blame myself for everything bad that happens"
  ],
  q9:  [
    "<b>0</b> I don&apos;t like it when I am accused of bad things I didn&apos;t do",
    "<b>1</b> I have no problem being accused of bad things I didn&apos;t do",
    "<b>2</b> I like to be accused of bad things I didn&apos;t do",
    "<b>3</b> I always want to be accused of bad things I didn&apos;t do"
  ],
  q10: [
    "<b>0</b> I don&apos;t cry any more than usual",
    "<b>1</b> I cry now more than I used to",
    "<b>2</b> I cry all the time now",
    "<b>3</b> I used to be able to cry, but now I can&apos;t cry even though I want to"
  ],
  q11: [
    "<b>0</b> I am no more irritated now than usual",
    "<b>1</b> I get annoyed or irritated more easily than I used to",
    "<b>2</b> I feel irritated all the time now",
    "<b>3</b> I don&apos;t get irritated by all the things that used to irritate me"
  ],
  q12: [
    "<b>0</b> I have not gained much weight, if any, lately",
    "<b>1</b> I have gained more than 5 pounds",
    "<b>2</b> I have gained more than 10 pounds",
    "<b>3</b> I have gained more than 15 pounds"
  ],
  q13: [
    "<b>0</b> I have not lost interest in other people",
    "<b>1</b> I am less interested in other people than I used to be",
    "<b>2</b> I have lost most of my interest in other people",
    "<b>3</b> I have lost all of my interest in other people"
  ],
  q14: [
    "<b>0</b> I make decisions about as well as I ever could",
    "<b>1</b> I put off making decisions more than I used to",
    "<b>2</b> I have greater difficulty in making decisions than before",
    "<b>3</b> I can&apos;t make decisions at all anymore"
  ],
  q15: [
    "<b>0</b> I don&apos;t feel I look any worse than I used to",
    "<b>1</b> I am worried that I am looking old and unattractive",
    "<b>2</b> I feel that there are permanent changes in my appearance",
    "<b>3</b> I believe that I look ugly"
  ],
  q16: [
    "<b>0</b> I can work about as well as before",
    "<b>1</b> It takes an extra effort to get started at doing something",
    "<b>2</b> I have to push myself very hard to do anything",
    "<b>3</b> I can&apos;t do any work at all"
  ],
  q17: [
    "<b>0</b> I can sleep as well as usual",
    "<b>1</b> I don&apos;t sleep as well as I used to",
    "<b>2</b> I wake up 1-2 hours earlier than usual and find it hard to get back to sleep",
    "<b>3</b> I wake up several hours earlier than I used to and cannot get back to sleep"
  ],
  q18: [
    "<b>0</b> I don&apos;t get any more tired than usual",
    "<b>1</b> I get tired more easily than I used to",
    "<b>2</b> I get tired from doing almost anything",
    "<b>3</b> I am too tired to do anything"
  ],
  q19: [
    "<b>0</b> My appetite is no worse than usual",
    "<b>1</b> My appetite is not as good as it used to be",
    "<b>2</b> My appetite is much worse now",
    "<b>3</b> I have no appetite at all anymore"
  ],
  q20: [
    "<b>0</b> I haven&apos;t lost much weight, if any, lately",
    "<b>1</b> My appetite is not as good as it used to be",
    "<b>2</b> My appetite is much worse now",
    "<b>3</b> I have no appetite at all anymore"
  ],
  q21: [
    "<b>0</b> I am no more worried about my health than usual",
    "<b>1</b> I am worried about physical problems such as aches and pains, upset stomach, or constipation",
    "<b>2</b> I am very worried about physical problems and it&apos;s hard to think of much else",
    "<b>3</b> I am so worried about my physical problems that I cannot think about anything else"
  ],
  q22: [
    "<b>0</b> I have not noticed any recent change in my interest in sex",
    "<b>1</b> I am less interested in sex than I used to be",
    "<b>2</b> I am much less interested in sex now",
    "<b>3</b> I have lost interest in sex completely"
  ],
  q23: [
    "<b>0</b> I do not sleep any more than usual",
    "<b>1</b> I sleep 1-2 hours more than I used to",
    "<b>2</b> I sleep several hours more than I used to",
    "<b>3</b> Even though I sleep several hours more than I used to, I feel fatigued or a heaviness in my limbs all the time"
  ]
};

const bdiQuestions = [
  { prompt: "1",  scale_groups: [{ name: "scale", labels: bdiScales.q1  }] },
  { prompt: "2",  scale_groups: [{ name: "scale", labels: bdiScales.q2  }] },
  { prompt: "3",  scale_groups: [{ name: "scale", labels: bdiScales.q3  }] },
  { prompt: "4",  scale_groups: [{ name: "scale", labels: bdiScales.q4  }] },
  { prompt: "5",  scale_groups: [{ name: "scale", labels: bdiScales.q5  }] },
  { prompt: "6",  scale_groups: [{ name: "scale", labels: bdiScales.q6  }] },
  { prompt: "7",  scale_groups: [{ name: "scale", labels: bdiScales.q7  }] },
  { prompt: "8",  scale_groups: [{ name: "scale", labels: bdiScales.q8  }] },
  { prompt: "9",  scale_groups: [{ name: "scale", labels: bdiScales.q9  }] },
  { prompt: "10", scale_groups: [{ name: "scale", labels: bdiScales.q10 }] },
  { prompt: "11", scale_groups: [{ name: "scale", labels: bdiScales.q11 }] },
  { prompt: "12", scale_groups: [{ name: "scale", labels: bdiScales.q12 }] },
  { prompt: "13", scale_groups: [{ name: "scale", labels: bdiScales.q13 }] },
  { prompt: "14", scale_groups: [{ name: "scale", labels: bdiScales.q14 }] },
  { prompt: "15", scale_groups: [{ name: "scale", labels: bdiScales.q15 }] },
  { prompt: "16", scale_groups: [{ name: "scale", labels: bdiScales.q16 }] },
  { prompt: "17", scale_groups: [{ name: "scale", labels: bdiScales.q17 }] },
  { prompt: "18", scale_groups: [{ name: "scale", labels: bdiScales.q18 }] },
  { prompt: "19", scale_groups: [{ name: "scale", labels: bdiScales.q19 }] },
  { prompt: "20", scale_groups: [{ name: "scale", labels: bdiScales.q20 }] },
  { prompt: "21", scale_groups: [{ name: "scale", labels: bdiScales.q21 }] },
  { prompt: "22", scale_groups: [{ name: "scale", labels: bdiScales.q22 }] },
  { prompt: "23", scale_groups: [{ name: "scale", labels: bdiScales.q23 }] },
].map(q => ({ required: true, ...q }));

const bdi = {
  type: jsPsychSurveyLikertMultiple,
  per_row_labels: true,
  preamble: `<div style="text-align: left;">
    <h3 style="text-align: center;">Beck Depression Inventory</h3>
    <p>On this questionnaire are groups of statements. Please read each group of statements carefully, then pick
    out the one statement in each group that best describes the way you have been feeling in the <b>PAST WEEK,
    INCLUDING TODAY</b>.</p>
    <p>If several statements in the group seem to apply equally well, select the highest number of that group.
    Be sure to read <b>all</b> the statements in each group before making your choice.</p>
  </div>`,
  group_headers: ["Select the option that best describes how you have been feeling during the <b>past week</b>."],
  questions: bdiQuestions
};