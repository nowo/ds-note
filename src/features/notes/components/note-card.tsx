import type { Note } from '@/db/schema'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { htmlToPlainText } from '@/features/editor/html'
import { formatRelativeTime } from '@/utils/time'

const WS_RE = /\s+/g

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginHorizontal: 16,
        marginBottom: 10,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: '#e3e3e3',
    },
    pressed: {
        opacity: 0.7,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    title: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: '#111',
    },
    time: {
        fontSize: 12,
        color: '#999',
    },
    snippet: {
        marginTop: 4,
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
})

interface Props {
    note: Note
    onPress: () => void
}

export function NoteCard({ note, onPress }: Props) {
    // 正文为富文本 HTML，摘要显示需转纯文本（避免露出标签）
    const snippet = htmlToPlainText(note.content).replace(WS_RE, ' ').trim()
    return (
        <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <View style={styles.header}>
                <Text style={styles.title} numberOfLines={1}>
                    {note.title.trim() || '无标题'}
                </Text>
                <Text style={styles.time}>{formatRelativeTime(note.updatedAt)}</Text>
            </View>
            {snippet.length > 0 && (
                <Text style={styles.snippet} numberOfLines={2}>
                    {snippet}
                </Text>
            )}
        </Pressable>
    )
}
