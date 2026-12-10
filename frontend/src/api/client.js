import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const IS_MOCK_MODE = import.meta.env.VITE_USE_MOCK === 'true';

const MOCK_HISTORY_KEY = 'bugsense-mock-history';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Converts Axios errors into clear, user-friendly messages.
 */
export function formatApiError(error) {
  if (error?.isFriendlyMessage) {
    return error.message;
  }

  if (!error?.response) {
    return 'Cannot reach the server. Is the backend running on port 8000?';
  }

  const { status, data } = error.response;
  const detail =
    (typeof data?.detail === 'string' && data.detail) ||
    (typeof data?.message === 'string' && data.message) ||
    (typeof data?.error === 'string' && data.error);

  if (detail) {
    return detail;
  }

  return `Request failed with status ${status}. Please check your input and try again.`;
}

// ============================================================================
// Mock Mode Helpers (only active when VITE_USE_MOCK=true)
// ============================================================================

const INITIAL_MOCK_HISTORY = [
  {
    id: 103,
    language: 'Python',
    code: `def calculate_moving_sum(numbers):
    """Calculate sums of consecutive pairs in a list."""
    pair_sums = []
    for i in range(len(numbers)):
        pair_sums.append(numbers[i] + numbers[i + 1])
    return pair_sums


scores = [10, 20, 30, 40]
print(calculate_moving_sum(scores))`,
    error_message: `Traceback (most recent call last):
  File "moving_sum.py", line 10, in <module>
    print(calculate_moving_sum(scores))
  File "moving_sum.py", line 5, in calculate_moving_sum
    pair_sums.append(numbers[i] + numbers[i + 1])
IndexError: list index out of range`,
    bug_type: 'index out of bounds',
    root_cause:
      'Loop iterates up to len(numbers) - 1, causing numbers[i + 1] to access one element past the end of the list.',
    explanation:
      'In calculate_moving_sum, range(len(numbers)) produces indices 0 through len(numbers) - 1. On the final iteration when i equals len(numbers) - 1, the expression numbers[i + 1] attempts to read index len(numbers), which does not exist and raises an IndexError.',
    fixed_code: `def calculate_moving_sum(numbers):
    """Calculate sums of consecutive pairs in a list."""
    if len(numbers) < 2:
        return []
    pair_sums = []
    for i in range(len(numbers) - 1):
        pair_sums.append(numbers[i] + numbers[i + 1])
    return pair_sums


scores = [10, 20, 30, 40]
print(calculate_moving_sum(scores))`,
    prevention:
      'Stop the loop at len(numbers) - 1 when indexing adjacent pairs (i + 1).\nGuard against empty or single-element lists before iterating.\nConsider using zip(numbers, numbers[1:]) or itertools.pairwise() in Python 3.10+ to avoid manual index arithmetic.',
    similar_bugs: [
      {
        title: 'Sliding window overshoot on final element',
        fix: 'Use range(len(items) - window_size + 1) when slicing consecutive windows.',
      },
      {
        title: 'Boundary check missing for short sequences',
        fix: 'Add an early return when len(items) < 2 before starting pair iteration.',
      },
    ],
    model_used: 'mock-preview-analyzer',
    created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
  {
    id: 102,
    language: 'JavaScript',
    code: `function getActiveUserEmails(users) {
  return users
    .filter((user) => user.isActive)
    .map((user) => user.profile.email.toLowerCase());
}

const users = [
  { id: 1, isActive: true, profile: { email: 'Alice@Example.com' } },
  { id: 2, isActive: true, profile: null },
  { id: 3, isActive: false, profile: { email: 'charlie@example.com' } },
];

console.log(getActiveUserEmails(users));`,
    error_message: `TypeError: Cannot read properties of null (reading 'email')
    at getActiveUserEmails (users.js:4:33)`,
    bug_type: 'null reference',
    root_cause:
      'Accessing user.profile.email directly without checking whether user.profile or email is null/undefined.',
    explanation:
      'The second user record has isActive set to true, so it passes the .filter() step. However, its profile property is null. Attempting to evaluate user.profile.email throws a TypeError at runtime.',
    fixed_code: `function getActiveUserEmails(users) {
  if (!Array.isArray(users)) {
    return [];
  }

  return users
    .filter((user) => user?.isActive && user?.profile?.email)
    .map((user) => user.profile.email.toLowerCase());
}

const users = [
  { id: 1, isActive: true, profile: { email: 'Alice@Example.com' } },
  { id: 2, isActive: true, profile: null },
  { id: 3, isActive: false, profile: { email: 'charlie@example.com' } },
];

console.log(getActiveUserEmails(users));`,
    prevention:
      'Use optional chaining (?.) when traversing nested object properties from external or partial data.\nFilter out records with missing required fields before calling string methods.\nValidate input shapes with runtime checks or schema validators at module boundaries.',
    similar_bugs: [
      {
        title: 'Nested API response property dereference',
        fix: 'Guard nested lookups with optional chaining and nullish coalescing (??).',
      },
    ],
    model_used: 'mock-preview-analyzer',
    created_at: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
  },
  {
    id: 101,
    language: 'Java',
    code: `public class OrderTotalCalculator {
    public static double sumPrices(double[] prices) {
        double total = 0.0;
        for (int i = 0; i <= prices.length; i++) {
            total += prices[i];
        }
        return total;
    }
}`,
    error_message: `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4`,
    bug_type: 'off-by-one error',
    root_cause:
      'The for-loop uses <= prices.length instead of < prices.length, reading one past the last array index.',
    explanation:
      'Java arrays are zero-indexed, so an array of length 4 has valid indices 0, 1, 2, and 3. Because the loop condition is i <= prices.length, the loop executes an extra iteration with i = 4 and throws ArrayIndexOutOfBoundsException.',
    fixed_code: `public class OrderTotalCalculator {
    public static double sumPrices(double[] prices) {
        if (prices == null) {
            return 0.0;
        }
        double total = 0.0;
        for (int i = 0; i < prices.length; i++) {
            total += prices[i];
        }
        return total;
    }
}`,
    prevention:
      'Use strict less-than (< array.length) in zero-based index loops.\nPrefer enhanced for-each loops (for (double price : prices)) when the index is not needed.\nAdd a null guard before reading array.length.',
    similar_bugs: [
      {
        title: 'Inclusive upper bound on List.size()',
        fix: 'Replace i <= list.size() with i < list.size().',
      },
    ],
    model_used: 'mock-preview-analyzer',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 19).toISOString(),
  },
  {
    id: 104,
    language: 'Python',
    code: `def is_palindrome(text):
    """Return True when the normalized alphanumeric text is a palindrome."""
    if not isinstance(text, str):
        return False
    cleaned = ''.join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]


print(is_palindrome("Racecar"))`,
    error_message: '',
    bug_type: 'no bug',
    root_cause:
      'No syntax errors, runtime exceptions, or logic defects were found in the submitted Python code.',
    explanation:
      'The function validates that the input is a string before normalizing alphanumeric characters and checking symmetry with a reversed slice. No remediation is required.',
    fixed_code: '',
    prevention: '',
    similar_bugs: [],
    model_used: 'mock-preview-analyzer',
    created_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
  },
  {
    id: 105,
    language: 'Python',
    code: `def format_currency(amount, symbol="$"):
    """Format a numeric amount as currency."""
    if amount is None:
        return f"{symbol}0.00"
    return f"{symbol}{float(amount):,.2f}"


print(format_currency(1250.5))`,
    error_message: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "UserSession.getToken()" because "session" is null
    at AuthController.authenticate(AuthController.java:42)`,
    bug_type: 'mismatch',
    root_cause:
      'The provided Java NullPointerException stack trace in AuthController.authenticate does not come from the submitted Python format_currency code.',
    explanation:
      'Make sure the source code and traceback come from the same file and language runtime. Paste AuthController.java alongside the Java exception, or clear the unrelated error message before analyzing format_currency.',
    fixed_code: '',
    prevention: '',
    similar_bugs: [],
    model_used: 'mock-preview-analyzer',
    created_at: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
  },
];

let memoryMockHistory = null;

function readMockHistory() {
  try {
    const raw = window.localStorage.getItem(MOCK_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to in-memory history
  }

  if (!memoryMockHistory) {
    memoryMockHistory = [...INITIAL_MOCK_HISTORY];
  }
  return memoryMockHistory;
}

function writeMockHistory(items) {
  memoryMockHistory = items;
  try {
    window.localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage write errors
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildMockAnalysis({ language, code, error_message }) {
  const normalizedCode = (code || '').toLowerCase();
  const normalizedErr = (error_message || '').toLowerCase();

  // Mock "mismatch" detection: explicit mismatch example or cross-language error trace
  const hasJavaTrace =
    normalizedErr.includes('java.lang.') || normalizedErr.includes('.java:');
  const hasPythonTrace =
    normalizedErr.includes('traceback (most recent call last)') ||
    normalizedErr.includes('.py"');
  const hasJsTrace =
    normalizedErr.includes('cannot read properties') ||
    normalizedErr.includes('.js:');

  if (
    normalizedErr.includes('mismatch') ||
    (normalizedCode.includes('format_currency') && hasJavaTrace) ||
    (language === 'Python' && (hasJavaTrace || hasJsTrace)) ||
    (language === 'JavaScript' && (hasJavaTrace || hasPythonTrace)) ||
    (language === 'Java' && (hasPythonTrace || hasJsTrace))
  ) {
    return {
      bug_type: 'mismatch',
      root_cause: `The submitted error message does not match your ${language} source code.`,
      explanation:
        'The stack trace appears to reference a different file, symbol, or runtime language than the code shown in the editor. Paste the matching source file or clear the unrelated traceback and try again.',
      fixed_code: '',
      prevention: '',
      similar_bugs: [],
    };
  }

  // Mock "no bug" detection: clean no-bug example or explicit no-bug input without an error
  if (
    normalizedCode.includes('no bug') ||
    normalizedErr.includes('no bug') ||
    (!normalizedErr.trim() && normalizedCode.includes('is_palindrome'))
  ) {
    return {
      bug_type: 'no bug',
      root_cause: `No syntax errors, runtime exceptions, or logic defects were detected in your ${language} snippet.`,
      explanation:
        'Mock mode verified input guards and return logic in this snippet and found no failing paths. No code changes are needed.',
      fixed_code: '',
      prevention: '',
      similar_bugs: [],
    };
  }

  // Match pre-built language templates if they resemble known patterns
  if (
    normalizedErr.includes('zero') ||
    normalizedErr.includes('arithmeticexception') ||
    normalizedCode.includes('/ 0')
  ) {
    return {
      bug_type: 'division by zero',
      root_cause:
        'A divisor can evaluate to zero without a preceding zero-check guard.',
      explanation:
        'Dividing by zero triggers a runtime exception in Python and Java (or produces Infinity/NaN in JavaScript). Checking the denominator before performing division prevents the crash and allows graceful fallback handling.',
      fixed_code:
        language === 'Python'
          ? `def safe_divide(numerator, denominator):\n    if denominator == 0:\n        return 0.0\n    return numerator / denominator`
          : language === 'Java'
            ? `public static double safeDivide(double numerator, double denominator) {\n    if (denominator == 0.0) {\n        return 0.0;\n    }\n    return numerator / denominator;\n}`
            : `function safeDivide(numerator, denominator) {\n  if (denominator === 0) {\n    return 0;\n  }\n  return numerator / denominator;\n}`,
      prevention:
        'Always validate denominators before division, especially when derived from list lengths or user input.\nReturn a safe fallback or raise a descriptive domain error when a divisor is zero.\nAdd unit tests covering empty collections and zero inputs.',
      similar_bugs: [
        {
          title: 'Average calculation on empty dataset',
          fix: 'Return 0 when count === 0 before dividing total by count.',
        },
      ],
    };
  }

  if (language === 'Python') {
    const template = INITIAL_MOCK_HISTORY[0];
    if (
      normalizedCode.includes('calculate_moving_sum') ||
      normalizedErr.includes('indexerror')
    ) {
      return {
        bug_type: template.bug_type,
        root_cause: template.root_cause,
        explanation: template.explanation,
        fixed_code: template.fixed_code,
        prevention: template.prevention,
        similar_bugs: template.similar_bugs,
      };
    }
    return {
      bug_type: normalizedErr.includes('keyerror')
        ? 'missing key'
        : normalizedErr.includes('typeerror')
          ? 'type error'
          : 'logic error',
      root_cause:
        'Simulated mock diagnosis: potential unsafe access or unhandled edge case detected in Python snippet.',
      explanation:
        'Mock mode is enabled (VITE_USE_MOCK=true), so this report is a simulated frontend preview. Connect the FastAPI backend at ' +
        API_BASE_URL +
        ' to run live bug analysis on your submitted Python code.',
      fixed_code: `# Mock corrected preview\n# Review edge cases, None checks, and collection bounds:\n${code}`,
      prevention:
        'Validate input types and collection bounds before indexing.\nUse dict.get(key, default) when keys may be missing.\nWrite targeted unit tests for boundary cases.',
      similar_bugs: [
        {
          title: 'Dictionary KeyError on optional payload field',
          fix: 'Use dict.get() with a sensible default instead of direct bracket lookup.',
        },
      ],
    };
  }

  if (language === 'JavaScript') {
    const template = INITIAL_MOCK_HISTORY[1];
    if (
      normalizedCode.includes('getactiveuseremails') ||
      normalizedErr.includes('cannot read properties')
    ) {
      return {
        bug_type: template.bug_type,
        root_cause: template.root_cause,
        explanation: template.explanation,
        fixed_code: template.fixed_code,
        prevention: template.prevention,
        similar_bugs: template.similar_bugs,
      };
    }
    return {
      bug_type: normalizedErr.includes('typeerror')
        ? 'type error'
        : normalizedErr.includes('null') || normalizedErr.includes('undefined')
          ? 'null reference'
          : 'logic error',
      root_cause:
        'Simulated mock diagnosis: unguarded property access or unexpected runtime type in JavaScript snippet.',
      explanation:
        'Mock mode is enabled (VITE_USE_MOCK=true), so this report is a simulated frontend preview. Connect the FastAPI backend at ' +
        API_BASE_URL +
        ' to run live bug analysis on your submitted JavaScript code.',
      fixed_code: `// Mock corrected preview\n// Add defensive nullish checks and type guards:\n${code}`,
      prevention:
        'Use optional chaining (?.) and nullish coalescing (??) for nested objects.\nValidate function arguments early.\nAdd unit tests covering null, undefined, and empty array inputs.',
      similar_bugs: [
        {
          title: 'Undefined property access on async state',
          fix: 'Provide initial default values and guard nested property reads.',
        },
      ],
    };
  }

  // Java fallback
  const template = INITIAL_MOCK_HISTORY[2];
  if (
    normalizedCode.includes('sumprices') ||
    normalizedErr.includes('arrayindexoutofboundsexception')
  ) {
    return {
      bug_type: template.bug_type,
      root_cause: template.root_cause,
      explanation: template.explanation,
      fixed_code: template.fixed_code,
      prevention: template.prevention,
      similar_bugs: template.similar_bugs,
    };
  }

  return {
    bug_type: normalizedErr.includes('nullpointerexception')
      ? 'null reference'
      : 'boundary condition',
    root_cause:
      'Simulated mock diagnosis: potential boundary or null-reference issue in Java snippet.',
    explanation:
      'Mock mode is enabled (VITE_USE_MOCK=true), so this report is a simulated frontend preview. Connect the FastAPI backend at ' +
      API_BASE_URL +
      ' to run live bug analysis on your submitted Java code.',
    fixed_code: `// Mock corrected preview\n// Add null checks and verify loop boundary conditions:\n${code}`,
    prevention:
      'Check for null references before calling instance methods.\nUse strict < length bounds in indexed loops.\nPrefer enhanced for-loops or Optional where appropriate.',
    similar_bugs: [
      {
        title: 'NullPointerException on uninitialized object reference',
        fix: 'Validate non-null parameters using Objects.requireNonNull or an explicit guard.',
      },
    ],
  };
}

