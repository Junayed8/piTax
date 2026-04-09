'use client'

import { useState } from 'react'

interface TaxFormProps {
  extractedData: any
  onSave: () => void
}

export function TaxForm({ extractedData, onSave }: TaxFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    tinNumber: '',
    nidNumber: '',
    annualIncome: extractedData?.annualIncome || 0,
    investmentAmount: extractedData?.investmentAmount || 0,
    taxDeductedAtSource: 0,
    age: 30,
    gender: 'male',
    zone: 'dhaka',
    isDisabled: false
  })

  const [taxResult, setTaxResult] = useState<any>(null)

  const calculateTax = () => {
    // Simplified tax calculation for demo
    const taxFreeLimit = formData.gender === 'female' ? 375000 : 350000
    const taxableIncome = Math.max(0, formData.annualIncome - taxFreeLimit)
    
    let totalTax = 0
    if (taxableIncome > 0) {
      if (taxableIncome <= 100000) totalTax = taxableIncome * 0.05
      else if (taxableIncome <= 400000) totalTax = 5000 + (taxableIncome - 100000) * 0.10
      else if (taxableIncome <= 800000) totalTax = 35000 + (taxableIncome - 400000) * 0.15
      else totalTax = 95000 + (taxableIncome - 800000) * 0.20
    }
    
    const taxRebate = Math.min(formData.investmentAmount * 0.15, 3000000)
    const netTax = Math.max(0, totalTax - taxRebate)
    const taxPayable = Math.max(0, netTax - formData.taxDeductedAtSource)
    
    setTaxResult({ totalTax, taxRebate, netTax, taxPayable })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    calculateTax()
    setTimeout(() => onSave(), 500)
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Tax Return Form</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">TIN Number</label>
                <input
                  type="text"
                  value={formData.tinNumber}
                  onChange={e => setFormData({...formData, tinNumber: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">NID Number</label>
                <input
                  type="text"
                  value={formData.nidNumber}
                  onChange={e => setFormData({...formData, nidNumber: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Financial Information */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Financial Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Annual Income (TK)</label>
                <input
                  type="number"
                  value={formData.annualIncome}
                  onChange={e => setFormData({...formData, annualIncome: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Investment Amount (TK)</label>
                <input
                  type="number"
                  value={formData.investmentAmount}
                  onChange={e => setFormData({...formData, investmentAmount: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tax Deducted at Source (TK)</label>
                <input
                  type="number"
                  value={formData.taxDeductedAtSource}
                  onChange={e => setFormData({...formData, taxDeductedAtSource: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  value={formData.gender}
                  onChange={e => setFormData({...formData, gender: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="third">Third Gender</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition"
          >
            Calculate Tax & Continue
          </button>
        </form>

        {taxResult && (
          <div className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Tax Calculation Results</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Tax Liability</p>
                <p className="text-2xl font-bold text-gray-800">{taxResult.totalTax.toFixed(2)} TK</p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600">Tax Rebate</p>
                <p className="text-2xl font-bold text-green-600">{taxResult.taxRebate.toFixed(2)} TK</p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600">Net Tax Payable</p>
                <p className="text-2xl font-bold text-orange-600">{taxResult.netTax.toFixed(2)} TK</p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="text-sm text-gray-600">Amount to Pay</p>
                <p className="text-2xl font-bold text-blue-600">{taxResult.taxPayable.toFixed(2)} TK</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}