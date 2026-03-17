/**
 * jspsych-survey-likert-multiple
 *
 * A modified version of jsPsych's survey-likert plugin that supports
 * multiple scale groups per prompt, displayed as a single table row.
 *
 * Each question can have multiple `scale_groups`, each with their own
 * set of labels and a name. Responses are stored per scale group.
 *
 * Example usage:
 *
 *   {
 *     type: jsPsychSurveyLikertMultiple,
 *     group_headers: ["Fear", "Avoidance"],
 *     questions: [
 *       {
 *         prompt: "Telephoning in public.",
 *         required: true,
 *         scale_groups: [
 *           { name: "fear",      labels: ["None", "Mild", "Moderate", "Severe"] },
 *           { name: "avoidance", labels: ["Never (0%)", "Occasionally (1-33%)", "Often (34-66%)", "Usually (67-100%)"] }
 *         ]
 *       }
 *     ]
 *   }
 *
 * Data output per question (keyed by question index or `name` if provided):
 *   { fear: 0, avoidance: 2 }
 *
 * @author  adapted from jsPsych survey-likert by de Leeuw et al.
 * @version 1.0.0
 */

var jsPsychSurveyLikertMultiple = (function (jspsych) {
  "use strict";

  const info = {
    name: "survey-likert-multiple",
    version: "1.0.0",
    parameters: {
      /**
       * Array of question objects. Each question has:
       *   - prompt {string}         The row label (item text).
       *   - name   {string}         Optional. Key used in response data. Defaults to "Q0", "Q1", …
       *   - required {boolean}      Whether all scale groups must be answered. Default false.
       *   - scale_groups {Array}    Array of { name, labels[] } objects, one per scale group.
       */
      questions: {
        type: jspsych.ParameterType.COMPLEX,
        array: true,
        default: undefined,
      },
      /**
       * Optional top-level header labels for each scale group, displayed
       * as a merged header cell spanning that group's columns.
       * e.g. ["Fear", "Avoidance"]
       */
      group_headers: {
        type: jspsych.ParameterType.STRING,
        array: true,
        default: null,
      },
      /** HTML string displayed above the table. */
      preamble: {
        type: jspsych.ParameterType.HTML_STRING,
        default: null,
      },
      /** Label for the submit button. */
      button_label: {
        type: jspsych.ParameterType.STRING,
        default: "Continue",
      },
      /** Whether to randomize question order. */
      randomize_question_order: {
        type: jspsych.ParameterType.BOOL,
        default: false,
      },
      /**
       * If true, label text is shown inside each radio cell instead of in the
       * table header. Use this when questions have different labels (e.g. BDI).
       * When true, the thead is omitted entirely.
       */
      per_row_labels: {
        type: jspsych.ParameterType.BOOL,
        default: false,
      },
    },
    data: {
      /**
       * Object where each key is the question name (or Q0, Q1…),
       * and each value is itself an object mapping scale_group name → selected index.
       * e.g. { Q0: { fear: 1, avoidance: 3 }, Q1: { fear: 0, avoidance: 2 } }
       */
      response: {
        type: jspsych.ParameterType.OBJECT,
      },
      /** Response time in ms from display until submission. */
      rt: {
        type: jspsych.ParameterType.INT,
      },
      /** Order in which questions were displayed. */
      question_order: {
        type: jspsych.ParameterType.INT,
        array: true,
      },
    },
  };

  class SurveyLikertMultiplePlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    static get info() {
      return info;
    }

    trial(display_element, trial) {
      // ── Build question order ───────────────────────────────────────────────
      let question_order = trial.questions.map((_, i) => i);
      if (trial.randomize_question_order) {
        question_order = this.jsPsych.randomization.shuffle(question_order);
      }

      // ── Derive scale group structure from first question ───────────────────
      // (all questions must share the same scale_groups structure)
      const scale_groups = trial.questions[0].scale_groups;

      // ── CSS ────────────────────────────────────────────────────────────────
      let html = `
<style id="jspsych-survey-likert-multiple-css">
  /* Full-height flex column: preamble fixed on top, form scrolls below */
  #jspsych-survey-likert-multiple-wrapper {
    font-family: sans-serif;
    max-width: 960px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    height: 100vh;
    box-sizing: border-box;
    padding: 20px 20px 0 20px;
    background-color: white;
  }
  #jspsych-survey-likert-multiple-preamble {
    font-size: 16px;
    padding-bottom: 12px;
    margin-bottom: 12px;
  }
  /* Scrollable form area */
  #jspsych-survey-likert-multiple-scroll {
    flex: 1 1 auto;
    overflow-y: auto;
    padding-bottom: 20px;
  }
  #jspsych-survey-likert-multiple-table {
    border-collapse: collapse;
    width: 100%;
    font-size: 14px;
  }
  /* Sticky header - both rows stick to top of scroll container */
  #jspsych-survey-likert-multiple-table thead tr:first-child th {
    position: sticky;
    top: 0;
    z-index: 3;
    background-color: #f0f0f0;
  }
  #jspsych-survey-likert-multiple-table thead tr:last-child th {
    position: sticky;
    top: 37px;
    z-index: 2;
    background-color: #fafafa;
  }
  #jspsych-survey-likert-multiple-table th,
  #jspsych-survey-likert-multiple-table td {
    border: 1px solid #ccc;
    text-align: center;
    padding: 6px 8px;
    vertical-align: middle;
  }
  /* Prompt column: left-aligned, wider */
  #jspsych-survey-likert-multiple-table td.lsd-prompt,
  #jspsych-survey-likert-multiple-table th.lsd-prompt-header {
    text-align: left;
    min-width: 180px;
    max-width: 260px;
  }
  /* In per-row mode, table distributes space evenly across radio cells */
  table.lsd-per-row-table {
    table-layout: auto;
  }
  #jspsych-survey-likert-multiple-table.lsd-per-row-table td.lsd-prompt {
    min-width: unset !important;
    max-width: unset !important;
    width: 1px !important;
    white-space: nowrap;
    padding-right: 12px;
  }
  /* Group header row */
  .lsd-group-header {
    background-color: #f0f0f0;
    font-weight: bold;
    font-size: 13px;
  }
  /* Sub-header row (individual labels) */
  .lsd-label-header {
    background-color: #fafafa;
    font-size: 12px;
    color: #555;
  }
  /* Zebra striping for question rows */
  #jspsych-survey-likert-multiple-table tbody tr:nth-child(odd) {
    background-color: #fdfdfd;
  }
  #jspsych-survey-likert-multiple-table tbody tr:nth-child(even) {
    background-color: #f7f7f7;
  }
  /* Radio button cells */
  td.lsd-radio {
    min-width: 60px;
  }
  td.lsd-radio input[type="radio"] {
    cursor: pointer;
    width: 16px;
    height: 16px;
  }
  /* Divider between scale groups */
  .lsd-group-divider {
    border-left: 2px solid #999 !important;
  }
  /* Submit button */
  #jspsych-survey-likert-multiple-submit {
    display: block;
    margin: 24px auto 16px;
    padding: 10px 32px;
    font-size: 15px;
    cursor: pointer;
    background-color: #4a90d9;
    color: #fff;
    border: none;
    border-radius: 4px;
  }
  #jspsych-survey-likert-multiple-submit:hover {
    background-color: #357abd;
  }
  .lsd-error-msg {
    color: red;
    font-size: 13px;
    margin-top: 8px;
    text-align: center;
  }
  /* Per-row label mode: label text sits below the radio button in each cell */
  .lsd-radio-label {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: #444;
    line-height: 1.3;
    max-width: 120px;
    margin: 0 auto;
  }
  .lsd-radio-label input[type="radio"] {
    cursor: pointer;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
  }
  /* In per-row mode, rows have a bottom border for visual separation */
  .lsd-per-row tr {
    border-bottom: 2px solid #ddd;
  }
</style>`;

      // ── Wrapper ───────────────────────────────────────────────────────────
      html += `<div id="jspsych-survey-likert-multiple-wrapper">`;

      // ── Scrollable area wraps preamble + form ──────────────────────────────
      html += `<div id="jspsych-survey-likert-multiple-scroll">`;
      if (trial.preamble) {
        html += `<div id="jspsych-survey-likert-multiple-preamble">${trial.preamble}</div>`;
      }
      html += `<form id="jspsych-survey-likert-multiple-form" autocomplete="off">`;
      html += `<table id="jspsych-survey-likert-multiple-table">`;

      if (trial.per_row_labels) {
        // Add class to table for per-row CSS targeting
        html = html.replace('id="jspsych-survey-likert-multiple-table">', 'id="jspsych-survey-likert-multiple-table" class="lsd-per-row-table">');
        // ── Per-row label mode: no thead, labels shown inside each cell ────────
        html += `<tbody class="lsd-per-row">`;
        question_order.forEach((qIdx) => {
          const question = trial.questions[qIdx];
          const qName = question.name || `Q${qIdx}`;

          html += `<tr data-question-name="${qName}" data-question-idx="${qIdx}">`;

          // Prompt cell (only if prompt is non-empty)
          if (question.prompt) {
            html += `<td class="lsd-prompt">${question.prompt}</td>`;
          }

          // For each scale group, render radio + label text inside the cell
          question.scale_groups.forEach((group, gi) => {
            group.labels.forEach((label, li) => {
              const radioName = `${qName}__${group.name}`;
              const dividerClass = gi > 0 && li === 0 ? " lsd-group-divider" : "";
              const requiredAttr = question.required ? "required" : "";
              html += `<td class="lsd-radio${dividerClass}">
                <label class="lsd-radio-label">
                  <input type="radio" name="${radioName}" value="${li}" ${requiredAttr}>
                  <span>${label}</span>
                </label>
              </td>`;
            });
          });

          html += `</tr>`;
        });
        html += `</tbody>`;
        html += `</table>`;

      } else {
        // ── Standard mode: shared thead with labels, radio-only cells ──────────
        // Row 1: blank prompt cell + group header cells (spanning label count)
        html += `<thead>`;
        html += `<tr class="lsd-group-header">`;
        html += `<th class="lsd-prompt-header"></th>`; // blank corner

        scale_groups.forEach((group, gi) => {
          const groupLabel =
            trial.group_headers && trial.group_headers[gi]
              ? trial.group_headers[gi]
              : (group.name.charAt(0).toUpperCase() + group.name.slice(1));
          const dividerClass = gi > 0 ? " lsd-group-divider" : "";
          html += `<th colspan="${group.labels.length}" class="lsd-group-header${dividerClass}">${groupLabel}</th>`;
        });
        html += `</tr>`;

        // Row 2: blank prompt cell + individual label sub-headers
        html += `<tr class="lsd-label-header">`;
        html += `<th class="lsd-prompt-header"></th>`;
        scale_groups.forEach((group, gi) => {
          group.labels.forEach((label, li) => {
            const dividerClass = gi > 0 && li === 0 ? " lsd-group-divider" : "";
            html += `<th class="${dividerClass}">${label}</th>`;
          });
        });
        html += `</tr>`;
        html += `</thead>`;

        // Question rows
        html += `<tbody>`;
        question_order.forEach((qIdx) => {
          const question = trial.questions[qIdx];
          const qName = question.name || `Q${qIdx}`;

          html += `<tr data-question-name="${qName}" data-question-idx="${qIdx}">`;
          html += `<td class="lsd-prompt">${question.prompt}</td>`;

          // For each scale group, render radio buttons only
          question.scale_groups.forEach((group, gi) => {
            group.labels.forEach((_, li) => {
              const radioName = `${qName}__${group.name}`;
              const dividerClass = gi > 0 && li === 0 ? " lsd-group-divider" : "";
              const requiredAttr = question.required ? "required" : "";
              html += `<td class="lsd-radio${dividerClass}">
                <input type="radio" name="${radioName}" value="${li}" ${requiredAttr}>
              </td>`;
            });
          });

          html += `</tr>`;
        });
        html += `</tbody>`;
        html += `</table>`;
      }

      html += `<div id="lsd-error" class="lsd-error-msg" style="display:none;">
        Please answer all questions before continuing.
      </div>`;

      html += `<input type="submit" id="jspsych-survey-likert-multiple-submit"
        class="jspsych-btn" value="${trial.button_label}">`;

      html += `</form></div></div>`; // close form, scroll div, wrapper

      display_element.innerHTML = html;


      // ── Submit handler ─────────────────────────────────────────────────────
      const startTime = performance.now();

      display_element
        .querySelector("#jspsych-survey-likert-multiple-form")
        .addEventListener("submit", (e) => {
          e.preventDefault();

          const endTime = performance.now();
          const rt = Math.round(endTime - startTime);

          // Collect responses
          const response = {};
          let allAnswered = true;

          question_order.forEach((qIdx) => {
            const question = trial.questions[qIdx];
            const qName = question.name || `Q${qIdx}`;
            response[qName] = {};

            question.scale_groups.forEach((group) => {
              const radioName = `${qName}__${group.name}`;
              const checked = display_element.querySelector(
                `input[name="${radioName}"]:checked`
              );
              if (checked === null) {
                response[qName][group.name] = null;
                if (question.required) allAnswered = false;
              } else {
                response[qName][group.name] = parseInt(checked.value);
              }
            });
          });

          if (!allAnswered) {
            display_element.querySelector("#lsd-error").style.display = "block";
            return;
          }

          this.jsPsych.finishTrial({
            rt,
            response,
            question_order,
          });
        });
    }
  }

  return SurveyLikertMultiplePlugin;
})(jsPsychModule);
