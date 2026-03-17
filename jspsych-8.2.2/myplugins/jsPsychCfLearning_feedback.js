var jsPsychBlockFeedback = (function (jspsych) {
  'use strict';

  const info = {
    name: 'block-feedback',
    version: "1.0",
    parameters: {
      block_num: {
        type: jspsych.ParameterType.INT,
        description: 'Block number to show feedback for'
      },
      outcome_type: {
        type: jspsych.ParameterType.STRING,
        description: 'What outcome is showing'
      },
      sack_closed_image: {
        type: jspsych.ParameterType.IMAGE,
        default: null,
        description: 'Path to closed sack image'
      },
      sack_open_image: {
        type: jspsych.ParameterType.IMAGE,
        default: null,
        description: 'Path to open sack image'
      },
      background_image: {
        type: jspsych.ParameterType.IMAGE,
        default: null,
        description: 'Path to background image for feedback pages'
      },
      pages_text: {
        type: jspsych.ParameterType.HTML_STRING,
        default: [],
        array: true,
        description: 'Array of text/HTML content to display on each page (before the sack/points)'
      },
      audio: {
        type: jspsych.ParameterType.AUDIO,
        default: [],
        description: 'Array of audio files for each page'
      },
      wait_for_audio: {
        type: jspsych.ParameterType.BOOL,
        default: true,
        description: 'If true, user must wait for audio to finish before advancing to next page.'
      },
      audio_playing_message: {
        type: jspsych.ParameterType.HTML_STRING,
        default: '<i>Please wait...</i>',
        description: 'Message displayed while audio is playing and user cannot advance.'
      },
      continue_message: {
        type: jspsych.ParameterType.HTML_STRING,
        default: '<i>Press <b>SPACE</b> to continue</i>',
        description: 'Message displayed when user can advance to next page.'
      },
      key_forward: {
        type: jspsych.ParameterType.KEY,
        default: ' ',
        description: 'Key to advance to next page'
      },
      show_page_number: {
        type: jspsych.ParameterType.BOOL,
        default: false,
        description: 'Show page numbers'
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
      total_points: { type: jspsych.ParameterType.INT },
      rt: { type: jspsych.ParameterType.INT }
    }
  };

  class BlockFeedbackPlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      const jsPsych = this.jsPsych;
      return new Promise((resolve) => {
        // Calculate points from this block
        const all_data = jsPsych.data.get();
        const block_data = all_data.filter({
          block: trial.block_num,
        });

        const total_points = block_data.select('outcome_chosen').sum();

        // Store globally
        if (!window.BLOCK_SCORES) {
          window.BLOCK_SCORES = {};
        }

        window.BLOCK_SCORES[trial.block_num] = {
          actual: total_points
        };

        // Plugin state
        let current_page = 0;
        const start_time = performance.now();
        let current_audio = null;
        let audioIsPlaying = false;

        // Create pages content
        const pages = [
          // Page 1: Closed sack
          this.createPage1(trial, total_points),
          // Page 2: Open sack with points
          this.createPage2(trial, total_points)
        ];

        // Audio handling
        const stopAudio = () => {
          if (current_audio) {
            current_audio.pause();
            current_audio.currentTime = 0;
            current_audio = null;
          }
        };

        const playAudioForPage = async (page_index) => {
          stopAudio();
          
          if (!trial.audio || !trial.audio[page_index]) {
            audioIsPlaying = false;
            updateStatusMessage();
            return;
          }

          audioIsPlaying = true;
          updateStatusMessage();

          return new Promise((resolveAudio) => {
            const audio = new Audio(trial.audio[page_index]);
            current_audio = audio;
            
            audio.addEventListener('ended', () => {
              audioIsPlaying = false;
              updateStatusMessage();
              resolveAudio();
            });
            
            audio.addEventListener('error', () => {
              console.error('Audio failed to load:', trial.audio[page_index]);
              audioIsPlaying = false;
              updateStatusMessage();
              resolveAudio();
            });
            
            audio.play().catch(err => {
              console.error('Audio playback failed:', err);
              audioIsPlaying = false;
              updateStatusMessage();
              resolveAudio();
            });
          });
        };

        const updateStatusMessage = () => {
          const statusElement = display_element.querySelector('.status-message');
          if (!statusElement) return;

          if (trial.wait_for_audio && audioIsPlaying) {
            statusElement.innerHTML = trial.audio_playing_message;
            statusElement.className = 'status-message listening';
          } else {
            statusElement.innerHTML = trial.continue_message;
            statusElement.className = 'status-message ready';
          }
        };

        // Keyboard response handler
        const after_response = (info) => {
          // If wait_for_audio is true, don't allow advancing while audio plays
          if (trial.wait_for_audio && audioIsPlaying) return;

          if (info.key === trial.key_forward) {
            next_page();
          }
        };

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

        // Navigation functions
        const show_current_page = async () => {
          display_element.innerHTML = this.createPageHTML(
            pages[current_page],
            current_page,
            pages.length,
            trial
          );
          
          updateStatusMessage();
          addAnimalHelper();
          await playAudioForPage(current_page);
        };

        const next_page = () => {
          stopAudio();
          
          if (current_page < pages.length - 1) {
            current_page++;
            show_current_page();
          } else {
            end_trial();
          }
        };

        const end_trial = () => {
          stopAudio();
          jsPsych.pluginAPI.cancelKeyboardResponse(keyboard_listener);
          
          display_element.innerHTML = '';
          
          resolve({
            block: trial.block_num,
            total_points: total_points,
            rt: performance.now() - start_time
          });
        };

        // Keyboard navigation
        const keyboard_listener = jsPsych.pluginAPI.getKeyboardResponse({
          callback_function: after_response,
          valid_responses: [trial.key_forward],
          rt_method: 'performance',
          persist: true,
          allow_held_key: false
        });

        // Start
        show_current_page();
      });
    };
    
    createPage1(trial, points) {
      const sack_img = trial.sack_closed_image 
        ? `<img src="${trial.sack_closed_image}" alt="Closed sack" style="max-width: min(200px, 40vw); height: auto; margin: 1.5vh auto; display: block;">` 
        : `<div style="width: min(200px, 40vw); height: min(200px, 40vw); margin: 1.5vh auto; background: #8B4513; border-radius: 50% 50% 10% 10%; position: relative; display: flex; align-items: center; justify-content: center;">
           </div>`;

      // Get custom text for this page or use default
      const custom_text = trial.pages_text[0] || '';

      return `
        <div style="width: 100%;">
          ${custom_text ? `<div class="page-text">${custom_text}</div>` : ''}
          ${sack_img}
        </div>
      `;
    }

    createPage2(trial, points) {
      const sack_img = trial.sack_open_image 
        ? `<img src="${trial.sack_open_image}" alt="Open sack" style="max-width: min(200px, 40vw); height: auto; margin: 1.5vh auto; display: block; animation: sackOpen 0.5s ease-out;">` 
        : `<div style="width: min(200px, 40vw); height: min(200px, 40vw); margin: 1.5vh auto; background: #A0522D; border-radius: 50% 10% 10% 10%; position: relative; display: flex; align-items: center; justify-content: center; animation: sackOpen 0.5s ease-out;">
           </div>`;

      // Get custom text for this page or use default
      const custom_text = trial.pages_text[1] || '';
      const outcome_type = trial.outcome_type || '';

      return `
        <style>
          @keyframes sackOpen {
            0% { transform: scale(1) rotate(0deg); }
            50% { transform: scale(1.1) rotate(-5deg); }
            100% { transform: scale(1) rotate(0deg); }
          }
          @keyframes pointsReveal {
            0% { opacity: 0; transform: translateY(20px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .points-display {
            animation: pointsReveal 0.8s ease-out 0.5s both;
          }
        </style>
        <div style="width: 100%;">
          ${custom_text ? `<div class="page-text">${custom_text}</div>` : ''}
          ${sack_img}
          <div class="points-display">
            <p style="font-size: clamp(36px, 6vmin, 56px); color: #4CAF50; font-weight: bold; margin: 0.5vh 0;">
              ${points}
            </p>
            <p style="font-size: clamp(16px, 2.5vmin, 20px); color: #5d4037; margin: 0.5vh 0;">
              ${outcome_type}
            </p>
            <p style="font-size: clamp(13px, 1.8vmin, 16px); color: #5d4037; margin-top: 1.5vh;">
              Nice work helping your animal collect food!
            </p>
          </div>
        </div>
      `;
    }

    createPageHTML(content, page_num, total_pages, trial) {
      const is_last_page = page_num === total_pages - 1;
      const is_first_page = page_num === 0;

      const page_number_html = trial.show_page_number 
        ? `<div style="text-align: center; margin-top: 1vh; color: #999; font-size: clamp(10px, 1.2vmin, 14px);">
             Page ${page_num + 1} of ${total_pages}
           </div>`
        : '';

      return `
        <style>
          .instructions-container {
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
            ${trial.background_image ? `background-image: url(${trial.background_image}); background-size: cover; background-position: center; background-repeat: no-repeat;` : 'background-color: #f0f0f0;'}
          }
          
          .instructions-wrapper {
            width: 90vw;
            max-width: 600px;
            max-height: 85vh;
            display: flex;
            flex-direction: column;
          }
          
          .instructions {
            font-size: clamp(14px, 2vmin, 20px);
            text-align: center;
            color: #5d4037;
            background: rgba(255, 255, 255, 0.95);
            padding: 2.5vh 3vw;
            border-radius: 15px;
            border: 3px solid #8d6e63;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            overflow-y: auto;
          }
          
          .instructions p {
            margin: 0.5vh 0;
            line-height: 1.4;
          }
          
          .page-text {
            font-size: clamp(14px, 2vmin, 20px);
            color: #5d4037;
            line-height: 1.4;
            margin-bottom: 1.5vh;
          }
          x
          .status-message {
            margin-top: 1.5vh;
            font-size: clamp(11px, 1.4vmin, 16px);
            text-align: center;
            transition: opacity 0.3s ease;
          }
          
          .status-message.listening { color: #FF0000; }
          .status-message.ready { color: #2e7d32; }
        </style>
        <div class="instructions-container">
          <div class="instructions-wrapper">
            <div class="instructions">
              ${content}
              <div class="status-message" id="status-message"></div>
            </div>
            </div>
            ${page_number_html}
          </div>
        </div>
      `;
    }

    stopAudio() {
      if (this.current_audio) {
        this.current_audio.pause();
        this.current_audio.currentTime = 0;
        this.current_audio = null;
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
      // Calculate simulated points
      const simulated_points = Math.floor(Math.random() * 100);
      
      const default_data = {
        block: trial.block_num,
        total_points: simulated_points,
        rt: this.jsPsych.randomization.sampleExGaussian(5000, 1000, 1/1000, true)
      };

      return this.jsPsych.pluginAPI.mergeSimulationData(default_data, simulation_options);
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

      // Simulate keyboard navigation
      const pages = 2;
      const press_delay = data.rt / pages;
      
      // Simulate arrow key presses to advance through pages
      setTimeout(() => {
        this.jsPsych.pluginAPI.pressKey(trial.key_forward, press_delay);
      }, press_delay);
      
      if (pages > 1) {
        setTimeout(() => {
          this.jsPsych.pluginAPI.pressKey(trial.key_forward, press_delay);
        }, press_delay * 2);
      }
    }
  }

  BlockFeedbackPlugin.info = info;

  return BlockFeedbackPlugin;

})(jsPsychModule);
