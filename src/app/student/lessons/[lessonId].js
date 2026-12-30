import { router, useLocalSearchParams } from 'expo-router';
import { AppButton, AppCard } from '../../../components/ui';
import { CourseHeader, CourseNotFound, CoursePage, ResourceUnavailable, SampleDataNotice } from '../../../features/courses/CourseUi';
import { StudentRouteGuard } from '../../../features/courses/StudentRouteGuard';
import { findLesson } from '../../../features/courses/sampleData';

function LessonContent() {
  const params = useLocalSearchParams();
  const lessonId = Array.isArray(params.lessonId) ? params.lessonId[0] : params.lessonId;
  const lessonMatch = findLesson(lessonId);

  return (
    <CoursePage>
      <StudentRouteGuard>
        <CourseHeader title="Lesson" />
        <SampleDataNotice />
        {!lessonMatch ? <CourseNotFound message="The requested lesson is not included in the local preview." /> : (
          <>
            <AppCard title={lessonMatch.lesson.title} description={lessonMatch.lesson.description}>
              <AppCard title="Course" description={lessonMatch.course.title} />
              <AppCard title="Unit and topic" description={`${lessonMatch.unit.title} · ${lessonMatch.topic.title}`} />
            </AppCard>
            <ResourceUnavailable kind="video" />
            <ResourceUnavailable kind="pdf" />
            <AppCard title="Media integration unavailable" description="This project contains no confirmed lesson media API or course/lesson endpoint. No video URL or PDF resource is included in the sample data." />
            <AppButton title="Back to topics and lessons" variant="outline" onPress={() => router.back()} fullWidth />
          </>
        )}
      </StudentRouteGuard>
    </CoursePage>
  );
}

export default function LessonRoute() {
  return <LessonContent />;
}
