/**
 * Quick Demo for Problem 4: Three ways to sum to n
 * 
 * This is a simplified demo to quickly showcase the three implementations
 * and their performance characteristics.
 */

// ============================================================================
// IMPLEMENTATIONS
// ============================================================================

function sum_to_n_a(n) {
    if (!Number.isInteger(n) || n < 0) {
        throw new Error('Input must be a non-negative integer');
    }
    if (n === 0) return 0;

    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}

function sum_to_n_b(n) {
    if (!Number.isInteger(n) || n < 0) {
        throw new Error('Input must be a non-negative integer');
    }
    if (n === 0) return 0;

    return (n * (n + 1)) / 2;
}

function sum_to_n_c(n) {
    if (!Number.isInteger(n) || n < 0) {
        throw new Error('Input must be a non-negative integer');
    }
    if (n === 0) return 0;
    if (n > 10000) {
        throw new Error('Input too large for recursive approach');
    }

    return n === 1 ? 1 : n + sum_to_n_c(n - 1);
}

// ============================================================================
// DEMO FUNCTIONS
// ============================================================================

function runQuickDemo() {
    console.log('🚀 Problem 4: Three ways to sum to n - Quick Demo\n');
    console.log('='.repeat(60));

    // Test cases
    const testCases = [0, 1, 5, 10, 100, 1000];

    console.log('📊 Testing all implementations:\n');
    console.log('n\tIterative\tMathematical\tRecursive\tAll Match');
    console.log('-'.repeat(60));

    for (const n of testCases) {
        try {
            const resultA = sum_to_n_a(n);
            const resultB = sum_to_n_b(n);
            const resultC = sum_to_n_c(n);
            const allMatch = resultA === resultB && resultB === resultC;

            console.log(`${n}\t${resultA}\t\t${resultB}\t\t${resultC}\t\t${allMatch ? '✅' : '❌'}`);
        } catch (error) {
            console.log(`${n}\tError: ${error.message}`);
        }
    }
}

function runPerformanceDemo() {
    console.log('\n⚡ Performance Comparison:\n');
    console.log('='.repeat(60));

    const testValue = 10000;
    const iterations = 1000;

    // Test Iterative
    const startA = performance.now();
    for (let i = 0; i < iterations; i++) {
        sum_to_n_a(testValue);
    }
    const timeA = (performance.now() - startA) / iterations;

    // Test Mathematical
    const startB = performance.now();
    for (let i = 0; i < iterations; i++) {
        sum_to_n_b(testValue);
    }
    const timeB = (performance.now() - startB) / iterations;

    // Test Recursive (fewer iterations due to stack concerns)
    const startC = performance.now();
    for (let i = 0; i < 100; i++) {
        sum_to_n_c(1000); // Smaller number for recursive
    }
    const timeC = (performance.now() - startC) / 100;

    console.log(`Test value: ${testValue}`);
    console.log(`Iterations: ${iterations} (${100} for recursive)\n`);
    console.log(`Iterative (A):     ${timeA.toFixed(4)}ms avg`);
    console.log(`Mathematical (B):  ${timeB.toFixed(4)}ms avg`);
    console.log(`Recursive (C):     ${timeC.toFixed(4)}ms avg (n=1000)`);
    console.log(`\nMathematical is ${(timeA / timeB).toFixed(1)}x faster than Iterative`);
}

function runErrorHandlingDemo() {
    console.log('\n🛡️  Error Handling Demo:\n');
    console.log('='.repeat(60));

    const errorCases = [
        { input: -1, description: 'Negative number' },
        { input: 1.5, description: 'Decimal number' },
        { input: NaN, description: 'NaN input' },
        { input: 15000, description: 'Large number for recursive' }
    ];

    for (const testCase of errorCases) {
        console.log(`Testing: ${testCase.description} (${testCase.input})`);

        try {
            sum_to_n_a(testCase.input);
            console.log('  Iterative: No error (unexpected)');
        } catch (error) {
            console.log(`  Iterative: ✅ ${error.message}`);
        }

        try {
            sum_to_n_b(testCase.input);
            console.log('  Mathematical: No error (unexpected)');
        } catch (error) {
            console.log(`  Mathematical: ✅ ${error.message}`);
        }

        try {
            sum_to_n_c(testCase.input);
            console.log('  Recursive: No error (unexpected)');
        } catch (error) {
            console.log(`  Recursive: ✅ ${error.message}`);
        }
        console.log('');
    }
}

function runComplexityAnalysis() {
    console.log('\n📊 Complexity Analysis:\n');
    console.log('='.repeat(60));

    console.log('Implementation A (Iterative):');
    console.log('  • Time Complexity: O(n)');
    console.log('  • Space Complexity: O(1)');
    console.log('  • Pros: Simple, handles large numbers');
    console.log('  • Cons: Linear time complexity');
    console.log('');

    console.log('Implementation B (Mathematical):');
    console.log('  • Time Complexity: O(1)');
    console.log('  • Space Complexity: O(1)');
    console.log('  • Pros: Optimal performance, constant time');
    console.log('  • Cons: Requires mathematical knowledge');
    console.log('');

    console.log('Implementation C (Recursive):');
    console.log('  • Time Complexity: O(n)');
    console.log('  • Space Complexity: O(n)');
    console.log('  • Pros: Elegant, easy to understand');
    console.log('  • Cons: Stack overflow risk, higher space usage');
    console.log('');

    console.log('🏆 Recommendation: Use Implementation B (Mathematical) for best performance');
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

function main() {
    console.log('🎯 Problem 4: Three ways to sum to n');
    console.log('This demo showcases three different implementations with testing and analysis.\n');

    runQuickDemo();
    runPerformanceDemo();
    runErrorHandlingDemo();
    runComplexityAnalysis();

    console.log('\n✨ Demo completed!');
    console.log('\nThis solution demonstrates:');
    console.log('• Multiple algorithmic approaches');
    console.log('• Performance analysis and optimization');
    console.log('• Comprehensive error handling');
    console.log('• Professional testing practices');
    console.log('• Mathematical verification');
}

// Run the demo
main();
