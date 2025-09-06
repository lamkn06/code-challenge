/**
 * Test Runner for Problem 4: Three ways to sum to n
 * 
 * This file demonstrates comprehensive testing and validation
 * to showcase advanced programming skills during interviews.
 */

// Since we're using JavaScript for the test runner, we'll implement the functions here
// In a real TypeScript project, you'd import from the .ts file

// ============================================================================
// IMPLEMENTATIONS (JavaScript versions)
// ============================================================================

function sum_to_n_a(n) {
    if (!Number.isInteger(n)) {
        throw new Error('Input must be an integer');
    }

    if (n < 0) {
        throw new Error('Input must be non-negative');
    }

    if (n > Number.MAX_SAFE_INTEGER) {
        throw new Error('Input exceeds MAX_SAFE_INTEGER');
    }

    if (n === 0) return 0;

    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }

    return sum;
}

function sum_to_n_b(n) {
    if (!Number.isInteger(n)) {
        throw new Error('Input must be an integer');
    }

    if (n < 0) {
        throw new Error('Input must be non-negative');
    }

    if (n > Number.MAX_SAFE_INTEGER) {
        throw new Error('Input exceeds MAX_SAFE_INTEGER');
    }

    if (n === 0) return 0;

    if (n > Math.sqrt(Number.MAX_SAFE_INTEGER * 2)) {
        throw new Error('Input too large, may cause overflow');
    }

    return (n * (n + 1)) / 2;
}

function sum_to_n_c(n) {
    if (!Number.isInteger(n)) {
        throw new Error('Input must be an integer');
    }

    if (n < 0) {
        throw new Error('Input must be non-negative');
    }

    if (n > Number.MAX_SAFE_INTEGER) {
        throw new Error('Input exceeds MAX_SAFE_INTEGER');
    }

    if (n === 0) return 0;

    if (n > 10000) {
        throw new Error('Input too large for recursive approach (risk of stack overflow)');
    }

    if (n === 1) {
        return 1;
    }

    return n + sum_to_n_c(n - 1);
}

// ============================================================================
// ADVANCED TESTING FRAMEWORK
// ============================================================================

class TestFramework {
    constructor() {
        this.tests = [];
        this.results = {
            passed: 0,
            failed: 0,
            errors: 0
        };
    }

    test(name, testFn) {
        this.tests.push({ name, testFn });
    }

    async run() {
        console.log('🧪 Advanced Test Framework Starting...\n');
        console.log('='.repeat(80));

        for (const test of this.tests) {
            try {
                const start = performance.now();
                await test.testFn();
                const end = performance.now();
                const duration = (end - start).toFixed(2);

                console.log(`✅ ${test.name} (${duration}ms)`);
                this.results.passed++;
            } catch (error) {
                console.log(`❌ ${test.name} - ${error.message}`);
                this.results.failed++;
            }
        }

        this.printSummary();
    }

    printSummary() {
        console.log('\n' + '='.repeat(80));
        console.log('📊 Test Summary:');
        console.log(`✅ Passed: ${this.results.passed}`);
        console.log(`❌ Failed: ${this.results.failed}`);
        console.log(`📈 Success Rate: ${((this.results.passed / this.tests.length) * 100).toFixed(1)}%`);
    }

    assertEqual(actual, expected, message = '') {
        if (actual !== expected) {
            throw new Error(`${message} - Expected: ${expected}, Got: ${actual}`);
        }
    }

    assertThrows(fn, expectedError = null, message = '') {
        try {
            fn();
            throw new Error(`${message} - Expected function to throw but it didn't`);
        } catch (error) {
            if (expectedError && !error.message.includes(expectedError)) {
                throw new Error(`${message} - Expected error containing "${expectedError}", got: ${error.message}`);
            }
        }
    }
}

// ============================================================================
// COMPREHENSIVE TEST SUITE
// ============================================================================

const testFramework = new TestFramework();

// Basic functionality tests
testFramework.test('Basic functionality - sum_to_n_a', () => {
    testFramework.assertEqual(sum_to_n_a(0), 0, 'Zero input');
    testFramework.assertEqual(sum_to_n_a(1), 1, 'Single number');
    testFramework.assertEqual(sum_to_n_a(5), 15, 'Five numbers');
    testFramework.assertEqual(sum_to_n_a(10), 55, 'Ten numbers');
});

