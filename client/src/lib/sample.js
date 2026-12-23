import { normalize } from './resume.js'

/** An invented person, used on the home page and as a starting example. */
export const sample = normalize({
  _id: 'sample',
  title: 'Example résumé',
  template: 'modern',
  accent_color: '#B3372B',
  personal_info: {
    full_name: 'Meera Nair', profession: 'Operations manager', email: 'meera@example.com', phone: '+91 00000 00000',
    location: 'Kochi, India', website: 'https://meera.example.com',
  },
  professional_summary: 'Operations manager who runs warehouse and delivery teams. Eight years of cutting delays by fixing the step where they start.',
  skills: ['Route planning', 'Stock control', 'Team rosters', 'Excel', 'SQL', 'Malayalam', 'Hindi'],
  experience: [
    { position: 'Operations manager', company: 'Coastline Foods', start_date: '2022-04', is_current: true,
      description: 'Lead 34 people across two cold stores and a fleet of 18 vans.\nCut late deliveries from 11% to 3% by loading vans in route order.\nMoved stock counts from paper to barcode scans in ten weeks.' },
    { position: 'Shift supervisor', company: 'Harbour Logistics', start_date: '2018-06', end_date: '2022-03',
      description: 'Ran the night shift of 12 loaders with no lost-time injuries in three years.\nWrote the training plan that new supervisors still use.' },
  ],
  project: [{ name: 'Flood relief kitchen', type: 'Volunteer work', description: 'Organised supplies and drivers for 2,000 meals a day over nine days.' }],
  education: [{ degree: 'B.Com', field: 'Logistics', institution: 'Example College, Kochi', graduation_date: '2018-04' }],
})
