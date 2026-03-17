var jsPsychCfLearning_instructions = (function (jspsych) {
  'use strict';

  const info = {
    name: 'cf-learning-instructions',
    version: "1.1.0",
    parameters: {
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
        description: 'Each element of the array is the content for a single page.'
      },
      animal_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Animal helper image',
        default: null,
        description: 'Path to image file for chosen animal helper (displayed in top right)'
      },
      key_forward: {
        type: jspsych.ParameterType.KEY,
        pretty_name: 'Key forward',
        default: ' ',
        description: 'The key the subject can press in order to advance to the next page.'
      },
      left_key: {
        type: jspsych.ParameterType.KEY,
        pretty_name: 'Left key',
        default: 'f',
        description: 'Key to select left location'
      },
      right_key: {
        type: jspsych.ParameterType.KEY,
        pretty_name: 'Right key',
        default: 'j',
        description: 'Key to select right location'
      },
      stimulus_left: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Left stimulus',
        default: null,
        description: 'Image file for left location (tree/leaf pile/bush)'
      },
      stimulus_right: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Right stimulus',
        default: null,
        description: 'Image file for right location (tree/leaf pile/bush)'
      },
      stim_left_id: {
        type: jspsych.ParameterType.STRING,
        pretty_name: 'Left stimulus ID',
        default: null,
        description: 'Identifier for left stimulus'
      },
      stim_right_id: {
        type: jspsych.ParameterType.STRING,
        pretty_name: 'Right stimulus ID',
        default: null,
        description: 'Identifier for right stimulus'
      },
      fixed_outcomes: {
        type: jspsych.ParameterType.OBJECT,
        pretty_name: 'Fixed outcomes',
        default: null,
        description: 'Fixed outcomes object mapping stimulus IDs to outcome values'
      },
      background_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Background image',
        default: 'img/backgrounds/field_bg.jpg',
        description: 'Path to background image for this block/trial'
      },
      outcome_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Outcome image',
        default: null,
        description: 'Path to image file for outcome display (acorn/berry/nut)'
      },
      audio: {
        type: jspsych.ParameterType.AUDIO,
        pretty_name: 'audio',
        default: null,
        array: true,
        description: 'Audio files per page (audio[page_index]).'
      },
      wait_for_audio: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Wait for audio',
        default: true,
        description: 'If true, user must wait for audio to finish before advancing to next page.'
      },
      audio_playing_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Audio playing message',
        default: '<i>Please wait...</i>',
        description: 'Message displayed while audio is playing and user cannot advance.'
      },
      continue_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Continue message',
        default: '<i>Press <b>SPACE</b> to continue</i>',
        description: 'Message displayed when user can advance to next page.'
      },
      show_demo: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Show Demo',
        array: true,
        default: [],
        description: 'If true for a page index, show a simplified interactive trial.'
      },
      show_counterfactual: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Show Counterfactual',
        array: true,
        default: [],
        description: 'If true for a page index, reveal the outcome of the unchosen side. Does NOT require f/j response - displays automatically based on predetermined_choice.'
      },
      show_outcome: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Show Outcome',
        array: true,
        default: [],
        description: 'If true for a page index, reveal the outcome of the chosen side. Requires F key press.'
      },
      show_happiness_slider: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Show Happiness Slider',
        array: true,
        default: [],
        description: 'If true for a page index, display the happiness slider demo.'
      },
      allow_slider_interaction: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Allow Slider Interaction',
        array: false,
        default: true,
        description: 'If true for a page index with show_happiness_slider, allow F/J keyboard controls. If false, slider is shown but cannot be moved.'
      },
      require_slider_response: {
        type: jspsych.ParameterType.BOOL,
        pretty_name: 'Require Slider Response',
        array: true,
        default: [],
        description: 'If true for a page index with show_happiness_slider, user must interact with slider before advancing.'
      },
      sad_face_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Sad Face Image',
        default: null,
        description: 'Path to the sad face image (displayed on the left side of the slider)'
      },
      happy_face_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Happy Face Image',
        default: null,
        description: 'Path to the happy face image (displayed on the right side of the slider)'
      },
      image_size: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Face Image Size',
        default: 120,
        description: 'Size of the face images in pixels (width and height)'
      },
      slider_labels: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Slider Labels',
        array: true,
        default: [],
        description: 'Labels displayed below the faces (expects exactly 2: [sad label, happy label])'
      },
      slider_prompt: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Slider Prompt',
        default: null,
        description: 'Question text displayed above the slider'
      },
      slider_width: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Slider Width',
        default: 600,
        description: 'Width of the slider in pixels'
      },
      slider_min: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Slider Minimum',
        default: 0,
        description: 'Minimum value of the slider'
      },
      slider_max: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Slider Maximum',
        default: 100,
        description: 'Maximum value of the slider'
      },
      slider_start: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Slider Start',
        default: 50,
        description: 'Starting value of the slider'
      },
      slider_step: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Slider Step',
        default: 1,
        description: 'Step size for slider values'
      },
      keyboard_step_speed: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Keyboard Step Speed',
        default: 50,
        description: 'Speed of slider movement per key press in milliseconds. Lower = faster.'
      },
      animal_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Animal helper image',
        default: null,
        description: 'Path to image file for chosen animal helper (displayed in top right)'
      },
    },
    data: {
      block: { type: jspsych.ParameterType.INT },
      response: {type: jspsych.ParameterType.COMPLEX},
      rt: { type: jspsych.ParameterType.INT },
    }
  };

  class CfLearningInstructionsPlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      const jsPsych = this.jsPsych;
      return new Promise((resolve) => {
        const styles = `
          <style>
            .instructions-container {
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
              padding-top: 10vh;
              ${trial.background_image ? `background-image: url(${trial.background_image}); background-size: cover; background-position: center; background-repeat: no-repeat;` : 'background-color: #f0f0f0;'}
            }
            
            .instructions-wrapper {
              position: fixed;
              width: 70vw;
              max-width: 85vw;
            }

            .instructions {
              font-size: clamp(16px, 2.5vmin, 24px);
              text-align: center;
              color: #5d4037;
              background: rgba(255, 255, 255, 0.95);
              padding: 4vh 4vw;
              border-radius: 20px;
              border: 4px solid #8d6e63;
              box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
              min-height: 20vh;
              display: grid;
              place-items: center;
            }

            .instructions p {
              margin: 0;
              line-height: 1.5;
            }
            .status-message {
              position: relative;
              bottom: 4vh;
              left: 50%;
              transform: translateX(-50%);
              font-size: clamp(12px, 1.5vmin, 18px);
              text-align: center;
              width: 90%;
              transition: opacity 0.3s ease;
            }
            
            .status-message.listening { color: #FF0000; }
            .status-message.ready { color: #2e7d32; }
            
            .cf-outcome-container.demo-mode {
              min-height: auto;
              height: auto;
              margin-top: 2vh;
              padding: 0;
              width: 100%;
              justify-content: center;
            }
            
            /* Unchosen/counterfactual outcome styling */
            .unchosen-outcome {
              border: 3px solid #999999 !important;
              opacity: 0.85;
            }
            
            .unchosen-outcome .cf-outcome-value {
              color: #666666;
            }
            
            .unchosen-outcome .cf-acorns {
              opacity: 0.85;
            }
              
            #demo-slot {
              width: 100%;
              display: flex;
              justify-content: center;  
            }

            /* Happiness slider styling - matches jsPsychCfLearning_happiness.js */
            #slider-slot {
              width: 100%;
              display: flex;
              justify-content: center;
              margin-top: 3vh;
            }

            .happiness-slider-card {
              background: white;
              padding: 4vh 4vw;
              border-radius: 2vh;
              border: 0.4vmin solid #333;
              box-shadow: 0 0.8vh 1.5vh rgba(0, 0, 0, 0.15);
              max-width: 90vw;
              display: flex;
              flex-direction: column;
              align-items: center;
            }

            .happiness-slider-prompt {
              font-size: clamp(18px, 3vmin, 40px);
              text-align: center;
              color: #333;
              margin-bottom: 4vh;
            }

            .happiness-slider-main {
              display: flex;
              align-items: flex-start;
              justify-content: center;
              gap: clamp(20px, 3vw, 50px);
              margin-bottom: 3vh;
            }

            .happiness-face-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 1.5vh;
            }

            .happiness-face-img {
              width: clamp(80px, ${trial.image_size}px, 180px);
              height: clamp(80px, ${trial.image_size}px, 180px);
              object-fit: contain;
              border-radius: 1vmin;
            }

            .happiness-face-label {
              font-size: clamp(14px, 1.8vmin, 24px);
              color: #333;
              text-align: center;
              max-width: clamp(80px, ${trial.image_size}px, 180px);
            }

            .happiness-slider-track-container {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              padding-top: 4vh;
            }

            .happiness-slider-track {
              position: relative;
              width: clamp(300px, ${trial.slider_width}px, 80vw);
            }

            .happiness-midpoint-line {
              position: absolute;
              left: 50%;
              top: 50%;
              transform: translate(-50%, -50%);
              width: 0.3vh;
              height: 5vh;
              background-color: #333;
              z-index: 2;
              pointer-events: none;
            }

            .happiness-slider-input {
              -webkit-appearance: none;
              appearance: none;
              width: 100%;
              height: clamp(12px, 1.5vmin, 20px);
              background: #d0d0d0ff;
              border: 2.7px solid #333;
              border-radius: 10px;
              outline: none;
              position: relative;
              z-index: 3;
              pointer-events: none; /* Disable trackpad/mouse interaction */
            }

            .happiness-slider-input::-webkit-slider-thumb {
              -webkit-appearance: none;
              appearance: none;
              width: clamp(28px, 3.5vmin, 45px);
              height: clamp(28px, 3.5vmin, 45px);
              background: #333;
              border-radius: 50%;
              cursor: pointer;
              z-index: 3;
              border: 3px solid white;
              box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
              transition: transform 0.2s ease;
              pointer-events: none; /* Disable trackpad/mouse interaction */
            }

            .happiness-slider-input::-webkit-slider-thumb:hover {
              transform: scale(1.1);
            }

            .happiness-slider-input::-moz-range-thumb {
              width: clamp(28px, 3.5vmin, 45px);
              height: clamp(28px, 3.5vmin, 45px);
              background: #333;
              border-radius: 50%;
              cursor: pointer;
              z-index: 3;
              border: 3px solid white;
              box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
              transition: transform 0.2s ease;
              pointer-events: none; /* Disable trackpad/mouse interaction */
            }

            .happiness-slider-input::-moz-range-thumb:hover {
              transform: scale(1.1);
            }

            .happiness-slider-input:disabled {
              opacity: 0.6;
              cursor: not-allowed;
            }

            .happiness-slider-input:disabled::-webkit-slider-thumb {
              cursor: not-allowed;
            }

            .happiness-slider-input:disabled::-moz-range-thumb {
              cursor: not-allowed;
            }

            .happiness-instructions {
              font-size: clamp(14px, 1.6vmin, 20px);
              color: #333;
              text-align: center;
              margin-top: 2vh;
            }

            @media (max-width: 768px) {
              .happiness-slider-input::-webkit-slider-thumb:hover,
              .happiness-slider-input::-moz-range-thumb:hover {
                transform: none;
              }
            }

          </style>
          <div class="instructions-container">
            <div class="instructions-wrapper">
              <div class="instructions"></div>
              <div class="status-message"></div>
              <div id="demo-slot"></div>
              <div id="slider-slot"></div>
            </div>
          </div>
        `;

        // Initialize structure once
        display_element.innerHTML = styles;
        const instructionsTextEl = display_element.querySelector('.instructions');
        const statusEl = display_element.querySelector('.status-message');
        const demoSlot = display_element.querySelector('#demo-slot');
        const sliderSlot = display_element.querySelector('#slider-slot');

        let currentPlayer = null;
        let audioIsPlaying = false;
        let current_page = 0;
        let view_history = [];
        let start_time = performance.now();
        let last_page_update_time = start_time;
        let keyboard_listener = null;
        let demoInteractionOccurred = false;
        let demoChoiceMade = false;
        let counterfactualShown = false;
        let lastChosenSide = null;  // Track the choice from previous pages
        let sliderInteracted = false;
        let sliderConfirmed = false;
        let sliderValue = trial.slider_start;
        let fKeyPressed = false;
        let jKeyPressed = false;
        let moveInterval = null;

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

        // Generate outcome visuals based on count (same as trial plugin)
        const generateOutcomes = (count, outcome_image) => {
          const display_count = Math.min(count, 40);
          
          let html = '';
          for (let i = 0; i < display_count; i++) {
            html += `<img src="${outcome_image}" class="outcome-icon" alt="outcome item">`;
          }
          if (count > 40) {
            html += '<span style="font-size: 1.5em; margin-left: 5px;">...</span>';
          }
          return html;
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

        const playAudioForPage = async (pageIndex) => {
          const audioFile = getAudioForPage(pageIndex);
          stopAudio();
          if (!audioFile) return Promise.resolve();

          return new Promise((resolveAudio) => {
            try {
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
                console.warn('Audio timeout');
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
              console.error('Fatal error:', e);
              audioIsPlaying = false;
              updateStatusMessage(true);
              resolveAudio();
            }
          });
        };

        const updateStatusMessage = () => {
          if (!statusEl) return;
          const isDemoPage = trial.show_demo && trial.show_demo[current_page];
          const shouldShowOutcome = trial.show_outcome && trial.show_outcome[current_page];
          const responseKeyType = (trial.outcome_response_key && trial.outcome_response_key[current_page]) || 'choice';
          const showSlider = trial.show_happiness_slider && trial.show_happiness_slider[current_page];
          const allowSliderInteraction = trial.allow_slider_interaction && trial.allow_slider_interaction[current_page];
          const requireSlider = trial.require_slider_response && trial.require_slider_response[current_page];

          // Audio is playing - always show "Please wait"
          if (trial.wait_for_audio && audioIsPlaying) {
            statusEl.className = 'status-message listening';
            statusEl.innerHTML = trial.audio_playing_message || '';
            return;
          }

          // Show choice prompt only when waiting for f/j choice (for demo trials)
          if (isDemoPage && shouldShowOutcome && !demoChoiceMade && responseKeyType === 'choice') {
            statusEl.className = 'status-message listening';
            statusEl.innerHTML = trial.choice_prompt_message || 'Make your choice now!';
            return;
          }

          // After demo choice is made, clear status
          if (isDemoPage && shouldShowOutcome && demoChoiceMade) {
            statusEl.className = 'status-message';
            statusEl.innerHTML = '';
            return;
          }

          // Slider status messages (when slider is shown, interaction allowed, and response required)
          if (showSlider && allowSliderInteraction && requireSlider) {
            if (!sliderInteracted) {
              // Audio finished but slider not moved yet
              statusEl.className = 'status-message listening';
              statusEl.innerHTML = 'Please move the slider now';
              return;
            } else {
              // Slider moved, ready to advance
              statusEl.className = 'status-message ready';
              statusEl.innerHTML = '<i>Press <b>SPACE</b> to continue</i>';
              return;
            }
          }

          // Default: ready to continue
          statusEl.className = 'status-message ready';
          statusEl.innerHTML = trial.continue_message || '';
        };

        const handleDemoChoice = () => {
          if (demoInteractionOccurred) return;
          
          const shouldShowOutcome = trial.show_outcome && trial.show_outcome[current_page];
          const shouldShowCf = trial.show_counterfactual && trial.show_counterfactual[current_page];
          
          // If neither outcome nor counterfactual should be shown, do nothing
          if (!shouldShowOutcome && !shouldShowCf) return;
          
          demoInteractionOccurred = true;
          lastChosenSide = 'left';  // Always choose left
          
          const leftStim = display_element.querySelector('#stim-left');
          const rightStim = display_element.querySelector('#stim-right');
          const leftOut = display_element.querySelector('#outcome-left');
          const rightOut = display_element.querySelector('#outcome-right');
          
          // Get outcome values from fixed_outcomes (always left choice)
          const outcomeChosen = trial.fixed_outcomes ? trial.fixed_outcomes[trial.stim_left_id] : 1;
          const outcomeUnchosen = trial.fixed_outcomes ? trial.fixed_outcomes[trial.stim_right_id] : 1;
          
          // Show outcome on chosen (left) side
          if (shouldShowOutcome) {
            leftStim.classList.add('chosen-outcome');
            leftOut.classList.add('chosen-outcome');
            leftOut.innerHTML = `
              <div class="cf-outcome-value">${outcomeChosen}</div>
              <div class="cf-acorns">${generateOutcomes(outcomeChosen, trial.outcome_image)}</div>
            `;
          }
          
          // Show counterfactual on unchosen (right) side
          if (shouldShowCf) {
            rightStim.classList.add('unchosen-outcome');
            rightOut.classList.add('unchosen-outcome');
            rightOut.innerHTML = `
              <div class="cf-outcome-value">${outcomeUnchosen}</div>
              <div class="cf-acorns">${generateOutcomes(outcomeUnchosen, trial.outcome_image)}</div>
            `;
          }
          
          // Auto-advance after showing outcome
          setTimeout(advance_page, 500);
        };

        // Show counterfactual automatically (without user choice)
        const showCounterfactualAutomatically = () => {
          if (counterfactualShown) return;
          
          const shouldShowCf = trial.show_counterfactual && trial.show_counterfactual[current_page];
          const shouldShowOutcome = trial.show_outcome && trial.show_outcome[current_page];
          
          // Only auto-show if show_counterfactual is true AND show_outcome is false
          if (!shouldShowCf || shouldShowOutcome) return;
          
          // Use the last chosen side (always left in simplified version)
          if (!lastChosenSide) {
            console.warn('show_counterfactual is true but no previous choice exists for page ' + current_page);
            return;
          }
          
          counterfactualShown = true;
          
          const rightStim = display_element.querySelector('#stim-right');
          const rightOut = display_element.querySelector('#outcome-right');
          
          // Get outcome value from fixed_outcomes for right (unchosen) side
          const outcomeUnchosen = trial.fixed_outcomes ? trial.fixed_outcomes[trial.stim_right_id] : 1;
          
          // Update the unchosen (right) side
          rightStim.classList.add('unchosen-outcome');
          rightOut.classList.add('unchosen-outcome');
          rightOut.innerHTML = `
            <div class="cf-outcome-value">${outcomeUnchosen}</div>
            <div class="cf-acorns">${generateOutcomes(outcomeUnchosen, trial.outcome_image)}</div>
          `;
        };

        const setupDemo = () => {
          // Don't render demo if stimuli aren't provided
          if (!trial.stimulus_left || !trial.stimulus_right) {
            return;
          }
          
          // Requirement 1: Adjust the demo rendering so that if a demo is rendered already on the previous page, it is not re-rendered again.
          if (demoSlot.innerHTML !== "" && demoSlot.querySelector('.cf-outcome-container')) {
             return; 
          }

          demoSlot.innerHTML = `
            <div class="cf-outcome-container demo-mode">
              <div id="column-left" class="cf-outcome-column">
                <div id="stim-left" class="cf-stimulus-square no-click">
                  <img src="${trial.stimulus_left}" class="cf-outcome-img" alt="Left Choice">
                </div>
                <div id="outcome-left" class="cf-outcome-rectangle"></div>
              </div>
              <div id="column-right" class="cf-outcome-column">
                <div id="stim-right" class="cf-stimulus-square no-click">
                  <img src="${trial.stimulus_right}" class="cf-outcome-img" alt="Right Choice">
                </div>
                <div id="outcome-right" class="cf-outcome-rectangle"></div>
              </div>
            </div>
          `;
        };

        const setupSlider = () => {
          // Don't re-render if slider already exists
          if (sliderSlot.innerHTML !== "" && sliderSlot.querySelector('.happiness-slider-card')) {
            return;
          }

          const requireResponse = trial.require_slider_response && trial.require_slider_response[current_page];
          const allowInteraction = trial.allow_slider_interaction && trial.allow_slider_interaction[current_page];

          let html = '<div class="happiness-slider-card">';

          // Prompt (above everything)
          if (trial.slider_prompt !== null) {
            html += '<div class="happiness-slider-prompt">' + trial.slider_prompt + '</div>';
          }

          // Main container with faces and slider
          html += '<div class="happiness-slider-main">';
          
          // Sad face with label below
          if (trial.sad_face_image !== null) {
            html += '<div class="happiness-face-container">';
            html += '<img src="' + trial.sad_face_image + '" class="happiness-face-img" alt="Sad face">';
            if (trial.slider_labels && trial.slider_labels.length >= 1) {
              html += '<div class="happiness-face-label">' + trial.slider_labels[0] + '</div>';
            }
            html += '</div>';
          }
          
          // Slider track container
          html += '<div class="happiness-slider-track-container">';
          html += '<div class="happiness-slider-track">';
          html += '<div class="happiness-midpoint-line"></div>';
          html += '<input type="range" class="happiness-slider-input" value="' + sliderValue + '" min="' + trial.slider_min + '" max="' + trial.slider_max + '" step="' + trial.slider_step + '" id="happiness-slider">';
          html += '</div>';
          html += '</div>';
          
          // Happy face with label below
          if (trial.happy_face_image !== null) {
            html += '<div class="happiness-face-container">';
            html += '<img src="' + trial.happy_face_image + '" class="happiness-face-img" alt="Happy face">';
            if (trial.slider_labels && trial.slider_labels.length >= 2) {
              html += '<div class="happiness-face-label">' + trial.slider_labels[1] + '</div>';
            }
            html += '</div>';
          }
          
          html += '</div>'; // End happiness-slider-main

          // Keyboard instructions - only show if interaction is allowed
          if (allowInteraction) {
            html += '<div class="happiness-instructions">';
            html += 'Hold <strong>F</strong> to move left &nbsp;|&nbsp; Hold <strong>J</strong> to move right';
            html += '</div>';
          }

          html += '</div>'; // End happiness-slider-card

          sliderSlot.innerHTML = html;

          // No need for slider element reference or interaction handlers here
          // All interaction is handled in after_response via keyboard
        };

        const show_current_page = async () => {
          // Reset demo-related state for new page
          demoInteractionOccurred = false;
          demoChoiceMade = false;
          counterfactualShown = false;
          
          // Reset slider state ONLY if moving to a page that doesn't show slider
          const showSlider = trial.show_happiness_slider && trial.show_happiness_slider[current_page];
          if (!showSlider) {
            sliderInteracted = false;
            sliderConfirmed = false;
            sliderValue = trial.slider_start;
          }
          
          instructionsTextEl.innerHTML = trial.pages[current_page];

          const isDemoPage = trial.show_demo && trial.show_demo[current_page];
          if (isDemoPage) {
            setupDemo();
          } else {
            demoSlot.innerHTML = "";
          }

          if (showSlider) {
            setupSlider();
          } else {
            sliderSlot.innerHTML = "";
          }

          if (keyboard_listener) {
            jsPsych.pluginAPI.cancelKeyboardResponse(keyboard_listener);
          }

          keyboard_listener = jsPsych.pluginAPI.getKeyboardResponse({
            callback_function: after_response,
            valid_responses: [trial.key_forward, trial.left_key, trial.right_key],
            rt_method: 'performance',
            persist: true,
            allow_held_key: false
          });

          // Add keyup listener to stop slider movement when F or J is released
          const keyupHandler = (e) => {
            const key = e.key.toLowerCase();
            if (key === 'f') {
              fKeyPressed = false;
              if (moveInterval && !jKeyPressed) {
                clearInterval(moveInterval);
                moveInterval = null;
              }
            } else if (key === 'j') {
              jKeyPressed = false;
              if (moveInterval && !fKeyPressed) {
                clearInterval(moveInterval);
                moveInterval = null;
              }
            }
          };

          document.addEventListener('keyup', keyupHandler);

          // Store cleanup function to remove keyup listener later
          const previousCleanup = window._instructionsKeyupCleanup;
          if (previousCleanup) previousCleanup();
          window._instructionsKeyupCleanup = () => {
            document.removeEventListener('keyup', keyupHandler);
            if (moveInterval) {
              clearInterval(moveInterval);
              moveInterval = null;
            }
          };

          updateStatusMessage(false);
          await playAudioForPage(current_page);
          
          // After audio finishes (or immediately if no audio), check if we should auto-show counterfactual
          if (isDemoPage) {
            showCounterfactualAutomatically();
          }
          
          // Update status message after audio to reflect slider state if needed
          updateStatusMessage(true);
        };
                
        const after_response = (info) => {
          const isDemoPage = trial.show_demo && trial.show_demo[current_page];
          const shouldShowOutcome = trial.show_outcome && trial.show_outcome[current_page];
          const shouldShowCf = trial.show_counterfactual && trial.show_counterfactual[current_page];
          const showSlider = trial.show_happiness_slider && trial.show_happiness_slider[current_page];
          const allowSliderInteraction = trial.allow_slider_interaction && trial.allow_slider_interaction[current_page];
          const requireSlider = trial.require_slider_response && trial.require_slider_response[current_page];

          // CRITICAL FIX: Block ALL keys if audio is playing and wait_for_audio is true
          // This check MUST come before any other key handling logic
          if (trial.wait_for_audio && audioIsPlaying) {
            // Don't process ANY key press while audio is playing
            return;
          }

          // Handle slider keyboard controls (F/J) ONLY if slider is shown AND interaction is allowed
          if (showSlider && allowSliderInteraction) {
            const slider = sliderSlot.querySelector('#happiness-slider');
            
            if (slider && info.key === trial.left_key) {
              // F key - move left
              if (!fKeyPressed) {
                fKeyPressed = true;
                let currentValue = parseFloat(slider.value);
                let newValue = Math.max(trial.slider_min, currentValue - trial.slider_step);
                slider.value = newValue;
                sliderValue = newValue;
                
                if (!sliderInteracted) {
                  sliderInteracted = true;
                  updateStatusMessage(); // Update status when slider is first moved
                }
                
                // Start continuous movement
                if (moveInterval) clearInterval(moveInterval);
                moveInterval = setInterval(() => {
                  if (fKeyPressed) {
                    currentValue = parseFloat(slider.value);
                    newValue = Math.max(trial.slider_min, currentValue - trial.slider_step);
                    slider.value = newValue;
                    sliderValue = newValue;
                  }
                }, trial.keyboard_step_speed);
              }
              return;
            }
            
            if (slider && info.key === trial.right_key) {
              // J key - move right
              if (!jKeyPressed) {
                jKeyPressed = true;
                let currentValue = parseFloat(slider.value);
                let newValue = Math.min(trial.slider_max, currentValue + trial.slider_step);
                slider.value = newValue;
                sliderValue = newValue;
                
                if (!sliderInteracted) {
                  sliderInteracted = true;
                  updateStatusMessage(); // Update status when slider is first moved
                }
                
                // Start continuous movement
                if (moveInterval) clearInterval(moveInterval);
                moveInterval = setInterval(() => {
                  if (jKeyPressed) {
                    currentValue = parseFloat(slider.value);
                    newValue = Math.min(trial.slider_max, currentValue + trial.slider_step);
                    slider.value = newValue;
                    sliderValue = newValue;
                  }
                }, trial.keyboard_step_speed);
              }
              return;
            }
          }

          if (isDemoPage) {
            // If this demo page expects an outcome, wait for F key
            if (shouldShowOutcome && !demoChoiceMade) {
              if (info.key === trial.left_key) {
                demoChoiceMade = true;
                updateStatusMessage(false);
                handleDemoChoice();
                return;
              }
              // Ignore space and all other keys until F is pressed
              return;
            }

            // After F is pressed (or if no outcome required), allow space to advance
            if (info.key === trial.key_forward) {
              // If slider is shown, interaction allowed, and response required, must be moved before advancing
              if (showSlider && allowSliderInteraction && requireSlider && !sliderInteracted) {
                return; // Don't advance until slider is moved
              }
              advance_page();
              return;
            }

            // Ignore F key on pages where show_outcome is false
            return;

          } else {
          // Non-demo pages: check slider requirement before advancing
            if (info.key === trial.key_forward) {
              // If slider is shown, interaction allowed, and response required, must be moved before advancing
              if (showSlider && allowSliderInteraction && requireSlider && !sliderInteracted) {
                return; // Don't advance until slider is moved
              }
              advance_page();
            }
          }
        };

        const advance_page = () => {
          add_current_page_to_view_history();
          current_page++;
          if (current_page >= trial.pages.length) {
            endTrial();
          } else {
            show_current_page();
          }
        };

        const add_current_page_to_view_history = () => {
          const current_time = performance.now();
          view_history.push({
            page_index: current_page,
            viewing_time: current_time - last_page_update_time
          });
          last_page_update_time = current_time;
        };

        const endTrial = () => {
          stopAudio();
          if (keyboard_listener) {
            jsPsych.pluginAPI.cancelKeyboardResponse(keyboard_listener);
          }
          if (moveInterval) {
            clearInterval(moveInterval);
            moveInterval = null;
          }
          if (window._instructionsKeyupCleanup) {
            window._instructionsKeyupCleanup();
            window._instructionsKeyupCleanup = null;
          }
          display_element.innerHTML = '';
          resolve({
            response: JSON.stringify(view_history),
            rt: performance.now() - start_time
          });
        };

        show_current_page();
      });
    }
  }

  CfLearningInstructionsPlugin.info = info;
  return CfLearningInstructionsPlugin;

})(jsPsychModule);