export type PhEmployerGroup =
  | 'CX & BPO'
  | 'IT & shared services'
  | 'Banking & finance'
  | 'Remote-first & virtual staffing'
  | 'Regional hubs'
  | 'Global in-house centers';

export interface PhEmployer {
  name: string;
  domain: string;
  careers: string;
  group: PhEmployerGroup;
  blurb: string;
  logo?: string;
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
  { name: 'UNIFIN', domain: 'unifin-inc.breezy.hr', careers: 'https://unifin-inc.breezy.hr/', group: 'CX & BPO', blurb: 'Business process outsourcing and accounts receivable management, with an office in Makati and work-from-home hiring. Openings are on its Breezy careers page.', logo: '/images/unifin-logo.png' },
  { name: 'Big Outsource', domain: 'bigoutsource.com', careers: 'https://bigoutsource.com/about/careers/', group: 'CX & BPO', blurb: 'Outsourcing company. Opens its careers page.' },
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
  { name: 'TDCX', domain: 'tdcx.com', careers: 'https://www.tdcx.com/careers/', group: 'CX & BPO', blurb: 'Customer experience and digital services.' },
  { name: 'Inspiro', domain: 'inspiro.com', careers: 'https://www.inspiro.com/careers/', group: 'CX & BPO', blurb: 'Customer experience outsourcing.' },
  { name: 'Afni', domain: 'afni.com', careers: 'https://afnicareers.com/', group: 'CX & BPO', blurb: 'Customer care and business process services.' },
  { name: 'Startek', domain: 'startek.com', careers: 'https://www.startek.com/careers/', group: 'CX & BPO', blurb: 'Customer experience and business process services.' },
  { name: 'IBEX', domain: 'ibex.co', careers: 'https://www.ibex.co/careers', group: 'CX & BPO', blurb: 'Customer engagement and support services.' },
  { name: 'Transcom', domain: 'transcom.com', careers: 'https://www.transcom.com/', group: 'CX & BPO', blurb: 'Customer experience outsourcing. Look for Careers on its site.' },
  { name: '24/7.ai', domain: '247.ai', careers: 'https://www.247.ai/careers', group: 'CX & BPO', blurb: 'Customer experience and AI-powered support.' },
  { name: 'SupportZebra', domain: 'supportzebra.com', careers: 'https://supportzebra.com/', group: 'CX & BPO', blurb: 'Customer support outsourcing. Look for Careers on its site.' },
  { name: 'SixEleven Global Teleservices', domain: 'sixelevenbpo.com', careers: 'https://www.sixelevenbpo.com/careers/', group: 'CX & BPO', blurb: 'Customer support and business process outsourcing.' },
  { name: 'ePerformax', domain: 'eperformax.com', careers: 'https://eperformax.com/', group: 'CX & BPO', blurb: 'Customer experience outsourcing. Look for Careers on its site.' },
  { name: 'Sagility', domain: 'sagilityhealth.com', careers: 'https://career.sagilityhealth.com/ph/en', group: 'IT & shared services', blurb: 'Healthcare business services. Philippines careers page.' },
  { name: 'Cardinal Health', domain: 'cardinalhealth.com', careers: 'https://www.cardinalhealthphilippines.jobs/', group: 'IT & shared services', blurb: 'Healthcare services and products. Philippines jobs site.' },
  { name: 'Access Healthcare', domain: 'accesshealthcare.com', careers: 'https://www.accesshealthcare.com/careers/manila-job-openings', group: 'IT & shared services', blurb: 'Healthcare and finance back-office services. Manila openings page.' },
  { name: 'EXL Service', domain: 'exlservice.com', careers: 'https://www.exlservice.com/', group: 'IT & shared services', blurb: 'Analytics and operations services. Look for Careers on its site.' },
  { name: 'WNS', domain: 'wns.com', careers: 'https://www.wnscareers.com/', group: 'IT & shared services', blurb: 'Business process management services.' },
  { name: 'Infosys BPM', domain: 'infosys.com', careers: 'https://www.infosys.com/careers/', group: 'IT & shared services', blurb: 'Technology and business process services.' },
  { name: 'Tata Consultancy Services', domain: 'tcs.com', careers: 'https://www.tcs.com/careers', group: 'IT & shared services', blurb: 'IT services and consulting.' },
  { name: 'Capgemini', domain: 'capgemini.com', careers: 'https://www.capgemini.com/careers/', group: 'IT & shared services', blurb: 'Technology and consulting services.' },
  { name: 'HCLTech', domain: 'hcltech.com', careers: 'https://www.hcltech.com/careers', group: 'IT & shared services', blurb: 'IT services and engineering.' },
  { name: 'QBE', domain: 'qbe.com', careers: 'https://www.qbe.com/careers', group: 'Banking & finance', blurb: 'Insurance group with a shared services centre in the Philippines.' },
  { name: 'Deutsche Bank', domain: 'db.com', careers: 'https://careers.db.com/', group: 'Banking & finance', blurb: 'Global bank. Its Philippines services entity is Deutsche Knowledge Services.' },
  { name: 'HSBC', domain: 'hsbc.com', careers: 'https://www.hsbc.com/careers', group: 'Banking & finance', blurb: 'Global bank with operations in the Philippines.' },
  { name: 'MicroSourcing', domain: 'microsourcing.com', careers: 'https://www.microsourcing.com/roles-teams', group: 'CX & BPO', blurb: 'Dedicated remote and on-site staffing for overseas companies.' },
  { name: 'Booth & Partners', domain: 'boothandpartners.com', careers: 'https://boothandpartners.com/careers/', group: 'CX & BPO', blurb: 'Outsourced staffing and support teams.' },
  { name: 'StaffVirtual', domain: 'staffvirtual.com', careers: 'https://www.careers-page.com/staffvirtualph', group: 'Remote-first & virtual staffing', blurb: 'Virtual staffing for overseas clients. Opens its jobs page on careers-page.com.' },
  { name: 'Emapta', domain: 'emapta.com', careers: 'https://emapta.com/', group: 'Remote-first & virtual staffing', blurb: 'Remote staffing. Look for Careers on its site.' },
  { name: 'Outsourced Philippines', domain: 'outsourced.ph', careers: 'https://outsourced.ph/jobs/', group: 'Remote-first & virtual staffing', blurb: 'Outsourcing and staffing. Jobs page.' },
  { name: 'Satellite Office', domain: 'satelliteoffice.com', careers: 'https://careers.satelliteoffice.com/', group: 'Remote-first & virtual staffing', blurb: 'Remote staffing and outsourcing. Careers site.' },
  { name: 'Cyberbacker', domain: 'cyberbacker.ph', careers: 'https://cyberbackercareers.com/', group: 'Remote-first & virtual staffing', blurb: 'Virtual assistant staffing. Opens its own careers site.' },
  { name: 'Athena', domain: 'athenago.com', careers: 'https://athenago.com/', group: 'Remote-first & virtual staffing', blurb: 'Executive assistant services. Look for Careers on its site.' },
  { name: 'Remote CoWorker', domain: 'remotecoworker.com', careers: 'https://remotecoworker.com/', group: 'Remote-first & virtual staffing', blurb: 'Remote staffing. Look for Careers on its site.' },
  { name: 'Virtual Coworker', domain: 'virtualcoworker.com.ph', careers: 'https://virtualcoworker.com.ph/', group: 'Remote-first & virtual staffing', blurb: 'Virtual staffing. Look for Careers on its site.' },
  { name: 'MyOutDesk', domain: 'myoutdesk.ph', careers: 'https://www.myoutdesk.ph/', group: 'Remote-first & virtual staffing', blurb: 'Virtual assistant staffing. Opens its own careers site.' },
  { name: 'Pepper Virtual Assistants', domain: 'pepperva.com', careers: 'https://pepperva.com/', group: 'Remote-first & virtual staffing', blurb: 'Virtual assistant services. Look for Careers on its site.' },
  { name: 'VA Hub PH', domain: 'vahubph.com', careers: 'https://vahubph.com/', group: 'Remote-first & virtual staffing', blurb: 'Virtual assistant services. Look for Careers on its site.' },
  { name: 'Linkserve Solutions', domain: 'linkservesolutions.com', careers: 'https://linkservesolutions.com/', group: 'Regional hubs', blurb: 'BPO with a site in Batangas. Look for Careers on its site.' },
  { name: 'ResultsCX', domain: 'resultscx.com', careers: 'https://resultscx.com/', group: 'Regional hubs', blurb: 'Customer experience company with sites in Batangas, Laguna and Metro Manila.' },
  { name: 'Clark Outsourcing', domain: 'clarkoutsourcing.com', careers: 'https://clarkoutsourcing.com/', group: 'Regional hubs', blurb: 'BPO with sites in Pampanga and Bacolod. Look for Careers on its site.' },
  { name: 'Logix BPO', domain: 'logixbpo.com', careers: 'https://logixbpo.com/', group: 'Regional hubs', blurb: 'BPO with sites in Laguna, Cebu and Davao. Look for Careers on its site.' },
  { name: 'FirstBPO', domain: 'firstbpo.com', careers: 'https://firstbpo.com/', group: 'Regional hubs', blurb: 'BPO in San Pablo City, Laguna. Opens the company website; look for its careers or jobs link.' },
  { name: 'Manulife Business Processing Services', domain: 'manulife.com', careers: 'https://www.manulife.com/', group: 'Global in-house centers', blurb: 'Insurance and wealth group\'s business processing centre. Look for Careers on its site.' },
  { name: 'Sun Life Global Solutions', domain: 'sunlife.com', careers: 'https://www.sunlife.com/', group: 'Global in-house centers', blurb: 'Insurance and wealth group\'s global solutions centre. Look for Careers on its site.' },
  { name: 'BHP Shared Services', domain: 'bhp.com', careers: 'https://www.bhp.com/', group: 'Global in-house centers', blurb: 'Mining company\'s shared services centre. Look for Careers on its site.' },
  { name: 'Unilever Global Services', domain: 'unilever.com', careers: 'https://www.unilever.com/', group: 'Global in-house centers', blurb: 'Consumer goods group\'s global services centre. Look for Careers on its site.' },
  { name: 'Ingram Micro', domain: 'ingrammicro.com', careers: 'https://www.ingrammicro.com/', group: 'Global in-house centers', blurb: 'Technology distributor with a Philippines operations centre. Look for Careers on its site.' },
  { name: 'IQVIA', domain: 'iqvia.com', careers: 'https://www.iqvia.com/', group: 'Global in-house centers', blurb: 'Healthcare data and research company with a Philippines operations centre. Look for Careers on its site.' },
  { name: 'NTT DATA', domain: 'nttdata.com', careers: 'https://www.nttdata.com/', group: 'Global in-house centers', blurb: 'IT services company. Look for Careers on its site.' },
  { name: 'DXC Technology', domain: 'dxc.com', careers: 'https://dxc.com/', group: 'Global in-house centers', blurb: 'IT services company. Look for Careers on its site.' },
  { name: 'TELUS Health', domain: 'telushealth.com', careers: 'https://www.telushealth.com/', group: 'Global in-house centers', blurb: 'Digital health company. Look for Careers on its site.' },
  { name: 'Vestas', domain: 'vestas.com', careers: 'https://www.vestas.com/', group: 'Global in-house centers', blurb: 'Wind energy company with a shared service centre. Look for Careers on its site.' },
];
