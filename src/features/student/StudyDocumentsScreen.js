import { useCallback, useMemo, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppBadge, AppButton, AppCard, AppInput, AppToast } from '../../components/ui';
import { useAppTheme } from '../../theme/ThemeProvider';
import { CourseHeader, CoursePage } from '../courses/CourseUi';
import { StudentRouteGuard } from '../courses/StudentRouteGuard';
import { downloadStudyDocument, getDownloadedDocument, openStudyDocument } from './studyDocumentFiles';
import { studyDocuments } from './studyDocumentsData';

const config = {
  papers: { title: 'Past Papers', heading: 'Past papers', empty: 'No sample papers match these filters.' },
  schemes: { title: 'Marking Schemes', heading: 'Marking schemes', empty: 'No sample marking schemes match these filters.' },
};

function StudyDocumentsContentBody({ kind }) {
  const { theme } = useAppTheme();
  const screen = config[kind];
  const documents = studyDocuments[kind];
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All subjects');
  const [yearFilter, setYearFilter] = useState('All years');
  const [downloaded, setDownloaded] = useState(() => Object.fromEntries(
    documents.map((item) => [item.id, Boolean(getDownloadedDocument(item))]),
  ));
  const [activeId, setActiveId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [toast, setToast] = useState(null);
  const [openingId, setOpeningId] = useState(null);

  const subjects = useMemo(() => ['All subjects', ...new Set(documents.map((item) => item.subject))], [documents]);
  const years = useMemo(() => ['All years', ...new Set(documents.map((item) => item.year))], [documents]);
  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return documents.filter((item) => (
      (subjectFilter === 'All subjects' || item.subject === subjectFilter)
      && (yearFilter === 'All years' || item.year === yearFilter)
      && (!normalizedQuery || `${item.title} ${item.subject} ${item.year} ${item.type} ${item.format}`.toLocaleLowerCase().includes(normalizedQuery))
    ));
  }, [documents, query, subjectFilter, yearFilter]);

  const dismissToast = useCallback(() => setToast(null), []);

  async function handleDownload(document) {
    if (activeId || downloaded[document.id]) return;
    setActiveId(document.id);
    setProgress(0);
    setToast(null);
    try {
      await downloadStudyDocument(document, setProgress);
      setDownloaded((current) => ({ ...current, [document.id]: true }));
      setToast({ variant: 'success', message: 'Saved to this app. You can open it again from this screen.' });
    } catch (error) {
      setToast({ variant: 'error', message: error instanceof Error ? error.message : 'The document could not be downloaded. Check your connection and try again.' });
    } finally {
      setActiveId(null);
      setProgress(null);
    }
  }

  async function handleOpen(document) {
    if (openingId) return;
    setOpeningId(document.id);
    setToast(null);
    try {
      await openStudyDocument(document);
    } catch (error) {
      setToast({ variant: 'error', message: error instanceof Error ? error.message : 'The PDF could not be opened on this device.' });
    } finally {
      setOpeningId(null);
    }
  }

  return (
      <>
        <CourseHeader title={screen.title} />
        <AppCard variant="information" title="Sample document preview" description="These are demo records and a generic test PDF, not official examination papers or marking schemes. Official documents are not connected to a backend yet." />
        {toast ? <AppToast {...toast} onDismiss={dismissToast} /> : null}

        <View style={styles.sectionHeading}>
          <Text style={[styles.heading, { color: theme.colors.text }]}>{screen.heading}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Search and filter the available documents.</Text>
        </View>
        <AppInput
          label="Search documents"
          placeholder="Search by title or subject"
          variant="search"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />

        <FilterGroup label="Subject" values={subjects} selected={subjectFilter} onSelect={setSubjectFilter} />
        <FilterGroup label="Examination year" values={years} selected={yearFilter} onSelect={setYearFilter} />

        {filteredDocuments.length === 0 ? (
          <AppCard title="No documents found" description={screen.empty} accessory={<MaterialCommunityIcons name="file-search-outline" size={24} color={theme.colors.textMuted} />} />
        ) : filteredDocuments.map((document) => (
          <AppCard
            key={document.id}
            title={document.title}
            description={`${document.subject} · ${document.year}`}
            accessory={<MaterialCommunityIcons name="file-pdf-box" size={27} color={theme.colors.primary} />}
          >
            <View style={styles.metaRow}>
              <AppBadge label={document.type} variant="information" />
              <AppBadge label={document.format} variant="neutral" />
              {document.isSample ? <AppBadge label="Sample" variant="warning" /> : null}
            </View>
            {activeId === document.id ? (
              <View accessibilityRole="progressbar" accessibilityLabel="PDF download progress" style={styles.progressWrap}>
                <View style={[styles.progressTrack, { backgroundColor: theme.colors.surfaceMuted }]}>
                  {progress !== null ? <View style={[styles.progressFill, { backgroundColor: theme.colors.primary, width: `${Math.round(progress * 100)}%` }]} /> : null}
                </View>
                <Text style={[styles.progressText, { color: theme.colors.textMuted }]}>{progress === null ? 'Downloading…' : `Downloading ${Math.round(progress * 100)}%`}</Text>
              </View>
            ) : null}
            {downloaded[document.id] ? (
              <AppButton title={openingId === document.id ? 'Opening…' : 'Open downloaded PDF'} loading={openingId === document.id} disabled={Boolean(openingId)} onPress={() => handleOpen(document)} fullWidth />
            ) : (
              <AppButton title="Download PDF" loading={activeId === document.id} disabled={Boolean(activeId) || Boolean(openingId)} onPress={() => handleDownload(document)} fullWidth />
            )}
          </AppCard>
        ))}
      </>
  );
}

function FilterGroup({ label, values, selected, onSelect }) {
  const { theme } = useAppTheme();
  return (
    <View style={styles.filterGroup}>
      <Text style={[styles.filterLabel, { color: theme.colors.text }]}>{label}</Text>
      <View style={styles.filterOptions}>
        {values.map((value) => {
          const isSelected = value === selected;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              key={value}
              onPress={() => onSelect(value)}
              style={[styles.filterChip, { borderColor: isSelected ? theme.colors.primary : theme.colors.border, backgroundColor: isSelected ? theme.colors.secondary : theme.colors.surface }]}
            >
              <Text style={[styles.filterText, { color: isSelected ? theme.colors.secondaryText : theme.colors.text }]}>{value}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function StudyDocumentsScreen({ kind }) {
  return (
    <CoursePage>
      <StudentRouteGuard>
        <StudyDocumentsContentBody kind={kind} />
      </StudentRouteGuard>
    </CoursePage>
  );
}

const styles = StyleSheet.create({
  sectionHeading: { gap: 4 },
  heading: { fontSize: 21, lineHeight: 27, fontWeight: '800' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  filterGroup: { gap: 8 },
  filterLabel: { fontSize: 13, fontWeight: '700' },
  filterOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { minHeight: 36, justifyContent: 'center', borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  filterText: { fontSize: 12, fontWeight: '700' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  progressWrap: { gap: 5 },
  progressTrack: { height: 8, overflow: 'hidden', borderRadius: 5 },
  progressFill: { height: '100%', borderRadius: 5 },
  progressText: { fontSize: 12 },
});
