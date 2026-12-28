export const colors = {
  navy: '#173B68',
  ink: '#18365E',
  muted: '#647A98',
  teal: '#36A992',
  paper: '#FFFFFF',
  canvas: '#F5FAFD',
  line: '#D9E8F2',
};

export const roleConfig = {
  student: {
    label: 'Student',
    detail: 'Learn at your pace and celebrate every step forward.',
    image: require('../../assets/images/student-portal.avif'),
    tint: '#EAF6FF', accent: '#4F9CE0', icon: 'school-outline',
  },
  tutor: {
    label: 'Tutor',
    detail: 'Bring your classes, lessons, and learners together.',
    image: require('../../assets/images/tutor-portal.avif'),
    tint: '#FFF6E6', accent: '#D99A35', icon: 'book-open-outline',
  },
  parent: {
    label: 'Parent',
    detail: 'Stay close to your child’s learning and progress.',
    image: require('../../assets/images/parent-portal.avif'),
    tint: '#E9F8F5', accent: '#36A992', icon: 'account-group-outline',
  },
};
