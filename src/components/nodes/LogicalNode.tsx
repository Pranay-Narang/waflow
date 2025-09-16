import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { useState, useEffect, useRef } from 'react';
import { useWafStore } from '../../store/wafStore';

export function LogicalNode({ data }: NodeProps) {
  const { addChildNode, updateNodeType } = useWafStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showOperatorDropdown, setShowOperatorDropdown] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (nodeRef.current && !nodeRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        setShowOperatorDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const statementTypes = [
    { value: 'byteMatch', label: 'Byte Match', icon: '🔍' },
    { value: 'regexMatch', label: 'Regex Match', icon: '📝' },
    { value: 'geoMatch', label: 'Geo Match', icon: '🌍' },
    { value: 'ipSetRef', label: 'IP Set', icon: '📋' },
    { value: 'rateBase', label: 'Rate Limit', icon: '⏱️' },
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
      <div className="px-3 py-2.5 bg-white rounded-lg shadow-md border border-blue-300/30 hover:border-blue-400 hover:shadow-lg transition-all duration-200 w-52">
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
                    onClick={() => setShowOperatorDropdown(!showOperatorDropdown)}
                    className="text-xs font-mono bg-blue-100 hover:bg-blue-200 text-blue-800 px-1.5 py-0.5 rounded text-center min-w-[24px] transition-colors cursor-pointer"
                    title="Change operator type"
                  >
                    {getOperatorSymbol()}
                  </button>
                </div>
                {showOperatorDropdown && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[120px]">
                    {operatorTypes.map(op => (
                      <button
                        key={op.value}
                        onClick={(e) => {
                          e.stopPropagation();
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
                  </div>
                )}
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
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center text-xs transition-colors"
                    title="Add condition"
                  >
                    +
                  </button>
                </div>
                {showDropdown && (
                  <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-[140px]">
                    {statementTypes.map(type => (
                      <button
                        key={type.value}
                        onClick={(e) => {
                          e.stopPropagation();
                          addChildStatement(type.value);
                        }}
                        className="w-full px-3 py-2 text-left text-xs hover:bg-gray-50 flex items-center space-x-2 first:rounded-t-lg last:rounded-b-lg"
                      >
                        <span>{type.icon}</span>
                        <span>{type.label}</span>
                      </button>
                    ))}
                  </div>
                )}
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
    </div>
  );
}