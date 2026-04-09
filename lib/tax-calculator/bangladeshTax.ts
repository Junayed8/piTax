// Bangladesh Tax Calculation for 2023-2024
export interface TaxInput {
  annualIncome: number
  investmentAmount: number
  taxDeductedAtSource: number
  age: number
  gender: 'male' | 'female' | 'third'
  isDisabled: boolean
  zone: 'dhaka' | 'chittagong' | 'other'
}

export interface TaxResult {
  totalTax: number
  taxRebate: number
  netTax: number
  taxPayable: number
  taxRefund: number
  breakdown: {
    onFirst350k: number
    onNext100k: number
    onNext300k: number
    onNext400k: number
    onRemaining: number
  }
  suggestions: string[]
}

export function calculateBangladeshTax(input: TaxInput): TaxResult {
  const {
    annualIncome,
    investmentAmount,
    taxDeductedAtSource,
    age,
    gender,
    isDisabled,
    zone
  } = input

  // Minimum tax threshold
  let taxFreeLimit = 350000 // 3.5 lakh for general
  
  if (age >= 65) taxFreeLimit = 400000 // 4 lakh for senior citizens
  if (gender === 'female') taxFreeLimit = 375000 // 3.75 lakh for women
  if (isDisabled) taxFreeLimit = 450000 // 4.5 lakh for disabled

  // Zone surcharge
  let zoneSurcharge = 0
  if (zone === 'dhaka') zoneSurcharge = 0.10
  else if (zone === 'chittagong') zoneSurcharge = 0.05

  // Calculate taxable income
  const taxableIncome = Math.max(0, annualIncome - taxFreeLimit)
  
  // Tax slabs (after tax-free limit)
  const slabs = [
    { limit: 100000, rate: 0.05 }, // 5% on next 100k
    { limit: 300000, rate: 0.10 }, // 10% on next 300k
    { limit: 400000, rate: 0.15 }, // 15% on next 400k
    { limit: 500000, rate: 0.20 }, // 20% on next 500k
    { limit: Infinity, rate: 0.25 } // 25% on remaining
  ]

  let remainingIncome = taxableIncome
  let totalTax = 0
  const breakdown = {
    onFirst350k: 0,
    onNext100k: 0,
    onNext300k: 0,
    onNext400k: 0,
    onRemaining: 0
  }

  let slabIndex = 0
  let currentLimit = slabs[0].limit

  if (remainingIncome > 0) {
    const firstSlabTax = Math.min(remainingIncome, currentLimit) * slabs[0].rate
    totalTax += firstSlabTax
    breakdown.onNext100k = firstSlabTax
    remainingIncome -= currentLimit
    slabIndex = 1
  }

  while (remainingIncome > 0 && slabIndex < slabs.length) {
    const slab = slabs[slabIndex]
    const taxable = Math.min(remainingIncome, slab.limit)
    const tax = taxable * slab.rate
    
    if (slabIndex === 1) breakdown.onNext300k = tax
    else if (slabIndex === 2) breakdown.onNext400k = tax
    else if (slabIndex === 3) breakdown.onRemaining = tax
    
    totalTax += tax
    remainingIncome -= taxable
    slabIndex++
  }

  // Apply zone surcharge
  totalTax += totalTax * zoneSurcharge

  // Investment tax rebate (15% of investment, max 3 lakh)
  const maxRebate = Math.min(annualIncome * 0.30, 3000000) // 30% of income or 30 lakh
  const investmentRebate = Math.min(investmentAmount * 0.15, maxRebate)
  
  // Tax rebate reduces tax liability
  let netTax = Math.max(0, totalTax - investmentRebate)
  
  // Minimum tax for city corporations (5,000 TK)
  const minimumTax = zone !== 'other' ? 5000 : 3000
  netTax = Math.max(netTax, minimumTax)

  const taxPayable = Math.max(0, netTax - taxDeductedAtSource)
  const taxRefund = Math.max(0, taxDeductedAtSource - netTax)

  // Generate suggestions
  const suggestions: string[] = []
  
  if (investmentAmount < annualIncome * 0.30) {
    const potentialSavings = Math.min(
      (annualIncome * 0.30 - investmentAmount) * 0.15,
      maxRebate - investmentRebate
    )
    suggestions.push(
      `Increase your investment to ${(annualIncome * 0.30).toFixed(2)} TK ` +
      `to save up to ${potentialSavings.toFixed(2)} TK in taxes`
    )
  }

  if (taxDeductedAtSource > netTax) {
    suggestions.push(
      `You have excess TDS of ${(taxDeductedAtSource - netTax).toFixed(2)} TK. ` +
      `File for refund or adjust with other income sources.`
    )
  }

  if (zone === 'dhaka' && zoneSurcharge > 0) {
    suggestions.push(
      `Consider relocating business to other cities to avoid ${zoneSurcharge * 100}% city surcharge`
    )
  }

  return {
    totalTax,
    taxRebate: investmentRebate,
    netTax,
    taxPayable,
    taxRefund,
    breakdown,
    suggestions
  }
}