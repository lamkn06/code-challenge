/**
 * Problem 4: Three ways to sum to n
 *
 * This file contains three different implementations of sum_to_n function
 * with comprehensive testing, validation, and performance analysis.
 */

// ============================================================================
// IMPLEMENTATION A: Iterative Approach
// ============================================================================

/**
 * Sum to n using iterative approach
 *
 * Time Complexity: O(n)
 * Space Complexity: O(1)
 *
 * This approach iterates through all numbers from 1 to n and adds them.
 * It's straightforward and easy to understand, but not the most efficient
 * for large values of n.
 */
function sum_to_n_a(n: number): number {
  // Input validation
  if (!Number.isInteger(n)) {
    throw new Error("Input must be an integer");
  }

  if (n < 0) {
    throw new Error("Input must be non-negative");
  }

  if (n > Number.MAX_SAFE_INTEGER) {
    throw new Error("Input exceeds MAX_SAFE_INTEGER");
  }

  // Handle edge cases
  if (n === 0) return 0;

  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i;
  }

  return sum;
}

// ============================================================================
// IMPLEMENTATION B: Mathematical Formula (Gauss's Formula)
// ============================================================================

/**
 * Sum to n using mathematical formula: n(n+1)/2
 *
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 *
 * This is the most efficient approach using the famous Gauss formula.
 * It calculates the sum in constant time regardless of the input size.
 * This is the optimal solution for this problem.
 */
function sum_to_n_b(n: number): number {
  // Input validation
  if (!Number.isInteger(n)) {
    throw new Error("Input must be an integer");
  }

  if (n < 0) {
    throw new Error("Input must be non-negative");
  }

  if (n > Number.MAX_SAFE_INTEGER) {
    throw new Error("Input exceeds MAX_SAFE_INTEGER");
  }

  // Handle edge cases
  if (n === 0) return 0;

  // Use Gauss's formula: n(n+1)/2
  // We need to be careful about integer overflow
  if (n > Math.sqrt(Number.MAX_SAFE_INTEGER * 2)) {
    throw new Error("Input too large, may cause overflow");
  }

  return (n * (n + 1)) / 2;
}

// ============================================================================
// IMPLEMENTATION C: Recursive Approach
// ============================================================================

/**
 * Sum to n using recursive approach
 *
 * Time Complexity: O(n)
 * Space Complexity: O(n) - due to call stack
 *
 * This approach uses recursion to calculate the sum. While elegant,
 * it's less efficient than the iterative approach due to function call overhead
 * and potential stack overflow for large inputs.
 */
function sum_to_n_c(n: number): number {
  // Input validation
  if (!Number.isInteger(n)) {
    throw new Error("Input must be an integer");
  }

  if (n < 0) {
    throw new Error("Input must be non-negative");
  }

  if (n > Number.MAX_SAFE_INTEGER) {
    throw new Error("Input exceeds MAX_SAFE_INTEGER");
  }

  // Handle edge cases
  if (n === 0) return 0;

  // Check for potential stack overflow
  if (n > 10000) {
    throw new Error(
      "Input too large for recursive approach (risk of stack overflow)"
    );
  }

  // Recursive case
  if (n === 1) {
    return 1;
  }

  return n + sum_to_n_c(n - 1);
}

// ============================================================================
// PERFORMANCE TESTING UTILITIES
// ============================================================================

/**
 * Performance testing function to measure execution time
 */
function measurePerformance(
  fn: (n: number) => number,
  n: number,
  iterations: number = 1000
): number {
  const start = performance.now();

  for (let i = 0; i < iterations; i++) {
    fn(n);
  }

  const end = performance.now();
  return (end - start) / iterations; // Average time per execution in milliseconds
}

/**
 * Memory usage estimation (approximate)
 */
function estimateMemoryUsage(fn: (n: number) => number, n: number): string {
  if (fn === sum_to_n_a) return "O(1) - Constant memory";
  if (fn === sum_to_n_b) return "O(1) - Constant memory";
  if (fn === sum_to_n_c) return `O(n) - ~${n * 8} bytes (call stack)`;
  return "Unknown";
}

