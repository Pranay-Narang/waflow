import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Rule, ASTNode } from '../types/waf';
import { ruleToAST, astToRule } from '../utils/astConverter';

interface WafStore {
  // Rule data
  rule: Rule;
  ast: ASTNode | null;
  
  // UI state
  jsonInput: string;
  isJsonValid: boolean;
  validationErrors: string[];
  showWelcome: boolean;
  
  // Sync state
  isUpdatingFromCanvas: boolean;
  isUpdatingFromJson: boolean;
  forceLayoutUpdate: boolean;
  
  // Actions
  setRule: (rule: Rule) => void;
  setAST: (ast: ASTNode | null) => void;
  setJsonInput: (json: string) => void;
  setValidation: (isValid: boolean, errors: string[]) => void;
  setShowWelcome: (show: boolean) => void;
  
  // Sync actions
  syncRuleToAST: () => void;
  syncASTToRule: () => void;
  updateRuleFromJson: (rule: Rule) => void;
  updateASTFromCanvas: (ast: ASTNode | null) => void;
  updateNodeData: (nodeId: string, newData: any) => void;
  updateNodeType: (nodeId: string, newType: string) => void;
  addChildNode: (parentNodeId: string, childType: string, childData: any) => void;
  
  // Generators
  generateDefaultRule: () => Rule;
  resetToDefault: () => void;
  showWelcomeScreen: () => void;
}

const generateRuleName = (): string => `rule-${nanoid()}`;

const generateDefaultRule = (): Rule => {
  const name = generateRuleName();
  return {
    Name: name,
    Priority: 0,
    Statement: {
      RateBasedStatement: {
        Limit: 100,
        EvaluationWindowSec: 300,
        AggregateKeyType: "IP",
        ScopeDownStatement: {
          OrStatement: {
            Statements: [
              {
                ByteMatchStatement: {
                  SearchString: "/api/login",
                  FieldToMatch: { UriPath: {} },
                  TextTransformations: [{ Priority: 0, Type: "NONE" }],
                  PositionalConstraint: "CONTAINS"
                }
              },
              {
                ByteMatchStatement: {
                  SearchString: "/api/register",
                  FieldToMatch: { UriPath: {} },
                  TextTransformations: [{ Priority: 0, Type: "NONE" }],
                  PositionalConstraint: "CONTAINS"
                }
              }
            ]
          }
        }
      }
    } as any,
    Action: { Block: {} },
    VisibilityConfig: {
      SampledRequestsEnabled: true,
      CloudWatchMetricsEnabled: true,
      MetricName: name.replace(/[^a-zA-Z0-9]/g, '')
    }
  };
};

const defaultRule = generateDefaultRule();

