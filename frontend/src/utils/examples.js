export const LANGUAGES = ['Python', 'JavaScript', 'Java'];

const BUG_TYPE_LABELS = {
  'no bug': 'No Bug',
  mismatch: 'Mismatch',
};

/**
 * Formats raw bug_type values into display labels, mapping special statuses.
 */
export function formatBugTypeLabel(bugType) {
  const raw = (bugType || 'other').trim();
  const normalized = raw.toLowerCase();
  return BUG_TYPE_LABELS[normalized] || raw || 'other';
}

/**
 * Maps display language names to Monaco Editor language identifiers.
 */
export const MONACO_LANGUAGE_MAP = {
  Python: 'python',
  JavaScript: 'javascript',
  Java: 'java',
};

/**
 * Sample buggy code snippets and matching error messages for quick testing.
 */
export const BUG_EXAMPLES = {
  Python: {
    language: 'Python',
    label: 'Python Example',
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
  },
  JavaScript: {
    language: 'JavaScript',
    label: 'JavaScript Example',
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
    at getActiveUserEmails (users.js:4:33)
    at Array.map (<anonymous>)
    at getActiveUserEmails (users.js:4:6)
    at Object.<anonymous> (users.js:13:13)`,
  },
  Java: {
    language: 'Java',
    label: 'Java Example',
    code: `public class OrderTotalCalculator {
    public static double sumPrices(double[] prices) {
        double total = 0.0;
        for (int i = 0; i <= prices.length; i++) {
            total += prices[i];
        }
        return total;
    }

    public static void main(String[] args) {
        double[] cartPrices = {19.99, 5.50, 12.00, 3.25};
        System.out.println("Total: " + sumPrices(cartPrices));
    }
}`,
    error_message: `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4
    at OrderTotalCalculator.sumPrices(OrderTotalCalculator.java:5)
    at OrderTotalCalculator.main(OrderTotalCalculator.java:12)`,
  },
};

/**
 * Additional mock-mode examples covering "no bug" and "mismatch" responses.
 */
export const MOCK_SPECIAL_EXAMPLES = {
  no_bug: {
    language: 'Python',
    label: 'No Bug',
    code: `def is_palindrome(text):
    """Return True when the normalized alphanumeric text is a palindrome."""
    if not isinstance(text, str):
        return False
    cleaned = ''.join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]


print(is_palindrome("Racecar"))`,
    error_message: '',
  },
  mismatch: {
    language: 'Python',
    label: 'Mismatch',
    code: `def format_currency(amount, symbol="$"):
    """Format a numeric amount as currency."""
    if amount is None:
        return f"{symbol}0.00"
    return f"{symbol}{float(amount):,.2f}"


print(format_currency(1250.5))`,
    error_message: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "UserSession.getToken()" because "session" is null
    at AuthController.authenticate(AuthController.java:42)`,
  },
};