// ============================================================================
// COMPREHENSIVE TEST SUITE
// ============================================================================

interface TestCase {
  input: number;
  expected: number;
  description: string;
}

const testCases: TestCase[] = [
  // Basic cases
  { input: 0, expected: 0, description: "Zero input" },
  { input: 1, expected: 1, description: "Single number" },
  { input: 2, expected: 3, description: "Two numbers" },
  { input: 3, expected: 6, description: "Three numbers" },
  {
    input: 5,
    expected: 15,
    description: "Five numbers (example from problem)",
  },

  // Edge cases
  { input: 10, expected: 55, description: "Ten numbers" },
  { input: 100, expected: 5050, description: "Hundred numbers" },
  { input: 1000, expected: 500500, description: "Thousand numbers" },

  // Large numbers (within safe integer range)
  { input: 10000, expected: 50005000, description: "Ten thousand numbers" },
  {
    input: 100000,
    expected: 5000050000,
    description: "Hundred thousand numbers",
  },

  // Boundary cases
  {
    input: Number.MAX_SAFE_INTEGER,
    expected: (Number.MAX_SAFE_INTEGER * (Number.MAX_SAFE_INTEGER + 1)) / 2,
    description: "Maximum safe integer",
  },
];

/**
 * Run comprehensive tests on all implementations
 */
function runTests(): void {
  console.log("🧪 Running Comprehensive Test Suite for sum_to_n functions\n");

  const implementations = [
    { name: "Iterative (A)", fn: sum_to_n_a },
    { name: "Mathematical (B)", fn: sum_to_n_b },
    { name: "Recursive (C)", fn: sum_to_n_c },
  ];

  let allTestsPassed = true;

  for (const impl of implementations) {
    console.log(`\n📊 Testing ${impl.name}:`);
    console.log("=".repeat(50));

    let passed = 0;
    let failed = 0;

    for (const testCase of testCases) {
      try {
        const result = impl.fn(testCase.input);
        const success = result === testCase.expected;

        if (success) {
          console.log(
            `✅ ${testCase.description}: ${testCase.input} → ${result}`
          );
          passed++;
        } else {
          console.log(
            `❌ ${testCase.description}: ${testCase.input} → ${result} (expected: ${testCase.expected})`
          );
          failed++;
          allTestsPassed = false;
        }
      } catch (error) {
        console.log(
          `⚠️  ${testCase.description}: ${testCase.input} → Error: ${
            (error as Error).message
          }`
        );
        failed++;
        allTestsPassed = false;
      }
    }

    console.log(`\n📈 Results: ${passed} passed, ${failed} failed`);
  }

  console.log("\n" + "=".repeat(60));
  if (allTestsPassed) {
    console.log("🎉 All tests passed!");
  } else {
    console.log("❌ Some tests failed. Check the output above.");
  }
}

// ============================================================================
// PERFORMANCE COMPARISON
// ============================================================================

/**
 * Compare performance of all three implementations
 */
function comparePerformance(): void {
  console.log("\n⚡ Performance Comparison\n");
  console.log("=".repeat(60));

  const testSizes = [10, 100, 1000, 10000];
  const iterations = 1000;

  for (const size of testSizes) {
    console.log(`\n📏 Testing with n = ${size.toLocaleString()}:`);
    console.log("-".repeat(40));

    try {
      const timeA = measurePerformance(sum_to_n_a, size, iterations);
      const timeB = measurePerformance(sum_to_n_b, size, iterations);

      console.log(`Iterative (A):     ${timeA.toFixed(4)}ms avg`);
      console.log(`Mathematical (B):  ${timeB.toFixed(4)}ms avg`);
      console.log(
        `Memory (A):        ${estimateMemoryUsage(sum_to_n_a, size)}`
      );
      console.log(
        `Memory (B):        ${estimateMemoryUsage(sum_to_n_b, size)}`
      );

      // Only test recursive for smaller sizes
      if (size <= 1000) {
        try {
          const timeC = measurePerformance(sum_to_n_c, size, iterations);
          console.log(`Recursive (C):     ${timeC.toFixed(4)}ms avg`);
          console.log(
            `Memory (C):        ${estimateMemoryUsage(sum_to_n_c, size)}`
          );
        } catch (error) {
          console.log(
            `Recursive (C):     Skipped (${(error as Error).message})`
          );
        }
      } else {
        console.log(`Recursive (C):     Skipped (too large for recursion)`);
      }
    } catch (error) {
      console.log(`Error testing size ${size}: ${(error as Error).message}`);
    }
  }
}

