import { nanoid } from 'nanoid';
import type { Rule, Statement, ASTNode } from '../types/waf';

/**
 * Converts AWS WAF Rule Statement to internal AST representation
 */
export function statementToAST(statement: Statement, isRootStatement = false): ASTNode {
  // Handle AWS WAF wrapped format
  if ('ByteMatchStatement' in (statement as any)) {
    return statementToAST((statement as any).ByteMatchStatement);
  }
  if ('GeoMatchStatement' in (statement as any)) {
    return statementToAST((statement as any).GeoMatchStatement);
  }
  if ('IPSetReferenceStatement' in (statement as any)) {
    return statementToAST((statement as any).IPSetReferenceStatement);
  }
  if ('RegexMatchStatement' in (statement as any)) {
    return statementToAST((statement as any).RegexMatchStatement);
  }
  if ('AndStatement' in (statement as any)) {
    const andStatement = (statement as any).AndStatement;
    const logicalNode = {
      id: nanoid(),
      type: 'and' as const,
      data: {},
      children: andStatement.Statements.map((stmt: any) => statementToAST(stmt)),
    };
    
    // If this is a root statement and not inside a RateBasedStatement, wrap with regular node
    if (isRootStatement) {
      return {
        id: nanoid(),
        type: 'regular',
        data: {},
        children: [logicalNode],
      };
    }
    
    return logicalNode;
  }
  if ('OrStatement' in (statement as any)) {
    const orStatement = (statement as any).OrStatement;
    const logicalNode = {
      id: nanoid(),
      type: 'or' as const,
      data: {},
      children: orStatement.Statements.map((stmt: any) => statementToAST(stmt)),
    };
    
    // If this is a root statement and not inside a RateBasedStatement, wrap with regular node
    if (isRootStatement) {
      return {
        id: nanoid(),
        type: 'regular',
        data: {},
        children: [logicalNode],
      };
    }
    
    return logicalNode;
  }
  if ('NotStatement' in (statement as any)) {
    return statementToAST((statement as any).NotStatement);
  }
  if ('RateBasedStatement' in (statement as any)) {
    return statementToAST((statement as any).RateBasedStatement);
  }

  // ByteMatch Statement
  if ('SearchString' in statement) {
    return {
      id: nanoid(),
      type: 'byteMatch',
      data: {
        SearchString: statement.SearchString,
        FieldToMatch: statement.FieldToMatch,
        TextTransformations: statement.TextTransformations,
        PositionalConstraint: statement.PositionalConstraint,
      },
    };
  }

  // GeoMatch Statement
  if ('CountryCodes' in statement) {
    return {
      id: nanoid(),
      type: 'geoMatch',
      data: {
        CountryCodes: statement.CountryCodes,
        ForwardedIPConfig: statement.ForwardedIPConfig,
      },
    };
  }

  // IPSet Reference Statement
  if ('ARN' in statement) {
    return {
      id: nanoid(),
      type: 'ipSetRef',
      data: {
        ARN: statement.ARN,
        IPSetForwardedIPConfig: statement.IPSetForwardedIPConfig,
      },
    };
  }

  // Regex Match Statement
  if ('RegexString' in statement) {
    return {
      id: nanoid(),
      type: 'regexMatch',
      data: {
        RegexString: statement.RegexString,
        FieldToMatch: statement.FieldToMatch,
        TextTransformations: statement.TextTransformations,
      },
    };
  }

  // Rate-based Statement
  if ('Limit' in statement) {
    const rateStatement = statement as any;
    const astNode: ASTNode = {
      id: nanoid(),
      type: 'rateBase',
      data: {
        Limit: rateStatement.Limit,
        AggregateKeyType: rateStatement.AggregateKeyType,
        ...(rateStatement.EvaluationWindowSec && { EvaluationWindowSec: rateStatement.EvaluationWindowSec }),
        ...(rateStatement.ForwardedIPConfig && { ForwardedIPConfig: rateStatement.ForwardedIPConfig }),
      },
    };

    if (statement.ScopeDownStatement) {
      // Handle bare Statements array by wrapping it in OrStatement
      let scopeDownStatement: any = statement.ScopeDownStatement;
      if ('Statements' in scopeDownStatement && !('OrStatement' in scopeDownStatement) && !('AndStatement' in scopeDownStatement)) {
        scopeDownStatement = { OrStatement: { Statements: scopeDownStatement.Statements } };
      }
      astNode.children = [statementToAST(scopeDownStatement)];
    }

    return astNode;
  }

  // Generic Statements array (fallback for unknown structures)
  if ('Statements' in statement && Array.isArray(statement.Statements)) {
    const statementObj = statement as any;
    const statementArray = statementObj.Statements;
    
    // If we get here, it means we have a Statements array but it wasn't wrapped
    // in OrStatement or AndStatement. Default to OR since that's more common in AWS WAF.
    return {
      id: nanoid(),
      type: 'or',
      data: {},
      children: statementArray.map((stmt: any) => statementToAST(stmt)),
    };
  }



  // NOT Statement
  if ('Statement' in statement) {
    return {
      id: nanoid(),
      type: 'not',
      data: {},
      children: [statementToAST((statement as any).Statement)],
    };
  }

  // Fallback for unknown statement types
  console.warn('Unknown statement type:', statement);
  return {
    id: nanoid(),
    type: 'byteMatch',
    data: {
      SearchString: 'unknown',
      FieldToMatch: { UriPath: {} },
      TextTransformations: [{ Priority: 0, Type: 'NONE' }],
      PositionalConstraint: 'CONTAINS',
    },
  };
}

