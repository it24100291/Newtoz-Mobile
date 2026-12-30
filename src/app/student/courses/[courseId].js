import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CourseCard, CourseHeader, CourseHeading, CourseNotFound, CoursePage, SampleDataNotice } from '../../../features/courses/CourseUi';
import { StudentRouteGuard } from '../../../features/courses/StudentRouteGuard';
import { findCourse } from '../../../features/courses/sampleData';
import { useAppTheme } from '../../../theme/ThemeProvider';

function CourseDetailsContent() {
  const params = useLocalSearchParams();
  const courseId = Array.isArray(params.courseId) ? params.courseId[0] : params.courseId;
  const course = findCourse(courseId);
  const [expandedUnits, setExpandedUnits] = useState(() => new Set(course?.units.slice(0, 1).map((unit) => unit.id) ?? []));

  return (
    <CoursePage>
      <StudentRouteGuard>
        <CourseHeader title="Course details" />
        <SampleDataNotice />
        {!course ? <CourseNotFound message="The requested course is not included in the local preview." /> : (
          <CourseDetails course={course} expandedUnits={expandedUnits} setExpandedUnits={setExpandedUnits} />
        )}
      </StudentRouteGuard>
    </CoursePage>
  );
}

function CourseDetails({ course, expandedUnits, setExpandedUnits }) {
  const { theme } = useAppTheme();
  return (
    <>
      <CourseCard title={course.title} description={course.description} icon="book-open-page-variant-outline">
        <Text style={[styles.meta, { color: theme.colors.textMuted }]}>
          {course.teacher ? `Teacher: ${course.teacher}` : 'Teacher information is not included in this sample.'}
        </Text>
        {course.progress !== null && course.progress !== undefined ? <Text style={[styles.meta, { color: theme.colors.textMuted }]}>{Math.round(course.progress * 100)}% complete</Text> : null}
      </CourseCard>

      <CourseHeading title="Course units" description="Units are shown in the sample course order. Tap a unit to expand its topics." />
      {course.units.map((unit, index) => {
        const expanded = expandedUnits.has(unit.id);
        return (
          <CourseCard
            key={unit.id}
            title={`Unit ${index + 1}: ${unit.title}`}
            description={unit.description}
            icon={expanded ? 'chevron-up' : 'chevron-down'}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setExpandedUnits((current) => {
                const next = new Set(current);
                if (next.has(unit.id)) next.delete(unit.id);
                else next.add(unit.id);
                return next;
              })}
              style={styles.expandButton}
            >
              <Text style={[styles.expandText, { color: theme.colors.primary }]}>{expanded ? 'Hide topics' : 'Show topics'}</Text>
              <MaterialCommunityIcons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={theme.colors.primary} />
            </Pressable>
            {expanded && unit.topics.map((topic) => (
              <Pressable
                key={topic.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/student/courses/[courseId]/units/[unitId]', params: { courseId: course.id, unitId: unit.id } })}
                style={[styles.topicLink, { borderTopColor: theme.colors.border }]}
              >
                <View style={styles.topicCopy}>
                  <Text style={[styles.topicTitle, { color: theme.colors.text }]}>{topic.title}</Text>
                  <Text style={[styles.topicMeta, { color: theme.colors.textMuted }]}>{topic.lessons.length} sample lesson{topic.lessons.length === 1 ? '' : 's'}</Text>
                </View>
                <MaterialCommunityIcons name="arrow-right" size={20} color={theme.colors.primary} />
              </Pressable>
            ))}
          </CourseCard>
        );
      })}
    </>
  );
}

export default function CourseDetailsRoute() {
  return <CourseDetailsContent />;
}

const styles = StyleSheet.create({
  meta: { fontSize: 13, lineHeight: 18 },
  expandButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  expandText: { fontSize: 13, fontWeight: '700' },
  topicLink: { minHeight: 55, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 8 },
  topicCopy: { flex: 1, gap: 3 },
  topicTitle: { fontSize: 14, fontWeight: '700' },
  topicMeta: { fontSize: 12 },
});
