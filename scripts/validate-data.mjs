import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const DATA_PATH = path.resolve(process.cwd(), 'src/data/mockSets.json');
const VALID_CASELET_TYPES = new Set([
  'tabular_di',
  'direction_sense',
  'coding_decoding',
  'quant_caselet',
]);
const EXPECTED_OPTION_PREFIXES = ['A) ', 'B) ', 'C) ', 'D) '];

const PLACEHOLDER_WORD_RE = /\b(lorem|todo|sample|dummy)\b/i;

function fail(errors) {
  console.error('Data validation failed:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

function checkNoPlaceholders(value, loc, errors) {
  if (typeof value === 'string') {
    const wordMatch = value.match(PLACEHOLDER_WORD_RE);
    if (wordMatch) {
      errors.push(`${loc}: contains forbidden placeholder word "${wordMatch[0]}"`);
    }
    if (value.includes('...')) {
      errors.push(`${loc}: contains forbidden placeholder "..."`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => checkNoPlaceholders(item, `${loc}[${idx}]`, errors));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, val] of Object.entries(value)) {
      checkNoPlaceholders(val, `${loc}.${key}`, errors);
    }
  }
}

function validateQuestion(q, expectedId, loc, errors) {
  if (!q || typeof q !== 'object') {
    errors.push(`${loc}: must be an object`);
    return;
  }
  if (q.id !== expectedId) {
    errors.push(`${loc}: expected id ${expectedId}, got ${q.id}`);
  }
  if (typeof q.question !== 'string' || q.question.trim().length === 0) {
    errors.push(`${loc}: question must be a non-empty string`);
  }
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    errors.push(`${loc}: options must be an array of length 4`);
  } else {
    q.options.forEach((opt, idx) => {
      if (typeof opt !== 'string' || opt.trim().length === 0) {
        errors.push(`${loc}.options[${idx}]: must be a non-empty string`);
        return;
      }
      const prefix = EXPECTED_OPTION_PREFIXES[idx];
      if (!opt.startsWith(prefix)) {
        errors.push(
          `${loc}.options[${idx}]: expected prefix "${prefix}", got "${opt.slice(0, 10)}"`
        );
      } else if (opt.slice(prefix.length).trim().length === 0) {
        errors.push(`${loc}.options[${idx}]: option text after "${prefix}" is empty`);
      }
    });
  }
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) {
    errors.push(`${loc}: correctIndex must be an integer from 0 to 3, got ${q.correctIndex}`);
  }
  if (typeof q.shortcut !== 'string' || q.shortcut.trim().length === 0) {
    errors.push(`${loc}: shortcut must be a non-empty string`);
  }
}