// ============================================================================
// VALIDATION AND ERROR HANDLING TESTS
// ============================================================================

/**
 * Test error handling and edge cases
 */
function testErrorHandling(): void {
  console.log("\n🛡️  Error Handling Tests\n");
  console.log("=".repeat(60));

  const errorTestCases = [
    { input: -1, description: "Negative number" },
    { input: 1.5, description: "Decimal number" },
    { input: NaN, description: "NaN input" },
    { input: Infinity, description: "Infinity input" },
    { input: -Infinity, description: "Negative infinity" },
    {
      input: Number.MAX_SAFE_INTEGER + 1,
      description: "Exceeds MAX_SAFE_INTEGER",
    },
  ];

  const implementations = [
    { name: "Iterative (A)", fn: sum_to_n_a },
    { name: "Mathematical (B)", fn: sum_to_n_b },
    { name: "Recursive (C)", fn: sum_to_n_c },
  ];

  for (const impl of implementations) {
    console.log(`\n🔍 Testing ${impl.name} error handling:`);

    for (const testCase of errorTestCases) {
      try {
        impl.fn(testCase.input);
        console.log(
          `❌ ${testCase.description}: Should have thrown error but didn't`
        );
      } catch (error) {
        console.log(
          `✅ ${testCase.description}: Correctly threw error - ${
            (error as Error).message
          }`
        );
      }
    }
  }
}

// ============================================================================
// MATHEMATICAL VERIFICATION
// ============================================================================

/**
 * Verify the mathematical correctness using different approaches
 */
function mathematicalVerification(): void {
  console.log("\n🔬 Mathematical Verification\n");
  console.log("=".repeat(60));

  const verificationCases = [1, 2, 3, 4, 5, 10, 20, 50, 100];

  console.log(
    "Verifying that all implementations produce identical results:\n"
  );

  for (const n of verificationCases) {
    try {
      const resultA = sum_to_n_a(n);
      const resultB = sum_to_n_b(n);
      const resultC = sum_to_n_c(n);

      const allEqual = resultA === resultB && resultB === resultC;

      console.log(
        `n = ${n}: A=${resultA}, B=${resultB}, C=${resultC} ${
          allEqual ? "✅" : "❌"
        }`
      );

      if (!allEqual) {
        console.log(`   ⚠️  Results don't match for n = ${n}`);
      }
    } catch (error) {
      console.log(`n = ${n}: Error - ${(error as Error).message}`);
    }
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

/**
 * Run all tests and comparisons
 */
function runAllTests(): void {
  console.log("🚀 Starting Comprehensive sum_to_n Analysis\n");
  console.log("=".repeat(80));

  // Run all test suites
  runTests();
  testErrorHandling();
  mathematicalVerification();
  comparePerformance();

  console.log("\n" + "=".repeat(80));
  console.log("✨ Analysis complete!");
  console.log("\n📋 Summary:");
  console.log(
    "• Implementation A (Iterative): O(n) time, O(1) space - Good for most cases"
  );
  console.log(
    "• Implementation B (Mathematical): O(1) time, O(1) space - Optimal solution"
  );
  console.log(
    "• Implementation C (Recursive): O(n) time, O(n) space - Elegant but limited"
  );
  console.log(
    "\n🏆 Recommendation: Use Implementation B (Mathematical) for best performance"
  );
}

// Export functions for use in other modules
export {
  sum_to_n_a,
  sum_to_n_b,
  sum_to_n_c,
  runAllTests,
  runTests,
  comparePerformance,
  testErrorHandling,
  mathematicalVerification,
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests();
}