export const useWafStore = create<WafStore>((set, get) => ({
  // Initial state
  rule: defaultRule,
  ast: null,
  jsonInput: '',
  isJsonValid: true,
  validationErrors: [],
  showWelcome: true,
  isUpdatingFromCanvas: false,
  isUpdatingFromJson: false,
  forceLayoutUpdate: false,
  
  // Actions
  setRule: (rule: Rule) => {
    const ast = ruleToAST(rule);
    set({ 
      rule, 
      ast,
      jsonInput: JSON.stringify(rule, null, 2),
      showWelcome: false 
    });
    // Auto-save to localStorage
    localStorage.setItem('waf-rule', JSON.stringify(rule));
  },
  
  setAST: (ast: ASTNode | null) => set({ ast }),
  
  setJsonInput: (jsonInput: string) => set({ jsonInput }),
  
  setValidation: (isJsonValid: boolean, validationErrors: string[]) => 
    set({ isJsonValid, validationErrors }),
  
  setShowWelcome: (showWelcome: boolean) => set({ showWelcome }),
  
  // Sync actions
  syncRuleToAST: () => {
    const { rule } = get();
    const ast = ruleToAST(rule);
    set({ ast });
  },
  
  syncASTToRule: () => {
    const { ast, rule } = get();
    if (ast) {
      const newRule = astToRule(ast, rule);
      set({ rule: newRule, jsonInput: JSON.stringify(newRule, null, 2) });
      localStorage.setItem('waf-rule', JSON.stringify(newRule));
    }
  },
  
  updateRuleFromJson: (rule: Rule) => {
    set({ 
      rule, 
      ast: ruleToAST(rule),
      isUpdatingFromJson: true,
      forceLayoutUpdate: true  // Always force layout when JSON changes
    });
    localStorage.setItem('waf-rule', JSON.stringify(rule));
    // Reset flags after a tick
    setTimeout(() => set({ 
      isUpdatingFromJson: false,
      forceLayoutUpdate: false 
    }), 0);
  },
  
  updateASTFromCanvas: (ast: ASTNode | null) => {
    if (ast) {
      const { rule } = get();
      const newRule = astToRule(ast, rule);
      set({ 
        ast, 
        rule: newRule,
        jsonInput: JSON.stringify(newRule, null, 2),
        isUpdatingFromCanvas: true 
      });
      localStorage.setItem('waf-rule', JSON.stringify(newRule));
      // Reset flag after a tick
      setTimeout(() => set({ isUpdatingFromCanvas: false }), 0);
    } else {
      set({ ast });
    }
  },

  updateNodeData: (nodeId: string, newData: any) => {
    console.log('Store updateNodeData called:', { nodeId, newData });
    const { ast } = get();
    if (!ast) {
      console.log('No AST found in store');
      return;
    }
    
    const updateNodeInAST = (node: ASTNode): ASTNode => {
      if (node.id === nodeId) {
        console.log('Found node to update:', node.id, 'old data:', node.data, 'new data:', newData);
        return { ...node, data: newData };
      }
      if (node.children) {
        return { ...node, children: node.children.map(updateNodeInAST) };
      }
      return node;
    };
    
    const updatedAST = updateNodeInAST(ast);
    console.log('Calling updateASTFromCanvas with:', updatedAST);
    get().updateASTFromCanvas(updatedAST);
  },

  updateNodeType: (nodeId: string, newType: string) => {
    const { ast, rule } = get();
    if (!ast) return;
    
    const updateNodeInAST = (node: ASTNode): ASTNode => {
      if (node.id === nodeId) {
        return { ...node, type: newType as any };
      }
      if (node.children) {
        return { ...node, children: node.children.map(updateNodeInAST) };
      }
      return node;
    };
    
    const updatedAST = updateNodeInAST(ast);
    
    // Force update like addChildNode
    const newRule = astToRule(updatedAST, rule);
    set({ 
      ast: updatedAST,
      rule: newRule,
      jsonInput: JSON.stringify(newRule, null, 2),
      isUpdatingFromJson: true
    });
    localStorage.setItem('waf-rule', JSON.stringify(newRule));
    setTimeout(() => set({ isUpdatingFromJson: false }), 0);
  },

  addChildNode: (parentNodeId: string, childType: string, childData: any) => {
    console.log('Store addChildNode called:', { parentNodeId, childType, childData });
    const { ast, rule } = get();
    if (!ast) {
      console.log('No AST found in addChildNode');
      return;
    }
    
    const newChild: ASTNode = {
      id: nanoid(),
      type: childType as any,
      data: childData
    };
    
    const addChildToNode = (node: ASTNode): ASTNode => {
      if (node.id === parentNodeId) {
        return {
          ...node,
          children: [...(node.children || []), newChild]
        };
      }
      if (node.children) {
        return {
          ...node,
          children: node.children.map(addChildToNode)
        };
      }
      return node;
    };
    
    const updatedAST = addChildToNode(ast);
    
    // Direct AST update to force canvas re-render and trigger layout
    const newRule = astToRule(updatedAST, rule);
    set({ 
      ast: updatedAST,
      rule: newRule,
      jsonInput: JSON.stringify(newRule, null, 2),
      isUpdatingFromJson: true,
      forceLayoutUpdate: true  // Force layout update even if manual layout was set
    });
    localStorage.setItem('waf-rule', JSON.stringify(newRule));
    // Reset flags after update
    setTimeout(() => set({ 
      isUpdatingFromJson: false,
      forceLayoutUpdate: false 
    }), 0);
  },
  
  // Generators
  generateDefaultRule,
  
  resetToDefault: () => {
    const defaultRule = generateDefaultRule();
    const ast = ruleToAST(defaultRule);
    set({
      rule: defaultRule,
      ast,
      jsonInput: JSON.stringify(defaultRule, null, 2),
      isJsonValid: true,
      validationErrors: [],
      showWelcome: false,
      isUpdatingFromCanvas: false,
      isUpdatingFromJson: false
    });
  },

  showWelcomeScreen: () => {
    set({ 
      showWelcome: true,
      ast: null,
      jsonInput: '',
      isJsonValid: true,
      validationErrors: []
    });
  }
}));

// Load from localStorage on app start
const savedRule = localStorage.getItem('waf-rule');
if (savedRule) {
  try {
    const rule = JSON.parse(savedRule);
    const ast = ruleToAST(rule);
    // Override the initial welcome screen if we have a saved rule
    useWafStore.setState({ 
      rule,
      ast,
      jsonInput: JSON.stringify(rule, null, 2),
      showWelcome: false 
    });
  } catch (error) {
    console.warn('Failed to load saved rule from localStorage:', error);
    // If loading fails, clear localStorage and show welcome screen
    localStorage.removeItem('waf-rule');
  }
}