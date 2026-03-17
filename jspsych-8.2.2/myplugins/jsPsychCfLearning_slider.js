var jsPsychCfLearning_slider = (function (jspsych) {
  'use strict';

  var version = "2.0";

  const info = {
    name: "emotion-slider",
    version,
    parameters: {
      /** Block number */      
        block: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Block',
        default: null,
        description: 'Current block number'
      },
      /** Path to the sad face image (displayed on the left side of the slider). */
      sad_face_image: {
        type: jspsych.ParameterType.IMAGE,
        default: null
      },
      /** Path to the happy face image (displayed on the right side of the slider). */
      happy_face_image: {
        type: jspsych.ParameterType.IMAGE,
        default: null
      },
      /** Size of the face images in pixels (width and height, as they should be square). */
      image_size: {
        type: jspsych.ParameterType.INT,
        default: 120
      },
      /** Sets the minimum value of the slider. */
      min: {
        type: jspsych.ParameterType.INT,
        default: 0
      },
      /** Sets the maximum value of the slider. */
      max: {
        type: jspsych.ParameterType.INT,
        default: 100
      },
      /** Sets the starting value of the slider. */
      slider_start: {
        type: jspsych.ParameterType.INT,
        default: 50
      },
      /** Sets the step of the slider. This determines how much the slider moves with each key press. */
      step: {
        type: jspsych.ParameterType.INT,
        default: 1
      },
      /** Labels displayed below the faces (expects exactly 2: [sad label, happy label]). */
      labels: {
        type: jspsych.ParameterType.STRING,
        default: [],
        array: true
      },
      /** Set the width of the slider in pixels. If left null, then the width will be equal to the widest element in the display. */
      slider_width: {
        type: jspsych.ParameterType.INT,
        default: 600
      },
      /** This string can contain HTML markup. Any content here will be displayed above the slider. */
      prompt: {
        type: jspsych.ParameterType.HTML_STRING,
        default: null
      },
      /** How long to show the trial for in milliseconds. If the value is null, then the trial will be shown until the participant makes a response. */
      trial_duration: {
        type: jspsych.ParameterType.INT,
        default: null
      },
      /** If true, the participant must move the slider before they can confirm with space. */
      require_movement: {
        type: jspsych.ParameterType.BOOL,
        default: true
      },
      /** Speed of slider movement per key press in milliseconds. Lower = faster. */
      keyboard_step_speed: {
        type: jspsych.ParameterType.INT,
        default: 50
      },
      /** Background image URL */
      background_image: {
        type: jspsych.ParameterType.STRING,
        default: null
      },
      /** Animal helper image path */
      animal_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Animal helper image',
        default: null,
        description: 'Path to image file for chosen animal helper (displayed in top right)'
      },
      /** Happiness or boredom */
      rating_type: {
        type: jspsych.ParameterType.STRING,
        default: 'happiness',
      },
    },
    data: {
      /** Current block number */
      block: { type: jspsych.ParameterType.INT },     
      /** Type of rating being collected (e.g. 'happiness', 'boredom') */
      rating_type: { type: jspsych.ParameterType.STRING }, 
      /** The numeric value of the slider when confirmed. */
      response: {type: jspsych.ParameterType.INT},
      /** The time in milliseconds for the participant to make a response (press space to confirm). */
      rt: {type: jspsych.ParameterType.INT}
    }
  };

  class HappinessSliderPlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }
    static {
      this.info = info;
    }
    trial(display_element, trial) {
      const all_data = jsPsych.data.get();
      const block_data = all_data.filter({
        task_part: 'learning_trial',
        block: trial.block,
      });
      
      // Inject CSS styles
      const css = `
        <style>
          .happiness-slider-fullscreen {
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
            cursor: none;
            ${trial.background_image ? `background-image: url(${trial.background_image}); background-size: cover; background-position: center; background-repeat: no-repeat;` : ''}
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
            max-width: clamp(80px, ${trial.image_size}px, 300px);
          }
          
          .happiness-slider-track-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding-top: 2vh;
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
            background: #d0d0d0ff;;
            border: 2.7px solid #333;
            border-radius: 10px;
            outline: none;
            position: relative;
            z-index: 3;
            pointer-events: none; 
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
            pointer-events: none; 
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
            pointer-events: none; 
          }
          
          .happiness-slider-input::-moz-range-thumb:hover {
            transform: scale(1.1);
          }
          
          .happiness-instructions {
            font-size: clamp(14px, 1.6vmin, 20px);
            color: #333;
            text-align: center;
            margin-top: 2vh;
          }
          
          /* Responsive adjustments */
          @media (max-width: 768px) {
            .happiness-slider-card {
              padding: 3vh 3vw;
            }
            
            .happiness-slider-main {
              flex-direction: column;
              align-items: center;
              gap: 2vh;
            }
            
            .happiness-slider-main {
              order: 2;
            }
            
            .happiness-face-container:first-child {
              order: 1;
            }
            
            .happiness-slider-track-container {
              order: 2;
              width: 100%;
            }
            
            .happiness-face-container:last-child {
              order: 3;
            }
          }
          
          /* Reduced motion for accessibility */
          @media (prefers-reduced-motion: reduce) {
            .happiness-slider-input::-webkit-slider-thumb:hover,
            .happiness-slider-input::-moz-range-thumb:hover {
              transform: none;
            }
          }
        </style>
      `;

      // Build HTML
      let html = css;
      html += '<div class="happiness-slider-fullscreen">';
      html += '<div class="happiness-slider-card">';

      // Prompt (above everything)
      if (trial.prompt !== null) {
        html += '<div class="happiness-slider-prompt">' + trial.prompt + '</div>';
      }

      // Main container with faces and slider
      html += '<div class="happiness-slider-main">';
      
      // Sad face with label below
      if (trial.sad_face_image !== null) {
        html += '<div class="happiness-face-container">';
        html += '<img src="' + trial.sad_face_image + '" class="happiness-face-img" alt="Sad face">';
        if (trial.labels.length >= 1) {
          html += '<div class="happiness-face-label">' + trial.labels[0] + '</div>';
        }
        html += '</div>';
      }
      
      // Slider track container
      html += '<div class="happiness-slider-track-container">';
      html += '<div class="happiness-slider-track">';
      html += '<div class="happiness-midpoint-line"></div>';
      html += '<input type="range" class="happiness-slider-input" value="' + trial.slider_start + '" min="' + trial.min + '" max="' + trial.max + '" step="' + trial.step + '" id="jspsych-happiness-slider-response">';
      html += '</div>';
      html += '</div>';
      
      // Happy face with label below
      if (trial.happy_face_image !== null) {
        html += '<div class="happiness-face-container">';
        html += '<img src="' + trial.happy_face_image + '" class="happiness-face-img" alt="Happy face">';
        if (trial.labels.length >= 2) {
          html += '<div class="happiness-face-label">' + trial.labels[1] + '</div>';
        }
        html += '</div>';
      }
      
      html += '</div>'; // End happiness-slider-main

      // Keyboard instructions
      html += '<div class="happiness-instructions">';
      html += 'Hold <strong>F</strong> to move left &nbsp;|&nbsp; Hold <strong>J</strong> to move right &nbsp;|&nbsp; Press <strong>SPACE</strong> to continue';
      html += '</div>';

      html += '</div>'; // End happiness-slider-card
      html += '</div>'; // End happiness-slider-fullscreen

      display_element.innerHTML = html;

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
      
      // Get the slider element
      const slider = display_element.querySelector('#jspsych-happiness-slider-response');
      
      // Response tracking
      let response = {
        rt: null,
        response: null
      };
      
      let has_moved = !trial.require_movement;
      let startTime = performance.now();
      
      // Keyboard control variables
      let fKeyPressed = false;
      let jKeyPressed = false;
      let moveInterval = null;

      // Function to move slider left
      const moveLeft = () => {
        let currentValue = parseFloat(slider.value);
        let newValue = Math.max(trial.min, currentValue - trial.step);
        slider.value = newValue;
        if (!has_moved) has_moved = true;
      };

      // Function to move slider right
      const moveRight = () => {
        let currentValue = parseFloat(slider.value);
        let newValue = Math.min(trial.max, currentValue + trial.step);
        slider.value = newValue;
        if (!has_moved) has_moved = true;
      };

      // Function to handle continuous movement
      const startMovement = (direction) => {
        if (moveInterval !== null) {
          clearInterval(moveInterval);
        }
        
        // Move immediately
        if (direction === 'left') {
          moveLeft();
        } else if (direction === 'right') {
          moveRight();
        }
        
        // Then continue moving while key is held
        moveInterval = setInterval(() => {
          if (direction === 'left' && fKeyPressed) {
            moveLeft();
          } else if (direction === 'right' && jKeyPressed) {
            moveRight();
          }
        }, trial.keyboard_step_speed);
      };

      const stopMovement = () => {
        if (moveInterval !== null) {
          clearInterval(moveInterval);
          moveInterval = null;
        }
      };

      // Keyboard event handlers
      const keydownHandler = (e) => {
        const key = e.key.toLowerCase();
        
        if (key === 'f' && !fKeyPressed) {
          fKeyPressed = true;
          startMovement('left');
          e.preventDefault();
        } else if (key === 'j' && !jKeyPressed) {
          jKeyPressed = true;
          startMovement('right');
          e.preventDefault();
        } else if (key === ' ' || key === 'spacebar') {
          // Space to confirm
          if (has_moved) {
            e.preventDefault();
            end_trial();
          }
        }
      };

      const keyupHandler = (e) => {
        const key = e.key.toLowerCase();
        
        if (key === 'f') {
          fKeyPressed = false;
          if (!jKeyPressed) {
            stopMovement();
          }
        } else if (key === 'j') {
          jKeyPressed = false;
          if (!fKeyPressed) {
            stopMovement();
          }
        }
      };

      // Add keyboard listeners
      document.addEventListener('keydown', keydownHandler);
      document.addEventListener('keyup', keyupHandler);

      // End trial function
      const end_trial = () => {
        // Remove keyboard listeners
        document.removeEventListener('keydown', keydownHandler);
        document.removeEventListener('keyup', keyupHandler);
        stopMovement();

        // Record response
        const endTime = performance.now();
        response.rt = Math.round(endTime - startTime);
        response.response = parseFloat(slider.value);

        // Gather trial data
        const data = {
          block: trial.block,
          rt: response.rt,
          response: response.response,
          rating_type: trial.rating_type
        };

        // Clear display
        display_element.innerHTML = '';

        // End trial
        this.jsPsych.finishTrial(data);
      };

      // Handle trial duration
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

    create_simulation_data(trial, simulation_options) {
      const default_data = {
        slider_start: trial.slider_start,
        response: this.jsPsych.randomization.randomInt(trial.min, trial.max),
        rt: this.jsPsych.randomization.sampleExGaussian(500, 50, 1 / 150, true)
      };
      const data = this.jsPsych.pluginAPI.mergeSimulationData(default_data, simulation_options);
      this.jsPsych.pluginAPI.ensureSimulationDataConsistency(trial, data);
      return data;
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
        const el = display_element.querySelector("input[type='range']");
        setTimeout(() => {
          el.valueAsNumber = data.response;
        }, data.rt / 2);
        
        // Simulate space press to confirm
        setTimeout(() => {
          const spaceEvent = new KeyboardEvent('keydown', { key: ' ' });
          document.dispatchEvent(spaceEvent);
        }, data.rt);
      }
    }
  }

  return HappinessSliderPlugin;

})(jsPsychModule);
