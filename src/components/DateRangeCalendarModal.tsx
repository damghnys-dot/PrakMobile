import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const HARI_HEADER = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const BULAN_LENGKAP = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function calculateDurationDays(start: Date, end: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const utcStart = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.max(1, Math.round((utcEnd - utcStart) / msPerDay));
}

export function formatShortDate(date: Date): string {
  const dayName = HARI_SINGKAT[date.getDay()];
  const dayNum = String(date.getDate()).padStart(2, "0");
  const monthName = BULAN_SINGKAT[date.getMonth()];
  return `${dayName}, ${dayNum} ${monthName}`;
}

export function formatShortDateWithYear(date: Date): string {
  return `${formatShortDate(date)} ${date.getFullYear()}`;
}

interface MonthData {
  key: string;
  title: string;
  year: number;
  month: number;
  cells: (Date | null)[];
}

function buildMonthsGrid(baseDate: Date, totalMonths = 4): MonthData[] {
  const months: MonthData[] = [];

  for (let offset = 0; offset < totalMonths; offset++) {
    const target = new Date(
      baseDate.getFullYear(),
      baseDate.getMonth() + offset,
      1,
    );
    const year = target.getFullYear();
    const month = target.getMonth();
    const firstWeekday = (target.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    months.push({
      key: `${year}-${month}`,
      title: `${BULAN_LENGKAP[month]} ${year}`,
      year,
      month,
      cells,
    });
  }

  return months;
}

interface DateRangeCalendarModalProps {
  visible: boolean;
  initialStartDate: Date;
  initialEndDate: Date;
  onClose: () => void;
  onApply: (startDate: Date, endDate: Date) => void;
}

export default function DateRangeCalendarModal({
  visible,
  initialStartDate,
  initialEndDate,
  onClose,
  onApply,
}: DateRangeCalendarModalProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const months = useMemo(() => buildMonthsGrid(today, 4), [today]);

  const [draftStart, setDraftStart] = useState<Date | null>(() =>
    startOfDay(initialStartDate),
  );
  const [draftEnd, setDraftEnd] = useState<Date | null>(() =>
    startOfDay(initialEndDate),
  );

  useEffect(() => {
    if (visible) {
      setDraftStart(startOfDay(initialStartDate));
      setDraftEnd(startOfDay(initialEndDate));
    }
  }, [visible, initialStartDate, initialEndDate]);

  const handleTapDate = (date: Date) => {
    const tapped = startOfDay(date);
    if (tapped.getTime() < today.getTime()) {
      return;
    }

    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(tapped);
      setDraftEnd(null);
      return;
    }

    if (tapped.getTime() <= draftStart.getTime()) {
      setDraftStart(tapped);
      return;
    }

    setDraftEnd(tapped);
  };

  const draftDuration =
    draftStart && draftEnd ? calculateDurationDays(draftStart, draftEnd) : null;

  const isSelectingStart = !draftStart || draftEnd !== null;
  const isSelectingEnd = draftStart !== null && draftEnd === null;
  const canApply = draftStart !== null && draftEnd !== null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Pilih Jadwal Sewa</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.closeButtonText}>Tutup</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summaryRow}>
          <View
            style={[
              styles.summaryCard,
              isSelectingStart && styles.summaryCardActive,
            ]}
          >
            <Text style={styles.summaryLabel}>Mulai Sewa</Text>
            <Text style={styles.summaryValue} numberOfLines={1}>
              {draftStart ? formatShortDate(draftStart) : "Pilih tanggal"}
            </Text>
          </View>

          <View style={styles.durationPill}>
            <Text style={styles.durationPillText}>
              {draftDuration !== null ? `${draftDuration} hari` : "- hari"}
            </Text>
          </View>

          <View
            style={[
              styles.summaryCard,
              isSelectingEnd && styles.summaryCardActive,
            ]}
          >
            <Text style={styles.summaryLabel}>Tanggal Kembali</Text>
            <Text
              style={[
                styles.summaryValue,
                !draftEnd && styles.summaryPlaceholder,
              ]}
              numberOfLines={1}
            >
              {draftEnd ? formatShortDate(draftEnd) : "Pilih tanggal"}
            </Text>
          </View>
        </View>

        <View style={styles.weekdayRow}>
          {HARI_HEADER.map((day) => (
            <View key={day} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{day}</Text>
            </View>
          ))}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {months.map((monthData) => (
            <View key={monthData.key} style={styles.monthSection}>
              <Text style={styles.monthTitle}>{monthData.title}</Text>

              <View style={styles.daysGrid}>
                {monthData.cells.map((cellDate, idx) => {
                  if (!cellDate) {
                    return (
                      <View
                        key={`${monthData.key}-empty-${idx}`}
                        style={styles.dayCellWrapper}
                      />
                    );
                  }

                  const cellTime = cellDate.getTime();
                  const isPast = cellTime < today.getTime();
                  const isStart =
                    draftStart !== null && cellTime === draftStart.getTime();
                  const isEnd =
                    draftEnd !== null && cellTime === draftEnd.getTime();
                  const isInRange =
                    draftStart !== null &&
                    draftEnd !== null &&
                    cellTime > draftStart.getTime() &&
                    cellTime < draftEnd.getTime();

                  return (
                    <View
                      key={`${monthData.key}-${cellDate.getDate()}`}
                      style={[
                        styles.dayCellWrapper,
                        isInRange && styles.dayCellInRangeBg,
                      ]}
                    >
                      <Pressable
                        disabled={isPast}
                        onPress={() => handleTapDate(cellDate)}
                        style={[
                          styles.dayCell,
                          (isStart || isEnd) && styles.dayCellSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            isPast && styles.dayTextPast,
                            isInRange && styles.dayTextInRange,
                            (isStart || isEnd) && styles.dayTextSelected,
                          ]}
                        >
                          {cellDate.getDate()}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.applyButton,
              !canApply && styles.applyButtonDisabled,
            ]}
            disabled={!canApply}
            onPress={() => {
              if (draftStart && draftEnd) {
                onApply(draftStart, draftEnd);
              }
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.applyButtonText}>
              {canApply
                ? `Terapkan Tanggal (${draftDuration} hari)`
                : "Pilih Tanggal Kembali"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  closeButton: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  closeButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  summaryCardActive: {
    borderColor: "#0071DC",
    backgroundColor: "#EBF5FF",
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 3,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  summaryPlaceholder: {
    color: "#94A3B8",
    fontWeight: "600",
  },
  durationPill: {
    backgroundColor: "#0071DC",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  durationPillText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  weekdayRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  weekdayCell: {
    width: "14.285%",
    alignItems: "center",
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    paddingBottom: 28,
  },
  monthSection: {
    marginBottom: 22,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    paddingHorizontal: 6,
    marginBottom: 10,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCellWrapper: {
    width: "14.285%",
    paddingVertical: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCellInRangeBg: {
    backgroundColor: "#EBF5FF",
  },
  dayCell: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCellSelected: {
    backgroundColor: "#0071DC",
  },
  dayText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
  },
  dayTextPast: {
    color: "#CBD5E1",
  },
  dayTextInRange: {
    color: "#00439C",
    fontWeight: "700",
  },
  dayTextSelected: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  applyButton: {
    backgroundColor: "#0071DC",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});
