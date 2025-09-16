import { useCallback, useEffect, useRef } from 'react';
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
import { StatementNode, LogicalNode, RateBasedNode } from './nodes';
import { astToReactFlow, reactFlowToAST } from '../utils/layoutUtils';

const nodeTypes: NodeTypes = {
  statement: StatementNode,
  logical: LogicalNode,
  rateBased: RateBasedNode,
};

export function CanvasEditor() {
  const { 
    ast, 
    rule,
    isUpdatingFromJson,
    forceLayoutUpdate,
    updateASTFromCanvas 
  } = useWafStore();
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const astRef = useRef(ast);

  // Update canvas when AST structure changes, with smart auto-layout
  useEffect(() => {
    const astChanged = JSON.stringify(astRef.current) !== JSON.stringify(ast);
    
    // Always auto-layout if:
    // 1. AST structure changed (structural changes)
    // 2. Updating from JSON (user changed JSON)
    // 3. Force layout update (adding nodes, etc.)
    // 4. No AST (clearing canvas)
    const shouldAutoLayout = astChanged || isUpdatingFromJson || forceLayoutUpdate;
    
    if (ast && shouldAutoLayout) {
      const { nodes: newNodes, edges: newEdges } = astToReactFlow(ast);
      setNodes(newNodes);
      setEdges(newEdges);
      astRef.current = ast;
    } else if (!ast) {
      setNodes([]);
      setEdges([]);
    }
  }, [ast, isUpdatingFromJson, forceLayoutUpdate, setNodes, setEdges]);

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
    if (rule.Action.Allow) {
      return (
        <div className="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
           <span className="text-sm font-semibold text-green-800">ALLOW</span>
          <span className="text-xs text-green-600">Traffic permitted</span>
        </div>
      );
    }
    if (rule.Action.Block) {
      return (
        <div className="flex items-center space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
           <span className="text-sm font-semibold text-red-800">BLOCK</span>
          <span className="text-xs text-red-600">Traffic blocked</span>
        </div>
      );
    }
    if (rule.Action.Count) {
      return (
        <div className="flex items-center space-x-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
           <span className="text-sm font-semibold text-blue-800">COUNT</span>
          <span className="text-xs text-blue-600">Traffic counted</span>
        </div>
      );
    }
    return null;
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
          fitViewOptions={{ padding: 0.2, minZoom: 0.5, maxZoom: 1.5 }}
          className="bg-gradient-to-br from-gray-50 to-blue-50/30"
          nodesDraggable={true}
          nodesConnectable={true}
          elementsSelectable={true}
          panOnDrag={true}
          zoomOnScroll={true}
          zoomOnPinch={true}
          zoomOnDoubleClick={false}
          minZoom={0.3}
          maxZoom={2}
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