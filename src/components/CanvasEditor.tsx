import { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, {
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
} from 'reactflow';
import type { Connection, NodeTypes } from 'reactflow';
import 'reactflow/dist/style.css';

import { useWafStore } from '../store/wafStore';
import { StatementNode, LogicalNode, RateBasedNode, RegularRuleNode } from './nodes';
import { astToReactFlow, reactFlowToAST } from '../utils/layoutUtils';

const nodeTypes: NodeTypes = {
  statement: StatementNode,
  logical: LogicalNode,
  rateBased: RateBasedNode,
  regular: RegularRuleNode,
};

export function CanvasEditor() {
  const {
    ast, 
    rule,
    isUpdatingFromJson,
    forceLayoutUpdate,
    updateASTFromCanvas,
    updateRuleAction,
    isDataOnlyUpdate
  } = useWafStore();
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const astRef = useRef(ast);

  // Force initial render on component mount
  useEffect(() => {
    if (ast && nodes.length === 0) {
      console.log('Forcing initial canvas render');
      const { nodes: newNodes, edges: newEdges } = astToReactFlow(ast);
      setNodes(newNodes);
      setEdges(newEdges);
      astRef.current = ast;
    }
  }, []); // Run only on mount
  const [showActionDropdown, setShowActionDropdown] = useState(false);

  // Helper function to detect if AST change is structural (nodes added/removed) vs data-only
  const isStructuralChange = (oldAST: any, newAST: any): boolean => {
    try {
      if (!oldAST || !newAST) return true;
      
      const getNodeStructure = (node: any): any => {
        if (!node) return null;
        const structure: any = {
          id: node.id,
          type: node.type,
          childCount: node.children ? node.children.length : 0
        };
        if (node.children) {
          structure.children = node.children.map(getNodeStructure);
        }
        return structure;
      };
      
      const oldStructure = JSON.stringify(getNodeStructure(oldAST));
      const newStructure = JSON.stringify(getNodeStructure(newAST));
      
      return oldStructure !== newStructure;
    } catch (error) {
      console.error('Error in isStructuralChange:', error);
      return true; // Default to structural change on error
    }
  };

  // Close action dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-action-dropdown]')) {
        setShowActionDropdown(false);
      }
    };

    if (showActionDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showActionDropdown]);

  // Update canvas when AST structure changes, with smart auto-layout
  useEffect(() => {
    try {
      console.log('Canvas useEffect triggered:', { 
        ast: !!ast, 
        astId: ast?.id,
        isUpdatingFromJson, 
        forceLayoutUpdate, 
        isDataOnlyUpdate,
        nodesLength: nodes.length,
        astRefCurrent: !!astRef.current,
        astRefId: astRef.current?.id
      });

      if (!ast) {
        console.log('No AST, clearing canvas');
        setNodes([]);
        setEdges([]);
        return;
      }

      const astChanged = JSON.stringify(astRef.current) !== JSON.stringify(ast);
      console.log('AST changed:', astChanged);

      if (!astChanged) {
        console.log('No AST change, skipping update');
        return;
      }

      const structuralChange = isStructuralChange(astRef.current, ast);
      console.log('Structural change detected:', structuralChange);
      
      // Always auto-layout if:
      // 1. Structural changes (nodes added/removed)
      // 2. Force layout update (adding nodes, etc.)
      // 3. Updating from JSON AND it's a structural change
      // 4. No previous AST (initial load or new rule)
      const shouldAutoLayout = structuralChange || forceLayoutUpdate || (isUpdatingFromJson && structuralChange) || !astRef.current;
      console.log('Should auto-layout:', shouldAutoLayout);
      
      const { nodes: newNodes, edges: newEdges } = astToReactFlow(ast);
      console.log('Generated nodes/edges:', { nodesCount: newNodes.length, edgesCount: newEdges.length });

      if (!newNodes || newNodes.length === 0) {
        console.warn('astToReactFlow returned empty nodes, this might indicate an issue');
      }

      if (shouldAutoLayout) {
        console.log('Applying auto-layout');
        setNodes(newNodes);
        setEdges(newEdges);
      } else {
        console.log('Preserving positions');
        // For data-only updates, preserve existing positions
        const updatedNodes = newNodes.map(newNode => {
          const existingNode = nodes.find(node => node.id === newNode.id);
          if (existingNode) {
            return {
              ...newNode,
              position: existingNode.position // Preserve position
            };
          }
          return newNode;
        });
        
        setNodes(updatedNodes);
        setEdges(newEdges);
      }

      astRef.current = ast;
    } catch (error) {
      console.error('Error in canvas useEffect:', error);
      // Fallback to simple update on error
      if (ast) {
        try {
          const { nodes: newNodes, edges: newEdges } = astToReactFlow(ast);
          setNodes(newNodes);
          setEdges(newEdges);
          astRef.current = ast;
        } catch (fallbackError) {
          console.error('Fallback update also failed:', fallbackError);
        }
      }
    }
  }, [ast, isUpdatingFromJson, forceLayoutUpdate, isDataOnlyUpdate]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // Handle node/edge changes to update AST
  const handleNodesChange = useCallback((changes: any) => {
    onNodesChange(changes);
    
    // Only update AST for non-position changes to avoid infinite loops
    const hasNonPositionChange = changes.some((change: any) => 
      change.type !== 'position'
    );
    
    if (hasNonPositionChange) {
      setTimeout(() => {
        const currentNodes = nodes;
        const currentEdges = edges;
        const newAST = reactFlowToAST(currentNodes, currentEdges);
        if (newAST) {
          updateASTFromCanvas(newAST);
        }
      }, 10);
    }
  }, [onNodesChange, nodes, edges, updateASTFromCanvas]);

  const handleEdgesChange = useCallback((changes: any) => {
    onEdgesChange(changes);
    // Small delay to ensure edges state is updated
    setTimeout(() => {
      const currentNodes = nodes;
      const currentEdges = edges;
      const newAST = reactFlowToAST(currentNodes, currentEdges);
      if (newAST) {
        updateASTFromCanvas(newAST);
      }
    }, 10);
  }, [onEdgesChange, nodes, edges, updateASTFromCanvas]);



  const getActionBadge = () => {
    const currentAction = Object.keys(rule.Action)[0];
    
    const actionConfig = {
      Allow: { bg: 'bg-green-50', border: 'border-green-200', dot: 'bg-green-500', text: 'text-green-800', desc: 'text-green-600', description: 'Traffic permitted' },
      Block: { bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500', text: 'text-red-800', desc: 'text-red-600', description: 'Traffic blocked' },
      Count: { bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-500', text: 'text-blue-800', desc: 'text-blue-600', description: 'Traffic counted' }
    };

    const config = actionConfig[currentAction as keyof typeof actionConfig];
    
    return (
      <div className="relative" data-action-dropdown>
        <button
          onClick={() => setShowActionDropdown(!showActionDropdown)}
          className={`flex items-center space-x-2 px-3 py-2 ${config.bg} ${config.border} border rounded-lg hover:shadow-md transition-all cursor-pointer`}
        >
          <div className={`w-3 h-3 ${config.dot} rounded-full`}></div>
          <span className={`text-sm font-semibold ${config.text}`}>{currentAction.toUpperCase()}</span>
          <span className={`text-xs ${config.desc}`}>{config.description}</span>
          <svg className={`w-4 h-4 ${config.text} ml-1`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        {showActionDropdown && (
          <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 min-w-[180px]">
            {['Allow', 'Block', 'Count'].map(action => (
              <button
                key={action}
                onClick={() => {
                  updateRuleAction(action as 'Allow' | 'Block' | 'Count');
                  setShowActionDropdown(false);
                }}
                className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center space-x-2 first:rounded-t-lg last:rounded-b-lg ${
                  currentAction === action ? 'bg-blue-50 text-blue-700' : ''
                }`}
              >
                <div className={`w-3 h-3 ${actionConfig[action as keyof typeof actionConfig].dot} rounded-full`}></div>
                <span>{action}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-gray-200/50 p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h3 className="text-lg font-semibold text-gray-900">Visual Canvas</h3>
                {getActionBadge()}
              </div>
              <div className="flex items-center space-x-2 mt-1">
                <p className="text-sm text-gray-500">Rule:</p>
                <span className="text-sm font-medium text-gray-700 bg-white/50 px-2 py-1 rounded">
                  {rule.Name}
                </span>
                <span className="text-xs text-gray-400">Priority: {rule.Priority}</span>
              </div>
            </div>
          </div>
          

        </div>
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={handleEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15, minZoom: 0.9, maxZoom: 1.8 }}
          className="bg-gradient-to-br from-gray-50 to-blue-50/30"
          nodesDraggable={true}
          nodesConnectable={true}
          elementsSelectable={true}
          panOnDrag={true}
          zoomOnScroll={true}
          zoomOnPinch={true}
          zoomOnDoubleClick={false}
          minZoom={0.6}
          maxZoom={2.5}
          defaultEdgeOptions={{
            type: 'smoothstep',
            style: { strokeWidth: 2, stroke: '#94a3b8' },
            markerEnd: {
              type: 'arrow' as any,
              width: 15,
              height: 15,
              color: '#94a3b8',
            },
          }}
        >
          <Controls 
            className="bg-white/90 backdrop-blur-sm border border-gray-200/50 shadow-lg rounded-lg" 
            showInteractive={false}
          />
          <Background 
            gap={24} 
            size={1} 
            color="#e2e8f0" 
            variant={'dots' as any}
          />
        </ReactFlow>
      </div>
    </div>
  );
}