/**
 * Converts internal AST representation back to AWS WAF Rule Statement
 */
export function astToStatement(ast: ASTNode): Statement {
  console.log('Converting AST to Statement:', ast.type, ast.data);
  switch (ast.type) {
    case 'byteMatch':
      return {
        SearchString: ast.data.SearchString || '',
        FieldToMatch: ast.data.FieldToMatch || { UriPath: {} },
        TextTransformations: ast.data.TextTransformations || [{ Priority: 0, Type: 'NONE' }],
        PositionalConstraint: ast.data.PositionalConstraint || 'CONTAINS',
      };

    case 'geoMatch':
      const geoStatement: any = {
        CountryCodes: ast.data.CountryCodes || [],
      };
      if (ast.data.ForwardedIPConfig) {
        geoStatement.ForwardedIPConfig = ast.data.ForwardedIPConfig;
      }
      return geoStatement;

    case 'ipSetRef':
      const ipSetStatement: any = {
        ARN: ast.data.ARN || '',
      };
      if (ast.data.IPSetForwardedIPConfig) {
        ipSetStatement.IPSetForwardedIPConfig = ast.data.IPSetForwardedIPConfig;
      }
      return ipSetStatement;

    case 'regexMatch':
      return {
        RegexString: ast.data.RegexString || '',
        FieldToMatch: ast.data.FieldToMatch || { UriPath: {} },
        TextTransformations: ast.data.TextTransformations || [{ Priority: 0, Type: 'NONE' }],
      };

     case 'rateBase':
      const rateStatement: any = {
        Limit: ast.data.Limit || 1000,
        AggregateKeyType: ast.data.AggregateKeyType || 'IP',
      };
      if (ast.data.EvaluationWindowSec) {
        rateStatement.EvaluationWindowSec = ast.data.EvaluationWindowSec;
      }
      if (ast.data.ForwardedIPConfig) {
        rateStatement.ForwardedIPConfig = ast.data.ForwardedIPConfig;
      }
      if (ast.children && ast.children.length > 0) {
        const childAST = ast.children[0];
        const childStatement = astToStatement(childAST);
        // Wrap the child statement in proper AWS format
        rateStatement.ScopeDownStatement = wrapChildStatement(childAST, childStatement);
      }
      return rateStatement;

     case 'regular':
       // Regular nodes should have exactly one child (the logical node)
       if (!ast.children || ast.children.length !== 1) {
         throw new Error('Regular rule node must have exactly one logical child');
       }
       // Return the child's statement directly (will be wrapped at rule level)
       return astToStatement(ast.children[0]);

     case 'and':
       return {
         Statements: (ast.children || []).map(child => {
           const childStatement = astToStatement(child);
           return wrapChildStatement(child, childStatement);
         }),
       };

     case 'or':
       return {
         Statements: (ast.children || []).map(child => {
           const childStatement = astToStatement(child);
           return wrapChildStatement(child, childStatement);
         }),
       };

    case 'not':
      if (!ast.children || ast.children.length === 0) {
        throw new Error('NOT statement must have exactly one child');
      }
      const child = ast.children[0];
      const childStatement = astToStatement(child);
      return {
        Statement: wrapChildStatement(child, childStatement),
      };

    default:
      throw new Error(`Unknown AST node type: ${ast.type}`);
  }
}

