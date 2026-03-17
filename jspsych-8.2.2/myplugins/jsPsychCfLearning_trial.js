var jsPsychCfLearning_trial = (function (jspsych) {
  'use strict';

  const info = {
    name: 'cf-learning',
    version: '1.0.0',
    parameters: {
      /** Image file for left location stimulus */
      stimulus_left: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Left stimulus',
        default: null,
        description: 'Image file for left location (tree/leaf pile/bush)'
      },
      /** Image file for right location stimulus */
      stimulus_right: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Right stimulus',
        default: null,
        description: 'Image file for right location (tree/leaf pile/bush)'
      },
      /** Stimulus ID for left location */
      stim_left_id: {
        type: jspsych.ParameterType.STRING,
        pretty_name: 'Left stimulus ID',
        default: null,
        description: 'Identifier for left stimulus'
      },
      /** Stimulus ID for right location */
      stim_right_id: {
        type: jspsych.ParameterType.STRING,
        pretty_name: 'Right stimulus ID',
        default: null,
        description: 'Identifier for right stimulus'
      },
      /** Stimulus number for left location */
      stim_left_num: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Left stimulus number',
        default: null,
        description: 'Numeric ID for left stimulus (1-6)'
      },
      /** Stimulus number for right location */
      stim_right_num: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Right stimulus number',
        default: null,
        description: 'Numeric ID for right stimulus (1-6)'
      },
      /** Gaussian parameters object */
      gaussian_params: {
        type: jspsych.ParameterType.OBJECT,
        pretty_name: 'Gaussian parameters',
        default: null,
        description: 'Object containing mean, sd, min, max for each stimulus'
      },
      /** Fixed outcomes for practice trials */
      fixed_outcomes: {
        type: jspsych.ParameterType.OBJECT,
        pretty_name: 'Fixed outcomes',
        default: null,
        description: 'Fixed outcomes for practice trials (optional)'
      },
      /** Block number */
      block: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Block',
        default: 1,
        description: 'Current block number'
      },
      /** Block type determines outcome visual */
      block_type: {
        type: jspsych.ParameterType.STRING,
        pretty_name: 'Block type',
        default: 'tree',
        description: 'Type of location: tree, bush, or leaf'
      },
      /** Background image path for this block */
      background_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Background image',
        default: null,
        description: 'Path to background image for this block/trial'
      },
      /** Outcome image path */
      outcome_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Outcome image',
        default: null,
        description: 'Path to image file for outcome display (acorn/berry/nut)'
      },
      /** Animal helper image path */
      animal_image: {
        type: jspsych.ParameterType.IMAGE,
        pretty_name: 'Animal helper image',
        default: null,
        description: 'Path to image file for chosen animal helper (displayed in top right)'
      },
      /** Trial number within block */
      trial_num: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Trial number',
        default: 1,
        description: 'Trial number within the current block'
      },
      /** Key for left response */
      left_key: {
        type: jspsych.ParameterType.KEY,
        pretty_name: 'Left key',
        default: 'f',
        description: 'Key to select left location'
      },
      /** Key for right response */
      right_key: {
        type: jspsych.ParameterType.KEY,
        pretty_name: 'Right key',
        default: 'j',
        description: 'Key to select right location'
      },
      /** Duration of fixation cross */
      fixation_duration: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Fixation duration',
        default: 500,
        description: 'Duration to display fixation cross (ms)'
      },
      /** Time allowed for choice */
      choice_duration: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Choice duration',
        default: 10000,
        description: 'Maximum time for participant to make choice (ms)'
      },
      /** Duration to display outcomes */
      outcome_duration: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'Outcome duration',
        default: 3000,
        description: 'Duration to display outcomes (ms)'
      },
      /** Inter-trial interval */
      iti_duration: {
        type: jspsych.ParameterType.INT,
        pretty_name: 'ITI duration',
        default: 500,
        description: 'Inter-trial interval duration (ms)'
      }
    },
    data: {
      block: { type: jspsych.ParameterType.INT },
      trial_num: { type: jspsych.ParameterType.INT },
      response: { type: jspsych.ParameterType.STRING },
      rt: { type: jspsych.ParameterType.INT },
      stim_left_num: { type: jspsych.ParameterType.INT },
      stim_right_num: { type: jspsych.ParameterType.INT },
      stim_chosen_num: { type: jspsych.ParameterType.INT },
      stim_unchosen_num: { type: jspsych.ParameterType.INT },
      mean_chosen: { type: jspsych.ParameterType.FLOAT },
      mean_unchosen: { type: jspsych.ParameterType.FLOAT },
      outcome_chosen: { type: jspsych.ParameterType.FLOAT },
      outcome_unchosen: { type: jspsych.ParameterType.FLOAT }
    }
  };

  /**
   * **cf-learning-trial**
   * 
   * Plugin to run a single trial of the cf learning task
   *
   * @author Karen Chen
   */
  class CfLearning_trial_Plugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      
      /* Helper functions */
      // Set background image for this block
      const setBackgroundImage = () => {
        const targetElement = document.getElementById('jspsych-target');
        if (targetElement && trial.background_image) {
          targetElement.style.backgroundImage = `url('${trial.background_image}')`;
        }
      };

      // Add animal helper to display (persistent across phases)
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

      // Sample from Gaussian distribution
      const sampleGaussian = (mean, sd, min = 0, max = 100) => {
        let sample;
        do {
          sample = this.jsPsych.randomization.sampleNormal(mean, sd);
          sample = Math.round(sample);
        } while (sample < min || sample > max);
        return sample;
      };

      // Generate outcome visuals based on block type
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
      
      var keyboardListener;

      // Store trial data
      var trial_data = {
        block: trial.block,
        trial_num: trial.trial_num,
        response: null,
        stim_left_num: trial.stim_left_num,
        stim_right_num: trial.stim_right_num,
        stim_chosen_num: null,
        stim_unchosen_num: null,
        mean_chosen: null,
        mean_unchosen: null,
        outcome_chosen: null,
        outcome_unchosen: null,
        rt: null,
      };

      /* Phase 1: Fixation */
      const show_fixation = () => {
        setBackgroundImage();

        display_element.innerHTML = '<div class="cf-fixation">+</div>';
        addAnimalHelper();
        this.jsPsych.pluginAPI.setTimeout(show_choice, trial.fixation_duration);
      };

      /* Phase 2: Choice display */
      const show_choice = () => {
        setBackgroundImage();

        let html = `
          <div class="cf-outcome-container cf-phase-choice" id="cf-container">
            <div class="cf-outcome-column">
              <div class="cf-stimulus-square" id="stim-square-left">
                <img src="${trial.stimulus_left}" class="cf-location-img" alt="left location">
              </div>
              <div class="cf-outcome-rectangle" id="outcome-rect-left"></div>
            </div>

            <div class="cf-outcome-column">
              <div class="cf-stimulus-square" id="stim-square-right">
                <img src="${trial.stimulus_right}" class="cf-location-img" alt="right location">
              </div>
              <div class="cf-outcome-rectangle" id="outcome-rect-right"></div>
            </div>
          </div>
        `;

        display_element.innerHTML = html;
        addAnimalHelper();

        keyboardListener = this.jsPsych.pluginAPI.getKeyboardResponse({
          callback_function: after_response,
          valid_responses: [trial.left_key, trial.right_key],
          rt_method: 'performance',
          persist: false,
          allow_held_key: false
        });

        if (trial.choice_duration !== null) {
          this.jsPsych.pluginAPI.setTimeout(() => {
            if (trial_data.response === null) {
              this.jsPsych.pluginAPI.cancelKeyboardResponse(keyboardListener);
              handle_missed_response();
            }
          }, trial.choice_duration);
        }
      };

      /* Handle response */
      const after_response = (info) => {
        setBackgroundImage();
        var choice = (info.key.toLowerCase() === trial.left_key.toLowerCase()) ? 'left' : 'right';
        var chosen_stim_num = (choice === 'left') ? trial.stim_left_num : trial.stim_right_num;
        var unchosen_stim_num = (choice === 'left') ? trial.stim_right_num : trial.stim_left_num;
        var chosen_stim_id = (choice === 'left') ? trial.stim_left_id : trial.stim_right_id;
        var unchosen_stim_id = (choice === 'left') ? trial.stim_right_id : trial.stim_left_id;
        
        trial_data.response = choice;
        trial_data.rt = info.rt;
        trial_data.stim_chosen_num = chosen_stim_num;
        trial_data.stim_unchosen_num = unchosen_stim_num;

        // Check if using fixed outcomes 
        if (trial.fixed_outcomes) {
          trial_data.outcome_chosen = trial.fixed_outcomes[chosen_stim_id];
          trial_data.outcome_unchosen = trial.fixed_outcomes[unchosen_stim_id];
          trial_data.mean_chosen = trial.fixed_outcomes[chosen_stim_id];
          trial_data.mean_unchosen = trial.fixed_outcomes[unchosen_stim_id];
        } else {
          // Sample from Gaussian distributions
          var params_chosen = trial.gaussian_params[chosen_stim_num];
          var params_unchosen = trial.gaussian_params[unchosen_stim_num];
          
          trial_data.outcome_chosen = sampleGaussian(
            params_chosen.mean,
            params_chosen.sd,
            params_chosen.min,
            params_chosen.max
          );
          trial_data.outcome_unchosen = sampleGaussian(
            params_unchosen.mean,
            params_unchosen.sd,
            params_unchosen.min,
            params_unchosen.max
          );
          trial_data.mean_chosen = params_chosen.mean;
          trial_data.mean_unchosen = params_unchosen.mean;
        }

        show_chosen_outcome();
      };

      /* Phase 3: Outcome display */

      /* 3a) Real feedback */
      const show_chosen_outcome = () => {
        setBackgroundImage();

        const chosen_side = trial_data.response;        
        const unchosen_side = (chosen_side === "left") ? "right" : "left";

        const chosenStimSquare = document.getElementById(`stim-square-${chosen_side}`);
        const unchosenStimSquare = document.getElementById(`stim-square-${unchosen_side}`);
        const chosenOutcomeRect = document.getElementById(`outcome-rect-${chosen_side}`);

        const container = document.getElementById("cf-container");
        if (container) container.classList.remove("cf-phase-choice");
        if (chosenStimSquare) chosenStimSquare.classList.add("chosen-outcome");
        if (unchosenStimSquare) unchosenStimSquare.classList.add("unchosen-dim"); 
        if (chosenOutcomeRect) {
          chosenOutcomeRect.classList.add("chosen-outcome");
          chosenOutcomeRect.innerHTML = `
            <div class="cf-outcome-value">${trial_data.outcome_chosen}</div>
            <div class="cf-acorns">${generateOutcomes(trial_data.outcome_chosen, trial.outcome_image)}</div>
          `;
        }

        addAnimalHelper();

        // Wait, then show counterfactual outcome 
        this.jsPsych.pluginAPI.setTimeout(show_counterfactual_outcome, trial.outcome_duration);
      };

      /* 3b) CF feedback */    
      const show_counterfactual_outcome = () => {
        setBackgroundImage();
        const chosen_side = trial_data.response;
        const left_is_chosen = (chosen_side === 'left');
        const unchosenSide = left_is_chosen ? 'right' : 'left';
        const unchosenStimSquare = document.getElementById(`stim-square-${unchosenSide}`);
        const unchosenOutcomeRect = document.getElementById(`outcome-rect-${unchosenSide}`);
        
        if (unchosenStimSquare) {
          unchosenStimSquare.classList.add('unchosen-outcome');
        }
      
        if (unchosenOutcomeRect) {
          unchosenOutcomeRect.classList.add('unchosen-outcome');
          unchosenOutcomeRect.innerHTML = `
            <div class="cf-outcome-value">${trial_data.outcome_unchosen}</div>
            <div class="cf-acorns">${generateOutcomes(trial_data.outcome_unchosen, trial.outcome_image)}</div>
          `;
        }

        // Wait for outcome_duration, then end trial
        this.jsPsych.pluginAPI.setTimeout(end_trial, trial.outcome_duration);
      };

      /* Handle missed response */
      const handle_missed_response = () => {
        setBackgroundImage();
        display_element.innerHTML = `
          <div class="cf-warning">
            <p>You didn't choose in time!</p>
            <p>Please try to respond faster.</p>
          </div>
        `;
        addAnimalHelper();
        this.jsPsych.pluginAPI.setTimeout(end_trial, 2000);
      };

      /* End trial */
      const end_trial = () => {
        setBackgroundImage();
        const animalHelper = document.querySelector('.animal-helper');
        if (animalHelper) {
          animalHelper.remove();
        }
        display_element.innerHTML = '';
        this.jsPsych.finishTrial(trial_data);
      };
      
      show_fixation();
    }
  }

  CfLearning_trial_Plugin.info = info;
  return CfLearning_trial_Plugin;

})(jsPsychModule);
