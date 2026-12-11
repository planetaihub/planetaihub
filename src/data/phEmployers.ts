export type PhEmployerGroup = 'CX & BPO' | 'IT & shared services' | 'Banking & finance';

export interface PhEmployer {
  name: string;
  domain: string;
  careers: string;
  group: PhEmployerGroup;
  blurb: string;
}

// Official careers pages only. No pay, no openings counts: those change on the company site.
export const PH_EMPLOYERS: PhEmployer[] = [
  { name: 'Concentrix', domain: 'concentrix.com', careers: 'https://jobs.concentrix.com/', group: 'CX & BPO', blurb: 'Customer experience and business services company.' },
  { name: 'Teleperformance', domain: 'tp.com', careers: 'https://www.tp.com/en-us/careers/job-opportunities/', group: 'CX & BPO', blurb: 'Customer support and digital business services.' },
  { name: 'Foundever', domain: 'foundever.com', careers: 'https://jobs.foundever.com/', group: 'CX & BPO', blurb: 'Customer experience outsourcing.' },
  { name: 'Alorica', domain: 'alorica.com', careers: 'https://alorica.com/careers/', group: 'CX & BPO', blurb: 'Customer engagement and support services.' },
  { name: 'TELUS Digital', domain: 'telusdigital.com', careers: 'https://jobs.telusdigital.com/', group: 'CX & BPO', blurb: 'Digital customer experience, trust and safety and AI data services.' },
  { name: 'TaskUs', domain: 'taskus.com', careers: 'https://www.taskus.com/careers/', group: 'CX & BPO', blurb: 'Support, content moderation and AI operations services.' },
  { name: 'TTEC', domain: 'ttecjobs.com', careers: 'https://www.ttecjobs.com/en', group: 'CX & BPO', blurb: 'Customer experience technology and services.' },
  { name: 'Sutherland', domain: 'sutherlandglobal.com', careers: 'https://www.jobs.sutherlandglobal.com/', group: 'CX & BPO', blurb: 'Business process and digital transformation services.' },
  { name: 'VXI Global Solutions', domain: 'vxi.com', careers: 'https://jobs.vxi.com/', group: 'CX & BPO', blurb: 'Customer service and back-office outsourcing.' },
  { name: 'iQor', domain: 'iqor.com', careers: 'https://jobs.iqor.com/', group: 'CX & BPO', blurb: 'Customer support and business process services.' },
  { name: 'Cloudstaff', domain: 'cloudstaff.com', careers: 'https://jobs.cloudstaff.com/', group: 'CX & BPO', blurb: 'Remote staffing for overseas companies.' },
  { name: 'Acquire', domain: 'acquire.ai', careers: 'https://acquire.ai/', group: 'CX & BPO', blurb: 'Customer experience company. Check the site for its jobs page.' },
  { name: 'Assurion', domain: 'asurion.com', careers: 'https://careers.asurion.com/us/en/philippines', group: 'CX & BPO', blurb: 'Device protection and support. Philippines careers page.' },
  { name: 'Accenture', domain: 'accenture.com', careers: 'https://www.accenture.com/ph-en/careers', group: 'IT & shared services', blurb: 'Consulting, technology and operations. Philippines careers page.' },
  { name: 'Cognizant', domain: 'cognizant.com', careers: 'https://careers.cognizant.com/global-en/', group: 'IT & shared services', blurb: 'IT services and consulting.' },
  { name: 'Optum Global Solutions', domain: 'optum.com', careers: 'https://careers.unitedhealthgroup.com/search-jobs', group: 'IT & shared services', blurb: 'Healthcare technology and operations (UnitedHealth Group careers).' },
  { name: 'Genpact', domain: 'genpact.com', careers: 'https://www.genpact.com/careers', group: 'IT & shared services', blurb: 'Professional services and business operations.' },
  { name: 'IBM', domain: 'ibm.com', careers: 'https://www.ibm.com/careers', group: 'IT & shared services', blurb: 'Technology, software and consulting.' },
  { name: 'Conduent', domain: 'conduent.com', careers: 'https://careers.conduent.com/us/en', group: 'IT & shared services', blurb: 'Business process services.' },
  { name: 'Wipro', domain: 'wipro.com', careers: 'https://careers.wipro.com/', group: 'IT & shared services', blurb: 'IT services and consulting.' },
  { name: 'JPMorgan Chase', domain: 'jpmorganchase.com', careers: 'https://careers.jpmorgan.com/', group: 'Banking & finance', blurb: 'Global bank with technology and operations teams.' },
  { name: 'Capital One', domain: 'capitalone.com', careers: 'https://capitalonecareers.com.ph/', group: 'Banking & finance', blurb: 'Bank and technology company. Philippines careers site.' },
  { name: 'Synchrony', domain: 'synchrony.com', careers: 'https://www.synchronycareers.com/about-us-philippines', group: 'Banking & finance', blurb: 'Consumer financial services. Philippines careers page.' },
  { name: 'ING', domain: 'ing.com', careers: 'https://ing.com/', group: 'Banking & finance', blurb: 'Global bank. Look for Careers on its site.' },
  { name: 'Wells Fargo', domain: 'wellsfargo.com', careers: 'https://www.wellsfargojobs.com/en/', group: 'Banking & finance', blurb: 'Financial services company.' },
];
