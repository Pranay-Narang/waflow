import { JsonEditor, CanvasEditor, StatusIndicator, WelcomeScreen } from './components';
import { useWafStore } from './store/wafStore';

export default function App() {
  const { showWelcome, showWelcomeScreen } = useWafStore();

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b border-gray-200/50">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  AWS WAF Rule Designer
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  Design and validate AWS WAFv2 rules visually with real-time JSON sync
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {!showWelcome && (
                <button
                  onClick={showWelcomeScreen}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors duration-200"
                >
                  New Rule
                </button>
              )}
              <StatusIndicator />
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {showWelcome ? (
          <WelcomeScreen />
        ) : (
          /* Split Pane: Canvas and JSON Editor */
          <div className="flex-1 flex gap-1 p-1">
            {/* Canvas Editor */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200/50 overflow-hidden">
              <CanvasEditor />
            </div>
            
            {/* JSON Editor */}
            <div className="w-1/3 min-w-96 bg-white rounded-xl shadow-sm border border-gray-200/50 overflow-hidden">
              <JsonEditor />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}


