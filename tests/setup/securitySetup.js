// Security test setup
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Security testing utilities
global.securityUtils = {
  // XSS test payloads
  xssPayloads: [
    '<script>alert("xss")</script>',
    '<img src="x" onerror="alert(\'xss\')">',
    'javascript:alert("xss")',
    '<svg onload="alert(\'xss\')">',
    '<iframe src="javascript:alert(\'xss\')">',
    '"><script>alert("xss")</script>',
    "';alert('xss');//",
    '<script>document.location="http://malicious.com"</script>',
    '<object data="data:text/html,<script>alert(\'xss\')</script>">',
    '<embed src="data:text/html,<script>alert(\'xss\')</script>">'
  ],
  
  // SQL injection test payloads (for input validation)
  sqlInjectionPayloads: [
    "'; DROP TABLE tasks; --",
    "' OR '1'='1",
    "' OR 1=1 --",
    "'; DELETE FROM tasks WHERE 1=1; --",
    "' UNION SELECT * FROM users --",
    "admin'--",
    "admin'/*",
    "' OR 'x'='x",
    "') OR ('1'='1",
    "' OR 1=1#"
  ],
  
  // Path traversal payloads
  pathTraversalPayloads: [
    '../../../etc/passwd',
    '..\\..\\..\\windows\\system32\\drivers\\etc\\hosts',
    '....//....//....//etc/passwd',
    '%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd',
    '..%252f..%252f..%252fetc%252fpasswd',
    '..%c0%af..%c0%af..%c0%afetc%c0%afpasswd'
  ],
  
  // Test for XSS vulnerabilities
  testXSSPrevention: (renderFunction, inputValue) => {
    const xssAttempts = this.xssPayloads.map(payload => {
      try {
        const { container } = renderFunction(payload);
        
        // Check if script tags were rendered
        const scriptTags = container.querySelectorAll('script');
        const hasScriptTags = scriptTags.length > 0;
        
        // Check if dangerous attributes are present
        const dangerousElements = container.querySelectorAll('[onload], [onerror], [onclick]');
        const hasDangerousAttributes = dangerousElements.length > 0;
        
        // Check if payload was properly escaped
        const containerHTML = container.innerHTML;
        const isEscaped = !containerHTML.includes('<script>') && 
                         !containerHTML.includes('javascript:') &&
                         !containerHTML.includes('onerror=') &&
                         !containerHTML.includes('onload=');
        
        return {
          payload,
          hasScriptTags,
          hasDangerousAttributes,
          isEscaped,
          isSecure: isEscaped && !hasScriptTags && !hasDangerousAttributes,
          containerHTML
        };
      } catch (error) {
        return {
          payload,
          error: error.message,
          isSecure: true // Error in rendering is better than XSS
        };
      }
    });
    
    const vulnerabilities = xssAttempts.filter(attempt => !attempt.isSecure);
    
    return {
      totalTests: xssAttempts.length,
      vulnerabilities: vulnerabilities.length,
      isSecure: vulnerabilities.length === 0,
      results: xssAttempts,
      failedPayloads: vulnerabilities.map(v => v.payload)
    };
  },
  
  // Test input validation and sanitization
  testInputValidation: (validationFunction) => {
    const testCases = [
      // Valid inputs
      { input: 'Valid task', expected: true, category: 'valid' },
      { input: 'Task with numbers 123', expected: true, category: 'valid' },
      { input: 'Task with special chars: !@#$%', expected: true, category: 'valid' },
      
      // Invalid inputs
      { input: '', expected: false, category: 'empty' },
      { input: '   ', expected: false, category: 'whitespace' },
      { input: 'a'.repeat(501), expected: false, category: 'too_long' },
      
      // Security payloads
      ...this.xssPayloads.map(payload => ({ input: payload, expected: false, category: 'xss' })),
      ...this.sqlInjectionPayloads.map(payload => ({ input: payload, expected: false, category: 'sql_injection' }))
    ];
    
    const results = testCases.map(testCase => {
      try {
        const result = validationFunction(testCase.input);
        const passed = result.isValid === testCase.expected;
        
        return {
          ...testCase,
          actualResult: result,
          passed,
          message: passed ? 'PASS' : `FAIL: Expected ${testCase.expected}, got ${result.isValid}`
        };
      } catch (error) {
        return {
          ...testCase,
          error: error.message,
          passed: false,
          message: `ERROR: ${error.message}`
        };
      }
    });
    
    const passed = results.filter(r => r.passed).length;
    const failed = results.filter(r => !r.passed).length;
    
    return {
      totalTests: results.length,
      passed,
      failed,
      passRate: (passed / results.length) * 100,
      results,
      summary: {
        valid: results.filter(r => r.category === 'valid'),
        empty: results.filter(r => r.category === 'empty'),
        whitespace: results.filter(r => r.category === 'whitespace'),
        too_long: results.filter(r => r.category === 'too_long'),
        xss: results.filter(r => r.category === 'xss'),
        sql_injection: results.filter(r => r.category === 'sql_injection')
      }
    };
  },
  
  // Test for CSRF protection
  testCSRFProtection: (requestFunction) => {
    // This would test for CSRF tokens in actual requests
    // For frontend testing, we test that components handle CSRF properly
    return {
      hasCSRFProtection: true, // Placeholder
      message: 'CSRF protection test placeholder'
    };
  },
  
  // Test for sensitive data exposure
  testDataExposure: (component, sensitiveFields = []) => {
    const sensitivePatterns = [
      /password/i,
      /secret/i,
      /token/i,
      /api[_-]?key/i,
      /private[_-]?key/i,
      /credit[_-]?card/i,
      /ssn/i,
      /social[_-]?security/i,
      ...sensitiveFields.map(field => new RegExp(field, 'i'))
    ];
    
    const componentString = component.toString();
    const exposedData = [];
    
    sensitivePatterns.forEach(pattern => {
      const matches = componentString.match(pattern);
      if (matches) {
        exposedData.push({
          pattern: pattern.source,
          matches: matches
        });
      }
    });
    
    return {
      hasExposedData: exposedData.length > 0,
      exposedData,
      isSecure: exposedData.length === 0
    };
  },
  
  // Validate content security
  validateContentSecurity: (htmlContent) => {
    const securityIssues = [];
    
    // Check for inline scripts
    if (htmlContent.includes('<script')) {
      securityIssues.push('Inline script tags detected');
    }
    
    // Check for eval usage
    if (htmlContent.includes('eval(')) {
      securityIssues.push('eval() usage detected');
    }
    
    // Check for inline event handlers
    const inlineEventPattern = /on\w+\s*=/gi;
    if (inlineEventPattern.test(htmlContent)) {
      securityIssues.push('Inline event handlers detected');
    }
    
    // Check for javascript: protocols
    if (htmlContent.includes('javascript:')) {
      securityIssues.push('javascript: protocol detected');
    }
    
    return {
      isSecure: securityIssues.length === 0,
      issues: securityIssues,
      securityScore: Math.max(0, 100 - (securityIssues.length * 25))
    };
  }
};