export const PH_DESK_ASOF = 'December 2026';

export interface DeskAgency {
  id: 'sss' | 'philhealth' | 'pagibig';
  name: string;
  full: string;
  site: string;
  siteLabel: string;
  what: string;
  benefits: string[];
  rateNote: string;
  selfEmployed: string;
}

export const DESK_AGENCIES: DeskAgency[] = [
  {
    id: 'sss',
    name: 'SSS',
    full: 'Social Security System',
    site: 'https://www.sss.gov.ph/',
    siteLabel: 'sss.gov.ph',
    what: 'Social insurance for private-sector workers, self-employed people and voluntary members.',
    benefits: [
      'Sickness and maternity cash benefits, if you meet the contribution requirements',
      'Disability and death benefits, including funeral benefits',
      'Retirement pension or lump sum',
    ],
    rateNote: 'The total contribution is 15% of the monthly salary credit (MSC). For employees, 5% is the employee share and 10% is the employer share. The MSC runs from PHP 5,000 to PHP 35,000.',
    selfEmployed: 'Self-employed and voluntary members generally pay the whole 15% themselves, based on the MSC they choose within the allowed range. Check SSS for the current table and payment deadlines.',
  },
  {
    id: 'philhealth',
    name: 'PhilHealth',
    full: 'Philippine Health Insurance Corporation',
    site: 'https://www.philhealth.gov.ph/',
    siteLabel: 'philhealth.gov.ph',
    what: 'National health insurance that helps pay for hospital care and other covered services.',
    benefits: [
      'Help with hospital bills for covered conditions and procedures',
      'Coverage rules and benefit amounts are set by PhilHealth and can change',
      'Eligibility depends on your membership category and on paid premiums',
    ],
    rateNote: 'The premium is 5% of monthly basic income, with an income floor of PHP 10,000 and a ceiling of PHP 100,000. That means a premium between PHP 500 and PHP 5,000 a month. Employees ordinarily split it 50/50 with the employer.',
    selfEmployed: 'Self-earning members generally pay the full premium themselves. Confirm your category and how to declare income on the PhilHealth site.',
  },
  {
    id: 'pagibig',
    name: 'Pag-IBIG',
    full: 'Home Development Mutual Fund (HDMF)',
    site: 'https://www.pagibigfund.gov.ph/',
    siteLabel: 'pagibigfund.gov.ph',
    what: 'A national savings program that also offers housing loans and short-term loans to members.',
    benefits: [
      'Your savings earn dividends, which are set each year',
      'Members who qualify can apply for a housing loan',
      'Members who qualify can apply for short-term loans',
    ],
    rateNote: 'For employees the rate is 2% of monthly pay (1% if pay is PHP 1,500 or less), and the employer pays 2%. The maximum fund salary is PHP 10,000, so the most is PHP 200 each from employee and employer.',
    selfEmployed: 'Self-employed and voluntary members choose their own monthly savings. Check Pag-IBIG for the current minimum and how to pay.',
  },
];

export const DESK_PROFILES = [
  {
    title: 'Employee',
    text: 'Your employer withholds income tax and deducts your SSS, PhilHealth and Pag-IBIG shares from your pay, and adds its own share. Check your payslip and ask HR for your contribution records.',
  },
  {
    title: 'Freelancer or self-employed',
    text: 'You register with the BIR, choose how to be taxed, file your own returns and pay your own SSS, PhilHealth and Pag-IBIG contributions. This includes people paid by clients abroad.',
  },
  {
    title: 'Employee with a side income',
    text: 'You have both: your employer handles tax on your salary, and you handle the side income. The 8% option works differently for you, because the PHP 250,000 deduction is not available on the side income.',
  },
];

export const DESK_BIR_STEPS = [
  { title: 'Get a TIN', text: 'Every taxpayer needs a Tax Identification Number. If you already have one from a past job, do not apply for a second. Ask your Revenue District Office (RDO) if you are unsure.' },
  { title: 'Register as self-employed', text: 'Freelancers and self-employed people register with the BIR and get a Certificate of Registration. Check the BIR website for the current forms, the registration fee and where to submit.' },
  { title: 'Choose how you are taxed', text: 'You can usually pick the 8% option on gross receipts, or the graduated rates. The choice is made at registration or with your first quarterly return and is generally locked in for that year.' },
  { title: 'Issue receipts or invoices', text: 'Registered taxpayers issue official receipts or invoices for income. Ask your RDO what you need for clients abroad.' },
  { title: 'File and pay on time', text: 'Quarterly income tax returns are generally due on May 15, August 15 and November 15. The annual return is generally due in April. Confirm dates on the BIR calendar, because deadlines can be moved.' },
];

