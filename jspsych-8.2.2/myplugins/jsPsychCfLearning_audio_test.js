var jsPsychCfLearning_audioTest = (function (jspsych) {
  'use strict';

  const info = {
    name: 'cf-learning-audio-test',
    version: "1.0",
    parameters: {
      /** Block number */      
        block: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Block',
        default: 0,
        description: 'Current block number'
      },
      pages: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Pages',
        array: true,
        description: 'Array of pages in groups of 2: [question, incorrect_feedback, question2, incorrect_feedback2, ...]'
      },
      option_images: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Option Images',
        array: true,
        default: null,
        description: 'Array of arrays - each inner array contains 4 image paths for each question option. The 5th option displays "Repeat" text.'
      },
      correct_answer: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Correct Answer',
        array: true,
        description: 'Array indicating the correct option index (0, 1, 2, or 3) for each question.'
      },
      background_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Background image',
        default: null,
        description: 'Path to background image'
      },
      audio: {
        type: jspsych.ParameterType.AUDIO,
        pretty_name: 'Audio',
        default: null,
        array: true,
        description: 'Audio files per page (audio[page_index]). Should match pages array length.'
      },
      wait_for_audio: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Wait for audio',
        default: true,
        description: 'If true, user must wait for audio to finish before responding.'
      },
      audio_playing_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Audio playing message',
        default: '<i>Please wait...</i>',
        description: 'Message displayed while audio is playing.'
      },
      choice_prompt_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Choice prompt message',
        default: '<i>Make your choice now!</i>',
        description: 'Message displayed when audio finishes and user should make a choice.'
      },
      continue_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Continue message',
        default: '<i>Press SPACE to continue.</i>',
        description: 'Message displayed on feedback pages.'
      },
    },
    data: {
      /** Current block number */
      block: { type: jspsych.ParameterType.INT },  
      response: { type: jspsych.ParameterType.STRING },
      rt: { type: jspsych.ParameterType.INT },
      total_responses: { type: jspsych.ParameterType.INT },
      incorrect_responses: { type: jspsych.ParameterType.INT }
    }
  };

  class CfLearningAudioTestPlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      const jsPsych = this.jsPsych;
      return new Promise((resolve) => {
        const styles = `
          <style>
            .comprehension-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: flex-start;
              position: fixed;
              top: 0;
              left: 0;
              width: 100vw;
              height: 100vh;
              padding: clamp(10px, 2vh, 20px) clamp(10px, 2vw, 20px);
              padding-top: clamp(20px, 8vh, 80px);
              ${trial.background_image ? `background-image: url(${trial.background_image}); background-size: cover; background-position: center; background-repeat: no-repeat;` : 'background-color: #f0f0f0;'}
              overflow-y: auto;
              box-sizing: border-box;
            }
            
            .comprehension-wrapper {
              display: flex;
              flex-direction: column;
              align-items: center;
              width: 90%;
              max-width: 1000px;
              margin: 0 auto;
            }

            .comprehension-question-box {
              font-size: clamp(14px, 2.5vmin, 22px);
              text-align: center;
              color: #5d4037;
              background: rgba(255, 255, 255, 0.95);
              padding: clamp(15px, 3vh, 30px) clamp(20px, 4vw, 40px);
              border-radius: clamp(12px, 2vmin, 20px);
              border: clamp(2px, 0.4vmin, 4px) solid #8d6e63;
              box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
              margin-bottom: clamp(15px, 3vh, 30px);
              min-height: clamp(80px, 15vh, 150px);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-between;
              width: 100%;
              box-sizing: border-box;
            }

            .comprehension-question {
              font-size: clamp(14px, 2.5vmin, 22px);
              flex-grow: 1;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: clamp(10px, 2vh, 20px);
            }

            .comprehension-question p {
              margin: 0;
              line-height: 1.5;
            }

            .status-message {
              font-size: clamp(11px, 1.8vmin, 16px);
              text-align: center;
              margin-top: clamp(10px, 2vh, 20px);
              transition: opacity 0.3s ease;
              min-height: clamp(15px, 2.5vh, 25px);
            }

            .status-message.listening {
              color: #FF0000;
            }

            .status-message.choice {
              color: #2196F3;
            }

            .status-message.confirm {
              color: #4CAF50;
            }

            .status-message.ready {
              color: #2e7d32;
            }

            .comprehension-options {
              display: flex;
              justify-content: center;
              align-items: flex-start;
              gap: clamp(10px, 2.5vw, 35px);
              margin-bottom: clamp(15px, 3vh, 30px);
              flex-wrap: wrap;
              width: 100%;
              max-width: 100%;
            }

            .comprehension-option {
              display: flex;
              flex-direction: column;
              align-items: center;
              cursor: default;
              transition: transform 0.3s ease;
              flex-shrink: 0;
              gap: clamp(8px, 1.5vh, 15px);
              min-width: 0;
            }

            /* Hover effect removed - keyboard only */

            .option-number-wrapper {
              position: relative;
              border: clamp(2px, 0.4vmin, 4px) solid #8d6e63;
              border-radius: 50%;
              width: clamp(40px, 7vmin, 80px);
              height: clamp(40px, 7vmin, 80px);
              background: #f5f5f5;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.3s ease;
              box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            }

            .option-number {
              font-size: clamp(18px, 4vmin, 36px);
              font-weight: bold;
              color: #5d4037;
            }

            .comprehension-option.selected .option-number-wrapper {
              border-color: #2196F3;
              background: #e3f2fd;
              transform: scale(1.1);
            }

            .comprehension-option.correct .option-number-wrapper {
              border-color: #4CAF50;
              background: #e8f5e9;
            }

            .comprehension-option.incorrect .option-number-wrapper {
              border-color: #f44336;
              background: #ffebee;
            }

            .option-image {
              width: clamp(80px, 15vmin, 180px);
              height: clamp(80px, 15vmin, 180px);
              object-fit: contain;
              border-radius: clamp(8px, 1.5vmin, 12px);
              background: rgba(255, 255, 255, 0.8);
              padding: clamp(5px, 1vh, 10px);
              border: 2px solid #d7ccc8;
              transition: all 0.3s ease;
            }

            .option-text {
              width: clamp(80px, 15vmin, 180px);
              height: clamp(80px, 15vmin, 180px);
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: clamp(14px, 2.5vmin, 20px);
              font-weight: bold;
              color: #5d4037;
              border-radius: clamp(8px, 1.5vmin, 12px);
              background: rgba(255, 255, 255, 0.8);
              padding: clamp(5px, 1vh, 10px);
              border: 2px solid #d7ccc8;
              transition: all 0.3s ease;
            }

            /* Hover effect removed - keyboard only */

            .comprehension-option.selected .option-image {
              border-color: #2196F3;
              background: #e3f2fd;
            }

            .comprehension-option.correct .option-image {
              border-color: #4CAF50;
              background: #e8f5e9;
            }

            .comprehension-option.incorrect .option-image {
              border-color: #f44336;
              background: #ffebee;
            }

            .feedback-area {
              background: rgba(255, 255, 255, 0.95);
              padding: clamp(15px, 2vh, 25px) clamp(20px, 3vw, 40px);
              border-radius: clamp(10px, 1.5vmin, 15px);
              border: clamp(2px, 0.3vmin, 3px) solid #8d6e63;
              font-size: clamp(13px, 2vmin, 18px);
              text-align: center;
              color: #5d4037;
              margin-top: clamp(10px, 2vh, 20px);
              width: 100%;
              max-width: 600px;
              opacity: 0;
              transform: translateY(-2vh);
              transition: all 0.3s ease;
              box-sizing: border-box;
            }

            .feedback-area.visible {
              opacity: 1;
              transform: translateY(0);
            }

            /* Mobile-specific styles */
            @media (max-width: 768px) {
              .comprehension-container {
                padding-top: clamp(15px, 5vh, 50px);
              }

              .comprehension-options {
                gap: clamp(8px, 2vw, 20px);
              }

              .comprehension-option {
                flex-basis: calc(50% - 10px);
                max-width: 45%;
              }

              .option-image,
              .option-text {
                width: clamp(70px, 18vmin, 140px);
                height: clamp(70px, 18vmin, 140px);
              }
            }

            /* Small mobile screens */
            @media (max-width: 480px) {
              .comprehension-container {
                padding: 10px;
                padding-top: clamp(15px, 5vh, 40px);
              }

              .comprehension-question-box {
                padding: 15px;
                min-height: 60px;
              }

              .comprehension-options {
                gap: 10px;
              }

              .option-image,
              .option-text {
                width: clamp(60px, 20vmin, 120px);
                height: clamp(60px, 20vmin, 120px);
              }

              .option-number-wrapper {
                width: clamp(35px, 8vmin, 60px);
                height: clamp(35px, 8vmin, 60px);
              }

              .option-number {
                font-size: clamp(16px, 5vmin, 28px);
              }
            }

            /* Landscape orientation adjustments */
            @media (max-height: 600px) and (orientation: landscape) {
              .comprehension-container {
                padding-top: 2vh;
              }

              .comprehension-question-box {
                min-height: 10vh;
                padding: 1.5vh 3vw;
              }

              .comprehension-options {
                margin-bottom: 1vh;
              }

              .option-image,
              .option-text {
                width: clamp(60px, 12vmin, 120px);
                height: clamp(60px, 12vmin, 120px);
              }
            }

            /* Large screens */
            @media (min-width: 1200px) {
              .comprehension-wrapper {
                max-width: 1200px;
              }

              .comprehension-options {
                gap: 40px;
              }
            }
          </style>
        `;

        display_element.innerHTML = styles;

        const numTrials = trial.correct_answer.length;
        let current_trial = 0;
        let current_page = 0;
        let response = [];
        let keyboard_listener = null;
        let selectedAnswer = null;
        let answerSubmitted = false;
        let showingFeedback = false;
        let lastAnswerCorrect = false;
        let total_responses = 0;
        let incorrect_responses = 0;
        let audioIsPlaying = false;
        let currentAudio = null;

        const start_time = performance.now();
        let last_page_update_time = start_time;

        const getPageIndex = (trialIndex, pageType) => {
          // pageType: 0 = question, 1 = incorrect_feedback
          return trialIndex * 2 + pageType;
        };

        const getAudioForPage = (pageIndex) => {
          if (!trial.audio || !trial.audio[pageIndex]) return null;
          return trial.audio[pageIndex];
        };

        const html = `
          <div class="comprehension-container">
            <div class="comprehension-wrapper">
              <div class="comprehension-question-box">
                <div class="comprehension-question" id="question-content"></div>
                <div class="status-message" id="status-message"></div>
              </div>
              <div class="comprehension-options">
                <div class="comprehension-option" data-choice="0">
                  <div class="option-number-wrapper">
                    <div class="option-number">1</div>
                  </div>
                  <div class="option-image-container" id="option-image-container-0"></div>
                </div>
                <div class="comprehension-option" data-choice="1">
                  <div class="option-number-wrapper">
                    <div class="option-number">2</div>
                  </div>
                  <div class="option-image-container" id="option-image-container-1"></div>
                </div>
                <div class="comprehension-option" data-choice="2">
                  <div class="option-number-wrapper">
                    <div class="option-number">3</div>
                  </div>
                  <div class="option-image-container" id="option-image-container-2"></div>
                </div>
                <div class="comprehension-option" data-choice="3">
                  <div class="option-number-wrapper">
                    <div class="option-number">4</div>
                  </div>
                  <div class="option-image-container" id="option-image-container-3"></div>
                </div>
                <div class="comprehension-option" data-choice="4">
                  <div class="option-number-wrapper">
                    <div class="option-number">5</div>
                  </div>
                  <div class="option-text">Play audio again</div>
                </div>
              </div>
              <div class="feedback-area" id="feedback-area">
                <div id="feedback-content"></div>
              </div>
            </div>
          </div>
        `;

        display_element.insertAdjacentHTML('beforeend', html);

        const questionContentEl = display_element.querySelector('#question-content');
        const statusEl = display_element.querySelector('#status-message');
        const feedbackAreaEl = display_element.querySelector('#feedback-area');
        const feedbackContentEl = display_element.querySelector('#feedback-content');
        const optionEls = display_element.querySelectorAll('.comprehension-option');
        const optionImageContainerEls = [
          display_element.querySelector('#option-image-container-0'),
          display_element.querySelector('#option-image-container-1'),
          display_element.querySelector('#option-image-container-2'),
          display_element.querySelector('#option-image-container-3')
        ];

        // Click events disabled - keyboard only
        // optionEls.forEach((el, idx) => {
        //   el.addEventListener('click', () => {
        //     if (!answerSubmitted && (!trial.wait_for_audio || !audioIsPlaying)) {
        //       // If clicking the 5th option (Repeat), replay audio
        //       if (idx === 4) {
        //         if (!showingFeedback) {
        //           const questionPageIndex = getPageIndex(current_trial, 0);
        //           const audioFile = getAudioForPage(questionPageIndex);
        //           playAudio(audioFile);
        //         }
        //       } else {
        //         // Otherwise, select the option
        //         selectOption(idx);
        //       }
        //     }
        //   });
        // });

        const stopAudio = () => {
          if (currentAudio) {
            try {
              currentAudio.pause();
              currentAudio.currentTime = 0;
            } catch (e) {
              console.error('Error stopping audio:', e);
            }
            currentAudio = null;
          }
          audioIsPlaying = false;
          updateStatusMessage();
        };

        const playAudio = (audioFile) => {
          return new Promise((resolveAudio) => {
            if (!audioFile) {
              resolveAudio();
              return;
            }

            try {
              stopAudio();
              audioIsPlaying = true;
              updateStatusMessage();

              currentAudio = new Audio(audioFile);
              
              currentAudio.addEventListener('ended', () => {
                audioIsPlaying = false;
                updateStatusMessage(true);
                resolveAudio();
              });

              currentAudio.addEventListener('error', (e) => {
                console.error('Audio error:', e);
                audioIsPlaying = false;
                updateStatusMessage(true);
                resolveAudio();
              });

              currentAudio.play()
                .then(() => {
                  console.log('Audio started successfully');
                })
                .catch((e) => {
                  console.error('Play error:', e);
                  audioIsPlaying = false;
                  updateStatusMessage(true);
                  resolveAudio();
                });
                
            } catch (e) {
              console.error('Fatal error in playAudio:', e);
              audioIsPlaying = false;
              updateStatusMessage(true);
              resolveAudio();
            }
          });
        };

        const updateStatusMessage = () => {
          if (!statusEl) return;

          if (trial.wait_for_audio && audioIsPlaying) {
            statusEl.className = 'status-message listening';
            statusEl.innerHTML = trial.audio_playing_message || '';
            return;
          }

          if (showingFeedback) {
            statusEl.className = 'status-message ready';
            statusEl.innerHTML = trial.continue_message || '';
            return;
          }

          statusEl.className = 'status-message choice';
          statusEl.innerHTML = trial.choice_prompt_message || '';
        };

        const clearSelection = () => {
          optionEls.forEach(opt => {
            opt.classList.remove('selected', 'correct', 'incorrect');
          });
          feedbackAreaEl.classList.remove('visible');
          feedbackContentEl.innerHTML = '';
          selectedAnswer = null;
          answerSubmitted = false;
        };

        const showQuestionPage = () => {
          showingFeedback = false;
        };

        const showFeedbackPage = async (isCorrect, selectedIdx, correctIdx) => {
          // This function is only called for incorrect answers now
          showingFeedback = true;
          feedbackAreaEl.classList.add('visible');

          // Highlight the incorrect selection in red
          const selectedOption = display_element.querySelector(`[data-choice="${selectedIdx}"]`);
          selectedOption.classList.remove('selected');
          selectedOption.classList.add('incorrect');

          // Get the incorrect feedback page index (pageType 1)
          const feedbackPageIndex = getPageIndex(current_trial, 1); // incorrect feedback

          current_page = feedbackPageIndex;
          feedbackContentEl.innerHTML = trial.pages[feedbackPageIndex];
          updateStatusMessage();

          // Play feedback audio
          const feedbackAudio = getAudioForPage(feedbackPageIndex);
          await playAudio(feedbackAudio);
        };

        const show_current_question = async () => {
          clearSelection();
          showQuestionPage();

          // Get the question page index
          const questionPageIndex = getPageIndex(current_trial, 0);
          current_page = questionPageIndex;

          // Update question
          questionContentEl.innerHTML = trial.pages[questionPageIndex];

          // Update option images
          const trialImages = trial.option_images ? trial.option_images[current_trial] : null;
          
          for (let i = 0; i < 4; i++) {
            // Clear previous images
            optionImageContainerEls[i].innerHTML = '';
            
            // Add image if available
            if (trialImages && trialImages[i]) {
              const img = document.createElement('img');
              img.src = trialImages[i];
              img.className = 'option-image';
              img.alt = `Option ${i + 1} image`;
              optionImageContainerEls[i].appendChild(img);
            }
          }

          if (keyboard_listener) {
            jsPsych.pluginAPI.cancelKeyboardResponse(keyboard_listener);
          }

          keyboard_listener = jsPsych.pluginAPI.getKeyboardResponse({
            callback_function: after_response,
            valid_responses: ['1', '2', '3', '4', '5', ' '],
            rt_method: 'performance',
            persist: true,
            allow_held_key: false
          });

          updateStatusMessage();
          const audioFile = getAudioForPage(questionPageIndex);
          await playAudio(audioFile);
        };

        const selectOption = async (choice) => {
          if (answerSubmitted) return;
          if (trial.wait_for_audio && audioIsPlaying) return;

          // Set the selected answer
          selectedAnswer = choice;
          answerSubmitted = true;

          // Highlight the selected option
          optionEls.forEach(opt => opt.classList.remove('selected'));
          const selectedOption = display_element.querySelector(`[data-choice="${choice}"]`);
          if (selectedOption) {
            selectedOption.classList.add('selected');
          }

          // Immediately submit the answer
          const correctAnswer = trial.correct_answer[current_trial];
          const isCorrect = selectedAnswer === correctAnswer;
          lastAnswerCorrect = isCorrect;

          // Increment total responses counter
          total_responses++;
          
          // Increment incorrect responses counter if answer is wrong
          if (!isCorrect) {
            incorrect_responses++;
          }

          // Record response
          response.push({
            trial_index: current_trial,
            selected: selectedAnswer,
            correct: correctAnswer,
            is_correct: isCorrect,
            rt: performance.now() - last_page_update_time
          });

          // If correct, advance to next trial immediately
          if (isCorrect) {
            setTimeout(() => {
              advance_trial();
            }, 300);
          } else {
            // If incorrect, show feedback page after brief delay
            setTimeout(async () => {
              await showFeedbackPage(isCorrect, selectedAnswer, correctAnswer);
            }, 300);
          }
        };

        const after_response = (info) => {
          // Block ALL keys if audio is playing
          if (trial.wait_for_audio && audioIsPlaying) {
            console.log('Audio playing - blocking key:', info.key);
            return;
          }

          const key = info.key.toLowerCase();

          // If showing feedback, only space advances
          if (showingFeedback) {
            if (key === ' ') {
              if (lastAnswerCorrect) {
                // Move to next trial
                advance_trial();
              } else {
                // Repeat the same question
                last_page_update_time = performance.now();
                show_current_question();
              }
            }
            return;
          }

          // Handle selection keys (1-4) - immediately submit answer
          if (!answerSubmitted) {
            if (key === '1') {
              selectOption(0);
              return;
            } else if (key === '2') {
              selectOption(1);
              return;
            } else if (key === '3') {
              selectOption(2);
              return;
            } else if (key === '4') {
              selectOption(3);
              return;
            }
          }

          // Handle key 5 to replay audio
          if (key === '5') {
            if (!answerSubmitted && !showingFeedback) {
              const questionPageIndex = getPageIndex(current_trial, 0);
              const audioFile = getAudioForPage(questionPageIndex);
              playAudio(audioFile);
            }
            return;
          }
        };

        const advance_trial = () => {
          last_page_update_time = performance.now();
          current_trial++;
          if (current_trial >= numTrials) {
            endTrial();
          } else {
            show_current_question();
          }
        };

        const endTrial = () => {
          stopAudio();
          if (keyboard_listener) {
            jsPsych.pluginAPI.cancelKeyboardResponse(keyboard_listener);
          }
          display_element.innerHTML = '';
          resolve({
            block: trial.block,
            response: JSON.stringify(response),
            rt: performance.now() - start_time,
            total_responses: total_responses,
            incorrect_responses: incorrect_responses
          });
        };

        show_current_question();
      });
    }
  }

  CfLearningAudioTestPlugin.info = info;
  return CfLearningAudioTestPlugin;

})(jsPsychModule);
