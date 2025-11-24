export type CropStage = {
  id: string;
  title: string;
  window: string;
  tasks: string[];
  completed: boolean;
  notifyMinutesFromNow: number;
};

export const POTATO_STAGES: CropStage[] = [
  {
    id: 'prep',
    title: 'Pre-planting (Week 0)',
    window: '1 – 7 Oct',
    tasks: ['Soil sampling & pH correction', 'Secure BP1 mini tubers'],
    completed: true,
    notifyMinutesFromNow: 1,
  },
  {
    id: 'plant',
    title: 'Planting (Week 1)',
    window: '8 – 14 Oct',
    tasks: ['Plant 30 cm spacing', 'Apply basal Compound S (600 kg/ha)'],
    completed: true,
    notifyMinutesFromNow: 3,
  },
  {
    id: 'veg',
    title: 'Vegetative growth (Week 3)',
    window: '22 – 29 Oct',
    tasks: ['Scout for late blight twice weekly', 'Apply foliar feed (NPK 18-18-18)'],
    completed: false,
    notifyMinutesFromNow: 5,
  },
  {
    id: 'tuber',
    title: 'Tuber initiation (Week 5)',
    window: '5 – 12 Nov',
    tasks: ['Irrigate 35 mm every 4 days', 'Switch to potassium-rich feed'],
    completed: false,
    notifyMinutesFromNow: 7,
  },
  {
    id: 'harvest',
    title: 'Harvest & curing (Week 8)',
    window: '26 Nov – 3 Dec',
    tasks: ['Stop irrigation 10 days prior', 'Cure tubers in ventilated shed'],
    completed: false,
    notifyMinutesFromNow: 9,
  },
];

