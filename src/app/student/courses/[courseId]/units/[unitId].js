import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../../../../components/ui';
import { CourseCard, CourseHeader, CourseHeading, CourseNotFound, CoursePage, SampleDataNotice } from '../../../../../features/courses/CourseUi';
import { StudentRouteGuard } from '../../../../../features/courses/StudentRouteGuard';
import { findCourse, findUnit } from '../../../../../features/courses/sampleData';
import { useAppTheme } from '../../../../../theme/ThemeProvider';

function UnitTopicsContent() {
  const params = useLocalSearchParams();
  const courseId = Array.isArray(params.courseId) ? params.courseId[0] : params.courseId;
  const unitId = Array.isArray(params.unitId) ? params.unitId[0] : params.unitId;
  const course = findCourse(courseId);
  const unit = findUnit(course, unitId);

  return (
    <CoursePage>
      <StudentRouteGuard>
        <CourseHeader title="Topics and lessons" />
        <SampleDataNotice />
        {!course || !unit ? <CourseNotFound message="The requested unit is not included in the local preview." /> : (
          <UnitTopics course={course} unit={unit} />
        )}
      </StudentRouteGuard>
    </CoursePage>
  );
}

function UnitTopics({ course, unit }) {
  const { theme } = useAppTheme();
  return (
    <>
      <CourseCard title={unit.title} description={`Course: ${course.title}`} icon="book-open-page-variant-outline">
        <Text style={[styles.description, { color: theme.colors.textMuted }]}>{unit.description}</Text>
      </CourseCard>
      <CourseHeading title="Topics" description="Choose a topic to view its sample lessons." />
      {unit.topics.length === 0 ? <CourseCard title="No topics" description="This sample unit does not contain topics." icon="format-list-bulleted" /> : unit.topics.map((topic) => (
        <CourseCard key={topic.id} title={topic.title} description={`${topic.lessons.length} sample lesson${topic.lessons.length === 1 ? '' : 's'}`} icon="folder-open-outline">
          {topic.lessons.length === 0 ? <Text style={[styles.description, { color: theme.colors.textMuted }]}>No lessons are included in this sample topic.</Text> : topic.lessons.map((lesson) => (
            <View key={lesson.id} style={[styles.lessonRow, { borderTopColor: theme.colors.border }]}>
              <View style={styles.lessonIcon}><MaterialCommunityIcons name="play-circle-outline" size={24} color={theme.colors.primary} /></View>
              <View style={styles.lessonCopy}>
                <Text style={[styles.lessonTitle, { color: theme.colors.text }]}>{lesson.title}</Text>
                <Text style={[styles.lessonDescription, { color: theme.colors.textMuted }]} numberOfLines={2}>{lesson.description}</Text>
                {lesson.durationMinutes ? <Text style={[styles.lessonDescription, { color: theme.colors.textMuted }]}>{lesson.durationMinutes} min</Text> : null}
                {typeof lesson.completed === 'boolean' ? <Text style={[styles.lessonDescription, { color: theme.colors.textMuted }]}>{lesson.completed ? 'Completed' : 'Not completed'}</Text> : null}
              </View>
              <AppButton title="Open" onPress={() => router.push({ pathname: '/student/lessons/[lessonId]', params: { lessonId: lesson.id, courseId: course.id, unitId: unit.id } })} />
            </View>
          ))}
        </CourseCard>
      ))}
    </>
  );
}

export default function UnitTopicsRoute() {
  return <UnitTopicsContent />;
}

const styles = StyleSheet.create({
  description: { fontSize: 13, lineHeight: 19 },
  lessonRow: { minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, paddingTop: 9 },
  lessonIcon: { width: 31, alignItems: 'center' },
  lessonCopy: { flex: 1, minWidth: 0, gap: 3 },
  lessonTitle: { fontSize: 14, lineHeight: 18, fontWeight: '700' },
  lessonDescription: { fontSize: 11, lineHeight: 15 },
});