/**
 * Converts a complete Rule to AST representation
 */
export function ruleToAST(rule: Rule): ASTNode {
  // Check if this is a rate-based rule (has RateBasedStatement at root)
  const hasRateBasedStatement = 'RateBasedStatement' in (rule.Statement as any);
  
  // Only mark as root statement for non-rate-based rules
  return statementToAST(rule.Statement, !hasRateBasedStatement);
}

/**
 * Wraps a statement in AWS WAF format
 */
function wrapStatement(statement: any, type: string): any {
  return { [type]: statement };
}

/**
 * Wraps a child statement in proper AWS WAF format based on AST type
 */
function wrapChildStatement(ast: ASTNode, statement: any): any {
  console.log('Wrapping child statement:', ast.type, statement);
  switch (ast.type) {
    case 'byteMatch':
      return { ByteMatchStatement: statement };
    case 'geoMatch':
      return { GeoMatchStatement: statement };
    case 'ipSetRef':
      return { IPSetReferenceStatement: statement };
    case 'regexMatch':
      return { RegexMatchStatement: statement };
    case 'and':
      return { AndStatement: statement };
    case 'or':
      return { OrStatement: statement };
    case 'not':
      return { NotStatement: statement };
    case 'rateBase':
      return { RateBasedStatement: statement };
    case 'regular':
      // Regular nodes should not be wrapped as children, they are root-level wrappers
      return statement;
    default:
      return statement;
  }
}

/**
 * Converts AST back to a complete Rule (preserving metadata)
 */
export function astToRule(ast: ASTNode, existingRule: Rule): Rule {
  const statement = astToStatement(ast);
  let wrappedStatement;
  
  // Wrap the statement in proper AWS format based on AST type
  switch (ast.type) {
    case 'byteMatch':
      wrappedStatement = wrapStatement(statement, 'ByteMatchStatement');
      break;
    case 'geoMatch':
      wrappedStatement = wrapStatement(statement, 'GeoMatchStatement');
      break;
    case 'ipSetRef':
      wrappedStatement = wrapStatement(statement, 'IPSetReferenceStatement');
      break;
    case 'regexMatch':
      wrappedStatement = wrapStatement(statement, 'RegexMatchStatement');
      break;
    case 'regular':
      // Regular nodes contain the actual logical statement as their child
      // The statement is already the logical statement, so we need to wrap it based on the child type
      if (ast.children && ast.children.length === 1) {
        const childType = ast.children[0].type;
        if (childType === 'or') {
          wrappedStatement = wrapStatement(statement, 'OrStatement');
        } else if (childType === 'and') {
          wrappedStatement = wrapStatement(statement, 'AndStatement');
        } else if (childType === 'not') {
          wrappedStatement = wrapStatement(statement, 'NotStatement');
        } else {
          wrappedStatement = statement;
        }
      } else {
        wrappedStatement = statement;
      }
      break;
    case 'and':
      wrappedStatement = wrapStatement(statement, 'AndStatement');
      break;
    case 'or':
      wrappedStatement = wrapStatement(statement, 'OrStatement');
      break;
    case 'not':
      wrappedStatement = wrapStatement(statement, 'NotStatement');
      break;
    case 'rateBase':
      wrappedStatement = wrapStatement(statement, 'RateBasedStatement');
      break;
    default:
      wrappedStatement = statement;
  }

  return {
    ...existingRule,
    Statement: wrappedStatement,
  };
}