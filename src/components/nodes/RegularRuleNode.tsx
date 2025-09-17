import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function RegularRuleNode({ data }: NodeProps) {
  return (
    <div className="group relative">
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-blue-400 !border !border-white !w-2 !h-2 !opacity-60 hover:!opacity-100"
      />

      <div className="px-3 py-2.5 bg-white rounded-lg shadow-md border border-blue-300/30 hover:border-blue-400 hover:shadow-lg transition-all duration-200 w-64 min-h-fit">
        <div className="flex items-start space-x-2.5">
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-md flex items-center justify-center flex-shrink-0">
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-gray-900 mb-1.5">{data.label}</div>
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