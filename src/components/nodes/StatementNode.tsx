import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { useWafStore } from '../../store/wafStore';

export function StatementNode({ data }: NodeProps) {
  const { updateNodeData, deleteNode } = useWafStore();

  const fieldOptions = [
    { value: 'UriPath', label: 'URI Path', config: {} },
    { value: 'QueryString', label: 'Query String', config: {} },
    { value: 'Body', label: 'Request Body', config: {} },
    { value: 'Method', label: 'HTTP Method', config: {} },
    { value: 'AllQueryArguments', label: 'All Query Args', config: {} },
    { value: 'SingleHeader', label: 'Single Header', config: { Name: 'Content-Type' } },
    { value: 'SingleQueryArgument', label: 'Query Argument', config: { Name: 'id' } },
  ];

  const positionalConstraintOptions = [
    { value: 'CONTAINS', label: 'Contains' },
    { value: 'EXACTLY', label: 'Exactly' },
    { value: 'STARTS_WITH', label: 'Starts with' },
    { value: 'ENDS_WITH', label: 'Ends with' },
    { value: 'CONTAINS_WORD', label: 'Contains word' },
  ];

  const getCurrentFieldType = (fieldToMatch: any) => {
    if (!fieldToMatch) return 'UriPath';
    return Object.keys(fieldToMatch)[0] || 'UriPath';
  };

  const updateFieldToMatch = (fieldType: string, config: any = {}) => {
    const newFieldToMatch = { [fieldType]: config };
    const updatedConfig = {
      ...data.config,
      FieldToMatch: newFieldToMatch
    };
    
    updateNodeData(data.astNodeId, updatedConfig);
  };

  const updatePositionalConstraint = (constraint: string) => {
    const updatedConfig = {
      ...data.config,
      PositionalConstraint: constraint
    };
    updateNodeData(data.astNodeId, updatedConfig);
  };



  const renderContent = () => {
    const config = data.config || {};
    
    switch (data.type) {
      case 'byteMatch':
        return (
          <div className="space-y-1.5">
            <div className="nodrag">
              <select 
                className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded border-0 w-full"
                value={getCurrentFieldType(config.FieldToMatch)}
                onChange={(e) => {
                  const option = fieldOptions.find(opt => opt.value === e.target.value);
                  if (option) updateFieldToMatch(option.value, option.config);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {fieldOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div className="nodrag">
              <input
                type="text"
                className="text-xs text-gray-700 font-mono bg-gray-50 px-2 py-1 rounded border w-full"
                placeholder="Search string..."
                value={config.SearchString || ''}
                onChange={(e) => {
                  const updatedConfig = { ...config, SearchString: e.target.value };
                  updateNodeData(data.astNodeId, updatedConfig);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                onKeyUp={(e) => e.stopPropagation()}
                onInput={(e) => e.stopPropagation()}
              />
            </div>
            <div className="nodrag">
              <select
                className="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded border w-full"
                value={config.PositionalConstraint || 'CONTAINS'}
                onChange={(e) => updatePositionalConstraint(e.target.value)}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {positionalConstraintOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>
        );
      
      case 'geoMatch':
        const countries = config.CountryCodes || [];
        return (
          <div className="space-y-1">
            <div className="text-xs font-medium text-green-800 bg-green-100 px-2 py-1 rounded-md">
              Geographic Match
            </div>
            <div className="text-xs text-gray-600">
              {countries.length > 0 ? (
                <div className="space-y-1">
                  {countries.slice(0, 3).map((code: string, i: number) => (
                    <div key={i} className="bg-gray-50 px-2 py-1 rounded font-mono">{code}</div>
                  ))}
                  {countries.length > 3 && (
                    <div className="text-gray-500">+{countries.length - 3} more</div>
                  )}
                </div>
              ) : (
                <div className="text-gray-400 italic">No countries specified</div>
              )}
            </div>
          </div>
        );
      
      case 'ipSetRef':
        return (
          <div className="space-y-1">
            <div className="text-xs font-medium text-green-800 bg-green-100 px-2 py-1 rounded-md">
              IP Set Reference
            </div>
            <div className="text-xs text-gray-600 font-mono bg-gray-50 px-2 py-1 rounded border break-all">
              {config.ARN ? config.ARN.split('/').pop() : 'No ARN specified'}
            </div>
          </div>
        );
      
      case 'regexMatch':
        return (
          <div className="space-y-1.5">
            <div className="nodrag">
              <select 
                className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded border-0 w-full"
                value={getCurrentFieldType(config.FieldToMatch)}
                onChange={(e) => {
                  const option = fieldOptions.find(opt => opt.value === e.target.value);
                  if (option) updateFieldToMatch(option.value, option.config);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {fieldOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div className="nodrag">
              <input
                type="text"
                className="text-xs text-gray-700 font-mono bg-gray-50 px-2 py-1 rounded border w-full"
                placeholder="Regex pattern..."
                value={config.RegexString || ''}
                onChange={(e) => {
                  const updatedConfig = { ...config, RegexString: e.target.value };
                  updateNodeData(data.astNodeId, updatedConfig);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                onKeyUp={(e) => e.stopPropagation()}
                onInput={(e) => e.stopPropagation()}
              />
            </div>
          </div>
        );
      
      default:
        return (
          <div className="text-xs text-gray-500 capitalize">{data.type}</div>
        );
    }
  };

  return (
    <div className="group relative">
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-green-400 !border !border-white !w-2 !h-2 !opacity-60 hover:!opacity-100"
      />
      
      {/* Delete Button */}
      <div className="absolute -top-2 -right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="nodrag">
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteNode(data.astNodeId);
            }}
            className="w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs transition-colors shadow-lg"
            title="Delete node"
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            ×
          </button>
        </div>
      </div>

      <div className="px-3 py-2.5 bg-white rounded-lg shadow-md border border-green-300/30 hover:border-green-400 hover:shadow-lg transition-all duration-200 w-64">
        <div className="flex items-start space-x-2.5">
          <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-md flex items-center justify-center flex-shrink-0">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-gray-900 mb-1.5">{data.label}</div>
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}