// ============================================================================
// Public API Contract Functions
// ============================================================================

/**
 * POST /analyze
 * Sends source code, language, and error message for bug analysis.
 */
export async function analyzeBug({ language, code, error_message }) {
  if (IS_MOCK_MODE) {
    await delay(650);
    const analysis = buildMockAnalysis({ language, code, error_message });
    const entry = {
      id: Date.now(),
      ...analysis,
      model_used: 'mock-preview-analyzer',
      created_at: new Date().toISOString(),
    };
    const historyItem = {
      ...entry,
      language,
      code,
      error_message,
    };
    const existing = readMockHistory();
    writeMockHistory([historyItem, ...existing]);
    return entry;
  }

  const response = await apiClient.post('/analyze', {
    language,
    code,
    error_message,
  });
  return response.data;
}

/**
 * GET /history
 * Fetches past bug analyses ordered newest first.
 */
export async function getHistory() {
  if (IS_MOCK_MODE) {
    await delay(250);
    return [...readMockHistory()].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
  }

  const response = await apiClient.get('/history');
  return response.data;
}

/**
 * DELETE /history/{id}
 * Deletes a single bug analysis record by ID.
 */
export async function deleteHistoryItem(id) {
  if (IS_MOCK_MODE) {
    await delay(200);
    const updated = readMockHistory().filter((item) => item.id !== id);
    writeMockHistory(updated);
    return { deleted: true };
  }

  const response = await apiClient.delete(`/history/${id}`);
  return response.data;
}

/**
 * GET /health
 * Checks backend health status.
 */
export async function checkHealth() {
  if (IS_MOCK_MODE) {
    return { status: 'ok' };
  }

  const response = await apiClient.get('/health');
  return response.data;
}

export default apiClient;
