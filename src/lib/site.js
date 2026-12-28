// Everything about the academy that may change is in this file.

// Fill in WhatsApp or email to show the enquiry form, and phone to show a call button. Empty ones stay hidden.
export const contact = {
  whatsapp: '', // country code and number, digits only, e.g. '919812345678'
  phone: '+91 87543 51919', // e.g. '+91 98123 45678'
  email: '',
  address: 'Gorimedu, Salem - 8', // e.g. '12 Main Road, Chennai'
  hours: ''     // e.g. 'Monday to Saturday, 4 pm to 8 pm'
};
export const canWrite = Boolean(contact.whatsapp || contact.email);
// While you work on the site (npm run dev) the form always shows, so you can see how it looks.
export const showForm = canWrite || import.meta.env.DEV;
export const canEnquire = showForm || Boolean(contact.phone);

// Our story, in three parts. Change the words here.
export const story = [
  { name: 'It begins with “I can’t”', text: 'Many children decide early that maths is not for them. They count on their fingers, lose their place and stop putting a hand up. We wanted a place where that could change.' },
  { name: 'Then a bead moves', text: 'On an abacus a number is something to hold. The child slides a bead, sees the answer and knows it is right. One small sum becomes two, and the next one is less frightening.' },
  { name: 'So we chose GenHance', text: 'Gen is for this generation of children. Hance is from enhance: to make stronger what is already there. We believe the ability is in every child, and our work is to help it grow.' }
];

export const gains = [
  { name: 'Concentration', text: 'Every bead matters, so children learn to stay with one thing until it is done.' },
  { name: 'Memory', text: 'Holding a picture of the beads in mind is steady exercise for memory.' },
  { name: 'Speed', text: 'Short timed practice helps the hands, and then the mind, move faster.' },
  { name: 'Accuracy', text: 'Neat moves and regular checking build the habit of getting it right.' },
  { name: 'Confidence', text: 'A child who once said “I can’t” sees the answer appear, and starts to say “I can”.' }
];

export const stages = [
  { name: 'Meet the abacus', text: 'Hold it, name its parts, and read and show numbers with the beads.', where: 'In the hands' },
  { name: 'Add and subtract', text: 'Learn the bead moves one at a time, then use them with bigger and bigger numbers.', where: 'On the beads' },
  { name: 'Multiply and divide', text: 'Learn the tables, then work longer sums on the same abacus.', where: 'On the beads' },
  { name: 'Mental maths', text: 'Put the abacus away. Picture the beads, move them in the mind and say the answer.', where: 'In the mind' }
];

export const classParts = [
  { name: 'Bead work', text: 'New moves are shown slowly, then practised on the abacus.' },
  { name: 'Flash cards', text: 'A quick look at the beads, and the child says the number.' },
  { name: 'Dictation', text: 'The teacher reads the numbers aloud. Ears, eyes and hands work together.' },
  { name: 'Speed practice', text: 'A short race against the clock, to beat your own last score.' }
];

export const questions = [
  ['Does my child need to be good at maths first?', 'No. Everyone begins with the first bead. Numbers a child can see and touch are a friendly place to start.'],
  ['What is mental abacus?', 'After enough practice with a real abacus, a child can picture it in the mind. They move the beads in that picture and read the answer from it.'],
  ['Will it confuse my child at school?', 'The numbers and answers are the same as at school. The abacus is one more way to reach them, and a good way to check written work.'],
  ['How much practice is needed at home?', 'A little and often works best. A few minutes on most days helps more than one long sitting at the weekend.'],
  ['How will I see progress?', 'Practice pages have a place for the score, so you can watch it grow. There is a test at the end of a level, and a certificate for finishing it.'],
  ['Which class is right for my child?', 'It depends on your child’s age and what they already know. Tell us both, and we will suggest where to begin.']
];
