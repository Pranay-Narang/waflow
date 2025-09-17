import { useWafStore } from '../store/wafStore';

export function WelcomeScreen() {
  const { generateDefaultRule, generateRegularRule, setRule, openEmptyCanvas } = useWafStore();

  const ruleTemplates = [
    {
      name: 'Rate-Based Rule',
      description: 'Create a rule that limits requests per IP address over time. You can then add conditions to scope down when the rate limiting applies.',
      icon: (
        <div className="w-16 h-16 bg-purple-100 border-2 border-purple-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      ),
      template: () => generateDefaultRule(),
      action: 'template'
    },
    {
      name: 'Regular Rule',
      description: 'Create a standard rule with conditions to match incoming requests. No rate limiting, just direct matching conditions.',
      icon: (
        <div className="w-16 h-16 bg-blue-100 border-2 border-blue-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
      ),
      template: () => generateRegularRule(),
      action: 'template'
    },
    {
      name: 'Paste Your Own Rule',
      description: 'Start with an empty canvas and JSON editor to paste and visualize your existing AWS WAF rule.',
      icon: (
        <div className="w-16 h-16 bg-green-100 border-2 border-green-200 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
      ),
      template: null,
      action: 'empty'
    },
  ];

  const handleOptionClick = (option: any) => {
    if (option.action === 'template') {
      const newRule = option.template();
      setRule(newRule);
    } else if (option.action === 'empty') {
      openEmptyCanvas();
    }
  };

  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Design Your WAF Rule</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Start with a template or paste your own rule. Use the visual canvas and real-time JSON editor to design and customize your AWS WAF rules.
          </p>
        </div>

        <div className="flex justify-center gap-8">
          {ruleTemplates.map((template, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg border border-gray-200/50 p-8 hover:shadow-xl hover:border-blue-300/50 transition-all duration-300 cursor-pointer group max-w-md"
              onClick={() => handleOptionClick(template)}
            >
              <div className="text-center">
                {template.icon}
                <h3 className="text-2xl font-semibold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors">
                  {template.name}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {template.description}
                </p>
                <div className="inline-flex items-center text-blue-600 font-medium group-hover:text-blue-700">
                  {template.action === 'template' ? `Create ${template.name}` : 'Open Editor'}
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>


      </div>
    </div>
  );
}