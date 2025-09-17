// AWS WAFv2 Rule Types
export interface Rule {
  Name: string;
  Priority: number;
  Statement: Statement;
  Action: RuleAction;
  VisibilityConfig: VisibilityConfig;
}

export interface VisibilityConfig {
  SampledRequestsEnabled: boolean;
  CloudWatchMetricsEnabled: boolean;
  MetricName: string;
}

export interface RuleAction {
  Allow?: {};
  Block?: {};
  Count?: {};
}

export type Statement = 
  | ByteMatchStatement
  | GeoMatchStatement
  | IPSetReferenceStatement
  | RegexMatchStatement
  | AndStatement
  | OrStatement
  | NotStatement
  | RateBasedStatement;

export interface ByteMatchStatement {
  SearchString: string;
  FieldToMatch: FieldToMatch;
  TextTransformations: TextTransformation[];
  PositionalConstraint: PositionalConstraint;
}

export interface GeoMatchStatement {
  CountryCodes: string[];
  ForwardedIPConfig?: ForwardedIPConfig;
}

export interface IPSetReferenceStatement {
  ARN: string;
  IPSetForwardedIPConfig?: ForwardedIPConfig;
}

export interface RegexMatchStatement {
  RegexString: string;
  FieldToMatch: FieldToMatch;
  TextTransformations: TextTransformation[];
}

export interface AndStatement {
  Statements: Statement[];
}

export interface OrStatement {
  Statements: Statement[];
}

export interface NotStatement {
  Statement: Statement;
}

export interface RateBasedStatement {
  Limit: number;
  AggregateKeyType: "IP" | "FORWARDED_IP" | "CONSTANT";
  EvaluationWindowSec?: number;
  ScopeDownStatement?: Statement;
  ForwardedIPConfig?: ForwardedIPConfig;
}

export interface FieldToMatch {
  SingleHeader?: { Name: string };
  SingleQueryArgument?: { Name: string };
  AllQueryArguments?: {};
  UriPath?: {};
  QueryString?: {};
  Body?: {};
  Method?: {};
  JsonBody?: { MatchPattern: any; MatchScope: string };
}

export interface TextTransformation {
  Priority: number;
  Type: string;
}

export interface ForwardedIPConfig {
  HeaderName: string;
  FallbackBehavior: "MATCH" | "NO_MATCH";
}

export type PositionalConstraint = 
  | "EXACTLY"
  | "STARTS_WITH"
  | "ENDS_WITH"
  | "CONTAINS"
  | "CONTAINS_WORD";

// Internal AST Node Types for Canvas
export type ASTNode = {
  id: string;
  type: ASTNodeType;
  data: any;
  children?: ASTNode[];
};

export type ASTNodeType = 
  | "and"
  | "or"
  | "not"
  | "rateBase"
  | "regular"
  | "byteMatch"
  | "geoMatch"
  | "ipSetRef"
  | "regexMatch";