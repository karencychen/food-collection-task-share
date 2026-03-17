var jsPsychCfLearning_comprehension = (function (jspsych) {
  'use strict';

  const info = {
    name: 'cf-learning-comprehension',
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
        description: 'Array of pages in groups of 3: [question, correct_feedback, incorrect_feedback, question2, correct_feedback2, incorrect_feedback2, ...]'
      },
      options: {
        type: jspsych.ParameterType.STRING,
        pretty_name: 'Options',
        array: true,
        description: 'Array of arrays - each inner array contains 3 options for each question. Length should match number of questions (pages.length / 3).'
      },
      correct_answer: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Correct Answer',
        array: true,
        description: 'Array indicating the correct option index (0, 1, or 2) for each question.'
      },
      prompt: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Prompt',
        default: '<p>Before we move on, you must answer the following questions correctly.</p><p>Use the <strong>1</strong> and <strong>2</strong> keys on your keyboard to give your answer.</p>',
        description: 'Instruction text displayed above the question.'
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
      confirm_prompt_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Confirm prompt message',
        default: '<i>Press SPACE to confirm your choice.</i>',
        description: 'Message displayed after user selects an option.'
      },
      continue_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Continue message',
        default: '<i>Press SPACE to continue.</i>',
        description: 'Message displayed on feedback pages.'
      },
      /** Animal helper image path */
      animal_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Animal helper image',
        default: null,
        description: 'Path to image file for chosen animal helper (displayed in top right)'
      }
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

  class CfLearningComprehensionPlugin {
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
              padding: 2vh 2vw;
              padding-top: 8vh;
              ${trial.background_image ? `background-image: url(${trial.background_image}); background-size: cover; background-position: center; background-repeat: no-repeat;` : 'background-color: #f0f0f0;'}
            }
            
            .comprehension-wrapper {
              display: flex;
              flex-direction: column;
              align-items: center;
              width: 80vw;
              max-width: 900px;
            }

            .comprehension-question-box {
              font-size: clamp(16px, 2.2vmin, 24px);
              text-align: center;
              color: #5d4037;
              background: rgba(255, 255, 255, 0.95);
              padding: 3vh 4vw;
              border-radius: 20px;
              border: 4px solid #8d6e63;
              box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
              margin-bottom: 3vh;
              min-height: 15vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: space-between;
              width: 70vw;
              max-width: 85vw;
            }

            .comprehension-prompt {
              font-size: clamp(14px, 1.8vmin, 20px);
              margin-bottom: 2vh;
            }

            .comprehension-question {
              font-size: clamp(16px, 2.2vmin, 24px);
              flex-grow: 1;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .comprehension-question p {
              margin: 0;
              line-height: 1.5;
            }

            .status-message {
              font-size: clamp(12px, 1.5vmin, 18px);
              text-align: center;
              margin-top: 2vh;
              transition: opacity 0.3s ease;
              min-height: 2.5vh;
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
              gap: clamp(20px, 4vw, 60px);
              margin-bottom: 3vh;
              flex-wrap: wrap;
              max-width: 90vw;
            }

            .comprehension-option {
              display: flex;
              flex-direction: column;
              align-items: center;
              cursor: pointer;
              transition: transform 0.3s ease;
              flex-shrink: 0;
            }

            .comprehension-option:hover {
              transform: translateY(-0.5vh);
            }

            .option-number-wrapper {
              position: relative;
              border: 0.4vmin solid #8d6e63;
              border-radius: 50%;
              width: clamp(60px, 8vw, 100px);
              height: clamp(60px, 8vw, 100px);
              background: #f5f5f5;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.3s ease;
              box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            }

            .option-number {
              font-size: clamp(24px, 4vmin, 48px);
              font-weight: bold;
              color: #5d4037;
            }

            .comprehension-option.selected .option-number-wrapper {
              border-color: #2196F3;
              background: #e3f2fd;
              transform: scale(1.1);
            }

            .comprehension-option.selected .option-number {
              color: #2196F3;
            }

            .comprehension-option.correct .option-number-wrapper {
              border-color: #4CAF50;
              background: #e8f5e9;
              transform: scale(1.1);
            }

            .comprehension-option.correct .option-number {
              color: #4CAF50;
            }

            .comprehension-option.incorrect .option-number-wrapper {
              border-color: #f44336;
              background: #ffebee;
              transform: scale(1.1);
            }

            .comprehension-option.incorrect .option-number {
              color: #f44336;
            }

            .option-text {
              margin-top: 1.5vh;
              font-size: clamp(14px, 1.8vmin, 20px);
              color: #5d4037;
              text-align: center;
              background: rgba(255, 255, 255, 0.95);
              padding: 1.5vh 2vw;
              border-radius: 10px;
              border: 2px solid #d7ccc8;
              max-width: clamp(120px, 18vw, 220px);
              min-width: clamp(120px, 18vw, 220px);
              min-height: 6vh;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.3s ease;
            }

            .comprehension-option.selected .option-text {
              border-color: #2196F3;
              background: #e3f2fd;
            }

            .comprehension-option.correct .option-text {
              border-color: #4CAF50;
              background: #e8f5e9;
            }

            .comprehension-option.incorrect .option-text {
              border-color: #f44336;
              background: #ffebee;
            }

            .question-page {
              display: flex;
              flex-direction: column;
              align-items: center;
              width: 100%;
            }

            .question-page.hidden {
              display: none;
            }

            .feedback-area {
              display: none;
              flex-direction: column;
              align-items: center;
              width: 100%;
              margin-top: 2vh;
            }

            .feedback-area.visible {
              display: flex;
            }

            .feedback-box {
              font-size: clamp(16px, 2.2vmin, 24px);
              text-align: center;
              color: #5d4037;
              background: rgba(255, 255, 255, 0.95);
              padding: 3vh 4vw;
              border-radius: 20px;
              border: 4px solid #8d6e63;
              box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
              width: 70vw;
              max-width: 85vw;
              display: flex;
              flex-direction: column;
              align-items: center;
            }

            .feedback-content {
              flex-grow: 1;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .feedback-content p {
              margin: 0;
              line-height: 1.5;
            }
          </style>
        `;

        const html = `
          ${styles}
          <div class="comprehension-container">
            <div class="comprehension-wrapper">
              <div class="question-page" id="question-page">
                <div class="comprehension-question-box">
                  <div class="comprehension-prompt">${trial.prompt}</div>
                  <div class="comprehension-question" id="question-content"></div>
                  <div class="status-message" id="status-message"></div>
                </div>
                <div class="comprehension-options">
                  <div class="comprehension-option" data-choice="0">
                    <div class="option-number-wrapper">
                      <span class="option-number">1</span>
                    </div>
                    <div class="option-text" id="option-text-0"></div>
                  </div>
                  <div class="comprehension-option" data-choice="1">
                    <div class="option-number-wrapper">
                      <span class="option-number">2</span>
                    </div>
                    <div class="option-text" id="option-text-1"></div>
                  </div>
                </div>
                <div class="feedback-area" id="feedback-area">
                  <div class="feedback-box">
                    <div class="feedback-content" id="feedback-content"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        display_element.innerHTML = html;

        const questionPageEl = display_element.querySelector('#question-page');
        const feedbackAreaEl = display_element.querySelector('#feedback-area');
        const questionContentEl = display_element.querySelector('#question-content');
        const feedbackContentEl = display_element.querySelector('#feedback-content');
        const optionTextEls = [
          display_element.querySelector('#option-text-0'),
          display_element.querySelector('#option-text-1')
        ];
        const statusEl = display_element.querySelector('#status-message');
        const optionEls = display_element.querySelectorAll('.comprehension-option');

        let currentPlayer = null;
        let audioIsPlaying = false;
        let current_page = 0;  
        let current_trial = 0; 
        let response = [];
        let total_responses = 0;
        let incorrect_responses = 0;
        let start_time = performance.now();
        let last_page_update_time = start_time;
        let keyboard_listener = null;
        let selectedAnswer = null;
        let answerSubmitted = false;
        let lastAnswerCorrect = false;
        let showingFeedback = false;

        // Add animal helper to display
        const addAnimalHelper = () => {
          if (trial.animal_image) {
            // Check if animal helper already exists
            let animalHelper = document.querySelector('.animal-helper');
            if (!animalHelper) {
              animalHelper = document.createElement('div');
              animalHelper.className = 'animal-helper';
              animalHelper.innerHTML = `<img src="${trial.animal_image}" alt="Your animal helper">`;
              display_element.appendChild(animalHelper);
            }
          }
        };

        addAnimalHelper();

        // Calculate number of trials (each trial has 3 pages: question, correct, incorrect)
        const numTrials = Math.floor(trial.pages.length / 3);

        const getPageIndex = (trialIndex, pageType) => {
          // pageType: 0 = question, 1 = correct feedback, 2 = incorrect feedback
          return trialIndex * 3 + pageType;
        };

        const getAudioForPage = (pageIndex) => {
          if (!trial.audio) return null;
          if (!Array.isArray(trial.audio)) return trial.audio;
          return trial.audio[pageIndex] ?? null;
        };

        const stopAudio = () => {
          if (currentPlayer) {
            try { currentPlayer.stop(); } catch (e) { }
            currentPlayer = null;
          }
          audioIsPlaying = false;
        };

        const playAudio = async (audioFile) => {
          // audioFile is now the direct path, not a page index
          stopAudio();
          if (!audioFile) {
            console.log('No audio file provided');
            return Promise.resolve();
          }


          return new Promise(async (resolveAudio) => {
            try {
              // PAVLOVIA FIX: Resume audio context if suspended
              const AudioContext = window.AudioContext || window.webkitAudioContext;
              if (AudioContext) {
                const audioContext = jsPsych.pluginAPI.audioContext();
                if (audioContext && audioContext.state === 'suspended') {
                  console.log('Resuming audio context...');
                  await audioContext.resume();
                  console.log('Audio context resumed');
                }
              }

              const audioElement = new Audio(audioFile);
              
              currentPlayer = {
                audio: audioElement,
                stop: function() {
                  audioElement.pause();
                  audioElement.currentTime = 0;
                }
              };
              
              const onEnded = () => {
                audioIsPlaying = false;
                audioElement.removeEventListener('ended', onEnded);
                audioElement.removeEventListener('error', onError);
                updateStatusMessage(true);
                resolveAudio();
              };
              
              const onError = (e) => {
                console.error('Audio error:', e);
                audioIsPlaying = false;
                audioElement.removeEventListener('ended', onEnded);
                audioElement.removeEventListener('error', onError);
                updateStatusMessage(true);
                resolveAudio();
              };
              
              const timeout = setTimeout(() => {
                console.warn('Audio timeout after 18s');
                audioIsPlaying = false;
                updateStatusMessage(true);
                resolveAudio();
              }, 18000);
              
              audioElement.addEventListener('ended', () => {
                clearTimeout(timeout);
                onEnded();
              });
              audioElement.addEventListener('error', () => {
                clearTimeout(timeout);
                onError();
              });
              
              // Set flag BEFORE playing
              audioIsPlaying = true;
              updateStatusMessage(false);
              
              // Play the audio
              audioElement.play()
                .then(() => {
                })
                .catch(err => {
                  console.error('Play failed:', err);
                  clearTimeout(timeout);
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

          if (selectedAnswer !== null) {
            statusEl.className = 'status-message confirm';
            statusEl.innerHTML = trial.confirm_prompt_message || '';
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
          showingFeedback = true;
          feedbackAreaEl.classList.add('visible');

          // Highlight the selected option (red if wrong, green if right)
          const selectedOption = display_element.querySelector(`[data-choice="${selectedIdx}"]`);
          selectedOption.classList.remove('selected');
          selectedOption.classList.add(isCorrect ? 'correct' : 'incorrect');

          // If incorrect, also highlight the correct answer in green
          if (!isCorrect) {
            const correctOption = display_element.querySelector(`[data-choice="${correctIdx}"]`);
            correctOption.classList.add('correct');
          }

          // Get the correct feedback page index
          const feedbackPageIndex = isCorrect 
            ? getPageIndex(current_trial, 1)  // correct feedback
            : getPageIndex(current_trial, 2); // incorrect feedback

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

          // Update options
          const trialOptions = trial.options[current_trial];
          for (let i = 0; i < 2; i++) {
            optionTextEls[i].innerHTML = trialOptions[i];
          }

          if (keyboard_listener) {
            jsPsych.pluginAPI.cancelKeyboardResponse(keyboard_listener);
          }

          keyboard_listener = jsPsych.pluginAPI.getKeyboardResponse({
            callback_function: after_response,
            valid_responses: ['1', '2',' '],
            rt_method: 'performance',
            persist: true,
            allow_held_key: false
          });

          updateStatusMessage();
          const audioFile = getAudioForPage(questionPageIndex);
          await playAudio(audioFile);
        };

        const selectOption = (choice) => {
          if (answerSubmitted) return;
          if (trial.wait_for_audio && audioIsPlaying) return;

          // Clear previous selection
          optionEls.forEach(opt => opt.classList.remove('selected'));

          // Select new option
          const selectedOption = display_element.querySelector(`[data-choice="${choice}"]`);
          if (selectedOption) {
            selectedOption.classList.add('selected');
            selectedAnswer = choice;
            updateStatusMessage();
          }
        };

        const submitAnswer = async () => {
          if (selectedAnswer === null || answerSubmitted) return;
          if (trial.wait_for_audio && audioIsPlaying) return;

          answerSubmitted = true;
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

          // Show feedback page after brief delay
          setTimeout(async () => {
            await showFeedbackPage(isCorrect, selectedAnswer, correctAnswer);
          }, 300);
        };

        const after_response = (info) => {
          // CRITICAL FIX: Block ALL keys FIRST before any other processing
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

          // Handle selection keys (1, 2)
          if (!answerSubmitted) {
            if (key === '1') {
              selectOption(0);
              return;
            } else if (key === '2') {
              selectOption(1);
              return;
            } 
          }

          // Handle space bar to submit
          if (key === ' ') {
            if (selectedAnswer !== null && !answerSubmitted) {
              submitAnswer();
            }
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

  CfLearningComprehensionPlugin.info = info;
  return CfLearningComprehensionPlugin;

})(jsPsychModule);