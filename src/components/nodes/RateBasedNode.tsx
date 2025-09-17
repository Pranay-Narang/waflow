import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { useWafStore } from '../../store/wafStore';

export function RateBasedNode({ data }: NodeProps) {
  const { updateNodeData } = useWafStore();
  const config = data.config || {};
  const limit = config.Limit || 1000;
  const evaluationWindow = config.EvaluationWindowSec || 300;
  const aggregateKey = config.AggregateKeyType || 'IP';

  const updateLimit = (newLimit: number) => {
    const updatedConfig = { ...config, Limit: newLimit };
    updateNodeData(data.astNodeId, updatedConfig);
  };

  const updateWindow = (newWindow: number) => {
    const updatedConfig = { ...config, EvaluationWindowSec: newWindow };
    updateNodeData(data.astNodeId, updatedConfig);
  };

  const updateAggregateKeyType = (newType: string) => {
    console.log('Updating aggregate key type to:', newType);
    const updatedConfig = { ...config, AggregateKeyType: newType };
    // Remove ForwardedIPConfig if not using FORWARDED_IP
    if (newType !== 'FORWARDED_IP') {
      delete updatedConfig.ForwardedIPConfig;
    } else if (!updatedConfig.ForwardedIPConfig) {
      // Add default ForwardedIPConfig for FORWARDED_IP
      updatedConfig.ForwardedIPConfig = {
        HeaderName: 'X-Forwarded-For',
        FallbackBehavior: 'MATCH'
      };
    }
    console.log('Updated config:', updatedConfig);
    updateNodeData(data.astNodeId, updatedConfig);
  };

  const updateForwardedIPConfig = (field: string, value: string) => {
    const forwardedIPConfig = {
      ...config.ForwardedIPConfig,
      [field]: value
    };
    const updatedConfig = { ...config, ForwardedIPConfig: forwardedIPConfig };
    updateNodeData(data.astNodeId, updatedConfig);
  };



  const getRateLimitSeverity = (limit: number) => {
    if (limit <= 100) return { color: 'red', severity: 'Very Strict' };
    if (limit <= 1000) return { color: 'orange', severity: 'Strict' };
    if (limit <= 5000) return { color: 'yellow', severity: 'Moderate' };
    return { color: 'green', severity: 'Permissive' };
  };

  const severity = getRateLimitSeverity(limit);

  return (
    <div className="group relative">
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-purple-400 !border !border-white !w-2 !h-2 !opacity-60 hover:!opacity-100"
      />
      
{/* Rate-based nodes (root nodes) cannot be deleted */}

      <div className="px-3 py-2.5 bg-white rounded-lg shadow-md border border-purple-300/30 hover:border-purple-400 hover:shadow-lg transition-all duration-200 w-64 min-h-fit">
        <div className="flex items-start space-x-2.5">
          <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-md flex items-center justify-center flex-shrink-0">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-gray-900 mb-1.5">{data.label}</div>
            
            <div className="space-y-2.5">
              {/* Rate Limit */}
              <div>
                <div className="text-xs text-gray-500 mb-1">Rate Limit</div>
                <div className="flex items-center space-x-1">
                  <div className="nodrag">
                    <input
                      type="number"
                      value={limit}
                      onChange={(e) => updateLimit(parseInt(e.target.value) || 1000)}
                      className="text-xs font-bold text-purple-900 bg-purple-50 px-2 py-1 rounded border-0 w-16 text-center"
                      min="1"
                      onMouseDown={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      onFocus={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                      onKeyUp={(e) => e.stopPropagation()}
                    />
                  </div>
                  <span className="text-xs text-purple-700">req /</span>
                  <div className="nodrag">
                    <select
                      value={evaluationWindow}
                      onChange={(e) => updateWindow(parseInt(e.target.value))}
                      className="text-xs text-purple-700 bg-purple-50 px-1 py-1 rounded border-0"
                      onMouseDown={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      onFocus={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <option value={60}>1m</option>
                      <option value={300}>5m</option>
                      <option value={600}>10m</option>
                      <option value={1800}>30m</option>
                      <option value={3600}>1h</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Aggregate Key Type */}
              <div>
                <div className="text-xs text-gray-500 mb-1">Aggregate Key</div>
                <div className="nodrag">
                  <select
                    value={aggregateKey}
                    onChange={(e) => updateAggregateKeyType(e.target.value)}
                    className="text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded border-0 w-full"
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onFocus={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    <option value="IP">Source IP</option>
                    <option value="FORWARDED_IP">IP in Header</option>
                    <option value="CONSTANT">Count All</option>
                  </select>
                </div>
              </div>

              {/* Forwarded IP Configuration */}
              {aggregateKey === 'FORWARDED_IP' && (
                <div>
                  <div className="text-xs text-gray-500 mb-1">Header Config</div>
                  <div className="space-y-1">
                    <div className="nodrag">
                      <input
                        type="text"
                        value={config.ForwardedIPConfig?.HeaderName || 'X-Forwarded-For'}
                        onChange={(e) => updateForwardedIPConfig('HeaderName', e.target.value)}
                        className="text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded border-0 w-full"
                        placeholder="Header name"
                        onMouseDown={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        onFocus={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        onKeyUp={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="nodrag">
                      <select
                        value={config.ForwardedIPConfig?.FallbackBehavior || 'MATCH'}
                        onChange={(e) => updateForwardedIPConfig('FallbackBehavior', e.target.value)}
                        className="text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded border-0 w-full"
                        onMouseDown={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        onFocus={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <option value="MATCH">Match when missing</option>
                        <option value="NO_MATCH">No match when missing</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Severity Badge */}
              <div className="flex justify-center">
                <div className={`text-xs px-2 py-0.5 rounded text-white bg-${severity.color}-500`}>
                  {severity.severity}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-purple-400 !border !border-white !w-2 !h-2 !opacity-60 hover:!opacity-100"
      />
    </div>
  );
}