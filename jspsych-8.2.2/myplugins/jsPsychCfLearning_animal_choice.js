var jsPsychAnimalChoice = (function (jspsych) {
  'use strict';

  const info = {
    name: "animal-choice",
    version: "1.0.0",
    parameters: {
        /** Block number */      
        block: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Block',
        default: 0,
        description: 'Current block number'
      },
      /** Array of image paths for the three animals (must be exactly 3) */
      stimuli: {
        type: jspsych.ParameterType.IMAGE,
        array: true,
        default: undefined
      },
      /** Array of labels for the three animals (must be exactly 3) */
      labels: {
        type: jspsych.ParameterType.STRING,
        array: true,
        default: ['Option 1', 'Option 2', 'Option 3']
      },
      /** Instruction text to display above the animal options */
      prompt: {
        type: jspsych.ParameterType.HTML_STRING,
        default: '<p>Which animal would you like to help today?</p><p>Press <strong>1</strong>, <strong>2</strong>, or <strong>3</strong> to select an animal, then press <strong>SPACE</strong> to confirm.</p>'
      },
      /** Height of each animal image in pixels */
      stimulus_height: {
        type: jspsych.ParameterType.INT,
        default: 200
      },
      /** Width of each animal image in pixels */
      stimulus_width: {
        type: jspsych.ParameterType.INT,
        default: 200
      },
      /** Maintain aspect ratio when resizing images */
      maintain_aspect_ratio: {
        type: jspsych.ParameterType.BOOL,
        default: true
      },
      /** How long to wait for selection before ending trial (null = wait indefinitely) */
      trial_duration: {
        type: jspsych.ParameterType.INT,
        default: null
      },
      /** Require confirmation with space bar before ending trial */
      require_confirmation: {
        type: jspsych.ParameterType.BOOL,
        default: true
      },

      /** Background image URL */
      background_image: {
        type: jspsych.ParameterType.STRING,
        default: null
      },
      /** Audio file to play */
      audio: {
        type: jspsych.ParameterType.AUDIO,
        default: null,
        description: 'Audio file to play during animal choice'
      },
      /** Wait for audio to finish before allowing selection */
      wait_for_audio: {
        type: jspsych.ParameterType.BOOL,
        default: true,
        description: 'If true, user must wait for audio to finish before making a selection.'
      },
      /** Message displayed while audio is playing */
      audio_playing_message: {
        type: jspsych.ParameterType.HTML_STRING,
        default: '<i>Please wait...</i>',
        description: 'Message displayed while audio is playing and user cannot select.'
      },
      /** Message displayed when choice needs to be made */
      choice_prompt_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Choice prompt message',
        default: '<i>Make your choice now!</i>',
        description: 'Message displayed when audio finishes and user should make a choice.'
      },
      /** Message displayed when confirmation is needed */
      confirm_prompt_message: {
        type: jspsych.ParameterType.HTML_STRING,
        pretty_name: 'Confirm prompt message',
        default: '<i>Press SPACE to confirm your choice.</i>',
        description: 'Message displayed after user selects an option.'
      },
    },
    data: {
      block: { type: jspsych.ParameterType.INT },   
      response: {type: jspsych.ParameterType.STRING},
      rt: {type: jspsych.ParameterType.INT}
    }
  };

  class AnimalChoicePlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    static {
      this.info = info;
    }

    trial(display_element, trial) {
      // Validate that we have exactly 3 stimuli
      if (!trial.stimuli || trial.stimuli.length !== 3) {
        console.error('Animal choice plugin requires exactly 3 stimuli');
        this.jsPsych.finishTrial({});
        return;
      }

      // Inject CSS for the plugin
      const css = `
        <style>
          .animal-choice-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            padding: 2vh 2vw;
            ${trial.background_image ? `background-image: url(${trial.background_image}); background-size: cover; background-position: center; background-repeat: no-repeat;` : ''}
          }
          
          .animal-choice-prompt {
            font-size: clamp(16px, 2vmin, 28px);
            text-align: center;
            color: #8B4513;
            background: white;
            padding: 2vh 3vw;
            border-radius: 1.5vh;
            border: 0.3vmin solid #8B4513;
            box-shadow: 0 0.5vh 1vh rgba(0, 0, 0, 0.1);
            max-width: 85vw;
            margin-bottom: 4vh;
          }
          
          .animal-choice-options {
            display: flex;
            justify-content: center;
            align-items: flex-start;
            gap: clamp(20px, 4vw, 60px);
            margin-bottom: 2vh;
            flex-wrap: wrap;
            max-width: 90vw;
          }
          
          .animal-option {
            display: flex;
            flex-direction: column;
            align-items: center;
            cursor: pointer;
            transition: transform 0.3s ease;
            flex-shrink: 0;
          }
          
          .animal-option:hover {
            transform: translateY(-0.5vh);
          }
          
          .animal-image-wrapper {
            position: relative;
            border: 0.3vmin solid transparent;
            border-radius: 1.2vmin;
            padding: 0.8vmin;
            background: #f5f5f5;
            transition: all 0.3s ease;
          }
          
          .animal-option.selected .animal-image-wrapper {
            border-color: #4CAF50;
            background: #e8f5e9;
            transform: scale(1.15);
            animation: float 2s ease-in-out infinite;
          }
          
          @keyframes float {
            0%, 100% {
              transform: scale(1.15) translateY(0);
            }
            50% {
              transform: scale(1.15) translateY(-1vh);
            }
          }
          
          .animal-image {
            display: block;
            border-radius: 1vmin;
            width: clamp(120px, 14vw, 220px);
            height: clamp(120px, 14vw, 220px);
            object-fit: cover;
          }
          
          .animal-label {
            margin-top: 2vh;
            font-size: clamp(14px, 1.8vmin, 22px);
            font-weight: bold;
            color: #FFFFFF;
            text-align: center;
            max-width: clamp(120px, 14vw, 220px);
          }
          
          .animal-option.selected .animal-label {
            color: #FFFFFF;
          }
          
          .animal-number {
            position: absolute;
            top: -1.2vmin;
            left: -1.2vmin;
            background: #2196F3;
            color: white;
            width: clamp(28px, 3vmin, 40px);
            height: clamp(28px, 3vmin, 40px);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: clamp(12px, 1.8vmin, 20px);
            font-weight: bold;
            box-shadow: 0 0.3vh 0.5vh rgba(0,0,0,0.3);
          }
          
          .animal-option.selected .animal-number {
            background: #4CAF50;
            animation: pulse 1s ease-in-out infinite;
          }
          
          @keyframes pulse {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.1);
            }
          }
          
          .confirmation-message {
            font-size: clamp(12px, 1.6vmin, 18px);
            color: #FFFFFF;
            margin-top: 2vh;
            opacity: 0;
            transition: opacity 0.3s ease;
            text-align: center;
            max-width: 90vw;
          }
          
          .confirmation-message.visible {
            opacity: 1;
          }
          
          .status-message {
            font-size: clamp(12px, 1.5vmin, 18px);
            text-align: center;
            margin-top: 1vh;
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

          /* Media query for very small screens */
          @media (max-height: 600px) or (max-width: 768px) {
            .animal-choice-prompt {
              font-size: clamp(14px, 2vmin, 20px);
              padding: 1.5vh 2.5vw;
              margin-bottom: 2vh;
            }
            
            .animal-image {
              width: clamp(100px, 12vw, 180px);
              height: clamp(100px, 12vw, 180px);
            }
            
            .animal-label {
              margin-top: 1.5vh;
              max-width: clamp(100px, 12vw, 180px);
            }
            
            .animal-option.selected .animal-image-wrapper {
              transform: scale(1.1);
            }
            
            @keyframes float {
              0%, 100% {
                transform: scale(1.1) translateY(0);
              }
              50% {
                transform: scale(1.1) translateY(-0.5vh);
              }
            }
          }
        </style>
      `;

      // Build HTML
      let html = css;
      html += '<div class="animal-choice-container">';
      html += '<div class="animal-choice-prompt">' + trial.prompt + '<div class="status-message" id="status-message"></div></div>';
      html += '<div class="animal-choice-options">';
    

      // Create three animal options
      for (let i = 0; i < 3; i++) {
        html += `
          <div class="animal-option" data-choice="${i}">
            <div class="animal-image-wrapper">
              <div class="animal-number">${i + 1}</div>
              <img src="${trial.stimuli[i]}" 
                   class="animal-image" 
                   id="animal-image-${i}">
            </div>
            <div class="animal-label">${trial.labels[i]}</div>
          </div>
        `;
      }

      html += '</div>'; // close animal-choice-options
      html += '</div>'; // close animal-choice-container

      display_element.innerHTML = html;

      // Track response data
      let selected_animal = null;
      let confirmed = false;
      const start_time = performance.now();
      let currentPlayer = null;
      let audioIsPlaying = false;

      // Function to stop audio
      const stopAudio = () => {
        if (currentPlayer) {
          try { currentPlayer.stop(); } catch (e) { }
          currentPlayer = null;
        }
        audioIsPlaying = false;
      };

      // Function to update status message
      const updateStatusMessage = () => {
        const statusEl = display_element.querySelector('#status-message');
        if (!statusEl) return;

        if (trial.wait_for_audio && audioIsPlaying) {
          statusEl.className = 'status-message listening';
          statusEl.innerHTML = trial.audio_playing_message || '';
        } else if (selected_animal == null && trial.require_confirmation) {
          statusEl.className = 'status-message choice';
          statusEl.innerHTML = trial.choice_prompt_message || '';
        } else if (selected_animal != null && trial.require_confirmation && !confirmed) {
          statusEl.className = 'status-message confirm';
          statusEl.innerHTML = trial.confirm_prompt_message || '';
        }
      };

      // Function to play audio
      const playAudio = async () => {
        if (!trial.audio) {
          console.log('No audio specified');
          updateStatusMessage();
          return Promise.resolve();
        }

        stopAudio();
        
        return new Promise(async (resolveAudio) => {
          try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
              const audioContext = this.jsPsych.pluginAPI.audioContext();
              if (audioContext && audioContext.state === 'suspended') {
                console.log('Resuming audio context...');
                await audioContext.resume();
                console.log('Audio context resumed');
              }
            }

            const audioElement = new Audio(trial.audio);
            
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
              updateStatusMessage();
              resolveAudio();
            };
            
            const onError = (e) => {
              console.error('Audio error:', e);
              audioIsPlaying = false;
              audioElement.removeEventListener('ended', onEnded);
              audioElement.removeEventListener('error', onError);
              updateStatusMessage();
              resolveAudio();
            };
            
            // Add timeout fallback
            const timeout = setTimeout(() => {
              console.warn('Audio timeout after 17s');
              audioIsPlaying = false;
              updateStatusMessage();
              resolveAudio();
            }, 17000);
            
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
            updateStatusMessage();
            
            // Play the audio
            audioElement.play()
              .then(() => {
              })
              .catch(err => {
                console.error('Play failed:', err);
                clearTimeout(timeout);
                audioIsPlaying = false;
                updateStatusMessage();
                resolveAudio();
              });
              
          } catch (e) {
            console.error('Fatal error in playAudio:', e);
            audioIsPlaying = false;
            updateStatusMessage();
            resolveAudio();
          }
        });
      };

      // Function to update selection
      const updateSelection = (choice) => {
        // Don't allow selection if audio is playing and wait_for_audio is true
        if (trial.wait_for_audio && audioIsPlaying) {
          return;
        }
        // Remove previous selection
        const allOptions = display_element.querySelectorAll('.animal-option');
        allOptions.forEach(opt => opt.classList.remove('selected'));

        // Add selection to chosen animal
        const selectedOption = display_element.querySelector(`[data-choice="${choice}"]`);
        if (selectedOption) {
          selectedOption.classList.add('selected');
          selected_animal = choice;

          // Update status message
          updateStatusMessage();
        }
      };

      // Function to end trial
      const end_trial = () => {
        // Stop audio
        stopAudio();
        
        // Kill keyboard listener
        if (typeof keyboardListener !== 'undefined') {
          this.jsPsych.pluginAPI.cancelKeyboardResponse(keyboardListener);
        }

        // Gather trial data
        const trial_data = {
          response: trial.labels[selected_animal],
          rt: performance.now() - start_time,
        };

        // Store selected animal globally for access throughout experiment
        window.selectedAnimal = {
          choice: selected_animal,
          label: trial.labels[selected_animal],
          stimulus: trial.stimuli[selected_animal]
        };

        // Clear display
        display_element.innerHTML = '';

        // End trial
        this.jsPsych.finishTrial(trial_data);
      };

      // Keyboard response function
      const after_response = (info) => {
        // CRITICAL FIX: Block ALL keys FIRST before any other processing
        if (trial.wait_for_audio && audioIsPlaying) {
          console.log('Audio playing - blocking key:', info.key);
          return; // Stop here - don't process anything else
        }

        const key = info.key.toLowerCase();

        // Handle selection keys (1, 2, 3)
        if (key === '1') {
          updateSelection(0);
        } else if (key === '2') {
          updateSelection(1);
        } else if (key === '3') {
          updateSelection(2);
        } 
        // Handle confirmation (space)
        else if (key === ' ' || key === 'spacebar') {
          if (selected_animal !== null && !confirmed) {
            if (trial.require_confirmation) {
              confirmed = true;
              end_trial();
            }
          }
        }

        // If confirmation not required, end trial immediately after selection
        if (!trial.require_confirmation && selected_animal !== null && !confirmed) {
          confirmed = true;
          end_trial();
        }
      };

      // Set up keyboard listener
      var keyboardListener = this.jsPsych.pluginAPI.getKeyboardResponse({
        callback_function: after_response,
        valid_responses: ['1', '2', '3', ' ', 'spacebar'],
        rt_method: 'performance',
        persist: true,
        allow_held_key: false
      });

      // Play audio and update status
      playAudio().then(() => {
        updateStatusMessage();
      });

      // End trial if trial_duration is set
      if (trial.trial_duration !== null) {
        this.jsPsych.pluginAPI.setTimeout(() => {
          end_trial();
        }, trial.trial_duration);
      }
    }

    simulate(trial, simulation_mode, simulation_options, load_callback) {
      if (simulation_mode == "data-only") {
        load_callback();
        this.simulate_data_only(trial, simulation_options);
      }
      if (simulation_mode == "visual") {
        this.simulate_visual(trial, simulation_options, load_callback);
      }
    }

    simulate_data_only(trial, simulation_options) {
      const data = this.create_simulation_data(trial, simulation_options);
      this.jsPsych.finishTrial(data);
    }

    simulate_visual(trial, simulation_options, load_callback) {
      const data = this.create_simulation_data(trial, simulation_options);
      const display_element = this.jsPsych.getDisplayElement();
      this.trial(display_element, trial);
      load_callback();

      if (data.rt !== null) {
        // Simulate selection
        const selectionKey = (data.animal_choice + 1).toString();
        this.jsPsych.pluginAPI.pressKey(selectionKey);
        
        // Simulate confirmation if required
        if (trial.require_confirmation) {
          this.jsPsych.pluginAPI.pressKey(' ', data.rt);
        }
      }
    }

    create_simulation_data(trial, simulation_options) {
      const default_data = {
        animal_choice: this.jsPsych.randomization.randomInt(0, 2),
        rt: null
      };

      const data = this.jsPsych.pluginAPI.mergeSimulationData(default_data, simulation_options);
      this.jsPsych.pluginAPI.ensureSimulationDataConsistency(trial, data);
      return data;
    }
  }

  return AnimalChoicePlugin;

})(jsPsychModule);