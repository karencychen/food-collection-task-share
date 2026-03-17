// Counterfactual Learning Task - Settings File
// =============================================
var jsPsychCfTaskSettings = (function (jspsych) {
  "use strict";

  const info = {
    name: "cf-task-settings",
    version: "2.0.0",
    parameters: {
      /** Whether to use pilot mode (happiness ratings after every trial) */
      pilot_mode: {
        type: jspsych.ParameterType.BOOL,
        default: true,
      },
      /** Number of blocks in the experiment */
      num_blocks: {
        type: jspsych.ParameterType.INT,
        default: 3,
      },
      /** Number of trials per block */
      trials_per_block: {
        type: jspsych.ParameterType.INT,
        default: 45,
      },
      /** Number of stimuli per block */
      num_stim: {
        type: jspsych.ParameterType.INT,
        default: 6,
      },
    },
    data: {
      /** Randomized block order for this participant */
      block_order: {
        type: jspsych.ParameterType.OBJECT,
      }
    },
  };

  /**
   * **cf-task-settings**
   *
   * Plugin to initialize and configure the counterfactual learning task settings.
   * Generates randomized block order and creates all trial configurations.
   *
   * @author Karen Chen
   */
  class CfTaskSettingsPlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      const settings = this.generate_settings(trial);

      const trial_data = {
        block_order: settings.block_order
      };

      this.jsPsych.data.addProperties({
        cf_block_order: settings.block_order,
        cf_stimulus_mappings: settings.stimulus_mappings,
      });

      window.CF_SETTINGS = settings;

      this.jsPsych.finishTrial(trial_data);
    }

    generate_settings(trial) {

      const timing = {
        fixation_time: 500,
        max_choice_time: 10000,
        feedback_time: 2000,
        iti_time: 500,
      };
      
      /** PRACTICE TRIAL CONFIGURATION **/
      const practice_config = [
        {
          trial_num: 1,
          left_stim_num: 1,    
          right_stim_num: 3,   
          left_outcome: 5,   
          right_outcome: 10   
        },
        {
          trial_num: 2,
          left_stim_num: 1,
          right_stim_num: 2,
          left_outcome: 4,
          right_outcome: 7
        },
        {
          trial_num: 3,
          left_stim_num: 2,
          right_stim_num: 3,
          left_outcome: 6,
          right_outcome: 11
        },
        {
          trial_num: 4,
          left_stim_num: 2,
          right_stim_num: 1,
          left_outcome: 8,
          right_outcome: 3
        },
        {
          trial_num: 5,
          left_stim_num: 3,
          right_stim_num: 2,
          left_outcome: 9,
          right_outcome: 7
        }
      ];
      
      /** AUTO-GENERATE PRACTICE FIXED OUTCOMES FROM CONFIG **/
      const practice_fixed_outcomes = {};
      practice_config.forEach(config => {
        practice_fixed_outcomes[`practice_left_${config.trial_num}`] = config.left_outcome;
        practice_fixed_outcomes[`practice_right_${config.trial_num}`] = config.right_outcome;
      });
      
      /** NUMBER OF STIMULI **/
      const num_stim = trial.num_stim;

      /** NUMBER OF BLOCKS **/
      const num_blocks = trial.num_blocks;

      /** RESPONSE KEYS **/
      const keys = {
        left_key: 'f',
        right_key: 'j',
      };

      /** GAUSSIAN PARAMETERS **/
      const possible_means = Array.from({length: 16}, (_, i) => i + 5); 
      const gaussian_params = {};
      for (let block = 1; block <= num_blocks; block++) {
        const sampled_means = this.jsPsych.randomization.sampleWithoutReplacement(possible_means, num_stim).sort((a, b) => a - b);
        gaussian_params[block] = {};
        sampled_means.forEach((mean, idx) => {
          gaussian_params[block][String(idx + 1)] = {mean: mean, sd: 1.25};
        });
      }
      
      /** RANDOMISE BLOCK ORDER **/
      const block_order = this.jsPsych.randomization.shuffle(
        Array.from({length: num_blocks}, (_, i) => i + 1)
      );

      /** BLOCK TYPE MAPPING **/
      const block_info = {
        0: {  
          folder: 'practice',
          type: 'practice',
          outcome_type: 'Grain',
          outcome_image: 'img/instructions/outcome.png',
          background_image: 'img/backgrounds/field_bg.jpg'
        },
        1: {
          folder: 'trees',
          type: 'tree',
          outcome_type: 'Acorns',
          outcome_image: 'img/outcomes/acorn.png',
          background_image: 'img/backgrounds/trees_bg.jpg'  
        },
        2: {
          folder: 'leaves',
          type: 'leaf',
          outcome_type: 'Peanuts',
          outcome_image: 'img/outcomes/peanut.png',
          background_image: 'img/backgrounds/leaves_bg.jpg' 
        },
        3: {
          folder: 'bushes',
          type: 'bush',
          outcome_type: 'Berries',
          outcome_image: 'img/outcomes/berry.png',
          background_image: 'img/backgrounds/bushes_bg.jpg' 
        }
      };

      /** STIMULUS MAPPING **/
      // randomises the stimulus number - image pairs
      const stim_array = Array.from({length: num_stim}, (_, i) => i + 1);
      const stimulus_mappings = {};
      for (let block = 1; block <= num_blocks; block++) {
        stimulus_mappings[block] = this.jsPsych.randomization.shuffle([...stim_array]);
      }

      /** STIMULUS PATHS **/
      const getStimulusPath = (block_num, stim_num) => {
        const folder = block_info[block_num].folder;
        
        // For practice block (0), use direct stimulus numbers (no randomization)
        if (block_num === 0) {
          return `img/instructions/${stim_num}.png`;
        }
        
        // For regular blocks, use randomized mapping
        const actual_file_num = stimulus_mappings[block_num][stim_num - 1];
        return `img/${folder}/${actual_file_num}.png`;
      };

      /** AUTO-GENERATE PRACTICE TRIALS FROM CONFIG **/
      const practice_trials = practice_config.map(config => ({
        block: 0,
        trial_num: config.trial_num,
        stimulus_left: getStimulusPath(0, config.left_stim_num),
        stimulus_right: getStimulusPath(0, config.right_stim_num),
        stim_left_id: `practice_left_${config.trial_num}`,
        stim_right_id: `practice_right_${config.trial_num}`,
        stim_left_num: config.left_stim_num,
        stim_right_num: config.right_stim_num,
        fixed_outcomes: practice_fixed_outcomes,
        gaussian_params: null,  
        block_type: block_info[0].type,
        background_image: block_info[0].background_image,
        outcome_image: block_info[0].outcome_image,
        left_key: keys.left_key,
        right_key: keys.right_key,
        fixation_duration: timing.fixation_time,
        choice_duration: timing.max_choice_time,
        outcome_duration: timing.feedback_time,
        iti_duration: timing.iti_time,
        data: {block: 0, trial_num: config.trial_num}
      }));

      /** GENERATE PRELOAD LIST **/
      const generatePreloadList = () => {
        const images = [];
        
        // practice stimuli (block 0)
        for (let stim = 1; stim <= 3; stim++) {
          images.push(getStimulusPath(0, stim));
        }
        
        // task stimuli (blocks 1-3)
        for (let block = 1; block <= num_blocks; block++) {
          for (let stim = 1; stim <= num_stim; stim++) {
            images.push(getStimulusPath(block, stim));
          }
        }
        
        // outcome images (including practice)
        for (let block = 0; block <= num_blocks; block++) {
          images.push(block_info[block].outcome_image);
        }
        
        // background images (including practice)
        for (let block = 0; block <= num_blocks; block++) {
          images.push(block_info[block].background_image);
        }
         
        return images;
      };

      const task_stimuli = generatePreloadList();

      /** HELPER FUNCTIONS **/
      const generateStimPairs = (block_num) => {
        const pairs = [];
        const block_type = block_info[block_num].type;
        
        for (let i = 1; i <= num_stim; i++) {
          for (let j = i + 1; j <= num_stim; j++) {
            pairs.push({
              stimulus_left: getStimulusPath(block_num, i),
              stimulus_right: getStimulusPath(block_num, j),
              stim_left_id: `${block_type}_${i}`,
              stim_right_id: `${block_type}_${j}`,
              stim_left_num: i,
              stim_right_num: j,
            });
          }
        }
        
        return pairs;
      };

      const createBlockTrials = (block_num) => {
        const pairs = generateStimPairs(block_num);
        const block_type = block_info[block_num].type;
        const outcome_type = block_info[block_num].outcome_type;
        const outcome_image = block_info[block_num].outcome_image;
        const background_image = block_info[block_num].background_image;

        // Derive number of repetitions from trials_per_block / number of pairs
        const num_pairs = pairs.length;
        const num_reps = trial.trials_per_block / num_pairs;

        if (!Number.isInteger(num_reps)) {
          console.warn(
            `trials_per_block (${trial.trials_per_block}) is not evenly divisible by ` +
            `the number of pairs (${num_pairs}). Rounding down to ${Math.floor(num_reps)} reps.`
          );
        }
        const reps = Math.floor(num_reps);

        // Build one shuffled "epoch" per repetition, then concatenate
        let trials = [];
        for (let rep = 0; rep < reps; rep++) {
          const epoch = this.jsPsych.randomization.shuffle(
            pairs.map(pair => ({ ...pair }))
          );
          trials = trials.concat(epoch);
        }

        // Randomise left/right position for each trial and attach metadata
        trials = trials.map((trial_config, index) => {
          const flip = Math.random() < 0.5;
          return {
            block: block_num,
            trial_num: index + 1,
            stimulus_left: flip ? trial_config.stimulus_right : trial_config.stimulus_left,
            stimulus_right: flip ? trial_config.stimulus_left : trial_config.stimulus_right,
            stim_left_id: flip ? trial_config.stim_right_id : trial_config.stim_left_id,
            stim_right_id: flip ? trial_config.stim_left_id : trial_config.stim_right_id,
            stim_left_num: flip ? trial_config.stim_right_num : trial_config.stim_left_num,
            stim_right_num: flip ? trial_config.stim_left_num : trial_config.stim_right_num,
            gaussian_params: gaussian_params[block_num],
            block_type: block_type,
            outcome_type: outcome_type,
            outcome_image: outcome_image,
            background_image: background_image,
            left_key: keys.left_key,
            right_key: keys.right_key,
            fixation_duration: timing.fixation_time,
            choice_duration: timing.max_choice_time,
            outcome_duration: timing.feedback_time,
            iti_duration: timing.iti_time,
            data: {
              block: block_num,
              trial_num: index + 1,
            },
          };
        });

        return trials;
      };

      /** CREATE BLOCK TRIALS **/
      const all_blocks = {};

      for (let block = 1; block <= num_blocks; block++) {
        all_blocks[block] = {
          trials: createBlockTrials(block),
          type: block_info[block].type,
          outcome_type: block_info[block].outcome_type,
          folder: block_info[block].folder,
          background: block_info[block].background_image 
        };
      }

      // Return all settings
      return {
        pilot_mode: trial.pilot_mode,
        num_blocks: trial.num_blocks,
        trials_per_block: trial.trials_per_block,
        trials_between_happiness: 5,
        timing: timing,
        keys: keys,
        gaussian_params: gaussian_params,
        block_order: block_order,
        block_info: block_info,
        task_stimuli: task_stimuli,
        practice_trials: practice_trials,
        all_blocks: all_blocks,
        stimulus_mappings: stimulus_mappings,
      };
    }
  }

  CfTaskSettingsPlugin.info = info;

  return CfTaskSettingsPlugin;
})(jsPsychModule);