import { NextRequest, NextResponse } from 'next/server';
import { createWorker } from 'tesseract.js';

// Helper function to extract numbers from text
function extractNumbers(text: string, pattern: RegExp): number {
  const match = text.match(pattern);
  if (match) {
    const numStr = match[1] || match[0];
    return parseFloat(numStr.replace(/,/g, '')) || 0;
  }
  return 0;
}

// Helper function to extract financial data from OCR text
function extractFinancialData(text: string) {
  // Common patterns in Bangladesh bank statements
  const patterns = {
    accountNumber: /Account\s*(?:No|Number)[:\s]*(\d{10,15})/i,
    openingBalance: /Opening\s*Balance[:\s]*([\d,]+\.?\d*)/i,
    closingBalance: /Closing\s*Balance[:\s]*([\d,]+\.?\d*)/i,
    totalCredit: /Total\s*(?:Credit|Deposit)[:\s]*([\d,]+\.?\d*)/i,
    totalDebit: /Total\s*(?:Debit|Withdrawal)[:\s]*([\d,]+\.?\d*)/i,
    annualIncome: /(?:Annual|Yearly)\s*Income[:\s]*([\d,]+\.?\d*)/i,
  };

  return {
    accountNumber: text.match(patterns.accountNumber)?.[1] || '',
    openingBalance: extractNumbers(text, patterns.openingBalance),
    closingBalance: extractNumbers(text, patterns.closingBalance),
    totalCredit: extractNumbers(text, patterns.totalCredit),
    totalDebit: extractNumbers(text, patterns.totalDebit),
    annualIncome: extractNumbers(text, patterns.annualIncome),
    investmentAmount: 0,
    monthlyAverage: 0,
  };
}

export async function POST(req: NextRequest) {
  let worker = null;
  
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Check file type - only process images with Tesseract
    if (!file.type.startsWith('image/')) {
      // For PDFs and Excel files, you'd need additional libraries
      // For now, return a message about format support
      return NextResponse.json({
        success: true,
        data: {
          accountNumber: 'FORMAT_NOT_SUPPORTED',
          openingBalance: 0,
          closingBalance: 0,
          totalCredit: 0,
          totalDebit: 0,
          annualIncome: 0,
          investmentAmount: 0,
          message: `${file.type} files require additional processing. Please upload an image file (PNG, JPG) for OCR extraction.`
        }
      });
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Create Tesseract worker with explicit workerPath
    worker = await createWorker('eng', 1, {
      workerPath: require.resolve('tesseract.js/src/worker-script/node/index.js'),
      langPath: require.resolve('tesseract.js/lang'),
    });
    
    // Set logger for progress (optional)
    worker.setLogger((m: any) => {
      console.log('OCR Progress:', m);
    });
    
    // Recognize text from image
    const { data: { text } } = await worker.recognize(buffer);
    
    // Terminate worker
    await worker.terminate();
    
    // Extract financial information
    const extractedData = extractFinancialData(text);
    
    return NextResponse.json({
      success: true,
      data: extractedData,
      rawText: text.substring(0, 500), // Include preview of extracted text
      message: 'Document processed successfully'
    });
    
  } catch (error) {
    console.error('Extraction error:', error);
    
    // Clean up worker if needed
    if (worker) {
      try {
        await worker.terminate();
      } catch (e) {
        console.error('Error terminating worker:', e);
      }
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to extract data', 
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}