export const DESK_COMPARE = [
  { label: '8% option', text: 'Tax is 8% of gross receipts over PHP 250,000 for a purely self-employed person (no PHP 250,000 deduction if you also have a salary). You must stay at or under PHP 3,000,000 in gross receipts, and the 3% percentage tax is waived.' },
  { label: 'Graduated rates', text: 'Tax uses the brackets below on income after deductions. You can deduct actual expenses with records, or the optional standard deduction (OSD) of 40% of gross receipts. If you are not VAT-registered you also generally pay 3% percentage tax each quarter.' },
];

export const DESK_FAQ = [
  { q: 'I am paid by a client abroad. Do I still pay Philippine tax?', a: 'Income you earn while living and working in the Philippines is generally taxable, even if the payer is abroad. Keep your invoices and payout records, and ask the BIR or an accountant how your case is treated.' },
  { q: 'Do I need to register if I only earn a little?', a: 'Freelancers who earn income generally need to register. Very small income may owe no tax, but the registration rules still apply. Ask your RDO.' },
  { q: 'Can I pay SSS, PhilHealth and Pag-IBIG if I am not employed?', a: 'Yes. Self-employed and voluntary members can pay on their own. Each agency has its own member portal and payment channels.' },
  { q: 'Is the estimator exact?', a: 'No. It uses the published rates listed below for a simple monthly and yearly estimate. Your real amounts depend on your deductions, exemptions, benefits and the rules in force when you file.' },
  { q: 'Who can I ask?', a: 'Your Revenue District Office, the agency help desks, or a licensed accountant. This page is general information only.' },
];

export const DESK_LINKS = [
  { label: 'BIR (Bureau of Internal Revenue)', href: 'https://www.bir.gov.ph/' },
  { label: 'SSS', href: 'https://www.sss.gov.ph/' },
  { label: 'PhilHealth', href: 'https://www.philhealth.gov.ph/' },
  { label: 'Pag-IBIG Fund', href: 'https://www.pagibigfund.gov.ph/' },
];

/** TRAIN law brackets in effect from 2023. Annual taxable income in PHP. */
export const TAX_BRACKETS: Array<{ upTo: number; base: number; rate: number; over: number }> = [
  { upTo: 250000, base: 0, rate: 0, over: 0 },
  { upTo: 400000, base: 0, rate: 0.15, over: 250000 },
  { upTo: 800000, base: 22500, rate: 0.2, over: 400000 },
  { upTo: 2000000, base: 102500, rate: 0.25, over: 800000 },
  { upTo: 8000000, base: 402500, rate: 0.3, over: 2000000 },
  { upTo: Infinity, base: 2202500, rate: 0.35, over: 8000000 },
];

export const graduatedTax = (annualTaxable: number) => {
  const x = Math.max(0, annualTaxable);
  const b = TAX_BRACKETS.find((t) => x <= t.upTo) || TAX_BRACKETS[TAX_BRACKETS.length - 1];
  return b.base + (x - b.over) * b.rate;
};

export interface Contribs {
  sss: number;
  philhealth: number;
  pagibig: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Monthly amounts for the person (employee share) or the whole amount (self-pay). */
export const monthlyContribs = (monthlyIncome: number, selfPay: boolean): Contribs => {
  const income = Math.max(0, monthlyIncome);
  const msc = clamp(Math.round(income / 500) * 500, 5000, 35000);
  const sssTotal = msc * 0.15;
  const sss = selfPay ? sssTotal : msc * 0.05;
  const phBase = clamp(income, 10000, 100000);
  const philhealth = selfPay ? phBase * 0.05 : phBase * 0.025;
  const fundSalary = Math.min(income, 10000);
  const pagibig = income <= 1500 ? fundSalary * 0.01 : fundSalary * 0.02;
  return { sss, philhealth, pagibig };
};

export const peso = (n: number) =>
  'PHP ' + Math.round(n).toLocaleString('en-PH');
