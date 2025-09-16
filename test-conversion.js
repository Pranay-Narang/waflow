// Quick test for AST conversion
const testRule = {
  "Name": "test",
  "Priority": 2,
  "Statement": {
    "RateBasedStatement": {
      "Limit": 300,
      "AggregateKeyType": "IP",
      "EvaluationWindowSec": 120,
      "ScopeDownStatement": {
        "OrStatement": {
          "Statements": [
            {
              "ByteMatchStatement": {
                "SearchString": "open",
                "FieldToMatch": { "UriPath": {} },
                "TextTransformations": [{ "Priority": 0, "Type": "LOWERCASE" }],
                "PositionalConstraint": "CONTAINS"
              }
            },
            {
              "ByteMatchStatement": {
                "SearchString": "/api/test",
                "FieldToMatch": { "UriPath": {} },
                "TextTransformations": [{ "Priority": 0, "Type": "NONE" }],
                "PositionalConstraint": "CONTAINS"
              }
            }
          ]
        }
      }
    }
  },
  "Action": { "Block": {} },
  "VisibilityConfig": {
    "SampledRequestsEnabled": true,
    "CloudWatchMetricsEnabled": true,
    "MetricName": "test"
  }
};

console.log('Test rule structure:');
console.log('Has RateBasedStatement:', 'RateBasedStatement' in testRule.Statement);
console.log('Has ScopeDownStatement:', 'ScopeDownStatement' in testRule.Statement.RateBasedStatement);
console.log('Has OrStatement:', 'OrStatement' in testRule.Statement.RateBasedStatement.ScopeDownStatement);
console.log('First statement is ByteMatchStatement:', 'ByteMatchStatement' in testRule.Statement.RateBasedStatement.ScopeDownStatement.OrStatement.Statements[0]);