// Preview records only. No past-paper or marking-scheme API is configured.
// The linked file is a generic public test PDF, not an official exam document.
const demoPdfUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

export const studyDocuments = {
  papers: [
    {
      id: 'demo-past-paper-pdf',
      title: 'Demo past paper PDF (sample)',
      subject: 'Mathematics (sample)',
      year: '2024 (sample)',
      type: 'Past paper',
      format: 'PDF',
      url: demoPdfUrl,
      isSample: true,
    },
  ],
  schemes: [
    {
      id: 'demo-marking-scheme-pdf',
      title: 'Demo marking scheme PDF (sample)',
      subject: 'Mathematics (sample)',
      year: '2024 (sample)',
      type: 'Marking scheme',
      format: 'PDF',
      url: demoPdfUrl,
      isSample: true,
    },
  ],
};
