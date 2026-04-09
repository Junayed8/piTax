'use client';

import { useState } from 'react';
import { ClientOCR } from '@/components/ClientOCR';
import { TaxForm } from '@/components/TaxForm';
import { TaxSuggestions } from '@/components/TaxSuggestions';
import { FileText, Calculator, TrendingDown, Shield, CheckCircle } from 'lucide-react';

interface ExtractedData {
  accountNumber: string;
  openingBalance: number;
  closingBalance: number;
  totalCredit: number;
  totalDebit: number;
  annualIncome: number;
  investmentAmount: number;
  monthlyAverage: number;
  fileName?: string;
  message?: string;
}

export default function Home() {
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    { id: 1, name: 'Upload Documents', icon: FileText },
    { id: 2, name: 'Review & Edit', icon: Calculator },
    { id: 3, name: 'Tax Suggestions', icon: TrendingDown },
    { id: 4, name: 'Generate Return', icon: Shield }
  ];

  const handleExtracted = (data: ExtractedData) => {
    setExtractedData(data);
    setCurrentStep(2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Bangladesh Tax Assistant
          </h1>
          <p className="text-xl opacity-90">
            AI-powered tax filing made simple. Upload documents, get instant calculations, and save money.
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center max-w-3xl mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index + 1 === currentStep;
            const isCompleted = index + 1 < currentStep;
            
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all
                  ${isActive ? 'bg-blue-600 text-white ring-4 ring-blue-200' : 
                    isCompleted ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'}
                `}>
                  {isCompleted ? <CheckCircle className="w-5 h-5" /> : step.id}
                </div>
                <span className="text-sm mt-2 hidden md:block font-medium text-gray-700">{step.name}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {currentStep === 1 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Upload Your Documents
              </h2>
              <p className="text-gray-600 mb-6">
                Upload bank statements, income certificates, investment proofs, and other relevant documents.
                Our AI will automatically extract the information for you.
              </p>
              <ClientOCR onExtracted={handleExtracted} />
            </div>
          </div>
        )}

        {currentStep === 2 && extractedData && (
          <TaxForm
            extractedData={extractedData}
            onSave={() => setCurrentStep(3)}
          />
        )}

        {currentStep === 3 && (
          <TaxSuggestions
            onGenerate={() => setCurrentStep(4)}
          />
        )}

        {currentStep === 4 && (
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                <Shield className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Tax Return Ready!
              </h2>
              <p className="text-gray-600 mb-6">
                Your tax return has been generated successfully. Download the PDF to file with NBR.
              </p>
              <button 
                onClick={() => alert('In production, this would download your actual tax return PDF')}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition shadow-lg"
              >
                Download Tax Return PDF
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-16 py-8">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 Bangladesh Tax Assistant. Helping you file taxes with confidence.</p>
        </div>
      </footer>
    </div>
  );
}