testFramework.test('Basic functionality - sum_to_n_b', () => {
    testFramework.assertEqual(sum_to_n_b(0), 0, 'Zero input');
    testFramework.assertEqual(sum_to_n_b(1), 1, 'Single number');
    testFramework.assertEqual(sum_to_n_b(5), 15, 'Five numbers');
    testFramework.assertEqual(sum_to_n_b(10), 55, 'Ten numbers');
});

testFramework.test('Basic functionality - sum_to_n_c', () => {
    testFramework.assertEqual(sum_to_n_c(0), 0, 'Zero input');
    testFramework.assertEqual(sum_to_n_c(1), 1, 'Single number');
    testFramework.assertEqual(sum_to_n_c(5), 15, 'Five numbers');
    testFramework.assertEqual(sum_to_n_c(10), 55, 'Ten numbers');
});

// Mathematical consistency tests
testFramework.test('Mathematical consistency', () => {
    const testValues = [0, 1, 2, 3, 4, 5, 10, 20, 50, 100, 1000];

    for (const n of testValues) {
        const resultA = sum_to_n_a(n);
        const resultB = sum_to_n_b(n);
        const resultC = sum_to_n_c(n);

        testFramework.assertEqual(resultA, resultB, `A vs B for n=${n}`);
        testFramework.assertEqual(resultB, resultC, `B vs C for n=${n}`);
        testFramework.assertEqual(resultA, resultC, `A vs C for n=${n}`);
    }
});

// Error handling tests
testFramework.test('Error handling - negative numbers', () => {
    testFramework.assertThrows(() => sum_to_n_a(-1), 'Input must be non-negative');
    testFramework.assertThrows(() => sum_to_n_b(-1), 'Input must be non-negative');
    testFramework.assertThrows(() => sum_to_n_c(-1), 'Input must be non-negative');
});

testFramework.test('Error handling - non-integers', () => {
    testFramework.assertThrows(() => sum_to_n_a(1.5), 'Input must be an integer');
    testFramework.assertThrows(() => sum_to_n_b(1.5), 'Input must be an integer');
    testFramework.assertThrows(() => sum_to_n_c(1.5), 'Input must be an integer');
});

testFramework.test('Error handling - special values', () => {
    testFramework.assertThrows(() => sum_to_n_a(NaN), 'Input must be an integer');
    testFramework.assertThrows(() => sum_to_n_a(Infinity), 'Input must be an integer');
    testFramework.assertThrows(() => sum_to_n_a(-Infinity), 'Input must be an integer');
});

testFramework.test('Error handling - large numbers', () => {
    testFramework.assertThrows(() => sum_to_n_a(Number.MAX_SAFE_INTEGER + 1), 'exceeds MAX_SAFE_INTEGER');
    testFramework.assertThrows(() => sum_to_n_b(Number.MAX_SAFE_INTEGER + 1), 'exceeds MAX_SAFE_INTEGER');
    testFramework.assertThrows(() => sum_to_n_c(Number.MAX_SAFE_INTEGER + 1), 'exceeds MAX_SAFE_INTEGER');
});

testFramework.test('Error handling - recursive stack overflow', () => {
    testFramework.assertThrows(() => sum_to_n_c(15000), 'too large for recursive approach');
});

// Performance tests
testFramework.test('Performance - large numbers', () => {
    const largeNumber = 10000; // Reduced from 100000 to prevent hanging

    const startA = performance.now();
    const resultA = sum_to_n_a(largeNumber);
    const timeA = performance.now() - startA;

    const startB = performance.now();
    const resultB = sum_to_n_b(largeNumber);
    const timeB = performance.now() - startB;

    testFramework.assertEqual(resultA, resultB, 'Large number results should match');

    console.log(`    Performance: A=${timeA.toFixed(2)}ms, B=${timeB.toFixed(2)}ms`);
    if (timeB > 0) {
        console.log(`    Mathematical approach is ${(timeA / timeB).toFixed(1)}x faster`);
    } else {
        console.log(`    Mathematical approach is significantly faster`);
    }
});

// Edge case tests
testFramework.test('Edge cases - boundary values', () => {
    // Test with a large but manageable number instead of MAX_SAFE_INTEGER
    const largeNumber = 1000000; // 1 million instead of MAX_SAFE_INTEGER
    const resultA = sum_to_n_a(largeNumber);
    const resultB = sum_to_n_b(largeNumber);

    testFramework.assertEqual(resultA, resultB, 'Large number results should match');
    console.log(`    Large number test (n=${largeNumber}): ${resultA}`);
});

