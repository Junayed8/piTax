'use client'

import { Lightbulb, TrendingDown, Target, DollarSign } from 'lucide-react'

export function TaxSuggestions({ onGenerate }: { onGenerate: () => void }) {
  const suggestions = [
    {
      text: "Increase your investment in approved retirement funds to get up to 15% tax rebate",
      savings: 45000,
      icon: TrendingDown
    },
    {
      text: "Consider opening a tax-free savings account for additional deductions",
      savings: 25000,
      icon: Target
    },
    {
      text: "Donate to recognized charities to claim 50% deduction on donation amount",
      savings: 15000,
      icon: DollarSign
    }
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Lightbulb className="text-yellow-500" />
          AI-Powered Tax Saving Suggestions
        </h2>
        
        <div className="space-y-4 mb-8">
          {suggestions.map((suggestion, index) => {
            const Icon = suggestion.icon
            return (
              <div
                key={index}
                className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg border border-yellow-200 hover:shadow-md transition"
              >
                <div className="flex items-start gap-3">
                  <Icon className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-gray-800">{suggestion.text}</p>
                    <p className="text-sm text-green-600 mt-2 font-semibold">
                      Potential Savings: {suggestion.savings.toLocaleString()} TK
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <button
          onClick={onGenerate}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition"
        >
          Generate Tax Return PDF
        </button>
      </div>
    </div>
  )
}