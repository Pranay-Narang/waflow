import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useWafStore } from '../../store/wafStore';

export function LogicalNode({ data }: NodeProps) {
  const { addChildNode, updateNodeType } = useWafStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showOperatorDropdown, setShowOperatorDropdown] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number } | null>(null);
  const [operatorPosition, setOperatorPosition] = useState<{ top: number; left: number } | null>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const operatorButtonRef = useRef<HTMLButtonElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Check if click is inside the node
      const isInsideNode = nodeRef.current?.contains(target);
      
      // Check if click is inside any dropdown (by checking for dropdown-related classes)
      const isInsideDropdown = target.closest('[data-dropdown="statement"]') || 
                              target.closest('[data-dropdown="operator"]');
      
      if (!isInsideNode && !isInsideDropdown) {
        setShowDropdown(false);
        setShowOperatorDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const statementTypes = [
    { 
      value: 'byteMatch', 
      label: 'Byte Match', 
      icon: (
        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      )
    },
    { 
      value: 'regexMatch', 
      label: 'Regex Match', 
      icon: (
        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    { 
      value: 'geoMatch', 
      label: 'Geo Match', 
      icon: (
        <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    { 
      value: 'ipSetRef', 
      label: 'IP Set', 
      icon: (
        <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    { 
      value: 'rateBase', 
      label: 'Rate Limit', 
      icon: (
        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
  ];

  const operatorTypes = [
    { value: 'and', label: 'AND', symbol: '&&', description: 'All conditions must match' },
    { value: 'or', label: 'OR', symbol: '||', description: 'Any condition can match' },
    { value: 'not', label: 'NOT', symbol: '!', description: 'Condition must NOT match' },
  ];

  const changeOperatorType = (newType: string) => {
    updateNodeType(data.astNodeId, newType);
    setShowOperatorDropdown(false);
  };

  const calculateButtonPosition = (buttonElement: HTMLElement) => {
    const rect = buttonElement.getBoundingClientRect();
    return {
      top: rect.bottom + 4, // 4px margin below button
      left: rect.right - 150 // Align dropdown to right edge of button
    };
  };

  const calculateOperatorPosition = (buttonElement: HTMLElement) => {
    const rect = buttonElement.getBoundingClientRect();
    return {
      top: rect.bottom + 4, // 4px margin below button  
      left: rect.left // Align dropdown to left edge of button
    };
  };

  const addChildStatement = (type: string) => {
    console.log('addChildStatement called with type:', type);
    const childData = getDefaultConfig(type);
    console.log('Child data:', childData);
    console.log('Parent node ID:', data.astNodeId);
    addChildNode(data.astNodeId, type, childData);
    setShowDropdown(false);
  };

  const getDefaultConfig = (type: string) => {
    switch (type) {
      case 'byteMatch':
        return {
          SearchString: '',
          FieldToMatch: { UriPath: {} },
          TextTransformations: [{ Priority: 0, Type: 'NONE' }],
          PositionalConstraint: 'CONTAINS'
        };
      case 'regexMatch':
        return {
          RegexString: '',
          FieldToMatch: { UriPath: {} },
          TextTransformations: [{ Priority: 0, Type: 'NONE' }]
        };
      case 'geoMatch':
        return { CountryCodes: [] };
      case 'ipSetRef':
        return { ARN: '' };
      case 'rateBase':
        return {
          Limit: 1000,
          AggregateKeyType: 'IP',
          EvaluationWindowSec: 300
        };
      default:
        return {};
    }
  };

  const getIcon = () => {
    switch (data.type) {
      case 'and':
        return (
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        );
      case 'or':
        return (
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
          </svg>
        );
      case 'not':
        return (
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getDescription = () => {
    switch (data.type) {
      case 'and':
        return 'All conditions must match';
      case 'or':
        return 'Any condition can match';
      case 'not':
        return 'Condition must NOT match';
      default:
        return 'Logical operation';
    }
  };

  const getOperatorSymbol = () => {
    switch (data.type) {
      case 'and':
        return '&&';
      case 'or':
        return '||';
      case 'not':
        return '!';
      default:
        return '?';
    }
  };

  return (
    <div ref={nodeRef} className="group relative">
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-blue-400 !border !border-white !w-2 !h-2 !opacity-60 hover:!opacity-100"
      />
      
{/* Logical nodes (AND/OR/NOT) cannot be deleted */}

      <div className="px-3 py-2.5 bg-white rounded-lg shadow-md border border-blue-300/30 hover:border-blue-400 hover:shadow-lg transition-all duration-200 w-64">
        <div className="flex items-start space-x-2.5">
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-md flex items-center justify-center flex-shrink-0">
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-1.5 mb-1">
              <div className="font-medium text-sm text-gray-900 truncate">{data.label}</div>
              <div className="relative">
                <div className="nodrag">
                  <button
                    ref={operatorButtonRef}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!showOperatorDropdown && operatorButtonRef.current) {
                        const position = calculateOperatorPosition(operatorButtonRef.current);
                        setOperatorPosition(position);
                      }
                      setShowOperatorDropdown(!showOperatorDropdown);
                    }}
                    className="text-xs font-mono bg-blue-100 hover:bg-blue-200 text-blue-800 px-1.5 py-0.5 rounded text-center min-w-[24px] transition-colors cursor-pointer"
                    title="Change operator type"
                  >
                    {getOperatorSymbol()}
                  </button>
                </div>

              </div>
            </div>
            <div className="text-xs text-gray-600">
              {getDescription()}
            </div>
            <div className="flex items-center justify-between mt-2">
              {data.childCount > 0 && (
                <div className="text-xs text-gray-500 flex items-center space-x-1">
                  <span>Conditions:</span>
                  <span className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded font-medium">
                    {data.childCount}
                  </span>
                </div>
              )}
              <div className="relative">
                <div className="nodrag">
                  <button
                    ref={addButtonRef}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!showDropdown && addButtonRef.current) {
                        const position = calculateButtonPosition(addButtonRef.current);
                        setDropdownPosition(position);
                      }
                      setShowDropdown(!showDropdown);
                    }}
                    className="w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center text-xs transition-colors"
                    title="Add condition"
                  >
                    +
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-blue-400 !border !border-white !w-2 !h-2 !opacity-60 hover:!opacity-100"
      />

      {/* Portal-rendered dropdowns */}
      {showDropdown && dropdownPosition && createPortal(
        <div 
          className="bg-white border border-gray-200 rounded-lg shadow-xl min-w-[150px]"
          data-dropdown="statement"
          style={{
            position: 'fixed',
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            zIndex: 999999,
          }}
        >
          {statementTypes.map(type => (
            <button
              key={type.value}
              onClick={(e) => {
                console.log('Dropdown option clicked:', type.value);
                e.preventDefault();
                addChildStatement(type.value);
              }}
              className="w-full px-3 py-2 text-left text-xs hover:bg-gray-50 flex items-center space-x-2 first:rounded-t-lg last:rounded-b-lg"
            >
              {type.icon}
              <span>{type.label}</span>
            </button>
          ))}
        </div>,
        document.body
      )}

      {showOperatorDropdown && operatorPosition && createPortal(
        <div 
          className="bg-white border border-gray-200 rounded-lg shadow-xl min-w-[120px]"
          data-dropdown="operator"
          style={{
            position: 'fixed',
            top: operatorPosition.top,
            left: operatorPosition.left,
            zIndex: 999999,
          }}
        >
          {operatorTypes.map(op => (
            <button
              key={op.value}
              onClick={(e) => {
                console.log('Operator option clicked:', op.value);
                e.preventDefault();
                changeOperatorType(op.value);
              }}
              className={`w-full px-3 py-2 text-left text-xs hover:bg-gray-50 flex items-center space-x-2 first:rounded-t-lg last:rounded-b-lg ${
                data.type === op.value ? 'bg-blue-50 text-blue-700' : ''
              }`}
            >
              <span className="font-mono">{op.symbol}</span>
              <span>{op.label}</span>
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}