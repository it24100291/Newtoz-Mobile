import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { AppButton } from '../../../components/ui';
import { CourseCard, CourseHeader, CourseHeading, CoursePage, SampleDataNotice } from '../../../features/courses/CourseUi';
import { StudentRouteGuard } from '../../../features/courses/StudentRouteGuard';
import { sampleCourses } from '../../../features/courses/sampleData';

function CoursesList() {
  return (
    <CoursePage>
      <StudentRouteGuard>
        <CourseHeader title="My Courses" />
        <SampleDataNotice />
        <CourseHeading title="Courses" description="Select a course to browse its units and lessons." />
        {sampleCourses.length === 0 ? (
          <CourseCard title="No courses yet" description="Your enrolled courses will appear here when course services are connected." icon="book-off-outline" />
        ) : sampleCourses.map((course) => (
          <CourseCard
            key={course.id}
            title={course.title}
            description={course.description}
            icon="book-open-page-variant-outline"
          >
            {course.teacher ? <CourseHeading title={course.teacher} /> : null}
            {course.progress !== null && course.progress !== undefined ? <CourseHeading title={`${Math.round(course.progress * 100)}% complete`} /> : null}
            <AppButton
              title="Open course"
              onPress={() => router.push({ pathname: '/student/courses/[courseId]', params: { courseId: course.id } })}
              fullWidth
            />
          </CourseCard>
        ))}
        <CourseCard title="Backend connection" description="The mobile project has no confirmed course-list endpoint. The course shown above is sample content, not an enrolled course." icon="information-outline">
          <MaterialCommunityIcons name="cloud-alert-outline" size={24} color="#64778C" />
        </CourseCard>
      </StudentRouteGuard>
    </CoursePage>
  );
}

export default function CoursesIndexRoute() {
  return <CoursesList />;
}