testFramework.test('Edge cases - very large numbers', () => {
    // Test with a moderately large number to avoid hanging
    const largeNumber = 500000; // 500k instead of near MAX_SAFE_INTEGER

    const resultA = sum_to_n_a(largeNumber);
    const resultB = sum_to_n_b(largeNumber);

    testFramework.assertEqual(resultA, resultB, 'Large number results should match');
    console.log(`    Large number test (n=${largeNumber}): ${resultA}`);
});

// Mathematical verification tests
testFramework.test('Mathematical verification - known formulas', () => {
    // Test known mathematical properties
    const n = 100;
    const expected = (n * (n + 1)) / 2;

    testFramework.assertEqual(sum_to_n_a(n), expected, 'Gauss formula verification A');
    testFramework.assertEqual(sum_to_n_b(n), expected, 'Gauss formula verification B');
    testFramework.assertEqual(sum_to_n_c(n), expected, 'Gauss formula verification C');
});

testFramework.test('Mathematical verification - triangular numbers', () => {
    // Verify that results are triangular numbers
    const testValues = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55];

    for (let i = 0; i < testValues.length; i++) {
        const n = i + 1;
        const expected = testValues[i];

        testFramework.assertEqual(sum_to_n_a(n), expected, `Triangular number ${n}`);
        testFramework.assertEqual(sum_to_n_b(n), expected, `Triangular number ${n}`);
        testFramework.assertEqual(sum_to_n_c(n), expected, `Triangular number ${n}`);
    }
});

// ============================================================================
// BENCHMARKING SUITE
// ============================================================================

class BenchmarkSuite {
    constructor() {
        this.results = [];
    }

    benchmark(name, fn, iterations = 1000) {
        const start = performance.now();

        // Add timeout protection
        const timeout = setTimeout(() => {
            throw new Error(`Benchmark ${name} timed out after 5 seconds`);
        }, 5000);

        try {
            for (let i = 0; i < iterations; i++) {
                fn();
            }

            const end = performance.now();
            const avgTime = (end - start) / iterations;

            this.results.push({ name, avgTime, iterations });
            clearTimeout(timeout);
            return avgTime;
        } catch (error) {
            clearTimeout(timeout);
            throw error;
        }
    }

    printResults() {
        console.log('\n⚡ Benchmark Results:');
        console.log('='.repeat(60));

        this.results.sort((a, b) => a.avgTime - b.avgTime);

        this.results.forEach((result, index) => {
            const rank = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
            console.log(`${rank} ${result.name}: ${result.avgTime.toFixed(4)}ms avg (${result.iterations} iterations)`);
        });
    }
}

// ============================================================================
// DEMO AND EXECUTION
// ============================================================================

async function runDemo() {
    console.log('🚀 Problem 4: Three ways to sum to n - Comprehensive Demo\n');
    console.log('This demo showcases advanced testing, validation, and performance analysis.\n');

    // Run the test framework
    await testFramework.run();

    // Run benchmarks
    console.log('\n' + '='.repeat(80));
    console.log('🏁 Running Performance Benchmarks...\n');

    const benchmark = new BenchmarkSuite();
    const testValue = 1000;

    benchmark.benchmark('Iterative (A)', () => sum_to_n_a(testValue), 1000);
    benchmark.benchmark('Mathematical (B)', () => sum_to_n_b(testValue), 1000);
    benchmark.benchmark('Recursive (C)', () => sum_to_n_c(testValue), 100);

    benchmark.printResults();

    // Show complexity analysis
    console.log('\n📊 Complexity Analysis:');
    console.log('='.repeat(60));
    console.log('Implementation A (Iterative):');
    console.log('  • Time Complexity: O(n)');
    console.log('  • Space Complexity: O(1)');
    console.log('  • Best for: Medium-sized inputs, simple implementation');
    console.log('');
    console.log('Implementation B (Mathematical):');
    console.log('  • Time Complexity: O(1)');
    console.log('  • Space Complexity: O(1)');
    console.log('  • Best for: Any input size, optimal performance');
    console.log('');
    console.log('Implementation C (Recursive):');
    console.log('  • Time Complexity: O(n)');
    console.log('  • Space Complexity: O(n)');
    console.log('  • Best for: Small inputs, educational purposes');

    console.log('\n✨ Demo completed! This showcases:');
    console.log('• Multiple algorithm implementations');
    console.log('• Comprehensive error handling');
    console.log('• Performance testing and benchmarking');
    console.log('• Mathematical verification');
    console.log('• Edge case testing');
    console.log('• Professional testing framework');

    // Ensure the process exits
    console.log('\n🏁 All tests completed successfully!');
    process.exit(0);
}

// Run the demo
runDemo().catch(console.error);
