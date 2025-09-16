import { useWafStore } from '../store/wafStore';

export function StatusIndicator() {
  const { isJsonValid, validationErrors } = useWafStore();

  if (isJsonValid) {
    return (
      <div className="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium text-green-700">Valid Rule</span>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
      <span className="text-sm font-medium text-red-700">
        {validationErrors.length} Error{validationErrors.length !== 1 ? 's' : ''}
      </span>
    </div>
  );
}