function main() {
  if (!fs.existsSync(DATA_PATH)) {
    fail([`Missing file: ${DATA_PATH}`]);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  } catch (err) {
    fail([`Invalid JSON in ${DATA_PATH}: ${err.message}`]);
  }

  const errors = [];

  if (!data || typeof data !== 'object' || !Array.isArray(data.sets) || data.sets.length === 0) {
    fail(['Root object must have a non-empty "sets" array']);
  }

  checkNoPlaceholders(data, 'root', errors);

  const seenSetIds = new Set();

  data.sets.forEach((setObj, sIdx) => {
    const sLoc = `sets[${sIdx}]`;
    if (!setObj || typeof setObj !== 'object') {
      errors.push(`${sLoc}: must be an object`);
      return;
    }
    if (typeof setObj.id !== 'string' || setObj.id.trim().length === 0) {
      errors.push(`${sLoc}.id: must be a non-empty string`);
    } else if (seenSetIds.has(setObj.id)) {
      errors.push(`${sLoc}.id: duplicate set id "${setObj.id}"`);
    } else {
      seenSetIds.add(setObj.id);
    }

    if (typeof setObj.title !== 'string' || setObj.title.trim().length === 0) {
      errors.push(`${sLoc}.title: must be a non-empty string`);
    }
    if (setObj.subtitle !== undefined && (typeof setObj.subtitle !== 'string' || setObj.subtitle.trim().length === 0)) {
      errors.push(`${sLoc}.subtitle: when present, must be a non-empty string`);
    }
    if (setObj.totalQuestions !== 80) {
      errors.push(`${sLoc}.totalQuestions: expected 80, got ${setObj.totalQuestions}`);
    }
    if (setObj.durationMinutes !== 120) {
      errors.push(`${sLoc}.durationMinutes: expected 120, got ${setObj.durationMinutes}`);
    }

    if (!Array.isArray(setObj.sectionA) || setObj.sectionA.length !== 40) {
      errors.push(
        `${sLoc}.sectionA: expected 40 questions, got ${Array.isArray(setObj.sectionA) ? setObj.sectionA.length : 'non-array'}`
      );
    } else {
      setObj.sectionA.forEach((q, qIdx) => {
        validateQuestion(q, qIdx + 1, `${sLoc}.sectionA[${qIdx}]`, errors);
      });
    }

    if (!Array.isArray(setObj.sectionB) || setObj.sectionB.length !== 8) {
      errors.push(
        `${sLoc}.sectionB: expected 8 caselets, got ${Array.isArray(setObj.sectionB) ? setObj.sectionB.length : 'non-array'}`
      );
    } else {
      let nextExpectedId = 41;
      setObj.sectionB.forEach((caselet, cIdx) => {
        const cLoc = `${sLoc}.sectionB[${cIdx}]`;
        if (!caselet || typeof caselet !== 'object') {
          errors.push(`${cLoc}: must be an object`);
          nextExpectedId += 5;
          return;
        }
        const expectedCaseletId = `B${cIdx + 1}`;
        if (caselet.caseletId !== expectedCaseletId) {
          errors.push(`${cLoc}.caseletId: expected "${expectedCaseletId}", got "${caselet.caseletId}"`);
        }
        if (typeof caselet.bossName !== 'string' || caselet.bossName.trim().length === 0) {
          errors.push(`${cLoc}.bossName: must be a non-empty string`);
        }
        if (!VALID_CASELET_TYPES.has(caselet.type)) {
          errors.push(`${cLoc}.type: invalid type "${caselet.type}"`);
        }
        if (typeof caselet.directions !== 'string' || caselet.directions.trim().length === 0) {
          errors.push(`${cLoc}.directions: must be a non-empty string`);
        }

        if (!Array.isArray(caselet.tables)) {
          errors.push(`${cLoc}.tables: must be an array`);
        } else {
          caselet.tables.forEach((table, tIdx) => {
            const tLoc = `${cLoc}.tables[${tIdx}]`;
            if (!Array.isArray(table.headers) || table.headers.length === 0) {
              errors.push(`${tLoc}.headers: must be a non-empty array`);
              return;
            }
            if (!Array.isArray(table.rows) || table.rows.length === 0) {
              errors.push(`${tLoc}.rows: must be a non-empty array`);
            } else {
              table.rows.forEach((row, rIdx) => {
                if (!Array.isArray(row) || row.length !== table.headers.length) {
                  errors.push(
                    `${tLoc}.rows[${rIdx}]: expected ${table.headers.length} cells, got ${Array.isArray(row) ? row.length : 'non-array'}`
                  );
                }
              });
            }
            if (table.notes !== undefined && !Array.isArray(table.notes)) {
              errors.push(`${tLoc}.notes: must be an array when present`);
            }
          });
        }

        if (!Array.isArray(caselet.questions) || caselet.questions.length !== 5) {
          errors.push(
            `${cLoc}.questions: expected 5 questions, got ${Array.isArray(caselet.questions) ? caselet.questions.length : 'non-array'}`
          );
          nextExpectedId += 5;
        } else {
          caselet.questions.forEach((q, qIdx) => {
            validateQuestion(q, nextExpectedId, `${cLoc}.questions[${qIdx}]`, errors);
            nextExpectedId += 1;
          });
        }
      });
    }
  });

  if (errors.length > 0) {
    fail(errors);
  }

  console.log(
    `Validated ${data.sets.length} mock set(s) (${data.sets.length * 80} questions total) successfully.`
  );
}

main();
