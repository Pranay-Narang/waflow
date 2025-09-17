import type { Node, Edge } from 'reactflow';
import type { ASTNode } from '../types/waf';

export interface LayoutNode {
  id: string;
  position: { x: number; y: number };
  data: any;
  type: string;
}

/**
 * Converts AST to React Flow nodes and edges with automatic layout
 */
export function astToReactFlow(ast: ASTNode | null): { nodes: Node[]; edges: Edge[] } {
  if (!ast) {
    return { nodes: [], edges: [] };
  }

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Recursive function to process AST nodes
  const processNode = (astNode: ASTNode, depth: number = 0, parentId?: string, siblingIndex: number = 0, totalSiblings: number = 1) => {
    const nodeType = getReactFlowNodeType(astNode.type);
    const position = calculateNodePosition(depth, siblingIndex, totalSiblings);

    const node: Node = {
      id: astNode.id,
      type: nodeType,
      position,
      data: {
        type: astNode.type,
        label: getNodeLabel(astNode.type),
        config: astNode.data,
        astNodeId: astNode.id,
        childCount: astNode.children?.length || 0,
      },
    };

    nodes.push(node);

    // Create edge from parent if exists
    if (parentId) {
      const edge: Edge = {
        id: `${parentId}-${astNode.id}`,
        source: parentId,
        target: astNode.id,
        type: 'smoothstep',
        style: { stroke: '#64748b' },
      };
      edges.push(edge);
    }

    // Process children
    if (astNode.children && astNode.children.length > 0) {
      astNode.children.forEach((child, index) => {
        processNode(child, depth + 1, astNode.id, index, astNode.children!.length);
      });
    }
  };

  processNode(ast);

  return { nodes, edges };
}

/**
 * Calculate node position based on improved tree layout
 */
function calculateNodePosition(depth: number, siblingIndex: number, totalSiblings: number): { x: number; y: number } {
  const LEVEL_HEIGHT = 220; // More vertical spacing to prevent clutter
  const NODE_WIDTH = 300; // Account for wider nodes
  const MIN_HORIZONTAL_SPACING = 120; // More horizontal spacing between siblings
  const CANVAS_CENTER_X = 500; // Canvas center point
  const TOP_PADDING = 100; // Top padding

  const y = depth * LEVEL_HEIGHT + TOP_PADDING;
  
  // For root node
  if (depth === 0) {
    return { x: CANVAS_CENTER_X, y: TOP_PADDING };
  }

  // Calculate horizontal spacing with better distribution
  if (totalSiblings === 1) {
    return { x: CANVAS_CENTER_X, y };
  }

  // For multiple siblings, ensure generous spacing
  const totalWidth = (totalSiblings - 1) * (NODE_WIDTH + MIN_HORIZONTAL_SPACING);
  const startX = CANVAS_CENTER_X - totalWidth / 2;
  const x = startX + siblingIndex * (NODE_WIDTH + MIN_HORIZONTAL_SPACING);

  return { x, y };
}

/**
 * Get React Flow node type for AST node type
 */
function getReactFlowNodeType(astType: string): string {
  switch (astType) {
    case 'and':
    case 'or':
    case 'not':
      return 'logical';
    case 'rateBase':
      return 'rateBased';
    case 'regular':
      return 'regular';
    default:
      return 'statement';
  }
}

/**
 * Get display label for AST node type
 */
function getNodeLabel(astType: string): string {
  const labels: Record<string, string> = {
    and: 'AND Logic',
    or: 'OR Logic',
    not: 'NOT Logic',
    rateBase: 'Rate Based',
    regular: 'Regular Rule',
    byteMatch: 'Byte Match',
    geoMatch: 'Geo Match',
    ipSetRef: 'IP Set Reference',
    regexMatch: 'Regex Match',
  };
  return labels[astType] || astType;
}

/**
 * Convert React Flow nodes back to AST
 */
export function reactFlowToAST(nodes: Node[], edges: Edge[]): ASTNode | null {
  if (nodes.length === 0) return null;

  // Find root node (no incoming edges)
  const rootNode = nodes.find(node => 
    !edges.some(edge => edge.target === node.id)
  );

  if (!rootNode) return null;

  const buildASTNode = (node: Node): ASTNode => {
    const astNode: ASTNode = {
      id: node.data.astNodeId || node.id,
      type: node.data.type,
      data: node.data.config || {},
    };

    // Find children of this node
    const childEdges = edges.filter(edge => edge.source === node.id);
    const childNodes = childEdges.map(edge => 
      nodes.find(n => n.id === edge.target)!
    ).filter(Boolean);

    if (childNodes.length > 0) {
      astNode.children = childNodes.map(childNode => buildASTNode(childNode));
    }

    return astNode;
  };

  return buildASTNode(rootNode);
}