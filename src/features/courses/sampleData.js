// Local preview data only. No course API or media resource contract is
// configured in this mobile project, so these values are never presented as live.
export const sampleCourses = [
  {
    id: 'sample-mathematics',
    title: 'Mathematics: Algebra Foundations',
    description: 'Sample course content for previewing the course and lesson screens.',
    teacher: null,
    thumbnail: null,
    progress: null,
    units: [
      {
        id: 'sample-unit-quadratics',
        title: 'Quadratic equations',
        description: 'Sample unit covering common quadratic equation methods.',
        topics: [
          {
            id: 'sample-topic-factoring',
            title: 'Factoring expressions',
            lessons: [
              {
                id: 'sample-lesson-factoring',
                title: 'Factorising a quadratic',
                description: 'Sample lesson preview. Lesson details are not connected to a backend.',
                durationMinutes: null,
                completed: null,
                videoUrl: null,
                pdfUrl: null,
              },
            ],
          },
          {
            id: 'sample-topic-square',
            title: 'Completing the square',
            lessons: [
              {
                id: 'sample-lesson-square',
                title: 'Completing the square',
                description: 'Sample lesson preview. Lesson details are not connected to a backend.',
                durationMinutes: null,
                completed: null,
                videoUrl: null,
                pdfUrl: null,
              },
            ],
          },
        ],
      },
      {
        id: 'sample-unit-equations',
        title: 'Linear equations',
        description: 'Sample unit for basic equation solving.',
        topics: [
          {
            id: 'sample-topic-solving',
            title: 'Solving equations',
            lessons: [
              {
                id: 'sample-lesson-solving',
                title: 'Solving one-step equations',
                description: 'Sample lesson preview. Lesson details are not connected to a backend.',
                durationMinutes: null,
                completed: null,
                videoUrl: null,
                pdfUrl: null,
              },
            ],
          },
        ],
      },
    ],
  },
];

export function findCourse(courseId) {
  return sampleCourses.find((course) => course.id === courseId) ?? null;
}

export function findUnit(course, unitId) {
  return course?.units.find((unit) => unit.id === unitId) ?? null;
}

export function findLesson(lessonId) {
  for (const course of sampleCourses) {
    for (const unit of course.units) {
      for (const topic of unit.topics) {
        const lesson = topic.lessons.find((item) => item.id === lessonId);
        if (lesson) return { course, unit, topic, lesson };
      }
    }
  }
  return null;
}
